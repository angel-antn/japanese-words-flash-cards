import { useEffect, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  BookOpen,
  BookOpenText,
  ChevronRight,
  Flame,
  Languages,
  Layers,
  Loader2,
  RotateCcw,
  Trophy,
} from 'lucide-react'

import type { LevelMeta } from '@/data/types'
import { readCache, toRawGistUrl } from '@/data/remote'
import { useTheoryLevels, type TheoryLevel } from '@/data/theory'
import {
  readScores,
  useReadingLevels,
  type ReadingLevel,
} from '@/data/readings'
import { useFlashcards } from '@/context/FlashcardsContext'
import { isDue } from '@/lib/srs'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { cn } from '@/lib/utils'

/** Big character shown on a card when its entry has no `glyph` of its own. */
const GLYPH = { deck: '語', kanji: '漢', reading: '読', theory: '文' }

export default function LevelList() {
  const {
    levels,
    levelsLoading,
    reloadLevels,
    getWords,
    getSelectedIds,
    statOf,
    masteredCount,
    streak,
    ensureWords,
  } = useFlashcards()

  // Counts on the cards come from each deck's words: fetch them all here, so a
  // new or edited deck shows its real numbers without being opened first.
  useEffect(() => {
    for (const level of levels) if (level.url) ensureWords(level.id)
  }, [levels, ensureWords])

  const theory = useTheoryLevels()
  const readings = useReadingLevels()
  const decks = levels.filter((l) => l.kind !== 'kanji')
  const kanji = levels.filter((l) => l.kind === 'kanji')

  const dueOf = (level: LevelMeta) =>
    getSelectedIds(level.id).filter((id) => isDue(statOf(level.id, id))).length
  const totalDue = levels.reduce((n, l) => n + dueOf(l), 0)
  const totalMastered = levels.reduce((n, l) => n + masteredCount(l.id), 0)

  return (
    <div className="flex flex-col gap-8">
      {/* Hero: the two brand colors together, with the numbers of the day. */}
      <div className="from-primary to-highlight text-primary-foreground relative overflow-hidden rounded-3xl bg-linear-to-br p-6 shadow-sm sm:p-8">
        <span
          aria-hidden
          lang="ja"
          className="pointer-events-none absolute -right-4 -bottom-10 text-[9rem] leading-none font-black opacity-15 select-none"
        >
          学
        </span>
        <div className="relative flex flex-col gap-5">
          <div>
            <h1 className="flex items-center gap-2 text-2xl font-bold sm:text-3xl">
              Elige qué estudiar
              {levelsLoading && <Loader2 className="size-4 animate-spin" />}
            </h1>
            <p className="text-sm opacity-90">
              Flashcards, kanji, lecturas y teoría para practicar a tu ritmo.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-2 sm:max-w-md">
            <HeroStat
              icon={<Flame />}
              value={streak}
              label={streak === 1 ? 'día seguido' : 'días seguidos'}
            />
            <HeroStat icon={<RotateCcw />} value={totalDue} label="para repasar" />
            <HeroStat icon={<Trophy />} value={totalMastered} label="dominadas" />
          </dl>
        </div>
      </div>

      {!levelsLoading && levels.length === 0 ? (
        <div className="flex flex-col items-center gap-3 py-12 text-center">
          <AlertCircle className="text-destructive size-8" />
          <p className="text-muted-foreground text-sm">
            No se pudieron cargar los niveles. Revisa tu conexión e inténtalo de
            nuevo.
          </p>
          <Button variant="outline" onClick={() => reloadLevels()}>
            <RotateCcw className="size-4" />
            Reintentar
          </Button>
        </div>
      ) : (
        <>
          <Group title="Flashcards" icon={<Layers />}>
            {decks.map((l) => deckCard(l, 'deck'))}
          </Group>
          <Group title="Kanji" icon={<Languages />}>
            {kanji.map((l) => deckCard(l, 'kanji'))}
          </Group>
          <Group title="Lecturas" icon={<BookOpenText />}>
            {(readings.data ?? []).map((level) => {
              // Counts come from the copy saved on the last visit, if any.
              const saved = level.url
                ? readCache<ReadingLevel>(toRawGistUrl(level.url))
                : null
              const scores = readScores()
              const done = saved?.readings.filter(
                (r) => scores[`${level.id}:${r.id}`]
              ).length
              return (
                <StudyCard
                  key={level.id}
                  to={`/reading/${level.id}`}
                  level={level}
                  glyph={level.glyph ?? GLYPH.reading}
                >
                  {saved && (
                    <div className="flex flex-col gap-1.5">
                      <Progress
                        value={((done ?? 0) / saved.readings.length) * 100}
                        className="h-1.5"
                      />
                      <p className="text-muted-foreground text-xs">
                        {saved.readings.length} lecturas · {done} respondidas
                      </p>
                    </div>
                  )}
                </StudyCard>
              )
            })}
          </Group>
          <Group title="Teoría" icon={<BookOpen />}>
            {(theory.data ?? []).map((level) => {
              // Counts come from the copy saved on the last visit, if any.
              const saved = level.url
                ? readCache<TheoryLevel>(toRawGistUrl(level.url))
                : null
              return (
                <StudyCard
                  key={level.id}
                  to={`/theory/${level.id}`}
                  level={level}
                  glyph={level.glyph ?? GLYPH.theory}
                >
                  {saved && (
                    <p className="text-muted-foreground text-xs">
                      {saved.topics.length} temas · {saved.questions.length}{' '}
                      preguntas
                    </p>
                  )}
                </StudyCard>
              )
            })}
          </Group>
        </>
      )}
    </div>
  )

  function deckCard(level: LevelMeta, kind: 'deck' | 'kanji') {
    const unit = kind === 'kanji' ? 'tarjetas' : 'palabras'
    const count = getWords(level.id).length
    const selected = getSelectedIds(level.id).length
    const due = dueOf(level)
    const mastered = masteredCount(level.id)
    return (
      <StudyCard
        key={level.id}
        to={level.url ? `/level/${level.id}` : undefined}
        level={level}
        glyph={level.glyph ?? GLYPH[kind]}
      >
        {count > 0 && (
          <div className="flex flex-col gap-1.5">
            <Progress value={(mastered / count) * 100} className="h-1.5" />
            <p className="text-muted-foreground text-xs">
              {count} {unit} · {mastered} dominadas
            </p>
          </div>
        )}
        {(selected > 0 || due > 0) && (
          <div className="flex flex-wrap gap-1.5">
            {due > 0 && <Badge>{due} para repasar</Badge>}
            {selected > 0 && (
              <Badge variant="outline">{selected} seleccionadas</Badge>
            )}
          </div>
        )}
      </StudyCard>
    )
  }
}

