# Knowledge vault

A record of the project's decisions: what was decided and why. One file per decision.

## Adding one

Create `YYYY-MM-DD-short-title.md` in this folder, shaped like this:

```markdown
# Decision title

- **Date:** YYYY-MM-DD
- **Status:** active | superseded by [another](file.md)

## Context
The problem or question at hand.

## Decision
What was chosen.

## Why
The reasons, and which alternatives were ruled out.
```

Then add a line to the index below. When a decision changes, the old one is not deleted: mark it as superseded and link the new one.

## Index

<!-- newest first: - [YYYY-MM-DD — Title](file.md) — one-line summary -->
- [2026-12-05 — Tests in Vitest, validators in TypeScript](2026-12-05-vitest-and-typescript-scripts.md) — `pnpm test` runs Vitest on the logic; the content validators are `.ts` files that share the app's types
- [2026-12-05 — Readings section](2026-12-05-readings-section.md) — a section to practice reading: 20 readings and 200 questions per level, written with kanji and a choice of furigana, rōmaji or nothing; translation on tap; own index gist
- [2026-12-04 — Introductory level](2026-12-04-introductory-level.md) — "Kanji introductorio" (10 kanji, 68 cards) and "Teoría introductorio" (15 topics, 330 questions); level 1 kanji deck cleaned so no word repeats across the three kanji decks
- [2026-12-04 — Academy logo in the header and app icon](2026-12-04-academy-logo-in-the-header.md) — the Academia Himeji logo, used with the academy's permission as stated by the user; traced to `src/assets/logo.svg`; the app icon is its castle in white on blue
- [2026-12-04 — Central theme, brand palette and dark mode](2026-12-04-central-theme-and-dark-mode.md) — all colors are tokens in `src/index.css` (blue `#5ea7ef` primary, pink `#ff7bac` secondary, and what each is used for); dark mode switch; home redesign
- [2026-12-04 — Skip the gist CDN cache](2026-12-04-skip-the-gist-cdn-cache.md) — gist requests carry a timestamp so an edited gist shows on the next load, not 5 minutes later
- [2026-12-04 — Verb kanji deck](2026-12-04-verb-kanji-deck.md) — `kanji-verbs`: 74 basic verbs in ます form with their kanji, grouped by verb group
- [2026-12-04 — Content is added through gists only](2026-12-04-content-is-added-through-gists-only.md) — new levels, topics and decks never need code; what goes where, and the `add-theory` skill
- [2026-12-04 — Theory reading page redesign and rōmaji](2026-12-04-theory-reading-page-and-romaji.md) — sections as cards, audio on examples, progress per topic; rōmaji generated from the kana and shown above it, with a toggle
- [2026-12-04 — Theory section with a question pool](2026-12-04-theory-section.md) — theory levels in their own gists, 15 topics and 330 questions for level 1, four exercise types
- [2026-12-04 — Kanji section as decks of kind "kanji"](2026-12-04-kanji-section.md) — kanji levels are manifest decks with `kind: "kanji"`; level 1 has 95 cards for 40 kanji, one category per kanji, words in full kanji
- [2026-12-04 — Section names](2026-12-04-section-names.md) — manifest names are "Vocabulario recomendado N5" and "Contadores"; ids unchanged
- [2026-12-04 — Hide the kanji in the question, per level](2026-12-04-hide-kanji-in-the-question-per-level.md) — `hideKanjiInQuestion` on a manifest level hides the kanji while Japanese is the question; set for counters
- [2026-12-04 — Category tooltips from the manifest](2026-12-04-category-tooltips-from-the-manifest.md) — a level can carry `categoryNotes`; the app shows them in a tooltip on hover, focus or tap
- [2026-12-04 — New interfaces must be responsive](2026-12-04-new-interfaces-must-be-responsive.md) — every new screen or component works from phone to desktop, checked at phone width
- [2026-12-04 — Counters as a level in the manifest](2026-12-04-counters-as-a-manifest-level.md) — counters are a `counters` level with its own gist (201 cards, one category per counter), with no code change
- [2026-12-04 — Months category in N5](2026-12-04-months-category-in-n5.md) — `meses` (12) added to the N5 gist; the other date words were already there
- [2026-12-04 — Adjective categories in N5](2026-12-04-adjective-categories-in-n5.md) — `adjetivos い` (56) and `adjetivos な` (39) added to the N5 gist, with the conventions used
- [2026-12-04 — English for files, names and documentation](2026-12-04-english-for-files-names-and-docs.md) — everything in the repo is written in English; the app's UI text and word data stay in Spanish
- [2026-12-04 — Knowledge vault in docs/decisions](2026-12-04-knowledge-vault.md) — decisions are recorded as markdown files in this folder
