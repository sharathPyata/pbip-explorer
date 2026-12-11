# Canvas and pages

Desktop as of September 2026 (2.158). Tags such as `[2026-05]` give the release an item arrived in (cutoff rule in `SKILL.md`). How pages are stored in PBIR: `references/pbir-authoring.md`.

## Page size

Set in Format pane > Canvas settings, or on the Design ribbon [2026-09].

| Type (theme `pageSizeTypes` value) | Size in px |
|---|---|
| 16:9 (`Widescreen`, default type) | presets 1280 x 720 (HD), 1920 x 1080 (Full HD), 2560 x 1440 (QHD), 3840 x 2160 (4K) |
| 4:3 (`Standard`) | 960 x 720 |
| Letter (`Letter`) | 816 x 1056 |
| Tooltip (`Tooltip`) | 320 x 240. Learn says only that it's "optimized for tooltips"; Microsoft's 2026 sample reports use custom 600 x 450 tooltip pages |
| Custom (`Custom`) | any width and height in px (Learn states no minimum or maximum) |

The 4:3, Letter and Tooltip pixel sizes are long-standing Desktop behavior, not stated on Learn.

- Default for new pages: **1280 x 720** in classic reports; **1920 x 1080** (a Custom size set by the Fluent 2 base theme) once the Fluent 2 modern defaults are on [2026-03 Preview, GA 2026-08]. Existing pages keep their size.
- A theme can set the page size for **new** pages [2026-03]: `visualStyles.page.*.pageSize: [{ "pageSizeTypes": "Custom", "pageSizeWidth": 1920, "pageSizeHeight": 1080 }]`.
- Page view: Fit to page (default), Fit to width (tall pages then scroll vertically), Actual size. Vertical alignment of the canvas: Top or Middle.

## Backgrounds

- **Page background** fills the canvas; **wallpaper** fills the area around it. Both take a color, transparency and an image with fit options.
- The Theme pane [2026-07 Preview, GA 2026-08] and the Design ribbon [2026-09] set page size, background and wallpaper for all pages at once (`base/themes-and-look.md`).

## Managing pages

- Pages can be hidden (still reachable by buttons, bookmarks and drillthrough), reordered and duplicated, and one can be set as the landing page [2026-05].
- Page tabs scroll while you drag pages, and arrow buttons page through the tabs [2026-07].
- A report holds at most 1,000 pages (PBIR limit).

## Page types

- **Normal** page.
- **Drillthrough**: has fields in the Drillthrough well; Desktop adds a Back button automatically (`base/interactions.md`).
- **Tooltip**: Page information > Tooltip on; usually hidden; used as a report page tooltip (`base/interactions.md`).
- **Mobile layout**: a separate phone layout for a page, shown only in the iOS and Android apps.

## Mobile layout

- Drag visuals from the page onto a phone canvas with a fine snap grid, or auto-create the layout.
- Many format settings can be overridden for mobile, for example table and matrix column widths [2026-05] and the matrix's frozen row headers [2026-08].
- Tooltips are disabled on the mobile canvas (they work in the app). Background images and heavy overlap auto-create poorly.
- In the mobile apps (service): rotate view and Export to Excel [2026-08]; a page indicator and contact details in the Info drawer [2026-09].

## Automatic page refresh

A per-page setting for DirectQuery and some live connections; see `base/performance-and-limits.md`.
