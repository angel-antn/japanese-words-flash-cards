// Self-check for src/lib/romaji.ts. Run: node scripts/check-romaji.mjs
import assert from 'node:assert/strict'
import { toRomaji, typedRomajiForms } from '../src/lib/romaji.ts'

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
  いしゃでは: 'isha dewa',
  ではありません: 'dewa arimasen',
  がくせいではありませんでした: 'gakusei dewa arimasen deshita',
  にほんには: 'nihon niwa',
}
for (const [kana, want] of Object.entries(cases))
  assert.equal(toRomaji(kana), want, kana)

// What a learner may type instead of kana: as it sounds, or letter by letter.
const typed = {
  おはよう: ['ohayou'],
  にっき: ['nikki'],
  は: ['wa', 'ha'],
  を: ['o', 'wo'],
  わたしは: ['watashiwa', 'watashiha'],
  ではありません: ['dewaarimasen', 'dehaarimasen'],
  ほんや: ['honya'],
}
for (const [kana, want] of Object.entries(typed))
  for (const w of want) assert.ok(typedRomajiForms(kana).includes(w), `${kana} → ${w}`)

console.log(`romaji: ${Object.keys(cases).length + Object.keys(typed).length} cases OK`)
