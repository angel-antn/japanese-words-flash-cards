# Content is added through gists only

- **Date:** 2026-12-04
- **Status:** active

## Context
More content is coming soon, starting with level 2. The requirement: adding or changing content must never need a code change or a deploy. Code changes are for new functionality only. The gist structure was reviewed against that.

## Decision
The structure already met the requirement and was kept. The code has three fixed URLs (two when this was written) and no content: no level id, name or count appears in `src/`.

| To add | Where | Skill |
| --- | --- | --- |
| A vocabulary deck (N4, a new themed deck) | new word gist + entry in the main manifest | `add-level` |
| A kanji level | same, with `kind: "kanji"` and readings in `categoryNotes` | `add-level` |
| A theory level | new level gist + entry in the theory index | `add-theory` |
| Topics or questions in a theory level | edit that level's gist | `add-theory` |
| A reading level, or readings in one | new level gist + entry in the readings index, or edit the level's gist | `add-readings` |
| Words in a deck, tooltips, a level's name or description | edit the gist | `add-level` |

The two roots, both in `src/data/manifest.ts`:

- `MANIFEST_URL` → main manifest: decks and kanji levels. Optional fields per entry: `kind`, `categoryNotes`, `hideKanjiInQuestion`.
- `THEORY_URL` → theory index: theory levels, each `{ topics, questions }`.
- `READINGS_URL` → readings index: reading levels, each `{ readings, questions }`.

What the review added was the missing procedure, not structure: the `add-theory` skill, with the content rules in `.claude/skills/add-theory/content-brief.md`, next to `scripts/validate-theory.mjs`.

What does need code, by design: a new kind of section on the home, a new exercise type, a new study mode, a new per-level option.

## Why
- Checked two ways: a search of `src/` for level ids and names found none, and the app was run unmodified with the two index responses extended by a theory level 2, a kanji level 2 and a new deck. All three appeared on the home and opened, including a quiz of the new theory level.
- The two indexes were not merged into one. The theory index is separate so that app versions that predate the theory section, still cached on some devices as an installed PWA, do not show a theory level as a broken deck.
- A theory level stays one file per level rather than one per topic: the app loads a level with a single request, and the validator works on one file.
- Question ids are `topic position × 100 + n` and are never renumbered, because each device keys its "seen" history on them.
