# New interfaces must be responsive

- **Date:** 2026-12-04
- **Status:** active

## Context
The app is a PWA used mostly on a phone, and also on desktop. The rule was stated when the counters section was added, ahead of any dedicated interface for it.

## Decision
Every new screen or component must be responsive: usable from a narrow phone up to desktop, with no horizontal scroll and no clipped or overlapping text.

## Why
A screen that only works at one width breaks the main use of the app, which is studying on a phone. Existing screens already follow this (Tailwind breakpoints, `FitText` for scaling text), so new ones keep to the same standard and are checked at phone width before being called done.
