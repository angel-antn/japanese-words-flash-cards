# English for files, names and documentation

- **Date:** 2026-12-04
- **Status:** active

## Context
The code and file names were already in English, but the README, the `add-level` skill and the first version of this vault were written in Spanish.

## Decision
Everything a developer reads is in English: file and folder names, identifiers, code comments, commit messages, the README, skills and this vault.

Two things stay in Spanish, because they are product content and not documentation:

- The app's UI text. The app is for Spanish speakers learning Japanese.
- The word data in the gists: `meaning` values and `category` names such as `profesiones`.

## Why
English is the convention for code, so one language across code and docs avoids mixing two in the same file, and keeps the repo readable to any contributor or tool. The alternative, Spanish documentation over English code, was the previous state and was ruled out for being inconsistent.
