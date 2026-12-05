// What makes a theory level or a reading level valid. Kept apart from the
// command-line entry points so the tests can call it.
import type { ReadingLevel } from '../../src/data/readings.ts'
import type { TheoryLevel } from '../../src/data/theory.ts'
import {
  checkQuestions,
  KANJI,
  LATIN,
  markupProblems,
  unmarked,
  type Report,
} from './check-questions.ts'

export function checkTheoryLevel(
  { topics, questions }: TheoryLevel,
  bad: Report
) {
  const topicIds = new Set<string>()
  // A topic about kanji itself sets `allowKanji: true`; everywhere else
  // Japanese is kana only.
  const kanjiTopics = new Set(
    topics.filter((t) => t.allowKanji).map((t) => t.id)
  )
  for (const t of topics) {
    if (topicIds.has(t.id)) bad(t.id, 'duplicate topic id')
    topicIds.add(t.id)
    if (!t.title || !t.summary || !t.sections?.length)
      bad(t.id, 'missing title, summary or sections')
    for (const s of t.sections ?? []) {
      if (!s.heading || !s.text?.length)
        bad(t.id, `section "${s.heading}" needs heading and text`)
      const table = s.table
      if (table?.rows.some((r) => r.length !== table.head.length))
        bad(t.id, `table in "${s.heading}" has uneven rows`)
      for (const e of s.examples ?? []) {
        if (!e.es) bad(t.id, `example without translation: ${e.jp}`)
        if ((!t.allowKanji && KANJI.test(e.jp)) || LATIN.test(e.jp))
          bad(t.id, `example is not kana only: ${e.jp}`)
      }
    }
  }
  checkQuestions(questions, { groups: topicIds, kanjiGroups: kanjiTopics }, bad)
}

// Japanese text of a reading: kana, and kanji written {漢字|かんじ}; no digits,
// no Latin letters.
const malformed = (s: string) =>
  markupProblems(s).length > 0 ||
  LATIN.test(unmarked(s)) ||
  /[0-9０-９]/.test(s)

export function checkReadingLevel(
  { readings, questions }: ReadingLevel,
  bad: Report
) {
  const ids = new Set<string>()
  for (const r of readings) {
    if (ids.has(r.id)) bad(r.id, 'duplicate reading id')
    ids.add(r.id)
    if (!r.title || !r.titleEs || !r.tag)
      bad(r.id, 'missing title, titleEs or tag')
    if (malformed(r.title ?? ''))
      bad(r.id, `title is not well-formed Japanese: ${r.title}`)
    if (!r.paragraphs?.length) bad(r.id, 'has no paragraphs')
    for (const s of (r.paragraphs ?? []).flat()) {
      if (!s.jp || !s.es)
        bad(r.id, `sentence without text or translation: ${s.jp ?? s.es}`)
      else if (malformed(s.jp))
        bad(r.id, `sentence is not well-formed Japanese: ${s.jp}`)
      if (s.who && malformed(s.who))
        bad(r.id, `speaker is not well-formed Japanese: ${s.who}`)
    }
    for (const v of r.vocab ?? [])
      if (!v.jp || !v.es || malformed(v.jp))
        bad(r.id, `bad vocab entry: ${v.jp}`)
    if (!questions.some((q) => q.topic === r.id)) bad(r.id, 'has no questions')
  }
  // True/false questions have two options, so the minimum here is 2.
  checkQuestions(questions, { groups: ids, minOptions: 2, markup: true }, bad)
}
