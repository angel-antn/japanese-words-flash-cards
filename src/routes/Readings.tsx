import { useEffect, useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Loader2,
  MessageCircleQuestion,
  Play,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react'

import {
  readScores,
  saveScore,
  seenScope,
  useReadingLevel,
  type Reading,
  type ReadingLevel as LevelData,
  type Sentence,
} from '@/data/readings'
import { pickQuestions } from '@/data/theory'
import QuizRun from '@/components/QuizRun'
import Jp from '@/components/Jp'
import { categoryColor } from '@/lib/categories'
import { useReadingAid } from '@/lib/useReadingAid'
import { kanjiOf, toKana, type Aid } from '@/lib/furigana'
import { useFlashcards } from '@/context/FlashcardsContext'
import AidPicker from '@/components/AidPicker'
import { canSpeak, speak, stopSpeaking } from '@/lib/speech'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'

/** Questions asked in a short round; the other option is the whole pool. */
const SHORT_ROUND = 5

function Back({ to, label }: { to: string; label: string }) {
  return (
    <Button
      asChild
      variant="ghost"
      size="sm"
      className="text-muted-foreground -ml-2 w-fit"
    >
      <Link to={to}>
        <ArrowLeft className="size-4" />
        {label}
      </Link>
    </Button>
  )
}

function Missing({ loading, to }: { loading: boolean; to: string }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <Back to={to} label="Volver" />
      {loading ? (
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      ) : (
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <AlertCircle className="text-destructive size-4" />
          No se pudo cargar la lectura. Revisa tu conexión.
        </p>
      )}
    </div>
  )
}

/**
 * The kanji the learner studies in the given kanji decks. A deck grouped by
 * kanji contributes its categories; any other deck, the kanji of its words.
 */
function useKnownKanji(deckIds: string[] | undefined): Set<string> {
  const { levels, getWords, ensureWords } = useFlashcards()
  const key = (deckIds ?? []).join(',')
  useEffect(() => {
    for (const id of key ? key.split(',') : []) ensureWords(id)
  }, [key, levels, ensureWords])
  return useMemo(() => {
    const known = new Set<string>()
    for (const id of key ? key.split(',') : [])
      for (const word of getWords(id)) {
        const byKanji = kanjiOf(word.category).length === 1 && word.category.length === 1
        for (const k of byKanji ? [word.category] : kanjiOf(word.kanji ?? ''))
          known.add(k)
      }
    return known
  }, [key, getWords])
}

/** Same color for the same tag across a level's list. */
function tagColor(level: LevelData, tag: string) {
  const tags = [...new Set(level.readings.map((r) => r.tag))]
  return categoryColor(tags.indexOf(tag))
}

