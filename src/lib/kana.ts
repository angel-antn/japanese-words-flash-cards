import { typedRomajiForms } from '@/lib/romaji'

/** Katakana → hiragana (fixed code-point offset), drop spaces. */
export function normalizeKana(s: string) {
  return s
    .trim()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s\u3000]/g, '')
}

/**
 * Whether what the learner typed matches one of the accepted answers. Kana is
 * compared as kana (katakana and spaces ignored); beginners without a Japanese
 * keyboard can type the same answer in rōmaji.
 */
export function matchesAnswer(typed: string, answers: string[]): boolean {
  const kana = normalizeKana(typed)
  const latin = typed.toLowerCase().replace(/[\s'’-]/g, '')
  return answers.some(
    (a) =>
      normalizeKana(a) === kana ||
      (latin !== '' && typedRomajiForms(normalizeKana(a)).includes(latin))
  )
}
