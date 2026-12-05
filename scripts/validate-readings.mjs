// Checks a reading level (readings + their questions) before it is uploaded to its gist.
// Usage: node scripts/validate-readings.mjs <file.json | https://gist...>
// Exits 1 and lists every problem if the data would break or mislead the app.
import { checkQuestions, LATIN, load, markupProblems, unmarked } from './lib/check-questions.mjs'

const src = process.argv[2]
if (!src) {
  console.error('Usage: node scripts/validate-readings.mjs <file.json | url>')
  process.exit(1)
}
const { readings, questions } = await load(src)

const problems = []
const bad = (where, msg) => problems.push(`${where}: ${msg}`)
// Japanese text of a reading: kana, and kanji written {漢字|かんじ}; no digits, no Latin letters.
const notKana = (s) => markupProblems(s).length > 0 || LATIN.test(unmarked(s)) || /[0-9０-９]/.test(s)

const ids = new Set()
for (const r of readings) {
  if (ids.has(r.id)) bad(r.id, 'duplicate reading id')
  ids.add(r.id)
  if (!r.title || !r.titleEs || !r.tag) bad(r.id, 'missing title, titleEs or tag')
  if (notKana(r.title ?? '')) bad(r.id, `title is not well-formed Japanese: ${r.title}`)
  if (!r.paragraphs?.length) bad(r.id, 'has no paragraphs')
  for (const s of (r.paragraphs ?? []).flat()) {
    if (!s.jp || !s.es) bad(r.id, `sentence without text or translation: ${s.jp ?? s.es}`)
    else if (notKana(s.jp)) bad(r.id, `sentence is not well-formed Japanese: ${s.jp}`)
    if (s.who && notKana(s.who)) bad(r.id, `speaker is not well-formed Japanese: ${s.who}`)
  }
  for (const v of r.vocab ?? []) if (!v.jp || !v.es || notKana(v.jp)) bad(r.id, `bad vocab entry: ${v.jp}`)
  if (!questions.some((q) => q.topic === r.id)) bad(r.id, 'has no questions')
}

// True/false questions have two options, so the minimum here is 2.
checkQuestions(questions, { groups: ids, minOptions: 2, markup: true }, bad)

console.log(`${readings.length} readings, ${questions.length} questions`)
if (problems.length) {
  console.error('PROBLEMS:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('OK')
