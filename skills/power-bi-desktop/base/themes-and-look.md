# Themes and the look of a report

Desktop as of September 2026 (2.158). Tags such as `[2026-08]` give the release an item arrived in (cutoff rule in `SKILL.md`). Card and property names per visual are in `references/format-cards.md`.

## How themes work

- A report has a **base theme** (managed by Microsoft) and optionally a **custom theme JSON** on top. A custom theme only overrides what it defines. Formatting set directly on a visual wins over the theme until "Reset to default".
- Base themes in 2026: **Fluent 2** (the modern defaults) [2026-03 Preview, GA 2026-08], **Classic 2026** and **Classic 2018**. **New reports start on Fluent 2** in Desktop and the service [2026-08]; existing reports keep their base theme until it's changed in the Theme pane.
- Base theme files are named `CYyySUmm` (classic) and `Fluent2-CY26SUmm` (Fluent 2), from the calendar year and month of the service update. The newest one per release is in the table in `SKILL.md`. In a theme or `report.json`, copy the exact name from the target release's theme schema or from a saved report.
- **Which look to draw**: with a cutoff of August 2026 or later, new reports use the Fluent 2 look below. With an earlier cutoff, or for a report that stays on a classic base theme, use the classic look; its exact values aren't captured in this skill, so copy them from a report saved by the target release, or keep to the shared palette and Segoe UI text.

## Changing the theme in Desktop

- **Customize current theme** [2026-07 Preview]: with nothing selected, the Format pane shows report-wide visual defaults (background, border, header icons, tooltips, shadow, border thickness, corner radius, padding), color palettes, page size, background and wallpaper for all pages, and filter pane formatting. Changes form a custom theme on top of the base theme; export it or add it to organizational themes. The preview switch is "Modern visual defaults and customize theme improvements".
- **Theme pane** [2026-08]: sets the base theme, palettes, text styles, visual properties, page settings and the filter pane look, and imports or exports themes. Font overrides were removed from the base theme, so one font change in Text styles updates every visual.
- **Design ribbon** [2026-09]: themes, Theme pane, import and download themes, page size, page background and wallpaper. Built-in **Dark** and **Soft dark** themes use the Versa palette and follow Fluent 2 styling (switch back to a light theme before publishing if needed).
- **Update theme** in the Theme pane brings an existing report to the latest base theme defaults, for example table, matrix and card titles off from the September 2026 on-object updates [2026-09 Preview].
- Importing a theme file or switching built-in themes removes current customizations.

## Colors and fonts

