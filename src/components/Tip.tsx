import { useRef, useState, type ReactNode } from 'react'

const MAX_WIDTH = 256
const MARGIN = 8

/**
 * Tooltip shown on hover or keyboard focus. Touch has no hover, so there it
 * shows on tap and hides by itself. With no `text` it renders only children.
 */
export default function Tip({
  text,
  children,
}: {
  text?: string
  children: ReactNode
}) {
  const [pos, setPos] = useState<{
    left: number
    top: number
    above: boolean
  } | null>(null)
  const timer = useRef<number | undefined>(undefined)

  if (!text) return <>{children}</>

  const show = (el: HTMLElement, touch: boolean) => {
    const r = el.getBoundingClientRect()
    // Clamp to the viewport so it never causes horizontal scroll on a phone.
    const width = Math.min(MAX_WIDTH, window.innerWidth - MARGIN * 2)
    const above = r.bottom > window.innerHeight - 96
    setPos({
      left: Math.max(
        MARGIN,
        Math.min(r.left, window.innerWidth - width - MARGIN)
      ),
      top: above ? r.top - 6 : r.bottom + 6,
      above,
    })
    window.clearTimeout(timer.current)
    if (touch) timer.current = window.setTimeout(() => setPos(null), 3000)
  }
  const hide = () => {
    window.clearTimeout(timer.current)
    setPos(null)
  }

  return (
    <span
      className="inline-flex"
      onPointerEnter={(e) => show(e.currentTarget, e.pointerType === 'touch')}
      onPointerLeave={(e) => e.pointerType !== 'touch' && hide()}
      // A tap also focuses the element; don't let that cancel the auto-hide.
      onFocus={(e) => !pos && show(e.currentTarget, false)}
      onBlur={hide}
    >
      {children}
      {pos && (
        <span
          role="tooltip"
          className="bg-popover text-popover-foreground pointer-events-none fixed z-50 rounded-md border px-2.5 py-1.5 text-left text-xs font-normal shadow-md"
          style={{
            left: pos.left,
            top: pos.top,
            maxWidth: `min(${MAX_WIDTH}px, calc(100vw - ${MARGIN * 2}px))`,
            transform: pos.above ? 'translateY(-100%)' : undefined,
          }}
        >
          {text}
        </span>
      )}
    </span>
  )
}
