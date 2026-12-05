export type Word = {
  id: number
  word: string
  kanji: string | null
  meaning: string
  category: string
}

export type LevelMeta = {
  id: string
  name: string
  description: string
  url: string
  /** One Japanese character shown as the card's emblem on the home. */
  glyph?: string
  /**
   * On a reading level: ids of the kanji decks the learner studies at that
   * level. Their kanji can be left without furigana in the readings.
   */
  kanjiDecks?: string[]
  /** 'kanji' decks quiz the written form; anything else is a vocabulary deck. */
  kind?: 'kanji'
  /** Optional note per category (e.g. examples), shown as a tooltip. */
  categoryNotes?: Record<string, string>
  /** Hide the kanji while the Japanese side is the question (it gives counters away). */
  hideKanjiInQuestion?: boolean
}
