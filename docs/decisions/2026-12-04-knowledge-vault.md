# Knowledge vault in docs/decisions

- **Date:** 2026-12-04
- **Status:** active

## Context
Work on the project happens across separate Claude Code sessions, and a new session does not remember what was decided in earlier ones.

## Decision
Every decision is written down as a markdown file in `docs/decisions/`, one file per decision, listed in the index in `docs/decisions/README.md`.

## Why
Plain markdown in the repo is versioned with the code, readable without any tool, and available to any future session. Claude's own memory only holds a pointer to this folder, so the repo stays the single source.
