import { useState } from 'react'
import {
  ArrowRight,
  Check,
  Languages,
  ListChecks,
  PenLine,
  Volume2,
  X,
} from 'lucide-react'

import {
  answerText,
  BLANK,
  shuffle,
  type ChoiceQuestion,
  type FillQuestion,
  type Question,
  type TranslateQuestion,
} from '@/data/theory'
import { matchesAnswer } from '@/lib/kana'
import Jp from '@/components/Jp'
import { toKana, type Aid } from '@/lib/furigana'
import { canSpeak, speak } from '@/lib/speech'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

const TYPES = {
  choice: { label: 'Selección simple', icon: ListChecks },
  fill: { label: 'Completa la oración', icon: PenLine },
  'es-jp': { label: 'Traduce al japonés', icon: Languages },
  'jp-es': { label: 'Traduce al español', icon: Languages },
}

const RIGHT = 'border-success bg-success/10'
const WRONG = 'border-destructive bg-destructive/10'

type OnResult = (correct: boolean) => void

function Choice({
  q,
  aid,
  known,
  done,
  onResult,
}: {
  q: ChoiceQuestion
  aid: Aid
  known?: Set<string>
  done: boolean
  onResult: OnResult
}) {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <div className="flex flex-col gap-2">
      {q.options.map((opt, i) => {
        const right = done && i === q.answer
        const wrong = done && i === picked && i !== q.answer
        return (
          <button
            key={i}
            type="button"
            disabled={done}
            onClick={() => {
              setPicked(i)
              onResult(i === q.answer)
            }}
            className={cn(
              'bg-card flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-base transition-colors',
              !done && 'hover:border-primary hover:bg-primary/5',
              done && !right && !wrong && 'opacity-60',
              right && RIGHT,
              wrong && WRONG
            )}
          >
            <span
              className={cn(
                'bg-secondary text-muted-foreground grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold',
                right && 'bg-success text-success-foreground',
                wrong && 'bg-destructive text-destructive-foreground'
              )}
            >
              {right ? (
                <Check className="size-4" />
              ) : wrong ? (
                <X className="size-4" />
              ) : (
                String.fromCharCode(65 + i)
              )}
            </span>
            <span className={cn('min-w-0 break-words', aid !== 'none' && 'leading-loose')}>
              <Jp text={opt} aid={aid} known={known} />
            </span>
          </button>
        )
      })}
    </div>
  )
}

function Fill({
  q,
  value,
  setValue,
  done,
  correct,
  onResult,
}: {
  q: FillQuestion
  value: string
  setValue: (v: string) => void
  done: boolean
  correct: boolean
  onResult: OnResult
}) {
  const check = () => {
    if (done || !value.trim()) return
    onResult(matchesAnswer(value, q.answers))
  }
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault()
        check()
      }}
    >
      <input
        autoFocus
        lang="ja"
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="off"
        spellCheck={false}
        value={value}
        disabled={done}
        onChange={(e) => setValue(e.target.value)}
        placeholder={
          q.hint
            ? `Kana o rōmaji (${q.hint})`
            : 'Escribe en kana o rōmaji…'
        }
        aria-label="Lo que falta en la oración"
        className={cn(
          'border-input bg-background h-12 w-full rounded-xl border px-4 text-center text-xl outline-none placeholder:text-sm focus-visible:ring-[3px] focus-visible:ring-ring/50',
          done && (correct ? RIGHT : WRONG)
        )}
      />
      {!done && (
        <Button type="submit" size="lg" disabled={!value.trim()}>
          <Check className="size-4" />
          Comprobar
        </Button>
      )}
    </form>
  )
}

const TILE =
  'rounded-lg border bg-card px-3 py-2 text-base shadow-xs transition-all'

function Translate({
  q,
  aid,
  known,
  done,
  correct,
  onResult,
}: {
  q: TranslateQuestion
  aid: Aid
  known?: Set<string>
  done: boolean
  correct: boolean
  onResult: OnResult
}) {
  // Tiles are addressed by index because the same word can appear twice.
  const [tiles] = useState(() => shuffle([...q.answer, ...q.distractors]))
  const [chosen, setChosen] = useState<number[]>([])
  const lang = q.direction === 'es-jp' ? 'ja' : 'es'

  const check = () => {
    const built = chosen.map((i) => tiles[i]).join('\n')
    onResult([q.answer, ...(q.alts ?? [])].some((a) => a.join('\n') === built))
  }

  return (
    <div className="flex flex-col gap-4">
      <div
        lang={lang}
        aria-label="Tu respuesta"
        className={cn(
          'bg-muted/40 flex min-h-16 flex-wrap items-center gap-2 rounded-xl border-2 border-dashed p-3',
          done && (correct ? RIGHT : WRONG)
        )}
      >
        {chosen.length === 0 && (
          <span className="text-muted-foreground px-1 text-sm">
            Toca las palabras en orden
          </span>
        )}
        {chosen.map((i) => (
          <button
            key={i}
            type="button"
            disabled={done}
            onClick={() => setChosen((c) => c.filter((x) => x !== i))}
            className={cn(TILE, 'border-primary/40 font-medium')}
          >
            <Jp text={tiles[i]} aid={aid} known={known} />
          </button>
        ))}
      </div>
      <div lang={lang} className="flex flex-wrap justify-center gap-2">
        {tiles.map((tile, i) => {
          const used = chosen.includes(i)
          return (
            <button
              key={i}
              type="button"
              disabled={done || used}
              onClick={() => setChosen((c) => [...c, i])}
              className={cn(
                TILE,
                used
                  ? 'bg-muted shadow-none'
                  : 'hover:border-primary hover:bg-primary/5 active:translate-y-px'
              )}
            >
              {/* A used tile keeps its size but hides its text, furigana included. */}
              <span className={used ? 'opacity-0' : undefined}>
                <Jp text={tile} aid={aid} known={known} />
              </span>
            </button>
          )
        })}
      </div>
      {!done && (
        <Button size="lg" disabled={chosen.length === 0} onClick={check}>
          <Check className="size-4" />
          Comprobar
        </Button>
      )}
    </div>
  )
}

