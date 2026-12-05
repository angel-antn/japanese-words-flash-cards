import { describe, expect, it } from 'vitest'

import { matchesAnswer, normalizeKana } from './kana'

describe('normalizeKana', () => {
  it('turns katakana into hiragana and drops spaces', () => {
    expect(normalizeKana(' タベ マス　')).toBe('たべます')
  })
})

describe('matchesAnswer', () => {
  it('accepts the answer in kana, in either script and with spaces', () => {
    expect(matchesAnswer('にっき', ['にっき'])).toBe(true)
    expect(matchesAnswer('ニッキ', ['にっき'])).toBe(true)
    expect(matchesAnswer('に っ き', ['にっき'])).toBe(true)
  })

  it('accepts any of several answers', () => {
    expect(matchesAnswer('じゃありません', ['ではありません', 'じゃありません'])).toBe(true)
  })

  it('accepts the answer typed in rōmaji, in any case', () => {
    expect(matchesAnswer('nikki', ['にっき'])).toBe(true)
    expect(matchesAnswer('Ohayou', ['おはよう'])).toBe(true)
    expect(matchesAnswer('arimasen', ['ありません'])).toBe(true)
  })

  it('accepts a particle as it sounds or letter by letter', () => {
    expect(matchesAnswer('wa', ['は'])).toBe(true)
    expect(matchesAnswer('ha', ['は'])).toBe(true)
    expect(matchesAnswer('o', ['を'])).toBe(true)
    expect(matchesAnswer('wo', ['を'])).toBe(true)
  })

  it('rejects a different answer, a shortened long vowel and nothing', () => {
    expect(matchesAnswer('ねこ', ['いぬ'])).toBe(false)
    expect(matchesAnswer('ohayo', ['おはよう'])).toBe(false)
    expect(matchesAnswer('   ', ['は'])).toBe(false)
  })
})
