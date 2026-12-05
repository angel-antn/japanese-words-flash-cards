// Japanese text with reading markup: a kanji word is written {漢字|かんじ}.
// Text without markup (the theory, which is kana only) parses just the same.

/** What is drawn above the text to help reading it. */
export type Aid = 'furigana' | 'romaji' | 'none'

export type Part = { text: string; reading?: string }
/** A run is a word with its particle: kana and kanji parts with no space between. */
export type Token = { run: Part[] } | { plain: string }

const KANA = 'ぁ-ゖァ-ヺー'
const TOKEN = new RegExp(
  `\\{([^{}|]+)\\|([^{}|]+)\\}|([${KANA}]+)|([^{${KANA}]+|\\{)`,
  'g'
)

export function parseJp(text: string): Token[] {
  const tokens: Token[] = []
  for (const m of text.matchAll(TOKEN)) {
    const part: Part | null = m[1]
      ? { text: m[1], reading: m[2] }
      : m[3]
        ? { text: m[3] }
        : null
    if (!part) {
      tokens.push({ plain: m[4] })
      continue
    }
    const last = tokens[tokens.length - 1]
    if (last && 'run' in last) last.run.push(part)
    else tokens.push({ run: [part] })
  }
  return tokens
}

/** The text as it is read aloud: every kanji word replaced by its reading. */
export function toKana(text: string): string {
  return text.replace(/\{[^{}|]+\|([^{}|]+)\}/g, '$1')
}

/** The kanji characters of a string. */
export function kanjiOf(text: string): string[] {
  return text.match(/[一-鿿々]/g) ?? []
}
