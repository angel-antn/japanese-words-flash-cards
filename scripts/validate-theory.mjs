// Checks a theory level (topics + question pool) before it is uploaded to its gist.
// Usage: node scripts/validate-theory.mjs <file.json | https://gist...>
// Exits 1 and lists every problem if the data would break or mislead the quiz.
import { readFileSync } from 'node:fs'

const src = process.argv[2]
if (!src) {
  console.error('Usage: node scripts/validate-theory.mjs <file.json | url>')
  process.exit(1)
}
const text = /^https?:/.test(src)
  ? await (await fetch(src.replace(/^(https:\/\/gist\.github\.com\/[^/]+\/[0-9a-f]+)\/?$/, '$1/raw'))).text()
  : readFileSync(src, 'utf8')
const { topics, questions } = JSON.parse(text)

const KANJI = /[一-鿿]/
const LATIN = /[A-Za-z]/
const KANA = /[぀-ヿ]/
const BLANK = '＿＿'
const problems = []
const bad = (where, msg) => problems.push(`${where}: ${msg}`)
const sameTiles = (a, b) => [...a].sort().join('\n') === [...b].sort().join('\n')

const topicIds = new Set()
// A topic about kanji itself sets `allowKanji: true`; everywhere else Japanese is kana only.
const kanjiTopics = new Set(topics.filter((t) => t.allowKanji).map((t) => t.id))
for (const t of topics) {
  if (topicIds.has(t.id)) bad(t.id, 'duplicate topic id')
  topicIds.add(t.id)
  if (!t.title || !t.summary || !t.sections?.length) bad(t.id, 'missing title, summary or sections')
  for (const s of t.sections ?? []) {
    if (!s.heading || !s.text?.length) bad(t.id, `section "${s.heading}" needs heading and text`)
    if (s.table?.rows.some((r) => r.length !== s.table.head.length)) bad(t.id, `table in "${s.heading}" has uneven rows`)
    for (const e of s.examples ?? []) {
      if (!e.es) bad(t.id, `example without translation: ${e.jp}`)
      if ((!t.allowKanji && KANJI.test(e.jp)) || LATIN.test(e.jp)) bad(t.id, `example is not kana only: ${e.jp}`)
    }
  }
}

const ids = new Set()
for (const q of questions) {
  const at = `question ${q.id}`
  if (ids.has(q.id)) bad(at, 'duplicate id')
  ids.add(q.id)
  if (!topicIds.has(q.topic)) bad(at, `unknown topic "${q.topic}"`)
  if (!kanjiTopics.has(q.topic) && KANJI.test(JSON.stringify(q))) bad(at, 'contains kanji')
  if (q.type === 'choice') {
    if (q.options?.length !== 4 || new Set(q.options).size !== 4) bad(at, 'needs 4 distinct options')
    if (typeof q.options?.[q.answer] !== 'string') bad(at, 'answer is not an option index')
  } else if (q.type === 'fill') {
    if (q.prompt.split(BLANK).length !== 2) bad(at, `needs exactly one ${BLANK}`)
    if (!q.es) bad(at, 'missing translation')
    if (!q.answers?.length || q.answers.some((a) => !KANA.test(a) || /[\s　。、]/.test(a))) bad(at, 'answers must be kana without spaces or punctuation')
  } else if (q.type === 'translate') {
    const jp = q.direction === 'es-jp'
    if (!jp && q.direction !== 'jp-es') bad(at, `direction "${q.direction}"`)
    if (!(q.answer?.length >= 2)) bad(at, 'answer needs at least 2 tiles')
    if (!q.distractors?.length) bad(at, 'needs distractors')
    for (const alt of q.alts ?? []) if (!sameTiles(alt, q.answer)) bad(at, 'an alt uses different tiles than the answer')
    if (q.distractors?.some((d) => q.answer.includes(d))) bad(at, 'a distractor equals an answer tile')
    const tiles = [...(q.answer ?? []), ...(q.distractors ?? [])]
    if (jp ? tiles.some((x) => LATIN.test(x) || /[。、]/.test(x)) : tiles.some((x) => KANA.test(x))) bad(at, 'tiles are in the wrong language or carry punctuation')
  } else bad(at, `unknown type "${q.type}"`)
}

console.log(`${topics.length} topics, ${questions.length} questions`)
if (problems.length) {
  console.error('PROBLEMS:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('OK')
