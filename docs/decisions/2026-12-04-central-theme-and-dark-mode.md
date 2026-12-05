# Central theme, brand palette and dark mode

- **Date:** 2026-12-04
- **Status:** active

## Context
Colors were spread over the code: fixed Tailwind colors in the menu, the progress page and the category chips, plus `[var(--success)]` and `text-white` in several components. A new palette was wanted, based on the pink and blue of the course's cover slide, along with a dark mode switch in the menu and a switch for rōmaji.

## Decision

**One place for colors.** Every color is a token in `src/index.css`: `:root` is the light theme, `.dark` the dark one. Components only use the semantic names; no fixed Tailwind color, hex value or `var(--…)` remains in `src/`.

| Token | Use |
| --- | --- |
| `brand-blue` `#5ea7ef`, `brand-pink` `#ff7bac` | the exact brand colors |
| `primary` | blue, the primary color |
| `highlight` | pink, the secondary color |
| `success`, `destructive`, each with `-foreground` | right and wrong |
| `streak` | the flame of the daily streak |
| `overlay` | backdrop behind dialogs and the menu |
| `--chip-bg`, `--chip-fg`, `--chip-border` | lightness and chroma of category chips |

- **Primary and highlight are the exact brand colors, in both themes, with white text on them**, as the course's cover does. This was the user's call after seeing the alternative: a first version used deeper tones in the light theme (`#1f72c7`, `#d42c70`) so that white text reached a contrast of 4.8:1, and they looked wrong next to the brand. The cost is known and accepted: white text on these colors is about 2.5:1, so text on a colored background should be bold or large.
- **How the two colors share a screen**, so that every screen shows both:
  - Blue is what you can press or have selected: buttons, links, switches, checked rows, focus, the arrow of a card. The logo in the header is blue too.
  - Pink is where you are and how you are doing: the short bar under each page title (`.title-accent`), numbers and steps, progress bars, the label of a box, the menu header.
- **Category chips** are `chip chip-N` (`src/lib/categories.ts`). `chip-N` only sets a hue; the theme sets lightness and chroma, so the 16 chip colors follow light and dark mode from two lines.
- `theme-color` and the PWA manifest colors in `index.html` and `vite.config.ts` cannot read CSS, so they repeat `#5ea7ef` and white, with a comment pointing to the theme.

**Dark mode.** "Modo oscuro" switch in the hamburger menu. It puts the `dark` class on `<html>` and saves the choice in `localStorage` (`jf.theme`). Until the user picks, the app follows the system setting. A small script in `index.html` applies it before the first paint, so there is no flash; `src/lib/theme.ts` holds the same logic for the switch.

**Switch.** `src/components/ui/switch.tsx`, a `role="switch"` button with its label. Used for dark mode and for rōmaji, which was a toggle button before.

The first version had the roles the other way round (pink primary, blue secondary). They were swapped on request the same day, which took an edit of the two theme blocks and nothing else.

**Home.** The home was redesigned in the same pass, as it looked too plain: a hero with a blue-to-pink gradient and the day's numbers (streak, cards to review, mastered), and one card per section with a Japanese character as its emblem, a progress bar and its counts. The emblem is the optional `glyph` field of a manifest or theory-index entry (語, 数, 漢, 動, 文); without it the card falls back to one per kind.

## Why
- With the tokens in one file, a new palette is an edit of two blocks, and light and dark stay in step.
- A fixed rule for which color does what keeps screens balanced without deciding case by case.
- No switch library was added: the component is about 45 lines and none was installed.

The app icon and favicon are image files, so they repeat the brand blue; see the [logo decision](2026-12-04-academy-logo-in-the-header.md).
