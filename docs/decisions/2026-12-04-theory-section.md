# Theory section with a question pool

- **Date:** 2026-12-04
- **Status:** active

## Context
A section for grammar theory was requested, apart from the flashcards and grouped by level, starting with level 1 from the course slides (`Nivel 1.pdf`, Academia Himeji, 16 classes). It also had to test the theory with a large, varied pool of exercises: single choice, fill in the blank and translation in both directions.

## Decision

**Data.** Theory has its own index gist, `THEORY_URL` in `src/data/manifest.ts`, listing the theory levels. Each level is one gist shaped `{ topics, questions }` (types in `src/data/theory.ts`).

| What | Gist |
| --- | --- |
| Theory index | `0b4a6d545413d22d2856d565d21e32ad` |
| Teoría nivel 1 (`level-1`) | `45fcef9882a0334ff95358940c30d105` |

**Level 1 content.** 15 topics and 330 questions, 22 per topic: 8 single choice, 6 fill, 4 translate es→jp, 4 translate jp→es. Topic ids, in order: `question-words`, `telling-time`, `place-company-means`, `listing-and-ending-particles`, `invitations`, `giving-and-receiving`, `adjectives`, `connecting-adjectives`, `reasons`, `counters-and-existence`, `comparisons`, `wanting-going-while`, `verb-groups-and-te-form`, `te-form-requests-and-rules`, `te-form-sequence-and-favors`. Question ids are `topic number × 100 + n`, so adding questions to a topic does not renumber the rest.

**Writing rules for the content.**
- The slides set the syllabus only. Every explanation and example was written new, not copied, because the slides are the academy's material and the app and gists are public.
- Where the slides differ from standard grammar, the standard form is taught (for example なんぼん / なんびき, plain form before ので, へ and に as interchangeable for destination).
- Japanese is kana only, with spaces between phrases. Kanji are practiced in their own section.

**Exercises.**
- Single choice: 4 options.
- Fill in the blank: typed in kana, checked against a list of accepted answers, katakana and spaces normalized.
- Translation, both directions: the learner taps word tiles in order. The question lists the right order, other accepted orders (`alts`) and 2–3 distractor tiles.
- A quiz picks at random, least-seen questions first; the counts are kept in `localStorage` under `jf.theory`.

**Screens** (`src/routes/Theory.tsx`): `/theory/:levelId` (topics and "practice everything"), `/theory/:levelId/:topicId` (reading page) and `/theory/:levelId/quiz` (`?n=` questions, optional `?topic=`).

`scripts/validate-theory.mjs` checks a level file or gist URL and must pass before uploading.

## Why
- A separate index, not entries in the flashcard manifest: the build already in production reads that manifest and would show a theory entry as a broken deck.
- Tiles for translation, not free typing: a typed translation has many correct wordings and cannot be checked reliably, and tiles work well on a phone.
- Fill is typed, so it differs from single choice and tests recall.
- No spaced repetition or score history for theory yet; only the seen counts. It can be added if wanted.

The 330 questions were drafted by five parallel agents from one brief, then all checked by the validator. Tables and fill answers of the riskiest topics (て-forms, counters, adjectives, time) were read by hand; the rest was not reviewed line by line.
