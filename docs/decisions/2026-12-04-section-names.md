# Section names

- **Date:** 2026-12-04
- **Status:** active

## Context
The home lists the entries of the manifest. With counters added, not every entry is a JLPT level, and the N5 entry was named "N5 - Vocabulario recomendado".

## Decision
The `name` of each manifest entry, as shown on the home:

| id | name |
| --- | --- |
| `n5` | Vocabulario recomendado N5 |
| `counters` | Contadores |
| `kanji-intro` | Kanji introductorio |
| `kanji-1` | Kanji nivel 1 |
| `kanji-verbs` | Kanji de verbos |

The theory levels, in the theory index, are `intro` "Teoría introductorio" and `level-1` "Teoría nivel 1". The home groups everything under three headings: Flashcards, Kanji and Teoría, and its title is "Elige qué estudiar".

Only the `name` in the manifest gist changed. The ids stay the same, so saved progress and selections are not affected.

## Why
Requested as is: the name leads with what the section contains, and the level goes last.
