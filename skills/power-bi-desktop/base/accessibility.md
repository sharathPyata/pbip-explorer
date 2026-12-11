# Accessibility

Desktop as of September 2026 (2.158); nothing here changed during 2026 up to September (cutoff rule in `SKILL.md`).

- **Alt text** on every visual that carries meaning (Format > General > Alt text, **250 characters**; can come from a measure for dynamic text). Describe the insight, not the visual type.
- **Tab order** (Selection pane > Tab order): set a logical order; hide decorative shapes and images from it.
- **Contrast**: at least **4.5:1** between text and background. Don't use color as the only signal; add markers, icons or text. Avoid pairing red and green, green and brown, blue and purple, green and blue, light green and yellow, blue and grey, green and grey, green and black.
- **Markers**: turn them on for line, area, combo and scatter charts and use a different marker shape per series.
- Keep titles plain (no jargon), font sizes consistent, slicers in the same place on every page, and visual counts low.
- Viewers can use the keyboard everywhere (Shift+? lists shortcuts), and Alt+Shift+F11 shows a screen-reader table of a visual's data, in the visual's sort order. Report page tooltips aren't read by screen readers, so don't put essential information only in tooltips.
- Desktop and the service apply Windows high-contrast themes to reports automatically. Accessible built-in palettes exist (`base/themes-and-look.md`). Conditional formatting icons in high-contrast mode arrive in November 2026 (`releases/2026-11.md`).
