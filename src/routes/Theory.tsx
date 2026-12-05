import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronRight,
  Dumbbell,
  Loader2,
  Play,
  RotateCcw,
  Target,
  Volume2,
  X,
} from 'lucide-react'

import {
  answerText,
  markSeen,
  readSeen,
  pickQuestions,
  useTheoryLevel,
  type Question,
  type TheoryLevel as LevelData,
  type Topic,
} from '@/data/theory'
import TheoryQuestion from '@/components/TheoryQuestion'
import Jp from '@/components/Jp'
import { KANA_RUN } from '@/lib/romaji'
import { useRomaji } from '@/lib/useRomaji'
import { canSpeak, speak } from '@/lib/speech'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'

const SIZES = [10, 20, 40]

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

/** Loading and not-found states shared by the three theory screens. */
function Missing({ loading, to }: { loading: boolean; to: string }) {
  return (
    <div className="flex flex-col items-start gap-4">
      <Back to={to} label="Volver" />
      {loading ? (
        <Loader2 className="text-muted-foreground size-5 animate-spin" />
      ) : (
        <p className="text-muted-foreground flex items-center gap-2 text-sm">
          <AlertCircle className="text-destructive size-4" />
          No se pudo cargar la teoría. Revisa tu conexión.
        </p>
      )}
    </div>
  )
}

/** Links that start a quiz of each size, capped by the questions available. */
function PracticeLinks({
  levelId,
  topicId,
  available,
}: {
  levelId: string
  topicId?: string
  available: number
}) {
  const sizes = SIZES.filter((n) => n < available)
  const topic = topicId ? `&topic=${topicId}` : ''
  return (
    <div className="flex flex-wrap gap-2">
      {[...sizes, available].map((n, i) => (
        <Button key={n} asChild variant={i === 0 ? 'default' : 'outline'}>
          <Link to={`/theory/${levelId}/quiz?n=${n}${topic}`}>
            {i === 0 && <Play className="size-4" />}
            {n === available && sizes.length > 0 ? `Todas (${n})` : `${n} preguntas`}
          </Link>
        </Button>
      ))}
    </div>
  )
}

/** Thin progress line with its "seen" count, for the level and each topic. */
function SeenBar({ seen, total }: { seen: number; total: number }) {
  if (total === 0) return null
  return (
    <div className="flex items-center gap-2">
      <Progress value={(seen / total) * 100} className="h-1.5 flex-1" />
      <span className="text-muted-foreground text-xs whitespace-nowrap tabular-nums">
        {seen}/{total} vistas
      </span>
    </div>
  )
}

