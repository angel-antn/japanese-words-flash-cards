// Kana → rōmaji (Hepburn, long vowels spelled out as typed: がっこう → gakkou).

const BASE: Record<string, string> = {
  あ: 'a', い: 'i', う: 'u', え: 'e', お: 'o',
  か: 'ka', き: 'ki', く: 'ku', け: 'ke', こ: 'ko',
  さ: 'sa', し: 'shi', す: 'su', せ: 'se', そ: 'so',
  た: 'ta', ち: 'chi', つ: 'tsu', て: 'te', と: 'to',
  な: 'na', に: 'ni', ぬ: 'nu', ね: 'ne', の: 'no',
  は: 'ha', ひ: 'hi', ふ: 'fu', へ: 'he', ほ: 'ho',
  ま: 'ma', み: 'mi', む: 'mu', め: 'me', も: 'mo',
  や: 'ya', ゆ: 'yu', よ: 'yo',
  ら: 'ra', り: 'ri', る: 'ru', れ: 're', ろ: 'ro',
  わ: 'wa', を: 'o', ん: 'n',
  が: 'ga', ぎ: 'gi', ぐ: 'gu', げ: 'ge', ご: 'go',
  ざ: 'za', じ: 'ji', ず: 'zu', ぜ: 'ze', ぞ: 'zo',
  だ: 'da', ぢ: 'ji', づ: 'zu', で: 'de', ど: 'do',
  ば: 'ba', び: 'bi', ぶ: 'bu', べ: 'be', ぼ: 'bo',
  ぱ: 'pa', ぴ: 'pi', ぷ: 'pu', ぺ: 'pe', ぽ: 'po',
  ぁ: 'a', ぃ: 'i', ぅ: 'u', ぇ: 'e', ぉ: 'o',
  ゔ: 'vu',
}

// Consonant used when a small ゃゅょ follows (きゃ → kya, しゃ → sha).
const YOON: Record<string, string> = {
  き: 'ky', ぎ: 'gy', し: 'sh', じ: 'j', ち: 'ch', ぢ: 'j', に: 'ny',
  ひ: 'hy', び: 'by', ぴ: 'py', み: 'my', り: 'ry',
}
const SMALL_Y: Record<string, string> = { ゃ: 'a', ゅ: 'u', ょ: 'o' }

// Loanword combinations with a small vowel (ファ → fa, ティ → ti).
const SMALL_VOWEL: Record<string, string> = {
  ふぁ: 'fa', ふぃ: 'fi', ふぇ: 'fe', ふぉ: 'fo',
  てぃ: 'ti', でぃ: 'di', でゅ: 'dyu', とぅ: 'tu', どぅ: 'du',
  うぃ: 'wi', うぇ: 'we', うぉ: 'wo',
  しぇ: 'she', じぇ: 'je', ちぇ: 'che',
  ゔぁ: 'va', ゔぃ: 'vi', ゔぇ: 've', ゔぉ: 'vo',
}

const toHiragana = (s: string) =>
  s.replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))

/** One piece, already split: no spaces come out of here. */
function romanize(kana: string, particles = true): string {
  const s = toHiragana(kana)
  let out = ''
  let double = false // a っ is waiting to double the next consonant
  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    const next = s[i + 1]
    let r: string

    if (c === 'っ') {
      double = true
      continue
    }
    if (c === 'ー') {
      // Long vowel mark: repeat the previous vowel.
      out += out.slice(-1)
      continue
    }

    const last = i === s.length - 1
    const dewa = c === 'は' && s[i - 1] === 'で' && (next === 'あ' || next === 'な')
    if (SMALL_VOWEL[c + next]) {
      r = SMALL_VOWEL[c + next]
      i++
    } else if (YOON[c] && SMALL_Y[next]) {
      r = YOON[c] + SMALL_Y[next]
      i++
    } else if (particles && c === 'は' && (dewa || last)) {
      r = 'wa'
    } else if (particles && c === 'へ' && last) {
      r = 'e'
    } else if (!particles && c === 'を') {
      r = 'wo'
    } else if (c === 'ん') {
      // n' keeps ん apart from a following vowel or y (きんえん → kin'en).
      r = next && /[あいうえおやゆよ]/.test(next) ? "n'" : 'n'
    } else {
      r = BASE[c] ?? c
    }

    if (double) {
      // っち → tchi; every other consonant just doubles.
      r = (r.startsWith('ch') ? 't' : r[0]) + r
      double = false
    }
    out += r
  }
  return out
}

const ONE_WORD = new Set(['こんにちは', 'こんばんは'])

/**
 * Splits a run into the pieces a learner reads apart, so the rōmaji is not one
 * long string: a final か after a polite ending, the copula (です, でした,
 * ではありません…), and a final は / を / へ particle.
 */
function pieces(run: string): string[] {
  if (ONE_WORD.has(run)) return [run]
  let s = run
  const tail: string[] = []
  if (/(です|でした|ます|ました|ません|ませんでした)か$/.test(s)) {
    tail.unshift('か')
    s = s.slice(0, -1)
  }
  const copula = s.match(/^(.*?)(ではありませんでした|ではありません|でした|です)$/)
  if (copula) {
    s = copula[1]
    const c = copula[2]
    tail.unshift(
      ...(c === 'ではありませんでした'
        ? ['では', 'ありません', 'でした']
        : c === 'ではありません'
          ? ['では', 'ありません']
          : [c])
    )
  } else if (s.length >= 4 && /(では|には|とは|へは)$/.test(s)) {
    // A double particle stays together: いしゃでは → isha dewa.
    tail.unshift(s.slice(-2))
    s = s.slice(0, -2)
  } else if (s.length >= 3 && /[はをへ]$/.test(s)) {
    // Shorter runs are left whole: では, には, めは.
    tail.unshift(s.slice(-1))
    s = s.slice(0, -1)
  }
  return [s, ...tail].filter(Boolean)
}

/**
 * Romanizes one run of kana (a word with its particle, no spaces).
 * Particles are read as they sound: は → wa and へ → e at the end of the run
 * (or alone), を → o, and は in では before あ/な (ではありません).
 */
export function toRomaji(kana: string): string {
  return pieces(kana).map((piece) => romanize(piece)).join(' ')
}

/**
 * The spellings accepted when a learner types an answer in rōmaji instead of
 * kana: as it sounds (は → wa) and letter by letter (は → ha), without spaces.
 */
export function typedRomajiForms(kana: string): string[] {
  const squash = (s: string) => s.replace(/[\s']/g, '')
  return [squash(toRomaji(kana)), squash(romanize(kana, false))]
}

/** Kana runs (hiragana, katakana, long mark) inside a longer text. */
export const KANA_RUN = /([ぁ-ゖァ-ヺー]+)/
