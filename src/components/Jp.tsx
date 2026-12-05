import { KANA_RUN, toRomaji } from '@/lib/romaji'

/**
 * Text that may contain Japanese. With `romaji` on, every run of kana gets its
 * reading above it, so the rest of the text (Spanish, symbols) is untouched.
 */
export default function Jp({ text, romaji }: { text: string; romaji: boolean }) {
  if (!romaji) return <>{text}</>
  return (
    <>
      {text.split(KANA_RUN).map((part, i) =>
        i % 2 === 1 ? (
          <ruby
            key={i}
            // Keep a word and its reading on one line, unless it is so long
            // that it would not fit a narrow screen or table cell.
            className={part.length <= 8 ? 'whitespace-nowrap' : undefined}
          >
            {part}
            <rt
              className="text-muted-foreground font-normal tracking-normal select-none"
              // Scales with the text but never drops below a readable size.
              style={{ fontSize: 'max(11px, 0.6em)' }}
            >
              {toRomaji(part)}
            </rt>
          </ruby>
        ) : (
          part
        )
      )}
    </>
  )
}
