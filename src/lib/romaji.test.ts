import { describe, expect, it } from 'vitest'

import { toRomaji, typedRomajiForms } from './romaji'

describe('toRomaji', () => {
  it.each([
    ['はな', 'hana'],
    ['たべます', 'tabemasu'],
    ['おおきい', 'ookii'],
    ['きょう', 'kyou'],
    ['しゃしん', 'shashin'],
    ['なに', 'nani'],
  ])('romanizes plain kana: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['ちょっと', 'chotto'],
    ['いっぽん', 'ippon'],
    ['ざっし', 'zasshi'],
    ['じゅっぷん', 'juppun'],
    ['マッチ', 'matchi'],
    ['って', 'tte'],
  ])('doubles the consonant after a small っ: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['きんえん', "kin'en"],
    ['ほんや', "hon'ya"],
  ])('keeps ん apart from a vowel or y: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['ケーキ', 'keeki'],
    ['コーヒー', 'koohii'],
    ['パーティー', 'paatii'],
    ['ファイル', 'fairu'],
  ])('reads katakana, long marks and loanword sounds: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['わたしは', 'watashi wa'],
    ['トイレは', 'toire wa'],
    ['がっこうへ', 'gakkou e'],
    ['ほんを', 'hon o'],
    ['は', 'wa'],
    ['へ', 'e'],
  ])('reads a final particle as it sounds, set apart: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['では', 'dewa'],
    ['いしゃでは', 'isha dewa'],
    ['にほんには', 'nihon niwa'],
  ])('keeps a double particle together: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['です', 'desu'],
    ['だれですか', 'dare desu ka'],
    ['げんきでした', 'genki deshita'],
    ['たべますか', 'tabemasu ka'],
    ['いきませんか', 'ikimasen ka'],
    ['ではありません', 'dewa arimasen'],
    ['しずかではありません', 'shizuka dewa arimasen'],
    ['がくせいではありませんでした', 'gakusei dewa arimasen deshita'],
  ])('sets the copula and a final か apart: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })

  it.each([
    ['こんにちは', 'konnichiwa'],
    ['こんばんは', 'konbanwa'],
  ])('leaves a greeting as one word: %s → %s', (kana, want) => {
    expect(toRomaji(kana)).toBe(want)
  })
})

describe('typedRomajiForms', () => {
  it.each([
    ['おはよう', ['ohayou']],
    ['にっき', ['nikki']],
    ['ほんや', ['honya']],
    ['は', ['wa', 'ha']],
    ['を', ['o', 'wo']],
    ['わたしは', ['watashiwa', 'watashiha']],
    ['ではありません', ['dewaarimasen', 'dehaarimasen']],
  ])('accepts %s typed as %j', (kana, typed) => {
    for (const form of typed) expect(typedRomajiForms(kana)).toContain(form)
  })
})
