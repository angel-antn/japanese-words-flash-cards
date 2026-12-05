# Category tooltips from the manifest

- **Date:** 2026-12-04
- **Status:** active

## Context
In the counters level a category name such as "Objetos planos (枚)" does not say which things the counter is used for. A tooltip with examples was requested when hovering a category.

## Decision
A level entry in the manifest gist can carry an optional `categoryNotes` object that maps a category, spelled exactly as in the words, to a short note:

```json
{ "id": "counters", "categoryNotes": { "objetos planos (枚)": "Hojas de papel, billetes, camisetas, platos, sellos, CD." } }
```

The app shows the note in a tooltip (`src/components/Tip.tsx`) on the category chips of the filter, on the category badge of each word row, and on the badge of the session screen. A category with no note gets no tooltip, so N5 is unchanged.

Behavior of the tooltip:

- Mouse: shows on hover, hides on leave. Keyboard: shows on focus.
- Touch: shows on tap and hides by itself after 3 seconds. On a filter chip the tap also toggles the filter, as before.
- It is positioned with `position: fixed` and clamped to the viewport, so it never causes horizontal scroll; near the bottom edge it opens above.
- Light background (`bg-popover` with a border), by request; the first version was dark.

Notes hold examples only. A remark that つ only goes from 1 to 10 was removed from its note by request.

## Why
The notes are content, so they live with the data in the gists and can be edited without a deploy, like the words. The manifest was chosen over the word gist because a word gist is a plain array with no place for per-category data, and `validateManifest` already passes extra fields through.

No tooltip library was added: none was installed, and a library tooltip (Radix) does not open on tap, which the [responsive rule](2026-12-04-new-interfaces-must-be-responsive.md) requires. The component is about 70 lines.

## Layout fixes made in the same pass
Found while checking the counters level at 320, 390 and 1280 px, all in `src/routes/LevelDetail.tsx`:

- The meaning of a word row was truncated next to a long category badge ("2 máquinas o v…"). It now wraps.
- At 320 px the selection controls ("0 de 201 seleccionadas" and the two buttons) overflowed the screen. They now wrap.
- On a phone the search placeholder was cut off because the sort select sat beside it. They now stack below the `sm` breakpoint.
