# Adjective categories in N5

- **Date:** 2026-12-04
- **Status:** active

## Context
The N5 word gist had no adjectives. Two sections were requested: i-adjectives and na-adjectives, with the most common ones.

## Decision
Two new categories in the N5 gist, appended after the existing 471 words:

- `adjetivos い`: 56 words, ids 472–527.
- `adjetivos な`: 39 words, ids 528–566.

Conventions used for the entries:

- Na-adjectives are stored in dictionary form, without the な (`きれい`, not `きれいな`).
- Homophones with different kanji are separate entries, told apart by the meaning: `あつい` 暑い / 熱い, `はやい` 速い / 早い.
- Color adjectives (`あかい`, `あおい`…) are left out, since the `colores` category already holds the colors as nouns.
- Words normally written in kana have `kanji: null` (`つまらない`, `まずい`, `うるさい`, `かっこいい`, `だめ`, `ハンサム`).

## Why
The category already says which kind of adjective a word is, so the な would only add a character to type in the Escribir mode. Appending keeps every existing id, so saved progress in `jf.stats` is not affected.

With 18 categories and 16 chip colors in `src/lib/categories.ts`, the two new categories reuse the first two colors (red and orange). Left as is.
