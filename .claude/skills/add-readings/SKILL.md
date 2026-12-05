---
name: add-readings
description: Add or update readings in Japan Flashcards — a new reading level, or new readings and questions in an existing one — by editing gists only, with no code change or redeploy. Use it when the user wants to "add readings", "add a reading level", "more texts to read" or "fix a reading" (also when asked in Spanish, e.g. "agregar lecturas", "lecturas nivel 2").
allowed-tools: Bash, Read, Edit, Write, Agent
---

# Add or update readings (Japan Flashcards)

Readings are data. The app reads an **index gist** that lists the reading levels, and each
level points to a **level gist** shaped `{ "readings": [...], "questions": [...] }`. A new
level or reading shows up in the app as soon as the gists change.

The types are in `src/data/readings.ts`. The writing rules and the JSON format of a reading
and its questions are in [content-brief.md](content-brief.md): read it before writing.

## Prerequisites

1. Run from the project root.
2. `gh auth status` with the `gist` scope. If it is missing: `! gh auth login -s gist` and stop.
3. The index gist id is the `<ID>` in `READINGS_URL` (`src/data/manifest.ts`).

```bash
INDEX=$(grep -A1 "READINGS_URL" src/data/manifest.ts | grep -oE "[0-9a-f]{32}")
gh api gists/$INDEX --jq '.files | to_entries[0].value.content' > scratchpad/readings-index.json
jq -c '.[] | {id, name, url}' scratchpad/readings-index.json
```

## Step 1 — Decide the level's scope with the user

A reading must be understandable with what the learner has studied, so before writing fix:

- **The grammar allowed**: the topics of the matching theory level and of the levels before
  it, written out as a list of what is allowed and what is not.
- **The known vocabulary**: export the flashcard decks to a word list (`word = meaning`).
- **The length**: 6–9 sentences for the introductory level, 10–14 for level 1.
- **The readings**: for each one an id (kebab-case, rōmaji, unique in the level), a Japanese
  title, a tag (Cuento, Yōkai, Cultura, Historia, Leyenda, Diálogo, Vida diaria…) and what
  it is about. Mix the tags so the level does not feel repetitive.

## Step 2 — Write the content

Write each reading and its 10 questions following [content-brief.md](content-brief.md). For
many readings, write them in parallel with subagents (5 readings each works well): give each
one the brief, the level's grammar and word list, and its readings, and have it write one
file per reading to `scratchpad/readings/<level>/<reading-id>.json`.

## Step 3 — Merge into the level file

Append the readings to `readings` in the order they should be read, and their questions to
`questions`, giving each question `topic` (the reading id) and `id`.

**Question ids** are `reading position × 100 + n` (reading 3 has 301, 302…). They key the
"seen" history on each device, so never renumber existing questions, and add a new reading
at the end of the level.

## Step 4 — Validate (required, stop if it fails)

```bash
node scripts/validate-readings.mjs scratchpad/level.json
```

It checks the shape, that every kanji carries a reading in the markup, the question types,
blanks and tiles. It cannot check
that the Japanese is correct or inside the level's grammar: re-read the texts.

## Step 5 — Upload

- **Existing level**: PATCH its gist with the new file. The index does not change.
  ```bash
  FN=$(gh api gists/$LEVEL --jq '.files | keys[0]')
  jq -n --arg fn "$FN" --rawfile c scratchpad/level.json '{files: {($fn): {content: $c}}}' | gh api -X PATCH gists/$LEVEL --input -
  ```
- **New level**: create its gist, then add
  `{ "id": "level-2", "name": "Lecturas nivel 2", "description": "...", "glyph": "読", "kanjiDecks": ["kanji-intro", "kanji-1", "kanji-2"], "url": "<gist page URL>" }`
  (`kanjiDecks` are the ids of the kanji decks studied up to that level: the reader can leave
  their kanji without furigana)
  to the index and PATCH the index gist the same way.

A gist must hold one file only: the app reads the first file of the gist. When patching,
use the file name the gist already has (`keys[0]` above), never a new one.

## Step 6 — Verify

```bash
node scripts/validate-readings.mjs <level gist URL>
```

GitHub can take up to a minute to serve an edited gist; then reload the app.
