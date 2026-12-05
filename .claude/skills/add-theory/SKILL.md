---
name: add-theory
description: Add or update grammar theory in Japan Flashcards — a new theory level (e.g. "Teoría nivel 2") or new topics and questions in an existing one — by editing gists only, with no code change or redeploy. Use it when the user wants to "add level 2 of theory", "add a topic", "add more questions" or "fix a theory question" (also when asked in Spanish, e.g. "agregar teoría nivel 2", "añadir un tema").
allowed-tools: Bash, Read, Edit, Write, Agent
---

# Add or update theory (Japan Flashcards)

Theory is data. The app reads an **index gist** that lists the theory levels, and each level
points to a **level gist** shaped `{ "topics": [...], "questions": [...] }`. A new level or
topic shows up in the app as soon as the gists change. Touch code only for new functionality
(for example a new exercise type).

The types are in `src/data/theory.ts`. The writing rules and the JSON format of topics and
questions are in [content-brief.md](content-brief.md): read it before writing content.

## Prerequisites

1. Run from the project root.
2. `gh auth status` with the `gist` scope. If it is missing: `! gh auth login -s gist` and stop.
3. The index gist id is the `<ID>` in `THEORY_URL` (`src/data/manifest.ts`).

```bash
INDEX=$(grep -A1 "THEORY_URL" src/data/manifest.ts | grep -oE "[0-9a-f]{32}")
gh api gists/$INDEX --jq '.files | to_entries[0].value.content' > scratchpad/theory-index.json
jq -c '.[] | {id, name, url}' scratchpad/theory-index.json
```

## Step 1 — Get the level file

- **Existing level**: download it. `LEVEL` is the id at the end of its `url` in the index.
  ```bash
  gh api gists/$LEVEL --jq '.files | to_entries[0].value.content' > scratchpad/level.json
  ```
- **New level**: start from `{ "topics": [], "questions": [] }`.

## Step 2 — Write the content

Decide the topics with the user first: for each one an id (kebab-case, English, unique in
the level), a Spanish title and what it covers. Then write each topic and its 22 questions
following [content-brief.md](content-brief.md).

For many topics, write them in parallel with subagents (3 topics each works well): give each
one the brief, its topics and the source pages, and have it write one file per topic to
`scratchpad/theory/<topic-id>.json`.

## Step 3 — Merge into the level file

Append the new topics to `topics` in teaching order and their questions to `questions`,
giving each question `topic` (the topic id) and `id`.

**Question ids** are `topic position × 100 + n` (topic 3 has 301, 302…). They key the
"seen" history on each device, so never renumber existing questions: a new question in an
existing topic takes the next free number, and a new topic goes at the end of the level.

## Step 4 — Validate (required, stop if it fails)

```bash
node scripts/validate-theory.mjs scratchpad/level.json
```

It checks the shape, the question types, kana-only Japanese, blanks, tiles and duplicate ids.
It cannot check that the Japanese is correct: re-read tables, fill answers and translations,
above all て-forms, counters and adjective conjugations.

## Step 5 — Upload

- **Existing level**:
  ```bash
  FN=$(gh api gists/$LEVEL --jq '.files | keys[0]')
  jq -n --arg fn "$FN" --rawfile c scratchpad/level.json '{files: {($fn): {content: $c}}}' | gh api -X PATCH gists/$LEVEL --input -
  ```
  Then finish: the index does not change.
- **New level**: create its gist, then add it to the index.
  ```bash
  gh gist create scratchpad/level.json --public --filename theory-level-2.json --desc "Japan Flashcards — Teoría nivel 2"
  ```
  Add `{ "id": "level-2", "name": "Teoría nivel 2", "description": "...", "glyph": "文", "url": "<gist page URL>" }`
  to `scratchpad/theory-index.json` (`name` and `description` in Spanish, they are shown on
  the home) and PATCH the index gist the same way.

## Step 6 — Verify

```bash
node scripts/validate-theory.mjs <level gist URL>
```

Remind the user to reload the app. The app skips GitHub's 5-minute cache, so the change shows on the next load; the plain `raw` URL used by `curl` and the validator may still return the old version for a few minutes.

## Related content, also gist-only

Vocabulary decks, counters and kanji levels live in the main manifest and are handled by the
`add-level` skill. A kanji level is a deck with `kind: "kanji"`; its readings per kanji go in
`categoryNotes`.
