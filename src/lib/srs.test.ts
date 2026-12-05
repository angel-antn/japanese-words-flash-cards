import { describe, expect, it } from 'vitest'

import { BOX_INTERVALS, isDue } from './srs'

const NOW = 1_800_000_000_000
const DAY = 86_400_000

describe('isDue', () => {
  it('treats a card never answered as due', () => {
    expect(isDue({ seen: 0, wrong: 0 }, NOW)).toBe(true)
  })

  it('is due once its date has arrived, not before', () => {
    expect(isDue({ seen: 1, wrong: 0, due: NOW - 1 }, NOW)).toBe(true)
    expect(isDue({ seen: 1, wrong: 0, due: NOW }, NOW)).toBe(true)
    expect(isDue({ seen: 1, wrong: 0, due: NOW + DAY }, NOW)).toBe(false)
  })
})

describe('BOX_INTERVALS', () => {
  it('grows with each Leitner box: 0, 1, 3, 7 and 21 days', () => {
    expect(BOX_INTERVALS.map((ms) => ms / DAY)).toEqual([0, 1, 3, 7, 21])
  })
})
