# Academy logo in the header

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

Still unchanged: the favicon and the PWA icons in `public/` keep the old purple design. The theory text stays written from scratch, not copied from the slides.
