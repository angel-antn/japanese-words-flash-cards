import { useState } from 'react'

const ROMAJI_KEY = 'jf.romaji'

/** Whether to show rōmaji over the kana. On by default, remembered per device. */
export function useRomaji() {
  const [on, setOn] = useState(() => {
    try {
      return localStorage.getItem(ROMAJI_KEY) !== 'off'
    } catch {
      return true
    }
  })
  const toggle = () => {
    setOn((v) => {
      try {
        localStorage.setItem(ROMAJI_KEY, v ? 'off' : 'on')
      } catch {
        /* ignore quota errors */
      }
      return !v
    })
  }
  return [on, toggle] as const
}
