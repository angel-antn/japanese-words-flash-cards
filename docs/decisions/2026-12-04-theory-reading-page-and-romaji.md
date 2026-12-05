# Theory reading page redesign and rōmaji

- **Date:** 2026-12-04
- **Status:** active

## Context
The first reading page of a theory topic was plain text with a bare table and a list of examples. A nicer page was requested, with the content unchanged, plus rōmaji.

## Decision

**Layout** (`src/routes/Theory.tsx`).
- Each section is a card with a numbered heading. Chips at the top jump to a section.
- The grammar formula sits in a tinted box labeled "Estructura".
- Tables have a header band and striped rows, with Japanese cells slightly larger. A wide table scrolls inside its own box, never the page.
- Examples are tinted rows with the sentence, its translation and a button that reads it aloud.
- The page ends with a "practice this topic" box and links to the previous and next topic.
- The level page shows, for the level and for each topic, how many of its questions have been seen.
- In the quiz, single-choice options carry a letter, the fill sentence shows what is typed inside the blank, and each question names its topic.

**Rōmaji.**
- It is generated in the app from the kana (`src/lib/romaji.ts`), not stored in the gists, and drawn above each run of kana with `<ruby>` (`src/components/Jp.tsx`). It applies to headings, paragraphs, formulas, tables and examples of the reading page.
- A "Rōmaji" button on the topic page turns it off; the choice is kept in `localStorage` under `jf.romaji`. It is on by default.
- Hepburn with long vowels spelled as typed: がっこう → gakkou, ケーキ → keeki.
- Particles are written as pronounced and set apart: わたしは → watashi wa, ほんを → hon o, がっこうへ → gakkou e. The copula and a final か are also set apart: だれですか → dare desu ka.
- The quiz had no rōmaji at first; it was added with the [introductory level](2026-12-04-introductory-level.md), under the same switch.

The converter's tests are in `src/lib/romaji.test.ts` (`pnpm test`); they began as a standalone script and moved to Vitest on 2026-12-05.

## Why
- Generating rōmaji in code covers all 15 topics and any future level with no extra writing, and cannot drift from the kana. Storing it would have meant a second copy of every Japanese string.
- Ruby keeps each reading over its own word, which a separate rōmaji line cannot do, and it works inside running Spanish text.
- The particle rules rely on how the content is written: kana only, spaces between phrases, particle attached to its word. A は at the end of a phrase of 3 or more kana is taken as the particle; shorter ones (では, めは) stay joined. Particles other than は, を and へ are not set apart, because に or で at the end of a run can be part of the word (なに).
- The quiz was left without rōmaji so it keeps testing reading; it can use the same component if wanted.
