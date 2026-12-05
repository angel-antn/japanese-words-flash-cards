import type { ReactNode } from 'react'

import { cn } from '@/lib/utils'

/**
 * On/off switch with its label. The whole row is the button, so the label is
 * part of the tap target.
 */
function Switch({
  checked,
  onCheckedChange,
  children,
  className,
}: {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  children: ReactNode
  className?: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-slot="switch"
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'group focus-visible:ring-ring/50 inline-flex items-center gap-2 rounded-md text-sm font-medium outline-none focus-visible:ring-[3px]',
        className
      )}
    >
      {children}
      <span
        className={cn(
          'relative ml-auto h-5 w-9 shrink-0 rounded-full transition-colors',
          checked ? 'bg-primary' : 'bg-input'
        )}
      >
        <span
          className={cn(
            'bg-background absolute top-0.5 left-0.5 size-4 rounded-full shadow-sm transition-transform',
            checked && 'translate-x-4'
          )}
        />
      </span>
    </button>
  )
}

export { Switch }
