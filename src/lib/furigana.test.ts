import { describe, expect, it } from 'vitest'

import { kanjiOf, parseJp, toKana } from './furigana'

describe('parseJp', () => {
  it('groups a kanji word and its particle into one run', () => {
    expect(parseJp('{学校|がっこう}に')).toEqual([
      { run: [{ text: '学校', reading: 'がっこう' }, { text: 'に' }] },
    ])
  })

  it('keeps okurigana in the run and spaces and punctuation outside', () => {
    expect(parseJp('{私|わたし}は {食|た}べます。')).toEqual([
      { run: [{ text: '私', reading: 'わたし' }, { text: 'は' }] },
      { plain: ' ' },
      { run: [{ text: '食', reading: 'た' }, { text: 'べます' }] },
      { plain: '。' },
    ])
  })

  it('reads text without markup as kana runs among plain text', () => {
    expect(parseJp('La partícula は marca el tema.')).toEqual([
      { plain: 'La partícula ' },
      { run: [{ text: 'は' }] },
      { plain: ' marca el tema.' },
    ])
  })

  it('leaves kanji without markup as plain text', () => {
    expect(parseJp('山（やま）')).toEqual([
      { plain: '山（' },
      { run: [{ text: 'やま' }] },
      { plain: '）' },
    ])
  })

  it('returns nothing for an empty string', () => {
    expect(parseJp('')).toEqual([])
  })
})

describe('toKana', () => {
  it('replaces every kanji word by its reading', () => {
    expect(toKana('{私|わたし}は {日本語|にほんご}を {勉強|べんきょう}します。')).toBe(
      'わたしは にほんごを べんきょうします。'
    )
  })

  it('leaves text without markup as it is', () => {
    expect(toKana('すしを たべます。')).toBe('すしを たべます。')
  })
})

describe('kanjiOf', () => {
  it('lists the kanji characters of a string', () => {
    expect(kanjiOf('富士山は たかい')).toEqual(['富', '士', '山'])
    expect(kanjiOf('すし')).toEqual([])
  })
})
