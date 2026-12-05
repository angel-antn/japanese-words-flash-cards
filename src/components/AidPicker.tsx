import type { Aid } from '@/lib/furigana'
import { cn } from '@/lib/utils'

const OPTIONS: { value: Aid; label: string }[] = [
  { value: 'furigana', label: 'Furigana' },
  { value: 'romaji', label: 'Rōmaji' },
  { value: 'none', label: 'Nada' },
]

/** Three-way choice of the reading aid shown above the Japanese text. */
export default function AidPicker({
  aid,
  setAid,
  className,
}: {
  aid: Aid
  setAid: (aid: Aid) => void
  className?: string
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Ayuda de lectura"
      className={cn('bg-muted inline-flex rounded-lg p-0.5 text-xs', className)}
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={aid === o.value}
          onClick={() => setAid(o.value)}
          className={cn(
            'focus-visible:ring-ring/50 rounded-md px-2.5 py-1 font-medium transition-colors outline-none focus-visible:ring-[3px]',
            aid === o.value
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}
