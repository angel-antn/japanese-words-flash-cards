import { useEffect, useState } from 'react'

import type { LevelMeta } from './types'
import { THEORY_URL } from './manifest'
import { loadCached, readCache, toRawGistUrl } from './remote'

export type TheorySection = {
  heading: string
  text: string[]
  pattern?: string
  table?: { head: string[]; rows: string[][] }
  examples?: { jp: string; es: string }[]
}

export type Topic = {
  id: string
  title: string
  summary: string
  sections: TheorySection[]
  /** Set on a topic about kanji itself; elsewhere Japanese is kana only. */
  allowKanji?: boolean
}

type QuestionBase = { id: number; topic: string; explain?: string }

export type ChoiceQuestion = QuestionBase & {
  type: 'choice'
  prompt: string
  options: string[]
  answer: number
}

export type FillQuestion = QuestionBase & {
  type: 'fill'
  /** Japanese sentence with the blank written as ＿＿. */
  prompt: string
  es: string
  hint?: string
  answers: string[]
}

export type TranslateQuestion = QuestionBase & {
  type: 'translate'
  direction: 'es-jp' | 'jp-es'
  prompt: string
  /** Tiles in the correct order. */
  answer: string[]
  /** Other orders of the same tiles that are also correct. */
  alts?: string[][]
  distractors: string[]
}

export type Question = ChoiceQuestion | FillQuestion | TranslateQuestion

export type TheoryLevel = { topics: Topic[]; questions: Question[] }

export const BLANK = '＿＿'

/** The right answer as text, for the feedback and the end-of-quiz review. */
export function answerText(q: Question): string {
  if (q.type === 'choice') return q.options[q.answer]
  if (q.type === 'fill') return q.prompt.replace(BLANK, q.answers[0])
  return q.answer.join(' ')
}

const isStrings = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((x) => typeof x === 'string')

/** Drops questions the quiz could not render, so bad data never crashes it. */
export function validQuestion(q: Question): boolean {
  if (!q || typeof q.prompt !== 'string' || typeof q.topic !== 'string')
    return false
  if (q.type === 'choice')
    return isStrings(q.options) && typeof q.options[q.answer] === 'string'
  if (q.type === 'fill')
    return isStrings(q.answers) && q.answers.length > 0 && q.prompt.includes(BLANK)
  if (q.type === 'translate')
    return isStrings(q.answer) && q.answer.length > 0 && isStrings(q.distractors)
  return false
}

function validateLevel(data: unknown): TheoryLevel | null {
  const d = data as TheoryLevel | null
  if (!d || !Array.isArray(d.topics) || !Array.isArray(d.questions)) return null
  return {
    topics: d.topics.filter(
      (t) => t && typeof t.id === 'string' && Array.isArray(t.sections)
    ),
    questions: d.questions.filter(validQuestion),
  }
}

export function validateIndex(data: unknown): LevelMeta[] | null {
  if (!Array.isArray(data)) return null
  return data.filter(
    (l) => l && typeof l.id === 'string' && typeof l.url === 'string'
  )
}

/** Cached value first, then the network one. `loading` ends after the fetch. */
export function useRemote<T>(
  url: string | undefined,
  validate: (data: unknown) => T | null
) {
  const [state, setState] = useState<{ url?: string; data: T | null }>(() => ({
    url,
    data: url ? validateCached(url, validate) : null,
  }))
  const [loadedUrl, setLoadedUrl] = useState<string | undefined>()

  useEffect(() => {
    if (!url) return
    let alive = true
    loadCached(url, validate).then((data) => {
      if (!alive) return
      setState({ url, data })
      setLoadedUrl(url)
    })
    return () => {
      alive = false
    }
  }, [url, validate])

  const data = state.url === url ? state.data : null
  return { data, loading: !!url && loadedUrl !== url }
}

function validateCached<T>(url: string, validate: (d: unknown) => T | null) {
  const cached = readCache<unknown>(toRawGistUrl(url))
  return cached === null ? null : validate(cached)
}

export function useTheoryLevels() {
  return useRemote(THEORY_URL, validateIndex)
}

/** A theory level's meta plus its topics and questions. */
export function useTheoryLevel(levelId: string) {
  const index = useTheoryLevels()
  const meta = index.data?.find((l) => l.id === levelId)
  const level = useRemote(meta?.url || undefined, validateLevel)
  return {
    meta,
    level: level.data,
    loading: index.loading || level.loading,
  }
}

// ---- Practice history: how often each question was shown, so a new quiz
// ---- favors the ones seen least.

const SEEN_KEY = 'jf.theory'

export function readSeen(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

export function markSeen(levelId: string, questionId: number) {
  try {
    const seen = readSeen()
    const key = `${levelId}:${questionId}`
    seen[key] = (seen[key] ?? 0) + 1
    localStorage.setItem(SEEN_KEY, JSON.stringify(seen))
  } catch {
    /* ignore quota errors */
  }
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Picks `count` questions at random, least-seen first. */
export function pickQuestions(
  levelId: string,
  pool: Question[],
  count: number
): Question[] {
  const seen = readSeen()
  const times = (q: Question) => seen[`${levelId}:${q.id}`] ?? 0
  return shuffle(
    shuffle(pool)
      .sort((a, b) => times(a) - times(b))
      .slice(0, count)
  )
}