export function ReadingLevel() {
  const { levelId = '' } = useParams()
  const { meta, level, loading } = useReadingLevel(levelId)
  const { aid, setAid } = useReadingAid()
  const known = undefined
  const [scores] = useState(readScores)
  if (!meta || !level) return <Missing loading={loading} to="/" />

  const done = level.readings.filter((r) => scores[`${levelId}:${r.id}`]).length

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-2">
        <Back to="/" label="Inicio" />
        <AidPicker aid={aid} setAid={setAid} />
      </div>
      <div>
        <h1 className="title-accent text-2xl font-bold after:mb-2">
          {meta.name}
        </h1>
        <p className="text-muted-foreground text-sm">{meta.description}</p>
        <p className="text-muted-foreground mt-1 text-xs">
          <span className="text-highlight font-semibold">{done}</span> de{' '}
          {level.readings.length} con preguntas respondidas
        </p>
      </div>

      <ol className="grid gap-3 sm:grid-cols-2">
        {level.readings.map((reading, i) => {
          const score = scores[`${levelId}:${reading.id}`]
          return (
            <li key={reading.id}>
              <Link
                to={`/reading/${levelId}/${reading.id}`}
                className="group hover:border-primary bg-card flex h-full flex-col gap-3 rounded-2xl border p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-highlight text-sm font-semibold tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn('px-1.5 py-0 text-[11px]', tagColor(level, reading.tag))}
                  >
                    {reading.tag}
                  </Badge>
                </div>
                <div className="min-w-0 flex-1">
                  <p
                    lang="ja"
                    className={cn(
                      'text-xl font-semibold break-words',
                      aid !== 'none' ? 'leading-loose' : 'leading-snug'
                    )}
                  >
                    <Jp text={reading.title} aid={aid}
              known={known} />
                  </p>
                  <p className="text-muted-foreground text-sm break-words">
                    {reading.titleEs}
                  </p>
                </div>
                <div className="text-muted-foreground flex items-center justify-between text-xs">
                  {score ? (
                    <span className="flex items-center gap-1">
                      <Check className="text-success size-3.5" />
                      Mejor resultado: {score.right}/{score.total}
                    </span>
                  ) : (
                    <span>Sin responder</span>
                  )}
                  <ArrowRight className="text-primary size-4 transition-transform group-hover:translate-x-0.5" />
                </div>
              </Link>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

/** A paragraph of running text. Tapping a sentence shows its translation. */
function Paragraph({
  sentences,
  aid,
  known,
  openKey,
  setOpenKey,
  keyOf,
}: {
  sentences: Sentence[]
  aid: Aid
  known?: Set<string>
  openKey: string | null
  setOpenKey: (key: string | null) => void
  keyOf: (i: number) => string
}) {
  const dialogue = sentences.some((s) => s.who)
  const text = cn(
    'text-xl break-words sm:text-2xl',
    aid !== 'none' ? 'leading-[2.6]' : 'leading-loose'
  )
  const tappable = (i: number) => ({
    role: 'button' as const,
    tabIndex: 0,
    'aria-expanded': openKey === keyOf(i),
    onClick: () => setOpenKey(openKey === keyOf(i) ? null : keyOf(i)),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        setOpenKey(openKey === keyOf(i) ? null : keyOf(i))
      }
    },
  })
  const mark = (i: number) =>
    cn(
      'cursor-pointer rounded-md transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50',
      openKey === keyOf(i) ? 'bg-highlight/15' : 'hover:bg-primary/10'
    )
  const translation = (s: Sentence) => (
    <span className="border-highlight/40 text-muted-foreground flex items-start gap-2 border-l-2 pl-3 text-sm leading-relaxed">
      <span className="min-w-0 flex-1">{s.es}</span>
      {canSpeak && (
        <button
          type="button"
          aria-label="Escuchar la oración"
          onClick={() => speak(toKana(s.jp).replace(/\s/g, ''))}
          className="hover:text-primary shrink-0 rounded p-1"
        >
          <Volume2 className="size-4" />
        </button>
      )}
    </span>
  )

  // A dialogue goes line by line; plain text flows.
  if (dialogue)
    return (
      <div className="flex flex-col gap-3">
        {sentences.map((s, i) => (
          <div key={i} className="flex flex-col gap-1">
            <p lang="ja" className={text}>
              {s.who && (
                <span className="text-highlight mr-2 text-base font-semibold">
                  <Jp text={s.who} aid={aid}
              known={known} />：
                </span>
              )}
              <span {...tappable(i)} className={mark(i)}>
                <Jp text={s.jp} aid={aid}
              known={known} />
              </span>
            </p>
            {openKey === keyOf(i) && translation(s)}
          </div>
        ))}
      </div>
    )

  const open = sentences.findIndex((_, i) => openKey === keyOf(i))
  return (
    <div className="flex flex-col gap-2">
      <p lang="ja" className={text}>
        {sentences.map((s, i) => (
          <span key={i}>
            <span {...tappable(i)} className={mark(i)}>
              <Jp text={s.jp} aid={aid}
              known={known} />
            </span>{' '}
          </span>
        ))}
      </p>
      {open >= 0 && translation(sentences[open])}
    </div>
  )
}

export function ReadingPage() {
  const { levelId = '', readingId = '' } = useParams()
  const { meta, level, loading } = useReadingLevel(levelId)
  const { aid, setAid, hideKnown, setHideKnown } = useReadingAid()
  const levelKanji = useKnownKanji(meta?.kanjiDecks)
  // Furigana is left off the kanji of the level's decks only when asked to.
  const known = hideKnown ? levelKanji : undefined
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [playing, setPlaying] = useState(false)
  const [scores] = useState(readScores)
  // The audio does not follow you to another reading or screen.
  useEffect(() => stopSpeaking, [readingId])
  const index = level?.readings.findIndex((r) => r.id === readingId) ?? -1
  if (!meta || !level || index < 0)
    return <Missing loading={loading} to={`/reading/${levelId}`} />

  const reading = level.readings[index]
  const prev = level.readings[index - 1]
  const next = level.readings[index + 1]
  const pool = level.questions.filter((q) => q.topic === reading.id)
  const score = scores[`${levelId}:${reading.id}`]
  // Sentence by sentence: one long utterance is cut short by some voices.
  const whole = reading.paragraphs
    .flat()
    .map((s) => toKana(s.jp).replace(/\s/g, ''))
  const listen = () => {
    speak(whole, () => setPlaying(false))
    setPlaying(true)
  }

  return (
    <article className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
        <Back to={`/reading/${levelId}`} label={meta.name} />
        <AidPicker aid={aid} setAid={setAid} />
      </div>
      {aid === 'furigana' && levelKanji.size > 0 && (
        <Switch
          checked={hideKnown}
          onCheckedChange={setHideKnown}
          className="text-muted-foreground w-fit py-1.5"
        >
          Sin furigana en los kanji del nivel
        </Switch>
      )}

      {/* The page of the book: Japanese only, unless a translation is asked for. */}
      <div className="bg-card relative overflow-hidden rounded-3xl border shadow-sm">
        <div className="from-primary to-highlight h-1.5 bg-linear-to-r" />
        <div className="flex flex-col gap-6 p-5 sm:p-10">
          <header className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-muted-foreground text-xs tabular-nums">
                {String(index + 1).padStart(2, '0')} / {level.readings.length}
              </span>
              <Badge
                variant="outline"
                className={cn('px-1.5 py-0 text-[11px]', tagColor(level, reading.tag))}
              >
                {reading.tag}
              </Badge>
            </div>
            <h1
              lang="ja"
              className={cn(
                'text-3xl font-bold break-words sm:text-4xl',
                aid !== 'none' ? 'pt-2 leading-normal' : 'leading-tight'
              )}
            >
              <Jp text={reading.title} aid={aid}
              known={known} />
            </h1>
            {canSpeak && (
              <div className="mt-1 flex flex-wrap gap-2">
                {playing ? (
                  <>
                    <Button variant="outline" size="sm" onClick={stopSpeaking}>
                      <Square className="size-4" />
                      Detener
                    </Button>
                    <Button variant="outline" size="sm" onClick={listen}>
                      <RotateCcw className="size-4" />
                      Repetir
                    </Button>
                  </>
                ) : (
                  <Button variant="outline" size="sm" onClick={listen}>
                    <Play className="size-4" />
                    Escuchar
                  </Button>
                )}
              </div>
            )}
          </header>

          {reading.paragraphs.map((sentences, p) => (
            <Paragraph
              key={p}
              sentences={sentences}
              aid={aid}
              known={known}
              openKey={openKey}
              setOpenKey={setOpenKey}
              keyOf={(i) => `${reading.id}:${p}:${i}`}
            />
          ))}

        <p className="text-muted-foreground text-xs">
          Toca una oración para ver su traducción.
        </p>
        </div>
      </div>

      {reading.vocab.length > 0 && (
        <section className="bg-card rounded-2xl border p-5">
          <h2
            lang="ja"
            className={cn(
              'text-highlight text-sm font-semibold',
              aid !== 'none' && 'leading-loose'
            )}
          >
            <Jp text="ことば" aid={aid}
              known={known} />
            <span className="text-muted-foreground ml-2 text-xs font-normal">
              Palabras nuevas
            </span>
          </h2>
          <dl className="mt-2 grid gap-x-6 gap-y-1 sm:grid-cols-2">
            {reading.vocab.map((v, i) => (
              <div key={i} className="flex items-baseline gap-2 border-b py-1.5 last:border-0">
                <dt
                  lang="ja"
                  className={cn('font-medium', aid !== 'none' && 'leading-loose')}
                >
                  <Jp text={v.jp} aid={aid}
              known={known} />
                </dt>
                <dd className="text-muted-foreground min-w-0 text-sm break-words">
                  {v.es}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {pool.length > 0 && (
        <section className="border-primary/20 bg-primary/5 flex flex-col gap-3 rounded-2xl border p-5">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-xl">
              <MessageCircleQuestion className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 lang="ja" className={cn('font-semibold', aid !== 'none' && 'leading-loose')}>
                <Jp text="しつもん" aid={aid}
              known={known} />
              </h2>
              <p className="text-muted-foreground text-sm">
                {score
                  ? `Mejor resultado: ${score.right}/${score.total}. Las preguntas cambian en cada ronda.`
                  : '¿Cuánto recuerdas de lo que leíste? Las preguntas cambian en cada ronda.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {pool.length > SHORT_ROUND && (
              <Button asChild>
                <Link to={`/reading/${levelId}/${reading.id}/quiz?n=${SHORT_ROUND}`}>
                  <Play className="size-4" />
                  {SHORT_ROUND} preguntas
                </Link>
              </Button>
            )}
            <Button asChild variant={pool.length > SHORT_ROUND ? 'outline' : 'default'}>
              <Link to={`/reading/${levelId}/${reading.id}/quiz?n=${pool.length}`}>
                Todas ({pool.length})
              </Link>
            </Button>
          </div>
        </section>
      )}

      <nav className="grid gap-2 sm:grid-cols-2" aria-label="Otras lecturas">
        {prev ? (
          <ReadingLink levelId={levelId} reading={prev} aid={aid}
              known={known} back />
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && <ReadingLink levelId={levelId} reading={next} aid={aid}
              known={known} />}
      </nav>
    </article>
  )
}

function ReadingLink({
  levelId,
  reading,
  aid,
  known,
  back,
}: {
  levelId: string
  reading: Reading
  aid: Aid
  known?: Set<string>
  back?: boolean
}) {
  return (
    <Link
      to={`/reading/${levelId}/${reading.id}`}
      className={cn(
        'hover:border-primary bg-card flex items-center gap-3 rounded-xl border p-4 transition-colors',
        !back && 'flex-row-reverse text-right'
      )}
    >
      {back ? (
        <ArrowLeft className="text-muted-foreground size-4 shrink-0" />
      ) : (
        <ArrowRight className="text-muted-foreground size-4 shrink-0" />
      )}
      <span className="min-w-0 flex-1">
        <span className="text-muted-foreground block text-xs">
          {back ? 'Lectura anterior' : 'Siguiente lectura'}
        </span>
        <span
          lang="ja"
          className={cn('font-medium break-words', aid !== 'none' && 'leading-loose')}
        >
          <Jp text={reading.title} aid={aid}
              known={known} />
        </span>
      </span>
    </Link>
  )
}

/** Picks the questions once per round; QuizRun keeps them for the whole run. */
function QuizRound({
  levelId,
  level,
  reading,
  count,
  kanjiDecks,
}: {
  levelId: string
  level: LevelData
  reading: Reading
  count: number
  kanjiDecks?: string[]
}) {
  const known = useKnownKanji(kanjiDecks)
  const [round, setRound] = useState(0)
  const [questions, setQuestions] = useState(() => pick())
  function pick() {
    const pool = level.questions.filter((q) => q.topic === reading.id)
    return pickQuestions(seenScope(levelId), pool, count)
  }
  const exitTo = `/reading/${levelId}/${reading.id}`

  if (questions.length === 0)
    return (
      <div className="flex flex-col items-start gap-4">
        <Back to={exitTo} label="Volver" />
        <p className="text-muted-foreground text-sm">
          Esta lectura todavía no tiene preguntas.
        </p>
      </div>
    )

  return (
    <QuizRun
      key={round}
      scope={seenScope(levelId)}
      questions={questions}
      subtitleOf={() => reading.title}
      exitTo={exitTo}
      exitLabel="Volver a la lectura"
      known={known}
      onFinish={(right, total) =>
        saveScore(levelId, reading.id, { right, total })
      }
      onRestart={() => {
        setQuestions(pick())
        setRound((r) => r + 1)
      }}
    />
  )
}

export function ReadingQuiz() {
  const { levelId = '', readingId = '' } = useParams()
  const [params] = useSearchParams()
  const { meta, level, loading } = useReadingLevel(levelId)
  const reading = level?.readings.find((r) => r.id === readingId)
  if (!level || !reading)
    return <Missing loading={loading} to={`/reading/${levelId}`} />

  return (
    <QuizRound
      levelId={levelId}
      level={level}
      reading={reading}
      count={Math.max(1, Number(params.get('n')) || SHORT_ROUND)}
      kanjiDecks={meta?.kanjiDecks}
    />
  )
}
