/** Katakana → hiragana (fixed code-point offset), drop spaces. */
export function normalizeKana(s: string) {
  return s
    .trim()
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .replace(/[\s\u3000]/g, '')
}
