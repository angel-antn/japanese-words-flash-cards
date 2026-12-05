import { useState } from 'react'

// Light or dark mode. The colors of each one are in src/index.css; this only
// decides which block applies by putting the `dark` class on <html>.
// index.html runs the same check before the first paint, to avoid a flash.

const THEME_KEY = 'jf.theme'

function prefersDark() {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved) return saved === 'dark'
  } catch {
    /* fall through to the system setting */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches
}

/** `[dark, setDark]`. Until the user picks one, it follows the system. */
export function useDarkMode() {
  const [dark, setDarkState] = useState(prefersDark)
  const setDark = (next: boolean) => {
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem(THEME_KEY, next ? 'dark' : 'light')
    } catch {
      /* ignore quota errors */
    }
    setDarkState(next)
  }
  return [dark, setDark] as const
}