- The default data colors are the same in the classic and Fluent 2 base themes: `#118DFF, #12239E, #E66C37, #6B007B, #E044A7, #744EC2, #D9B300, #D64550, #197278, #1AAB40, #15C6F4, #4092FF, #FFA058, #BE5DC9, #F472D0, #B5A1FF, #C4A200, #FF8080, #00DBBC, #5BD667, #0091D5, #4668C5, #FF6300, #99008A, #EC008C, #533285, #99700A, #FF4141, #1F9A85, #25891C, #0057A2, #002050` (from the `Fluent2-CY26SU08` base theme file in Microsoft's samples).
- Accessible built-in palettes exist (for example "Accessible Default"), and reports respect high-contrast mode.
- Fonts come from Power BI's fixed list (`base/mockups.md`); custom font files can't be added. Segoe UI renders on non-Windows devices too [2026-02].

## Theme JSON

Top-level keys (theme schema 2.154 and later):
- `name` (required), `$schema`, `dataColors` (series colors in order).
- Sentiment `good`, `neutral`, `bad`; divergent `maximum`, `center`, `minimum`, `null`.
- Structural colors: `foreground` (alias `firstLevelElements`), `foregroundNeutralSecondary` (`secondLevelElements`), `backgroundLight` (`thirdLevelElements`), `foregroundNeutralTertiary` (`fourthLevelElements`), `background`, `secondaryBackground`, `backgroundNeutral`, `backgroundDark`, `foregroundLight`, `foregroundDark`, `foregroundNeutralLight`, `foregroundNeutralDark`, `foregroundNeutralSecondaryAlt`, `foregroundNeutralSecondaryAlt2`, `foregroundNeutralTertiaryAlt`, `foregroundSelected`, `foregroundButton`, `accent`, `shapeStroke`, `disabledText`, `tableAccent`, `hyperlink`, `visitedHyperlink`, `mapPushpin`; plus `icons` (custom icon sets).
- `textClasses`: `callout`, `title`, `header`, `label`, and the secondary classes `largeTitle`, `semiboldLabel`, `largeLabel`, `smallLabel`, `lightLabel`, `boldLabel`, `largeLightLabel`, `smallLightLabel`, `dataTitle`, `smallDataLabel`. Each takes `fontSize` (8 to 60), `fontFace`, `fontWeight` and `color`. `fontFace` is a font name or a font stack such as `"'Segoe UI', wf_segoe-ui_normal, helvetica, arial, sans-serif"`.
- `visualStyles`: `{ "<visualType or *>": { "<style preset or *>": { "<card or *>": [ { "<property>": value } ] } } }`. Colors are `{ "solid": { "color": "#RRGGBB" } }` or a structural color name such as `"foreground"`. Theme colors are `{ "expr": { "ThemeDataColor": { "ColorId": 2, "Percent": 0.6 } } }`, where ColorId 0 and 1 are the background and foreground swatches and 2 is the first data color. Named style presets per visual type; `stylePreset` picks the default.
- `page` styles include `pageSize` (`base/canvas-and-pages.md`), `background`, `outspace` (wallpaper) and `displayArea` (vertical alignment). Structural colors can be referenced by name [2026-03].
- `baseTheme` [2026-07]: pick the base theme by name.
- A theme **can't** hold conditional formatting rules, and unknown properties make the import fail.

Which text class styles what (from Microsoft Learn; secondary classes inherit from their primary class unless set):

| Class | Styles |
|---|---|
| `callout` | card data labels, KPI indicators |
| `header` | key influencers headers |
| `title` | category and value axis titles, multi-row card title, slicer header |
| `largeTitle` (from `title`) | **visual titles** |
| `label` | table and matrix column headers, matrix row headers, table and matrix grid and values |
| `semiboldLabel` | key influencers profile text |
| `largeLabel` | multi-row card data labels |
| `smallLabel` | reference line labels, slicer date range labels, slicer numeric input text, slicer search box, key influencers influencer text |
| `lightLabel` | legend text, button text, category axis labels, funnel data and conversion rate labels, gauge target, scatter category labels, slicer items |
| `boldLabel` | matrix subtotals and grand totals, table totals |
| `largeLightLabel` | card category labels, gauge labels, multi-row card category labels |
| `smallLightLabel` | data labels, value axis labels |

`dataTitle` and `smallDataLabel` are in the schema but Learn doesn't say what they style.

## The Fluent 2 look

Values from the `Fluent2-CY26SU08` base theme file in Microsoft's sample reports. Use them for new reports and mockups with a cutoff of August 2026 or later (Fluent 2 was a preview from March 2026).

- **Page**: 1920 x 1080, canvas aligned Middle, wallpaper `#E6E6E6`, page background `#FAFAFA` at 14% transparency.
- **Every visual**: white background (`#FFFFFF`), 1 px border `#E6E6E6` with **8 px corner radius**, no shadow, padding 16 left, 14 top, 16 right, 16 bottom; title on at 15 pt and wrapping, subtitle on at 12 pt; space above subtitle 2, above divider 16, above plot area 16.
- **Text**: foreground `#242424`, secondary text `#616161`, tertiary `#BDBDBD`, accent `#0A5599`, secondary background `#F5F5F5`, shape stroke `#D1D1D1`, disabled `#B3B3B3`, hyperlink `#0078D4`. Text classes: callout Segoe UI Semibold 21 pt, header Segoe UI Semibold 12 pt, label Segoe UI 10.5 pt, title DIN 12 pt. The base theme sets no font for visual titles, so they take DIN from the title class (at 15 pt).
- **Charts**: axis titles off, axis labels 10.5 pt in `#616161`, solid gridlines `#F0F0F0` (no gridlines on the category axis), legend at the bottom without a title, line width 3 and **smooth** lines, 50% space between categories, stacked gap 2. Small multiples start as 1 column x 4 rows (column and line charts) or 4 columns x 1 row (bar charts).
- **Pie and donut**: legend on the right, labels "Data value, percent of total", donut inner radius 80% with the center value on.
- **Slicers**: no title, background or border; dropdown style with 4 px corners and an accent bar. The button slicer keeps a 12 pt title and no subtitle.
- **Buttons**: 4 px corners, no title, centered 10.5 pt white text; fill is the first data color darkened 20% (40% on hover, 60% when selected); disabled fill `#F0F0F0` with `#BDBDBD` text.
- **Page and bookmark navigators**: 4 px corners, no title, 10.5 pt text in `#242424`, `#D1D1D1` outline, 4 px between buttons; hover fill `#F5F5F5`, pressed fill `#E0E0E0`, and the selected button filled with the first data color darkened 40%, without an outline.
- **Text boxes, images and shapes**: no title or subtitle.
- **Tables and matrices**: style "None" with transparent header and value backgrounds, row padding 4, no horizontal gridlines. From the September 2026 base theme, tables, matrices and cards start with title and subtitle off [2026-09 Preview].
- Data colors are the same as the classic palette (above).
