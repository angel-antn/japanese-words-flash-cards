# Hide the kanji in the question, per level

- **Date:** 2026-12-04
- **Status:** active

## Context
With Japanese as the question (日本語 → Español), the Flashcard and Elegir modes show the kanji under the reading. For counters the kanji is the numeral plus the counter (`三台`), so it gives the number away. For vocabulary it is useful and tells homophones apart (`あつい` 暑い / 熱い).

## Decision
A level entry in the manifest gist can set `hideKanjiInQuestion: true`. It is set for `counters` and not for `n5`.

When it is set and the Japanese side is the question, `src/routes/Session.tsx` passes the word to FlashcardView and ChoiceView without its kanji. Everything else is unchanged:

- Español → 日本語: the kanji is still shown, because there it is part of the answer.
- Escribir: unchanged; the kanji is shown with the correct answer and is still accepted as a typed answer.
- The word list of the level still shows the kanji.

In the same pass the home subtitle changed from "Selecciona tu nivel JLPT para empezar a practicar." to "Selecciona un nivel JLPT o una sección para empezar a practicar.", since counters are not a JLPT level.

## Why
The behavior depends on the content, not on the app, so it is a flag on the level next to the data, like `categoryNotes` in the [tooltip decision](2026-12-04-category-tooltips-from-the-manifest.md). Hiding the kanji for every level was ruled out because it would hurt vocabulary levels.

Known limit: in Flashcard 日本語 → Español the back of the card shows only the meaning, so in a level with the flag the kanji is not shown on that card at all.