function HeroStat({
  icon,
  value,
  label,
}: {
  icon: ReactNode
  value: number
  label: string
}) {
  return (
    <div className="bg-background/15 flex flex-col gap-0.5 rounded-2xl px-3 py-2.5 backdrop-blur-sm">
      <dd className="flex items-center gap-1.5 text-xl font-bold tabular-nums [&>svg]:size-4">
        {icon}
        {value}
      </dd>
      <dt className="text-xs leading-tight opacity-90">{label}</dt>
    </div>
  )
}

/** A titled grid of cards on the home. Renders nothing when it is empty. */
function Group({
  title,
  icon,
  children,
}: {
  title: string
  icon: ReactNode
  children: ReactNode[]
}) {
  if (children.length === 0) return null
  return (
    <section className="flex flex-col gap-3">
      <h2 className="flex items-center gap-2 text-lg font-semibold">
        <span className="bg-highlight/10 text-highlight grid size-7 place-items-center rounded-lg [&>svg]:size-4">
          {icon}
        </span>
        {title}
        <span className="text-muted-foreground text-sm font-normal">
          {children.length}
        </span>
      </h2>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  )
}

/**
 * One thing to study: a big Japanese character as its emblem, its name and
 * description, and whatever stats the caller passes. No `to` means the entry
 * is announced but not available yet.
 */
function StudyCard({
  to,
  level,
  glyph,
  children,
}: {
  to?: string
  level: LevelMeta
  glyph: string
  children?: ReactNode
}) {
  const body = (
    <div
      className={cn(
        'bg-card relative flex h-full flex-col gap-4 overflow-hidden rounded-2xl border p-5 shadow-xs transition-all',
        to
          ? 'group-hover:border-primary group-hover:-translate-y-0.5 group-hover:shadow-md'
          : 'opacity-60'
      )}
    >
      <div className="flex items-start gap-3">
        <span
          aria-hidden
          lang="ja"
          className="bg-primary/10 text-primary grid size-12 shrink-0 place-items-center rounded-2xl text-2xl font-bold"
        >
          {glyph}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="leading-snug font-semibold break-words">
            {level.name}
          </h3>
          <p className="text-muted-foreground text-sm break-words">
            {level.description}
          </p>
        </div>
        {to ? (
          <ChevronRight className="text-primary size-5 shrink-0 transition-transform group-hover:translate-x-0.5" />
        ) : (
          <Badge variant="outline" className="shrink-0">
            Próximamente
          </Badge>
        )}
      </div>
      {children}
    </div>
  )
  return to ? (
    <Link to={to} className="group">
      {body}
    </Link>
  ) : (
    <div aria-disabled>{body}</div>
  )
}
