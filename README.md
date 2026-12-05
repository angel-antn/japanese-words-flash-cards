# Japan Flashcards

A PWA for studying Japanese: vocabulary flashcards by JLPT level, kanji decks and grammar theory with exercises. React + Vite + Tailwind, no backend: the data lives in GitHub gists and progress is kept in the browser. The interface is in Spanish.

## What it does

- **Levels**: N5 is active; N4 and N3 show as "Próximamente" (coming soon) when the manifest lists them with `url: ""`.
- **Filter** by category (colored chips), search by kana, kanji or meaning, and sort by most missed, unseen or あ → ん.
- **Three modes**: Flashcard, Elegir (multiple choice) and Escribir (typing, Spanish → kana; accepts katakana and kanji).
- **Spaced repetition**, Leitner style: 5 boxes with intervals of 0, 1, 3, 7 and 21 days. "Repaso del día" plays the words that are due, "Practicar las que fallo" the ones missed at least once.
- **Session**: visible category, audio through `speechSynthesis`, undo for the last answer, keyboard shortcuts (space flips, ← missed, → got it, 1-4 in Elegir), and "Repetir solo estas" at the end.
- **Kanji**: decks marked `kind: "kanji"` use the same engine but quiz the written form: the card shows the kanji, and the reading goes with the answer. In Escribir you read the kanji and type its reading.
- **Lecturas** (readings): short texts to practice reading, 20 per level, written with the grammar and vocabulary of that level. They are written with kanji, and the reader chooses the aid: furigana (default), rōmaji or none; furigana can be left off the kanji of the level's kanji decks. The page is Japanese only; tapping a sentence shows the translation of that sentence. Each reading has a pool of questions.
- **Teoría** (theory): grammar topics by level, each a short reading page with patterns, tables and examples, plus a question pool to practice one topic or the whole level. Four exercise types: single choice, fill in the blank (typed in kana), and translation in both directions by tapping word tiles in order. A quiz favors the questions seen least. The reading page and the exercises show rōmaji above the kana, generated in the app, with a switch to hide it. Typed answers are accepted in kana or rōmaji.
- **Tu progreso** (your progress): streak, sessions and correct answers for the week, an 8-week calendar, a bar per Leitner stage and the categories with the most misses. Local data is deleted from here.

## Development

```bash
pnpm install
pnpm dev       # http://localhost:5173
pnpm build     # tsc + vite build → dist/
pnpm lint
pnpm test      # Vitest: unit tests of the logic in src/lib, src/data and scripts/lib
```

Deployed on Netlify with `netlify.toml` (Node 22, publishes `dist/`).

## Data

The app loads live from gists, with no rebuild:

1. **Manifest** (`MANIFEST_URL` in `src/data/manifest.ts`): an array of levels `{ id, name, description, url }`. A level with `url: ""` shows as disabled. An optional `categoryNotes` object (`{ "<category>": "<note>" }`) gives a category a tooltip, used for the examples of each counter. An optional `glyph` is the Japanese character shown as the card's emblem on the home. An optional `hideKanjiInQuestion: true` hides the kanji while the Japanese side is the question, for levels where it gives the answer away.
2. **One gist per level**: an array of words.

```json
{ "id": 1, "word": "いしゃ", "kanji": "医者", "meaning": "Doctor", "category": "profesiones" }
```

`kanji` can be `null`. `category` is lowercase; when missing, the word falls under `variados`. Gist page URLs are converted to raw automatically. A `localStorage` cache serves as the offline fallback.

3. **Theory index** (`THEORY_URL` in `src/data/manifest.ts`): an array of theory levels `{ id, name, description, url }`, each pointing to a gist shaped `{ topics, questions }`. The types are in `src/data/theory.ts`. Check a level before uploading it (Node 22.18 or newer runs the TypeScript file as it is):

```bash
node scripts/validate-theory.ts level.json   # or the gist URL
```

4. **Readings index** (`READINGS_URL`): an array of reading levels, each pointing to a gist shaped `{ readings, questions }`. The types are in `src/data/readings.ts`. Check a level with `node scripts/validate-readings.ts level.json`.

Other optional fields of a manifest level: `kind: "kanji"` (see Kanji above).

Content never needs a code change: a new deck, kanji level, theory level or topic is only gists. To add or update a level from Claude Code: `/add-level` (`.claude/skills/add-level`). It validates the JSON, uploads the gist and updates the manifest. For theory levels and topics: `/add-theory` (`.claude/skills/add-theory`). For readings: `/add-readings`.

## Structure

```
src/
  context/FlashcardsContext.tsx  global state: levels, selection, stats, session, Leitner
  data/                          types, remote loading and cache, manifest URLs, theory types and loading
  routes/                        LevelList (home), LevelDetail, Session, Readings, Theory, Progress, InstallGuide
  components/                    FlashcardView, ChoiceView, TypingView, TheoryQuestion, QuizRun, Jp, SessionSummary, Tip, ui/
  lib/                           categories (chip hues), theme (dark mode), srs, speech, kana, romaji, furigana, utils
scripts/
  validate-theory.ts             checks a theory level before it goes to its gist
  validate-readings.ts           checks a reading level before it goes to its gist
  lib/                           the checks themselves, shared by both and tested
```

## Theme

Every color is a token in `src/index.css`: `:root` is the light theme and `.dark` the dark one. The palette is blue `#5ea7ef` (`primary`: what you can press or have selected) and pink `#ff7bac` (`highlight`: titles, numbers, progress). Components use the semantic names (`bg-primary`, `text-highlight`, `bg-success`…), never a fixed color. Dark mode is a switch in the menu and follows the system until the user chooses.

## Local storage

| Key            | Contents                                         |
| -------------- | ------------------------------------------------ |
| `jf.selection` | selected ids per level                           |
| `jf.stats`     | per word: `seen`, `wrong`, `box`, `due`          |
| `jf.days`      | days with practice (streak and calendar)         |
| `jf.sessions`  | the last 200 finished sessions                   |
| `jf.theory`    | times each theory question was shown             |
| `jf.readings`  | best quiz result of each reading                 |
| `jf.readingAid`| `furigana`, `romaji` or `none` in the readings   |
| `jf.romaji`    | `off` when rōmaji is hidden in the theory        |
| `jf.theme`     | `light` or `dark`, once chosen in the menu       |
| `jf.cache:*`   | manifests, words and theory for offline use      |
