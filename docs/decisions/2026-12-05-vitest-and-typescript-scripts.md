# Tests in Vitest, validators in TypeScript

- **Date:** 2026-12-05
- **Status:** active

## Context
The repo had four `.mjs` files in `scripts/`: two validators for the content that goes to the gists, the checks they shared, and a self-check of the rōmaji converter built on Node's assertions. The question was raised of why they were not TypeScript with Jest.

## Decision

**Tests run on Vitest** (`pnpm test`), next to the code they test, as `*.test.ts`:

| File | What it covers |
| --- | --- |
| `src/lib/romaji.test.ts` | kana to rōmaji, particles, typed spellings |
| `src/lib/kana.test.ts` | whether a typed answer matches, in kana or rōmaji |
| `src/lib/furigana.test.ts` | parsing the `{kanji|reading}` markup |
| `src/lib/srs.test.ts` | when a card is due |
| `src/data/theory.test.ts` | the right answer as text, picking questions |
| `scripts/lib/check-level.test.ts` | the validators: good data passes, each kind of bad data is reported |

They cover logic only; there are no component or browser tests.

**The validators are TypeScript**: `scripts/validate-theory.ts` and `scripts/validate-readings.ts`, with the checks in `scripts/lib/`. They are still run from the terminal with `node`, which runs a `.ts` file as it is (Node 22.18 or newer). They import the app's own types (`Question`, `TheoryLevel`, `ReadingLevel`), type-only, so nothing of the app runs. `tsconfig.scripts.json` type-checks them in `pnpm build`.

Why two folders: the files directly in `scripts/` are the ones you run; `scripts/lib/` holds what they share and is not run by itself. The checks were moved into `lib/` so the tests can call them.

## Why
- **Vitest and not Jest.** The project is built with Vite, and Vitest uses the same module resolution and the `@` alias with a five-line config. Jest would need a transformer for TypeScript and settings for ES modules. The API is the same (`describe`, `it`, `expect`).
- **TypeScript for the validators.** They used to restate the shape of the data by hand. With the app's types, a change of format that the validator does not follow stops compiling.
- **Validators are not tests.** They check content before it is published, so they stay as commands; what is tested is their logic.
- The earlier choice of plain `.mjs` avoided adding a dependency for two scripts. With six test files and growing logic, a test runner is worth its one dev dependency.