export function TheoryLevel() {
  const { levelId = '' } = useParams()
  const { meta, level, loading } = useTheoryLevel(levelId)
  const [seen] = useState(readSeen)
  if (!meta || !level) return <Missing loading={loading} to="/" />

  const isSeen = (q: Question) => (seen[`${levelId}:${q.id}`] ?? 0) > 0
  const of = (topicId: string) =>
    level.questions.filter((q) => q.topic === topicId)

  return (
    <div className="flex flex-col gap-6">
      <Back to="/" label="Inicio" />
      <div>
        <h1 className="title-accent text-2xl font-bold after:mb-2">
          {meta.name}
        </h1>
        <p className="text-muted-foreground text-sm">{meta.description}</p>
      </div>

      {level.questions.length > 0 && (
        <div className="border-primary/20 bg-primary/5 flex flex-col gap-4 rounded-2xl border p-5">
          <div className="flex items-start gap-3">
            <span className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-xl">
              <Dumbbell className="size-5" />
            </span>
            <div className="min-w-0">
              <h2 className="font-semibold">Practicar todos los temas</h2>
              <p className="text-muted-foreground text-sm">
                Preguntas al azar de todo el nivel: selección simple, completar
                la oración y traducción en ambas direcciones.
              </p>
            </div>
          </div>
          <SeenBar
            seen={level.questions.filter(isSeen).length}
            total={level.questions.length}
          />
          <PracticeLinks levelId={levelId} available={level.questions.length} />
        </div>
      )}

      <div className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
          Temas{' '}
          <span className="text-muted-foreground text-sm font-normal">
            ({level.topics.length})
          </span>
        </h2>
        <ol className="flex flex-col gap-2">
          {level.topics.map((topic, i) => {
            const questions = of(topic.id)
            return (
              <li key={topic.id}>
                <Link
                  to={`/theory/${levelId}/${topic.id}`}
                  className="group hover:border-primary bg-card flex items-center gap-3 rounded-xl border p-4 shadow-xs transition-colors"
                >
                  <span className="bg-highlight/10 text-highlight grid size-9 shrink-0 place-items-center rounded-full text-sm font-semibold tabular-nums">
                    {i + 1}
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <p className="leading-snug font-medium break-words">
                      {topic.title}
                    </p>
                    <p className="text-muted-foreground text-sm break-words">
                      {topic.summary}
                    </p>
                    <SeenBar
                      seen={questions.filter(isSeen).length}
                      total={questions.length}
                    />
                  </div>
                  <ChevronRight className="text-primary size-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}

function Section({
  section,
  number,
  romaji,
}: {
  section: Topic['sections'][number]
  number: number
  romaji: boolean
}) {
  return (
    <section
      id={`section-${number}`}
      className="bg-card flex scroll-mt-4 flex-col gap-4 rounded-2xl border p-4 shadow-xs sm:p-6"
    >
      <h2 className="flex items-start gap-3 text-lg leading-snug font-semibold">
        <span className="bg-highlight/10 text-highlight grid size-7 shrink-0 place-items-center rounded-full text-sm tabular-nums">
          {number}
        </span>
        <span className="min-w-0 break-words">
          <Jp text={section.heading} romaji={romaji} />
        </span>
      </h2>

      {section.text.map((p, i) => (
        <p
          key={i}
          className={cn('break-words', romaji ? 'leading-loose' : 'leading-relaxed')}
        >
          <Jp text={p} romaji={romaji} />
        </p>
      ))}

      {section.pattern && (
        <div className="border-highlight/25 bg-highlight/5 rounded-xl border px-4 py-3">
          <p className="text-highlight text-xs font-semibold tracking-wide uppercase">
            Estructura
          </p>
          <p
            className={cn(
              'mt-1 text-lg font-medium break-words',
              romaji && 'leading-loose'
            )}
          >
            <Jp text={section.pattern} romaji={romaji} />
          </p>
        </div>
      )}

      {section.table && (
        // Wide tables scroll inside their own box instead of the whole page.
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left">
            <thead className="bg-muted text-muted-foreground text-xs tracking-wide uppercase">
              <tr>
                {section.table.head.map((h, i) => (
                  <th key={i} className="px-3 py-2.5 font-semibold sm:px-4">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {section.table.rows.map((row, i) => (
                <tr key={i} className="even:bg-muted/40 border-t">
                  {row.map((cell, j) => (
                    <td
                      key={j}
                      className={cn(
                        'px-3 align-middle sm:px-4',
                        romaji ? 'py-2' : 'py-2.5',
                        // Cells that are Japanese read better a bit larger.
                        KANA_RUN.test(cell) ? 'text-base' : 'text-sm',
                        j === 0 && 'font-medium'
                      )}
                    >
                      <Jp text={cell} romaji={romaji} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {section.examples && section.examples.length > 0 && (
        <div className="flex flex-col gap-2">
          <p className="text-muted-foreground text-xs font-semibold tracking-wide uppercase">
            Ejemplos
          </p>
          <ul className="flex flex-col gap-2">
            {section.examples.map((ex, i) => (
              <li
                key={i}
                className="bg-muted/50 flex items-center gap-2 rounded-xl py-2.5 pr-2 pl-4"
              >
                <div className="min-w-0 flex-1">
                  <p
                    lang="ja"
                    className={cn(
                      'text-lg font-medium break-words',
                      romaji && 'leading-loose'
                    )}
                  >
                    <Jp text={ex.jp} romaji={romaji} />
                  </p>
                  <p className="text-muted-foreground text-sm break-words">
                    {ex.es}
                  </p>
                </div>
                {canSpeak && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground shrink-0"
                    aria-label="Escuchar el ejemplo"
                    onClick={() => speak(ex.jp.replace(/\s/g, ''))}
                  >
                    <Volume2 className="size-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

export function TheoryTopic() {
  const { levelId = '', topicId = '' } = useParams()
  const { meta, level, loading } = useTheoryLevel(levelId)
  const [romaji, toggleRomaji] = useRomaji()
  const index = level?.topics.findIndex((t) => t.id === topicId) ?? -1
  if (!meta || !level || index < 0)
    return <Missing loading={loading} to={`/theory/${levelId}`} />

  const topic = level.topics[index]
  const prev = level.topics[index - 1]
  const next = level.topics[index + 1]
  const available = level.questions.filter((q) => q.topic === topic.id).length

  return (
    <article className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-2">
        <Back to={`/theory/${levelId}`} label={meta.name} />
        <Switch
          checked={romaji}
          onCheckedChange={toggleRomaji}
          className="text-muted-foreground px-1 py-1.5"
        >
          Rōmaji
        </Switch>
      </div>

      <header className="flex flex-col gap-3">
        <Badge variant="secondary" className="w-fit">
          Tema {index + 1} de {level.topics.length}
        </Badge>
        <h1
          className={cn(
            'title-accent text-2xl leading-tight font-bold break-words after:mb-1 sm:text-3xl',
            // Room above for the rōmaji only; a loose line height would also
            // push the bar away from the title.
            romaji && 'pt-2'
          )}
        >
          <Jp text={topic.title} romaji={romaji} />
        </h1>
        <p className="border-highlight/40 text-muted-foreground flex gap-2 border-l-2 pl-3 break-words">
          <Target className="text-highlight mt-0.5 size-4 shrink-0" />
          {topic.summary}
        </p>
      </header>

      {topic.sections.length > 1 && (
        <nav aria-label="Secciones del tema" className="flex flex-wrap gap-1.5">
          {topic.sections.map((section, i) => (
            <button
              key={i}
              type="button"
              onClick={() =>
                document
                  .getElementById(`section-${i + 1}`)
                  ?.scrollIntoView({ behavior: 'smooth' })
              }
              className="hover:border-primary hover:text-primary bg-card text-muted-foreground rounded-full border px-3 py-1 text-left text-xs transition-colors"
            >
              {i + 1}. {section.heading}
            </button>
          ))}
        </nav>
      )}

      {topic.sections.map((section, i) => (
        <Section key={i} section={section} number={i + 1} romaji={romaji} />
      ))}

      {available > 0 && (
        <div className="border-primary/20 bg-primary/5 flex flex-col gap-3 rounded-2xl border p-5">
          <div className="flex items-center gap-3">
            <span className="bg-primary text-primary-foreground grid size-10 shrink-0 place-items-center rounded-xl">
              <Dumbbell className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold">Practicar este tema</h2>
              <p className="text-muted-foreground text-sm">
                {available} preguntas sobre lo que acabas de leer.
              </p>
            </div>
          </div>
          <PracticeLinks
            levelId={levelId}
            topicId={topic.id}
            available={available}
          />
        </div>
      )}

      <nav className="grid gap-2 sm:grid-cols-2" aria-label="Otros temas">
        {prev ? (
          <TopicLink levelId={levelId} topic={prev} label="Tema anterior" back />
        ) : (
          <span className="hidden sm:block" />
        )}
        {next && (
          <TopicLink levelId={levelId} topic={next} label="Siguiente tema" />
        )}
      </nav>
    </article>
  )
}

function TopicLink({
  levelId,
  topic,
  label,
  back,
}: {
  levelId: string
  topic: Topic
  label: string
  back?: boolean
}) {
  return (
    <Link
      to={`/theory/${levelId}/${topic.id}`}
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
        <span className="text-muted-foreground block text-xs">{label}</span>
        <span className="font-medium break-words">{topic.title}</span>
      </span>
    </Link>
  )
}

function QuizRun({
  levelId,
  questions,
  topicTitles,
  exitTo,
  onRestart,
}: {
  levelId: string
  questions: Question[]
  /** Topic id → title, shown under each question. */
  topicTitles: Record<string, string>
  exitTo: string
  onRestart: () => void
}) {
  const [results, setResults] = useState<boolean[]>([])
  const [romaji, toggleRomaji] = useRomaji()
  const total = questions.length
  const index = results.length

  if (index >= total) {
    const right = results.filter(Boolean).length
    const missed = questions.filter((_, i) => !results[i])
    return (
      <div className="flex flex-col gap-6">
        <div className="bg-card flex flex-col items-center gap-3 rounded-2xl border p-6 text-center shadow-sm">
          <p className="text-muted-foreground text-sm">Resultado</p>
          <p className="text-highlight text-5xl font-bold tabular-nums">
            {right}
            <span className="text-muted-foreground text-2xl">/{total}</span>
          </p>
          <Progress value={(right / total) * 100} className="max-w-xs" />
          <p className="text-muted-foreground text-sm">
            {missed.length === 0
              ? '¡Todas correctas!'
              : right / total >= 0.7
                ? '¡Buen trabajo! Repasa las que fallaste.'
                : 'Sigue practicando: revisa la teoría de las que fallaste.'}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onRestart}>
            <RotateCcw className="size-4" />
            Otra ronda
          </Button>
          <Button asChild variant="outline">
            <Link to={exitTo}>Volver a la teoría</Link>
          </Button>
        </div>
        {missed.length > 0 && (
          <div className="flex flex-col gap-2">
            <h2 className="font-semibold">Para repasar</h2>
            <ul className="flex flex-col gap-2">
              {missed.map((q) => (
                <li key={q.id} className="rounded-lg border p-3">
                  <p className={cn('text-sm break-words', romaji && 'leading-loose')}>
                    <Jp text={q.prompt} romaji={romaji} />
                  </p>
                  <p className="flex items-start gap-1.5 font-medium break-words">
                    <Check className="mt-1 size-4 shrink-0 text-success" />
                    <span className={cn('min-w-0', romaji && 'leading-loose')}>
                      <Jp text={answerText(q)} romaji={romaji} />
                    </span>
                  </p>
                  {q.explain && (
                    <p className="text-muted-foreground text-sm break-words">
                      <Jp text={q.explain} romaji={romaji} />
                    </p>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    )
  }

  const question = questions[index]
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-3">
        <div className="flex-1">
          <Progress value={(index / total) * 100} />
        </div>
        <span className="text-muted-foreground text-sm tabular-nums">
          {index + 1}/{total}
        </span>
        <Switch
          checked={romaji}
          onCheckedChange={toggleRomaji}
          className="text-muted-foreground text-xs"
        >
          Rōmaji
        </Switch>
        <Button asChild variant="ghost" size="icon" aria-label="Salir">
          <Link to={exitTo}>
            <X className="size-4" />
          </Link>
        </Button>
      </div>
      <TheoryQuestion
        key={question.id}
        question={question}
        topicTitle={topicTitles[question.topic]}
        romaji={romaji}
        onNext={(correct) => {
          markSeen(levelId, question.id)
          setResults((r) => [...r, correct])
        }}
      />
    </div>
  )
}

/** Picks the questions once per round; QuizRun keeps them for the whole run. */
function QuizRound({
  levelId,
  level,
  topicId,
  count,
}: {
  levelId: string
  level: LevelData
  topicId: string | null
  count: number
}) {
  const [round, setRound] = useState(0)
  const [questions, setQuestions] = useState(() => pick())
  function pick() {
    const pool = topicId
      ? level.questions.filter((q) => q.topic === topicId)
      : level.questions
    return pickQuestions(levelId, pool, count)
  }
  const exitTo = topicId
    ? `/theory/${levelId}/${topicId}`
    : `/theory/${levelId}`

  if (questions.length === 0)
    return (
      <div className="flex flex-col items-start gap-4">
        <Back to={exitTo} label="Volver" />
        <p className="text-muted-foreground text-sm">
          Todavía no hay preguntas para este tema.
        </p>
      </div>
    )

  return (
    <QuizRun
      key={round}
      levelId={levelId}
      questions={questions}
      topicTitles={Object.fromEntries(
        level.topics.map((t) => [t.id, t.title])
      )}
      exitTo={exitTo}
      onRestart={() => {
        setQuestions(pick())
        setRound((r) => r + 1)
      }}
    />
  )
}

export function TheoryQuiz() {
  const { levelId = '' } = useParams()
  const [params] = useSearchParams()
  const { level, loading } = useTheoryLevel(levelId)
  if (!level) return <Missing loading={loading} to={`/theory/${levelId}`} />

  const count = Math.max(1, Number(params.get('n')) || SIZES[0])
  return (
    <QuizRound
      levelId={levelId}
      level={level}
      topicId={params.get('topic')}
      count={count}
    />
  )
}
