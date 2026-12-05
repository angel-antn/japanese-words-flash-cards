# Academy logo in the header and app icon

- **Date:** 2026-12-04
- **Status:** active

## Context
The app's content follows the course of Academia Himeji, and its palette comes from the academy's cover slide. The user asked to put the academy's logo in the header.

## Decision
The header shows the academy's logo (castle and wordmark) in place of the generic icon, with "Japan Flashcards" next to it from the `sm` breakpoint up.

- The logo is the academy's trademark. It is used because the user, a student there, stated that they have the academy's permission. This was asked before doing it, since the app is public and the logo makes it look like the academy's own.
- `src/assets/logo.svg` was traced from a screenshot of the cover slide: the pink pixels were turned into a mask and outlined with macOS's contour detector (Vision), giving one path with even-odd fill, about 15 KB. No tool was installed.
- In the header the SVG is used as a CSS mask over `bg-primary`, so the logo's color comes from the theme and follows light and dark mode. It is shown in the app's blue, by request; the academy's own version is pink, which is the fill of the SVG file itself.

## Why
A mask keeps the color in the theme instead of in the image file, in line with the [central theme](2026-12-04-central-theme-and-dark-mode.md).

**App icon.** The installed app (PWA) and the browser tab use the castle alone, in white on the brand blue `#5ea7ef`:

- `public/pwa-512.png` and `public/pwa-192.png` are full-bleed squares, because phones cut the icon to their own shape. The castle is 285 px of the 512, which keeps it inside the safe zone of maskable icons.
- `public/favicon.svg` is the same drawing with rounded corners.
- The castle is the part of `src/assets/logo.svg` to the left of the wordmark. The PNGs were rendered from that SVG with a short Swift script; there is no build step for them.

The theory text stays written from scratch, not copied from the slides.
