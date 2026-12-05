// Checks a theory level (topics + question pool) before it is uploaded to its gist.
// Usage: node scripts/validate-theory.ts <file.json | https://gist...>
// Exits 1 and lists every problem if the data would break or mislead the quiz.
import type { TheoryLevel } from '../src/data/theory.ts'
import { checkTheoryLevel } from './lib/check-level.ts'
import { load, reporter } from './lib/check-questions.ts'

const src = process.argv[2]
if (!src) {
  console.error('Usage: node scripts/validate-theory.ts <file.json | url>')
  process.exit(1)
}
const level = await load<TheoryLevel>(src)
const { bad, finish } = reporter()
checkTheoryLevel(level, bad)
finish(`${level.topics.length} topics, ${level.questions.length} questions`)
