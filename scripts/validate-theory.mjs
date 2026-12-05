// Checks a theory level (topics + question pool) before it is uploaded to its gist.
// Usage: node scripts/validate-theory.mjs <file.json | https://gist...>
// Exits 1 and lists every problem if the data would break or mislead the quiz.
import { checkQuestions, KANJI, LATIN, load } from './lib/check-questions.mjs'

const src = process.argv[2]
if (!src) {
  console.error('Usage: node scripts/validate-theory.mjs <file.json | url>')
  process.exit(1)
}
const { topics, questions } = await load(src)

const problems = []
const bad = (where, msg) => problems.push(`${where}: ${msg}`)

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

checkQuestions(questions, { groups: topicIds, kanjiGroups: kanjiTopics }, bad)

console.log(`${topics.length} topics, ${questions.length} questions`)
if (problems.length) {
  console.error('PROBLEMS:\n- ' + problems.join('\n- '))
  process.exit(1)
}
console.log('OK')
