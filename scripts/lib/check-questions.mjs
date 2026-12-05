// Checks shared by the theory and the readings validators: a question must be
// renderable by the quiz and must not mislead (blank count, tiles, languages).
export const KANJI = /[一-鿿]/
export const LATIN = /[A-Za-z]/
export const KANA = /[぀-ヿ]/
export const BLANK = '＿＿'

// Reading markup: a kanji word is written {漢字|かんじ}.
const MARKUP = /\{([^{}|]+)\|([^{}|]+)\}/g
/** The text with every marked-up word removed, to look at what is left. */
export const unmarked = (s) => s.replace(MARKUP, '')
/** Problems of the markup itself in a string, as a list of messages. */
export function markupProblems(s) {
  const out = []
  for (const [, kanji, reading] of s.matchAll(MARKUP)) {
    if (!KANJI.test(kanji)) out.push(`"${kanji}" is marked up but has no kanji`)
    if (!/^[\u3041-\u3096ー]+$/.test(reading)) out.push(`reading "${reading}" of ${kanji} is not hiragana`)
  }
  const rest = unmarked(s)
  if (/[{}|]/.test(rest)) out.push(`stray brace or bar in "${s}"`)
  if (KANJI.test(rest)) out.push(`kanji without a reading in "${s}"`)
  return out
}

const sameTiles = (a, b) => [...a].sort().join('\n') === [...b].sort().join('\n')

/** Reads a level from a file path or a gist URL (page or raw). */
export async function load(src) {
  const { readFileSync } = await import('node:fs')
  const text = /^https?:/.test(src)
    ? await (await fetch(src.replace(/^(https:\/\/gist\.github\.com\/[^/]+\/[0-9a-f]+)\/?$/, '$1/raw'))).text()
    : readFileSync(src, 'utf8')
  return JSON.parse(text)
}

/**
 * Validates `questions`, calling bad(where, message) for each problem.
 * - groups: ids a question's `topic` may name
 * - kanjiGroups: groups where kanji is allowed
 * - minOptions: fewest options of a choice question (2 allows true/false)
 * - markup: kanji is allowed everywhere, as long as it is written {漢字|かんじ}
 */
export function checkQuestions(questions, { groups, kanjiGroups = new Set(), minOptions = 4, markup = false }, bad) {
  const ids = new Set()
  for (const q of questions) {
    const at = `question ${q.id}`
    if (ids.has(q.id)) bad(at, 'duplicate id')
    ids.add(q.id)
    if (!groups.has(q.topic)) bad(at, `unknown group "${q.topic}"`)
    if (markup) {
      const japanese = [q.prompt, ...(q.options ?? []), ...(q.direction === 'es-jp' ? [...(q.answer ?? []), ...(q.alts ?? []).flat(), ...(q.distractors ?? [])] : [])]
      for (const text of japanese) for (const problem of markupProblems(String(text))) bad(at, problem)
    } else if (!kanjiGroups.has(q.topic) && KANJI.test(JSON.stringify(q))) bad(at, 'contains kanji')
    if (typeof q.prompt !== 'string' || !q.prompt) bad(at, 'missing prompt')
    if (q.type === 'choice') {
      const n = q.options?.length ?? 0
      if (n < minOptions || n > 4 || new Set(q.options).size !== n) bad(at, `needs ${minOptions} to 4 distinct options`)
      if (typeof q.options?.[q.answer] !== 'string') bad(at, 'answer is not an option index')
    } else if (q.type === 'fill') {
      if (q.prompt.split(BLANK).length !== 2) bad(at, `needs exactly one ${BLANK}`)
      if (!q.es) bad(at, 'missing translation')
      if (!q.answers?.length || q.answers.some((a) => !KANA.test(a) || /[\s　。、]/.test(a))) bad(at, 'answers must be kana without spaces or punctuation')
    } else if (q.type === 'translate') {
      const jp = q.direction === 'es-jp'
      if (!jp && q.direction !== 'jp-es') bad(at, `direction "${q.direction}"`)
      if (!(q.answer?.length >= 2)) bad(at, 'answer needs at least 2 tiles')
      if (!q.distractors?.length) bad(at, 'needs distractors')
      for (const alt of q.alts ?? []) if (!sameTiles(alt, q.answer)) bad(at, 'an alt uses different tiles than the answer')
      if (q.distractors?.some((d) => q.answer.includes(d))) bad(at, 'a distractor equals an answer tile')
      const tiles = [...(q.answer ?? []), ...(q.distractors ?? [])]
      if (jp ? tiles.some((x) => LATIN.test(unmarked(x)) || /[。、]/.test(x)) : tiles.some((x) => KANA.test(x))) bad(at, 'tiles are in the wrong language or carry punctuation')
    } else bad(at, `unknown type "${q.type}"`)
  }
}
