import { READINGS_URL } from './manifest'
import {
  useRemote,
  validateIndex,
  validQuestion,
  type Question,
} from './theory'

export type Sentence = {
  jp: string
  es: string
  /** Speaker, in a dialogue. */
  who?: string
}

export type Reading = {
  id: string
  title: string
  titleEs: string
  tag: string
  paragraphs: Sentence[][]
  vocab: { jp: string; es: string }[]
}

/** A reading's questions carry its id in `topic`. */
export type ReadingLevel = { readings: Reading[]; questions: Question[] }

function validateLevel(data: unknown): ReadingLevel | null {
  const d = data as ReadingLevel | null
  if (!d || !Array.isArray(d.readings) || !Array.isArray(d.questions)) return null
  return {
    readings: d.readings
      .filter(
        (r) =>
          r &&
          typeof r.id === 'string' &&
          typeof r.title === 'string' &&
          Array.isArray(r.paragraphs)
      )
      .map((r) => ({ ...r, vocab: Array.isArray(r.vocab) ? r.vocab : [] })),
    questions: d.questions.filter(validQuestion),
  }
}

export function useReadingLevels() {
  return useRemote(READINGS_URL, validateIndex)
}

/** A reading level's meta plus its readings and questions. */
export function useReadingLevel(levelId: string) {
  const index = useReadingLevels()
  const meta = index.data?.find((l) => l.id === levelId)
  const level = useRemote(meta?.url || undefined, validateLevel)
  return { meta, level: level.data, loading: index.loading || level.loading }
}

/** The scope under which a reading level's questions are counted as seen. */
export const seenScope = (levelId: string) => `reading:${levelId}`

// ---- Best score per reading, kept on the device.

const SCORES_KEY = 'jf.readings'
export type Score = { right: number; total: number }

export function readScores(): Record<string, Score> {
  try {
    return JSON.parse(localStorage.getItem(SCORES_KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

/** Keeps the best result (by share of right answers) of a reading's quiz. */
export function saveScore(levelId: string, readingId: string, score: Score) {
  try {
    const scores = readScores()
    const key = `${levelId}:${readingId}`
    const old = scores[key]
    if (!old || score.right / score.total >= old.right / old.total) {
      scores[key] = score
      localStorage.setItem(SCORES_KEY, JSON.stringify(scores))
    }
  } catch {
    /* ignore quota errors */
  }
}
