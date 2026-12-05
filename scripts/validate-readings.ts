// Checks a reading level (readings + their questions) before it is uploaded to its gist.
// Usage: node scripts/validate-readings.ts <file.json | https://gist...>
// Exits 1 and lists every problem if the data would break or mislead the app.
import type { ReadingLevel } from '../src/data/readings.ts'
import { checkReadingLevel } from './lib/check-level.ts'
import { load, reporter } from './lib/check-questions.ts'

const src = process.argv[2]
if (!src) {
  console.error('Usage: node scripts/validate-readings.ts <file.json | url>')
  process.exit(1)
}
const level = await load<ReadingLevel>(src)
const { bad, finish } = reporter()
checkReadingLevel(level, bad)
finish(`${level.readings.length} readings, ${level.questions.length} questions`)
