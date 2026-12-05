import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, RotateCcw, X } from 'lucide-react'

import { answerText, markSeen, type Question } from '@/data/theory'
import TheoryQuestion from '@/components/TheoryQuestion'
import Jp from '@/components/Jp'
import { useRomaji } from '@/lib/useRomaji'
import { useReadingAid } from '@/lib/useReadingAid'
import type { Aid } from '@/lib/furigana'
import AidPicker from '@/components/AidPicker'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'

/**
 * One run through a fixed list of questions, then the result with what was
 * missed. Used by the theory quiz and by the questions of a reading.
 */
export default function QuizRun({
  scope,
  questions,
  subtitleOf,
  exitTo,
  exitLabel,
  onRestart,
  onFinish,
  known,
}: {
  /** Groups the "seen" counts: a theory level id or a reading scope. */
  scope: string
  questions: Question[]
  /** Small line under each question, e.g. the title of its topic. */
  subtitleOf?: (q: Question) => string | undefined
  exitTo: string
  exitLabel: string
  onRestart: () => void
  onFinish?: (right: number, total: number) => void
  /**
   * Given by the readings, whose questions have kanji: the aid is then chosen
   * among furigana, rōmaji and none, and furigana can skip these known kanji.
   */
  known?: Set<string>
}) {
  const [results, setResults] = useState<boolean[]>([])
  const [romaji, toggleRomaji] = useRomaji()
  const reading = useReadingAid()
  const withKanji = known !== undefined
  const aid: Aid = withKanji ? reading.aid : romaji ? 'romaji' : 'none'
  const skip = withKanji && reading.hideKnown ? known : undefined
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
                : 'Sigue practicando: repasa las que fallaste.'}
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={onRestart}>
            <RotateCcw className="size-4" />
            Otra ronda
          </Button>
          <Button asChild variant="outline">
            <Link to={exitTo}>{exitLabel}</Link>
          </Button>
        </div>
        {missed.length > 0 && (
          <div className="flex flex-col gap-2">
            <h2 className="font-semibold">Para repasar</h2>
            <ul className="flex flex-col gap-2">
              {missed.map((q) => (
                <li key={q.id} className="rounded-lg border p-3">
                  <p
                    className={cn(
                      'text-sm break-words',
                      aid !== 'none' && 'leading-loose'
                    )}
                  >
                    <Jp text={q.prompt} aid={aid} known={skip} />
                  </p>
                  <p className="flex items-start gap-1.5 font-medium break-words">
                    <Check className="text-success mt-1 size-4 shrink-0" />
                    <span className={cn('min-w-0', aid !== 'none' && 'leading-loose')}>
                      <Jp text={answerText(q)} aid={aid} known={skip} />
                    </span>
                  </p>
                  {q.explain && (
                    <p className="text-muted-foreground text-sm break-words">
                      <Jp text={q.explain} aid={aid} known={skip} />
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
        {withKanji ? (
          <AidPicker aid={reading.aid} setAid={reading.setAid} />
        ) : (
          <Switch
            checked={romaji}
            onCheckedChange={toggleRomaji}
            className="text-muted-foreground text-xs"
          >
            Rōmaji
          </Switch>
        )}
        <Button asChild variant="ghost" size="icon" aria-label="Salir">
          <Link to={exitTo}>
            <X className="size-4" />
          </Link>
        </Button>
      </div>
      <TheoryQuestion
        key={question.id}
        question={question}
        topicTitle={subtitleOf?.(question)}
        aid={aid}
        known={skip}
        onNext={(correct) => {
          markSeen(scope, question.id)
          const next = [...results, correct]
          setResults(next)
          if (next.length === total)
            onFinish?.(next.filter(Boolean).length, total)
        }}
      />
    </div>
  )
}
