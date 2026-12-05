# Verb kanji deck

- **Date:** 2026-12-04
- **Status:** active

## Context
Besides the kanji of level 1, a deck was requested with the kanji of the most basic verbs (ir, comer, beber, fumar…), all in ます form.

## Decision
A second kanji deck in the main manifest: `kanji-verbs`, "Kanji de verbos", `kind: "kanji"`, gist `07ac72af5f13e41718df8956a8fc92d1`. It was added with gists only, with no code change.

- 74 verbs, all in ます form, written with their kanji: `word` is the reading (いきます), `kanji` the written form (行きます).
- **Categories are the verb groups**: `grupo 1` (40), `grupo 2` (22), `grupo 3` (12), matching the theory topic on verb groups and the て-form. Each group has a category note with its rule.
- 70 of the verbs are taken from the user's N5 deck, with the same kanji and Spanish meaning. Four basic ones were added that the N5 deck lacks: 来ます, 作ります, 乗ります, 閉めます.
- Verbs with no kanji in normal writing (します, あります, います) are left out.

"Fuma" in the list the user gave for the level 1 deck meant fumar: 吸います is in this deck.

## Why
A separate deck keeps "Kanji nivel 1" tied to the course's kanji, while verbs can be drilled on their own. Reusing the N5 entries keeps one meaning per verb across the app. Grouping by verb group makes the deck double as practice for telling the groups apart.
