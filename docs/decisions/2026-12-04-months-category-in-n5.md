# Months category in N5

- **Date:** 2026-12-04
- **Status:** active

## Context
Date vocabulary was requested for N5: today, yesterday, tomorrow, last and next week, the months and the days of the week.

## Decision
Only the months were added: a new `meses` category with 12 words, ids 567–578 (`いちがつ` 一月 … `じゅうにがつ` 十二月), appended at the end of the N5 gist.

Everything else in the request was already in the gist and was left untouched:

- `tiempo` (ids 75–109): today, yesterday, tomorrow, this/last/next week, month and year, parts of the day, the `まい-` words.
- `días de la semana` (ids 64–70): Sunday to Saturday.

The days of the month (`ついたち`, `ふつか`…) are not in the N5 gist; they live in the [counters level](2026-12-04-counters-as-a-manifest-level.md).

## Why
Adding the existing words again would create duplicate cards. The months got their own category, like `días de la semana`, so they can be filtered and studied as a set.
