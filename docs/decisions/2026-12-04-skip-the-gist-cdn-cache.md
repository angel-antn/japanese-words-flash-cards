# Skip the gist CDN cache

- **Date:** 2026-12-04
- **Status:** active

## Context
GitHub serves a gist's raw file with `cache-control: max-age=300`. After editing a gist, the app kept receiving the old copy for up to 5 minutes: a new deck added to the manifest showed "Nivel no encontrado". The app's "Limpiar caché" button did not help, because it only clears the copy in `localStorage`.

## Decision
`fetchJson` in `src/data/remote.ts` adds a changing query string (`?t=<timestamp>`) to every gist request. The CDN treats each request as a new address, so the app always gets the current gist. The `localStorage` cache keys still use the plain URL, so the offline fallback is unchanged.

## Why
Content is edited through gists and should be visible on the next load, without waiting. The cost is that no request is served from GitHub's cache: each load of the app makes two small requests (manifest and theory index) plus one per level opened, which is fine for this app's traffic. If GitHub ever rate-limits it, the timestamp can be rounded to the minute to get shared caching back with at most a minute of delay.
