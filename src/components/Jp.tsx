import { kanjiOf, parseJp, type Aid } from '@/lib/furigana'
import { toRomaji } from '@/lib/romaji'

const RT = 'text-muted-foreground font-normal tracking-normal select-none'
// Scales with the text but never drops below a readable size.
const RT_SIZE = { fontSize: 'max(11px, 0.6em)' }

/**
 * Text that may contain Japanese, with a reading aid above it:
 * - `romaji`: every word (kana or kanji) gets its rōmaji;
 * - `furigana`: every kanji word gets its reading in kana, except those made
 *   only of kanji in `known`, which the learner is expected to read alone;
 * - `none`: the text as written.
 * The rest of the text (Spanish, symbols) is untouched. `romaji` is the
 * on/off form used where there is no kanji.
 */
export default function Jp({
  text,
  romaji,
  aid = romaji ? 'romaji' : 'none',
  known,
}: {
  text: string
  romaji?: boolean
  aid?: Aid
  known?: Set<string>
}) {
  const tokens = parseJp(text)
  return (
    <>
      {tokens.map((token, i) => {
        if ('plain' in token) return token.plain
        const shown = token.run.map((p) => p.text).join('')
        if (aid === 'romaji') {
          const kana = token.run.map((p) => p.reading ?? p.text).join('')
          return (
            <ruby
              key={i}
              // Keep a word and its reading on one line, unless it is so long
              // that it would not fit a narrow screen or table cell.
              className={shown.length <= 8 ? 'whitespace-nowrap' : undefined}
            >
              {shown}
              <rt className={RT} style={RT_SIZE}>
                {toRomaji(kana)}
              </rt>
            </ruby>
          )
        }
        const parts = token.run.map((p, j) =>
          aid === 'furigana' &&
          p.reading &&
          !(known && kanjiOf(p.text).every((k) => known.has(k))) ? (
            <ruby key={j}>
              {p.text}
              <rt className={RT} style={RT_SIZE}>
                {p.reading}
              </rt>
            </ruby>
          ) : (
            p.text
          )
        )
        // A word and its particle stay on one line, unless very long.
        return (
          <span
            key={i}
            className={shown.length <= 10 ? 'whitespace-nowrap' : undefined}
          >
            {parts}
          </span>
        )
      })}
    </>
  )
}
