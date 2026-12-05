import { useState } from 'react'

import type { Aid } from '@/lib/furigana'

const AID_KEY = 'jf.readingAid'
const HIDE_KEY = 'jf.hideKnownFurigana'

function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function write(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* ignore quota errors */
  }
}

/**
 * How the readings are helped, remembered per device: furigana (the default),
 * rōmaji or nothing, and whether furigana is left off the kanji the learner
 * already studies in the kanji decks of the level.
 */
export function useReadingAid() {
  const [aid, setAidState] = useState<Aid>(() => {
    const saved = read(AID_KEY)
    return saved === 'romaji' || saved === 'none' ? saved : 'furigana'
  })
  const [hideKnown, setHideState] = useState(() => read(HIDE_KEY) === 'on')
  const setAid = (next: Aid) => {
    write(AID_KEY, next)
    setAidState(next)
  }
  const setHideKnown = (next: boolean) => {
    write(HIDE_KEY, next ? 'on' : 'off')
    setHideState(next)
  }
  return { aid, setAid, hideKnown, setHideKnown }
}
