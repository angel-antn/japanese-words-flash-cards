# Counters as a level in the manifest

- **Date:** 2026-12-04
- **Status:** active

## Context
A new section was requested for Japanese counters, 1 to 10 for each, plus the days of the month from 1 to 31. It was raised as a possible new feature.

## Decision
Counters are a new entry in the manifest gist, not new code:

```json
{ "id": "counters", "name": "Contadores", "url": "https://gist.github.com/angel-antn/1de35820c0b99713017d36ad11119bb6" }
```

The gist started with 201 cards. Each counter is one category, named `<use> (<kanji>)`:

| Category | Ids |
| --- | --- |
| `cosas en general (つ)` | 1–10 |
| `personas (人)` | 11–20 |
| `objetos planos (枚)` | 21–30 |
| `objetos largos (本)` | 31–40 |
| `objetos pequeños (個)` | 41–50 |
| `animales pequeños (匹)` | 51–60 |
| `animales grandes (頭)` | 61–70 |
| `aves y conejos (羽)` | 71–80 |
| `máquinas y vehículos (台)` | 81–90 |
| `libros y cuadernos (冊)` | 91–100 |
| `vasos y tazas (杯)` | 101–110 |
| `ropa (着)` | 111–120 |
| `pares de calzado (足)` | 121–130 |
| `casas y edificios (軒)` | 131–140 |
| `pisos (階)` | 141–150 |
| `veces (回)` | 151–160 |
| `edad (歳)` | 161–170 |
| `días del mes (日)` | 171–201 |
| `precio en yenes (円)` | 202–220 |

The price counter 円 was added later (2026-12-04): 19 cards, from 100 to 1.000 in hundreds and from 1.000 to 10.000 in thousands (`ひゃくえん` 百円 … `いちまんえん` 一万円), which makes 220 cards. Unlike the other counters it does not go from 1 to 10, because prices in yen start in the hundreds; those amounts also practice the sound changes of 百 and 千 (さんびゃく, ろっぴゃく, はっぴゃく, さんぜん, はっせん).

Conventions used for the entries:

- `word` is the reading (`いっぽん`), `kanji` is the kanji numeral plus the counter (`一本`), `meaning` is the number plus what is counted (`1 objeto largo`, `Piso 3`, `Día 14 del mes`).
- One reading per card. Where two are in use, the more common one was taken: `ななにん` over `しちにん`, `はちかい` for 階 and `はっかい` for 回, `さんわ`/`ろくわ`/`じゅうわ` for 羽.

## Why
The manifest already accepts any level id, and levels already give filtering by category, the three study modes and spaced repetition, so a level needs no code and no deploy. A dedicated counters feature (for example a table per counter, or drilling a counter with arbitrary numbers) was not built; it can be added later on top of the same gist.

The Escribir mode compares the typed answer with exactly `word` or `kanji`, so a card with two readings joined by `/` could never be answered. That is why each card has a single reading.

The level id is `counters`, in English, per the [language decision](2026-12-04-english-for-files-names-and-docs.md); its name, description and categories are UI content and stay in Spanish.
