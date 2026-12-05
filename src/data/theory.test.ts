import { describe, expect, it } from 'vitest'

import { answerText, pickQuestions, shuffle, type Question } from './theory'

const question = (id: number): Question => ({
  id,
  topic: 't',
  type: 'choice',
  prompt: `p${id}`,
  options: ['a', 'b', 'c', 'd'],
  answer: 1,
})

describe('answerText', () => {
  it('gives the right option of a choice question', () => {
    expect(answerText(question(1))).toBe('b')
  })

  it('fills the blank of a fill question with its first answer', () => {
    expect(
      answerText({
        id: 2,
        topic: 't',
        type: 'fill',
        prompt: 'わたし＿＿ がくせいです。',
        es: 'Soy estudiante.',
        answers: ['は'],
      })
    ).toBe('わたしは がくせいです。')
  })

  it('joins the tiles of a translate question', () => {
    expect(
      answerText({
        id: 3,
        topic: 't',
        type: 'translate',
        direction: 'jp-es',
        prompt: 'がくせいです。',
        answer: ['Soy', 'estudiante'],
        distractors: ['profesor'],
      })
    ).toBe('Soy estudiante')
  })
})

describe('shuffle', () => {
  it('keeps every item and leaves the original list alone', () => {
    const items = [1, 2, 3, 4, 5, 6]
    const mixed = shuffle(items)
    expect([...mixed].sort()).toEqual(items)
    expect(items).toEqual([1, 2, 3, 4, 5, 6])
  })
})

describe('pickQuestions', () => {
  const pool = [1, 2, 3, 4, 5, 6, 7, 8].map(question)

  it('picks the number asked for, without repeats, from the pool', () => {
    const picked = pickQuestions('level', pool, 5)
    expect(picked).toHaveLength(5)
    expect(new Set(picked.map((q) => q.id)).size).toBe(5)
    for (const q of picked) expect(pool).toContain(q)
  })

  it('gives the whole pool when asked for more than there is', () => {
    expect(pickQuestions('level', pool, 50)).toHaveLength(pool.length)
  })
})
