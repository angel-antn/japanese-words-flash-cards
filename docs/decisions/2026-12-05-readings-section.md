# Readings section

- **Date:** 2026-12-05
- **Status:** active

## Context
A section to practice reading was requested, placed between Kanji and Teoría on the home: for each level, a pool of 20 readings the learner can understand with the theory studied and the vocabulary of the flashcards, all in Japanese, with the rōmaji switch, and for each reading a varied pool of questions to test what was retained. The themes were left open (history, myths and legends, yōkai, culture, news, tales, songs).

## Decision

**Data.** Readings have their own index gist, `READINGS_URL` in `src/data/manifest.ts`. Each level is one gist shaped `{ readings, questions }` (types in `src/data/readings.ts`). A reading has a Japanese title, its Spanish title, a tag, paragraphs of sentences `{ jp, es, who? }` and a glossary of new words. Questions reuse the three types of the theory quiz and carry the reading id in `topic`.

| What | Gist |
| --- | --- |
| Readings index | `e7ddfe9e19a0425e4d7c6c7da2be6d57` |
| Lecturas introductorio (`intro`) | `24c58a4824b498d6d0223b04bdfea28a` |
| Lecturas nivel 1 (`level-1`) | `4034e33fc22793040bbd5907dc9e0f57` |

**Content.** 20 readings and 200 questions per level.

- *Introductorio*: 9 sentences each, with the grammar of the introductory theory only (です, は, か, も, の, demonstratives, numbers, ます verbs with を; no に, で, へ or て-forms). Self-introductions, family, daily life, short dialogues, and culture: Mount Fuji, Himeji Castle, money, greetings, tea, origami, the kappa.
- *Nivel 1*: 10 to 14 sentences, with the grammar of level 1 in polite ます style. Folk tales (Momotarō, Urashima Tarō, Kasa Jizō, the grateful crane, Kaguya-hime, Issun-bōshi), yōkai (kappa, tengu, yuki-onna, zashiki-warashi), festivals (New Year, hanami, Tanabata, summer festival), Himeji Castle's history, school life, the zodiac legend, a diary of climbing Mount Fuji, hot-spring manners and the shinkansen.
- **Text is written with kanji, and every kanji word carries its reading**: `{私|わたし}は {学校|がっこう}に {行|い}きます。` Words normally written in kana stay in kana, and phrases keep a space between them. The two levels use 374 different kanji. A first version was kana only; it was changed the same day on request, because reading practice should be done on real spelling and the furigana covers what is not known yet.
- Words outside the flashcard decks go in each reading's glossary: at most about 6 new words in the introductory level and 10 in level 1, plus proper names.
- **No song lyrics.** Songs were among the suggested themes; lyrics were left out and no reading reproduces one.
- Each reading has 10 questions: 3 of comprehension and 2 true-or-false (in Japanese), 2 fill-in, 1 of vocabulary, 1 translating a sentence to Spanish and 1 building a Japanese sentence. A round asks 5 of them, least-seen first, or all 10.

**Screens** (`src/routes/Readings.tsx`), different from the theory ones:

- `/reading/:levelId`: the readings as cards with number, Japanese title, tag and best result.
- `/reading/:levelId/:readingId`: the text as a page of a book, Japanese only. Tapping a sentence shows its translation and a button to hear it. The whole text can be heard with "Escuchar"; while it plays, the button becomes "Detener" and "Repetir", and it goes back to "Escuchar" when the audio ends or is stopped. The text is read sentence by sentence, because some voices cut a long utterance short. There is no way to translate the whole text at once: a "Traducción" switch existed in the first version and was removed on request, because seeing everything translated takes the point out of the exercise, while one sentence at a time works as a last resort. Below, the glossary (ことば) and the questions (しつもん).

**Reading aid.** A three-way choice on the list, the page and the quiz: **furigana** (the default; kana above each kanji word), **rōmaji** (above each word) or **nothing**. In furigana mode a switch, "Sin furigana en los kanji del nivel", leaves the furigana off the kanji the learner studies in the kanji decks of that level.

- The decks come from `kanjiDecks` on the level's index entry: `["kanji-intro"]` for the introductory readings, `["kanji-intro", "kanji-1"]` for level 1. It is cumulative on purpose: a level 1 learner has also done the introductory deck.
- A deck grouped by kanji contributes its categories (the kanji themselves); a word loses its furigana only when every kanji in it is known, so 川 is bare but 富士山 keeps its reading.
- The choice is kept in `localStorage` (`jf.readingAid`, `jf.hideKnownFurigana`), apart from the on/off rōmaji of the theory, which has no kanji.
- `src/lib/furigana.ts` parses the markup and `src/components/Jp.tsx` draws the three modes; text without markup renders as before, so theory is unchanged. Audio and typed answers use the readings.
- `/reading/:levelId/:readingId/quiz`: the questions of that reading. The best result is kept in `localStorage` under `jf.readings`.

The quiz itself was moved out of the theory screen into `src/components/QuizRun.tsx`, shared by theory and readings. `scripts/validate-readings.mjs` checks a level; it shares its question checks with the theory validator (`scripts/lib/check-questions.mjs`).

## Why
- A separate index, like theory, keeps older installed versions of the app from showing a reading level as a broken deck, and lets a level be added with gists only (skill `add-readings`).
- The grammar of each level was written down as an explicit allow-list for the writers, because "what the learner can understand" is the whole point of the section.
- Translation is one sentence at a time and one tap away, so the page stays in Japanese but a stuck learner is not blocked.
- Reusing the theory question types meant no new exercise code and the same typed-rōmaji support; fill-in answers stay in kana even though the sentences have kanji.

The 40 readings were drafted by eight parallel agents from one brief; all pass the validator, and a script searched them for grammar outside the level and found none. The same agents then rewrote them with kanji; a script confirmed that removing the markup gives back the kana text of all 478 sentences and of every question, so the readings match, and four readings were read by hand for the choice of kanji. They were not read one by one, so a text may still have an awkward sentence.

One thing learned: a gist must hold a single file. The app reads the first file of a gist, and a second file added by mistake to the index made it serve the old, empty one.
