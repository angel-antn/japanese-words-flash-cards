// Self-check for src/lib/romaji.ts. Run: node scripts/check-romaji.mjs
import assert from 'node:assert/strict'
import { toRomaji } from '../src/lib/romaji.ts'

const cases = {
  わたしは: 'watashi wa',
  がっこうへ: 'gakkou e',
  ほんを: 'hon o',
  は: 'wa',
  へ: 'e',
  はな: 'hana',
  こんにちは: 'konnichiwa',
  しずかではありません: 'shizuka dewa arimasen',
  きょう: 'kyou',
  しゃしん: 'shashin',
  ちょっと: 'chotto',
  いっぽん: 'ippon',
  マッチ: 'matchi',
  ざっし: 'zasshi',
  きんえん: "kin'en",
  ほんや: "hon'ya",
  ケーキ: 'keeki',
  コーヒー: 'koohii',
  パーティー: 'paatii',
  ファイル: 'fairu',
  じゅっぷん: 'juppun',
  おおきい: 'ookii',
  たべます: 'tabemasu',
  って: 'tte',
  だれですか: 'dare desu ka',
  たべますか: 'tabemasu ka',
  いきませんか: 'ikimasen ka',
  げんきでした: 'genki deshita',
  では: 'dewa',
  です: 'desu',
  なに: 'nani',
  トイレは: 'toire wa',
  こんばんは: 'konbanwa',
}
for (const [kana, want] of Object.entries(cases))
  assert.equal(toRomaji(kana), want, kana)
console.log(`romaji: ${Object.keys(cases).length} cases OK`)