/** The fill sentence, with what the learner typed shown inside the blank. */
function FillSentence({
  q,
  value,
  aid,
  known,
}: {
  q: FillQuestion
  value: string
  aid: Aid
  known?: Set<string>
}) {
  const [before, after] = q.prompt.split(BLANK)
  return (
    <p lang="ja" className="text-2xl leading-loose font-semibold break-words">
      <Jp text={before} aid={aid} known={known} />
      <span
        className={cn(
          'border-primary mx-1 inline-block min-w-12 border-b-2 px-1 text-center',
          value ? 'text-primary' : 'text-muted-foreground/50'
        )}
      >
        {value || '？'}
      </span>
      <Jp text={after} aid={aid} known={known} />
    </p>
  )
}

export default function TheoryQuestion({
  question: q,
  topicTitle,
  aid,
  known,
  onNext,
}: {
  question: Question
  topicTitle?: string
  aid: Aid
  known?: Set<string>
  onNext: (correct: boolean) => void
}) {
  const [correct, setCorrect] = useState<boolean | null>(null)
  const [fillValue, setFillValue] = useState('')
  const done = correct !== null
  const type = TYPES[q.type === 'translate' ? q.direction : q.type]
  const jpPrompt =
    q.type === 'fill' || (q.type === 'translate' && q.direction === 'jp-es')

  return (
    <div className="flex flex-col gap-5">
      <div className="bg-card text-card-foreground relative flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border p-5 text-center shadow-sm">
        <span className="bg-highlight/10 text-highlight inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <type.icon className="size-3.5" />
          {type.label}
        </span>
        {q.type === 'fill' ? (
          <FillSentence q={q} value={fillValue} aid={aid}
          known={known} />
        ) : (
          <p
            lang={jpPrompt ? 'ja' : undefined}
            className={cn(
              'font-semibold break-words',
              jpPrompt ? 'text-2xl' : 'text-xl',
              aid !== 'none' ? 'leading-loose' : 'leading-relaxed'
            )}
          >
            <Jp text={q.prompt} aid={aid} known={known} />
          </p>
        )}
        {q.type === 'fill' && (
          <p className="text-muted-foreground text-sm">{q.es}</p>
        )}
        {topicTitle && (
          <p className="text-muted-foreground/80 text-xs">
            {/* A reading's title may carry kanji markup; no aid at this size. */}
            <Jp text={topicTitle} aid="none" />
          </p>
        )}
        {jpPrompt && canSpeak && q.type !== 'fill' && (
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground absolute top-2 right-2"
            aria-label="Escuchar la oración"
            onClick={() => speak(toKana(q.prompt).replace(/\s/g, ''))}
          >
            <Volume2 className="size-4" />
          </Button>
        )}
      </div>

      {q.type === 'choice' ? (
        <Choice q={q} aid={aid}
          known={known} done={done} onResult={setCorrect} />
      ) : q.type === 'fill' ? (
        <Fill
          q={q}
          value={fillValue}
          setValue={setFillValue}
          done={done}
          correct={!!correct}
          onResult={setCorrect}
        />
      ) : (
        <Translate
          q={q}
          aid={aid}
          known={known}
          done={done}
          correct={!!correct}
          onResult={setCorrect}
        />
      )}

      {done && (
        <div className="flex flex-col gap-3" role="status">
          <div
            className={cn(
              'flex gap-3 rounded-xl border p-4',
              correct ? RIGHT : WRONG
            )}
          >
            <span
              className={cn(
                'grid size-8 shrink-0 place-items-center rounded-full',
                correct
                  ? 'bg-success text-success-foreground'
                  : 'bg-destructive text-destructive-foreground'
              )}
            >
              {correct ? <Check className="size-4" /> : <X className="size-4" />}
            </span>
            <div className="min-w-0">
              <p className="font-semibold">
                {correct ? '¡Correcto!' : 'Respuesta correcta'}
              </p>
              {!correct && (
                <p className={cn('text-lg break-words', aid !== 'none' && 'leading-loose')}>
                  <Jp text={answerText(q)} aid={aid} known={known} />
                </p>
              )}
              {q.explain && (
                <p className="text-muted-foreground mt-1 text-sm break-words">
                  <Jp text={q.explain} aid={aid} known={known} />
                </p>
              )}
            </div>
          </div>
          <Button autoFocus size="lg" onClick={() => onNext(!!correct)}>
            Siguiente
            <ArrowRight className="size-4" />
          </Button>
        </div>
      )}
    </div>
  )
}
