import { describe, expect, it } from 'vitest'

import type { ReadingLevel } from '../../src/data/readings.ts'
import type { Question, TheoryLevel } from '../../src/data/theory.ts'
import { checkReadingLevel, checkTheoryLevel } from './check-level.ts'
import { markupProblems } from './check-questions.ts'

/** Runs a check and returns the problems it reports. */
function problems<T>(check: (level: T, bad: (w: string, m: string) => void) => void, level: T) {
  const out: string[] = []
  check(level, (where, message) => out.push(`${where}: ${message}`))
  return out
}

const theory = (questions: Question[]): TheoryLevel => ({
  topics: [
    {
      id: 'particles',
      title: 'Partículas',
      summary: 'Sabrás usar は.',
      sections: [
        {
          heading: 'は',
          text: ['Marca el tema.'],
          examples: [{ jp: 'わたしは がくせいです。', es: 'Soy estudiante.' }],
        },
      ],
    },
  ],
  questions,
})

const choice: Question = {
  id: 101,
  topic: 'particles',
  type: 'choice',
  prompt: '¿Qué partícula marca el tema?',
  options: ['は', 'を', 'に', 'で'],
  answer: 0,
}
const fill: Question = {
  id: 102,
  topic: 'particles',
  type: 'fill',
  prompt: 'わたし＿＿ がくせいです。',
  es: 'Soy estudiante.',
  answers: ['は'],
}
const translate: Question = {
  id: 103,
  topic: 'particles',
  type: 'translate',
  direction: 'es-jp',
  prompt: 'Soy estudiante.',
  answer: ['わたしは', 'がくせいです'],
  distractors: ['を'],
}

describe('checkTheoryLevel', () => {
  it('accepts a well-formed level', () => {
    expect(problems(checkTheoryLevel, theory([choice, fill, translate]))).toEqual([])
  })

  it('reports an answer that is not one of the options', () => {
    expect(problems(checkTheoryLevel, theory([{ ...choice, answer: 9 }]))).toEqual([
      'question 101: answer is not an option index',
    ])
  })

  it('reports a fill question without exactly one blank', () => {
    const out = problems(checkTheoryLevel, theory([{ ...fill, prompt: 'わたしは がくせいです。' }]))
    expect(out).toEqual(['question 102: needs exactly one ＿＿'])
  })

  it('reports a fill answer that is not plain kana', () => {
    const out = problems(checkTheoryLevel, theory([{ ...fill, answers: ['wa'] }]))
    expect(out).toEqual(['question 102: answers must be kana without spaces or punctuation'])
  })

  it('reports a distractor that repeats an answer tile', () => {
    const out = problems(checkTheoryLevel, theory([{ ...translate, distractors: ['わたしは'] }]))
    expect(out).toEqual(['question 103: a distractor equals an answer tile'])
  })

  it('reports an alternative order built from different tiles', () => {
    const out = problems(
      checkTheoryLevel,
      theory([{ ...translate, alts: [['がくせいです', 'かれは']] }])
    )
    expect(out).toEqual(['question 103: an alt uses different tiles than the answer'])
  })

  it('reports kanji, duplicate ids and unknown topics', () => {
    const out = problems(
      checkTheoryLevel,
      theory([choice, { ...choice, prompt: '学生' }, { ...fill, topic: 'verbs' }])
    )
    expect(out).toEqual([
      'question 101: duplicate id',
      'question 101: contains kanji',
      'question 102: unknown group "verbs"',
    ])
  })

  it('allows kanji in a topic that sets allowKanji', () => {
    const level = theory([{ ...choice, prompt: '¿Cómo se lee 山?' }])
    level.topics[0].allowKanji = true
    expect(problems(checkTheoryLevel, level)).toEqual([])
  })
})

const reading = (jp: string, questions: Question[]): ReadingLevel => ({
  readings: [
    {
      id: 'fujisan',
      title: '{富士山|ふじさん}',
      titleEs: 'El monte Fuji',
      tag: 'Cultura',
      paragraphs: [[{ jp, es: 'El monte Fuji es una montaña.' }]],
      vocab: [{ jp: '{山|やま}', es: 'montaña' }],
    },
  ],
  questions,
})

const trueFalse: Question = {
  id: 101,
  topic: 'fujisan',
  type: 'choice',
  prompt: '{富士山|ふじさん}は {山|やま}です。',
  options: ['{正|ただ}しいです', '{違|ちが}います'],
  answer: 0,
}

describe('checkReadingLevel', () => {
  it('accepts kanji written with its reading, and two-option questions', () => {
    const level = reading('{富士山|ふじさん}は {山|やま}です。', [trueFalse])
    expect(problems(checkReadingLevel, level)).toEqual([])
  })

  it('reports kanji that has no reading', () => {
    const out = problems(checkReadingLevel, reading('富士山は {山|やま}です。', [trueFalse]))
    expect(out).toEqual([
      'fujisan: sentence is not well-formed Japanese: 富士山は {山|やま}です。',
    ])
  })

  it('reports digits and Latin letters in the text', () => {
    const out = problems(checkReadingLevel, reading('3776メートルです。', [trueFalse]))
    expect(out).toHaveLength(1)
  })

  it('reports a reading with no questions', () => {
    const out = problems(checkReadingLevel, reading('{山|やま}です。', []))
    expect(out).toEqual(['fujisan: has no questions'])
  })
})

describe('markupProblems', () => {
  it('finds nothing wrong in well-formed markup', () => {
    expect(markupProblems('{私|わたし}は {食|た}べます。')).toEqual([])
  })

  it('reports a reading that is not hiragana', () => {
    expect(markupProblems('{山|ヤマ}')).toEqual(['reading "ヤマ" of 山 is not hiragana'])
  })

  it('reports markup around something that is not kanji', () => {
    expect(markupProblems('{やま|やま}')).toEqual(['"やま" is marked up but has no kanji'])
  })

  it('reports a brace that was never closed', () => {
    expect(markupProblems('{山|やま')).toHaveLength(2)
  })
})
