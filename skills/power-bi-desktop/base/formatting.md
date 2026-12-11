# Formatting

The Format pane options that exist, for all visuals and per visual. Desktop as of September 2026 (2.158); tags such as `[2026-08]` give the release an item arrived in (cutoff rule in `SKILL.md`). Theme and PBIR card names are in brackets; the full card list per visual type is `references/format-cards.md`. Default values of the Fluent 2 look are in `base/themes-and-look.md`.

## Format pane

- Color picker with theme colors, and a reset for each section [2026-01].
- Section headers stay visible while you scroll [2026-09].
- Preview visuals show "(Preview)" and sit below a divider in the Visualizations pane [2026-04].
- On-object interaction updates [2026-09 Preview]: the Build flyout opens only from Add data; title and subtitle are separate items in Add to your visual. With the latest base theme, table, matrix and card visuals start with title and subtitle off; existing reports get this via Theme pane > Update theme.
- **Style presets** per visual type (`stylePreset`; built-in and theme-defined). Saving your own formatting as a preset arrives in November 2026 (`releases/2026-11.md`).

## All visuals (Format pane > General)

- **Title** (`title`: text, font, size, color, bold/italic/underline, alignment, background, wrap; text can come from a measure with fx), **subtitle** (`subTitle`), **divider** line (`divider`), **spacing** between title, subtitle, divider and visual (`spacing`). Spacing is set as Space above subtitle, Space above divider and Space above plot area [2026-07], replacing the older "space below" settings; existing reports keep their look, and custom themes should move to the new properties.
- **Effects**: background color/transparency or image (`background`), **visual border** (`border`: color, width, rounded corners), **shadow** (`dropShadow`: preset, position, color, transparency, blur, distance, spread, angle), and padding (`padding`).
- **Header icons** (`visualHeader`): show or hide each icon (focus mode, filter indicator, more options, drill controls, copy visual image, pin, see data layout, comment and others), colors, transparency; header tooltip (`visualHeaderTooltip`).
- **Tooltips** (`visualTooltip`): default, or a report page tooltip (`base/interactions.md`). Modern tooltip styling with an Actions footer for drill [Preview before 2026, GA 2026-01]. Tooltip options [2026-06]: show only the fields in the Tooltips well, or a sentence you write that can reference those fields, without a tooltip page.
- **Alt text** (`general.altText`, 250 characters), size and position (`general`: x, y, width, height), **Lock aspect** (`lockAspect`), layer order, tab order (Selection pane), **Action** (`visualLink`: the visual acts like a button, where the Format pane offers it).

## Charts (bar, column, line, area, combo, ribbon, waterfall, scatter)

- **X and Y axes**: type (categorical or continuous), range (min, max, logarithmic), title, labels, font, display units, decimals, concatenate labels, gridlines (style, color, width), invert range, space between categories.
  - Bar and column charts: "Rounded range" control, and the axis range stays stable when data labels are on [2026-06].
  - **Outer padding** (Columns, Bars or Lines > Layout > Outer padding) for bar, column, line, ribbon and waterfall charts; with Space between categories at 0% the bars fill the plot [2026-08].
  - **Initial scroll position**: Layout > Initial scroll position = End shows the latest categories on load [2026-09].
- **Data labels**: position, display units, background, per-series overrides, label density; **total labels** on stacked charts; **series labels** on line charts, with leader lines for them [2026-03].
- **Legend**: position, title, font.
- **Colors**: per series or per data point. Conditional formatting of bar and column colors (gradient, rules, field value). Conditional formatting by legend [2026-07]: bar, column, pie, donut and line visuals with a legend can be colored by gradient (by total or by category) or by a DAX measure; markers and series labels inherit it.
- **Lines**: stroke width, line style (solid, dashed, dotted), interpolation (linear, step, smooth), markers (shape, size, per series), shade area.
- **Plot area**: background image with transparency. A plot area color arrives in October 2026 (`releases/2026-10.md`).
- **Scatter**: markers near the edges stay fully visible (auto-fit) [2026-06].
- **Zoom slider**, scroll bar on categorical axes.
- **Small multiples**: bar, column, line and area charts only; grid up to **6 x 6**; scrolls for more; no forecast or trend line; no axis zoom. Visual calculations work in small multiples [2026-09].
- **Analytics pane** (varies by visual): constant line, min, max, average, median, percentile, trend line, **forecast** (line chart, continuous date axis, one series), **error bars** (line, bar and column charts, among others), anomaly detection (line), symmetry shading and ratio line (scatter).
- Secondary Y axis on line and combo charts.

## Pie and donut

- Legend, detail labels and slice colors as for other charts.
- **Donut center value** [2026-08]: the total or a custom measure in the hole, with format, display units, font, a label above or below, an image, and a center fill or image. It follows filters, cross-highlighting and drill.

## Table and matrix

- Style presets, grid lines, row padding, alternating rows, column headers, values, totals and subtotals (per level in matrix), stepped layout and indent, +/- icons, word wrap, blank rows (matrix).
- **Column width**: auto by content (the default again since [2026-01]), Grow to fit, fixed width and default width in px [2026-05] (can differ on mobile), drag to resize. Viewers can right-click a header to set a width in px or reset to the author's width; their changes last for the session [2026-09].
- **Conditional formatting** on values, totals and subtotals only: background color, font color (gradient, rules, field value), data bars, icons (built-in sets or image URLs), web URL. Fixed-width conditional formatting [2026-06].
- Sparklines (line or column) in value cells.
- Images in cells from columns with the Image URL data category, including OneLake file URLs [2026-08].
- **Matrix**: rows, columns, drill on rows or columns, expand/collapse, "show on rows" for values.
  - Auto-expand: newly added hierarchy levels on rows and columns can open expanded [2026-06]; matrices also auto-expand in embedded visuals and Explore [2026-05].
  - **Column header expand/collapse** [2026-08]: +/- icons on column headers when several fields are in Columns; icon color and size under Column headers > +/- icons.
  - **Freeze row headers** by default [2026-08]: Layout > Freeze > Row headers, saved with the report, can differ on the mobile layout; a right-click freeze lasts only for the session.
- **Custom totals** [2026-03 Preview, GA 2026-05]: choose the total per column, including Sum, Min, Max, Count, Count distinct, Average and None (None and Average came with GA).

## Card (new card visual, `cardVisual`)

- Several values in one visual (default up to 10 callouts per row [2026-02]), **Fit to space** (max 4 rows) or **Fixed size** px per card [2026-04] (mutually exclusive), grid arrangement.
- Callout (size, alignment, display units), reference labels (own area, default 50%, Detail values), divider, images (large image, callout image), accent bar and backgrounds, collage layout.
- Categories: one small-multiple card per category value. Category selection [2026-02]; selecting a category card filters other visuals [2026-04].
- **Image hover state** [2026-06]: alternate image, transparency, effects and background on hover.
- Conditional formatting of font, background and border colors.
- Trend charts inside cards arrive in November 2026 (`releases/2026-11.md`).

## Slicers

- **Classic slicer**: single select, Select all, search (Dropdown and Vertical list), hierarchy (Dropdown and Vertical list only), responsive layout (Tile and numeric range only). Relative date and time slicers show the rule, not the resolved dates. Paste a list of values to select them [2026-02]. Selection icon color [2026-06].
  - **Date picker** mode [2026-06 Preview, GA 2026-08]: relative defaults that roll forward on refresh; viewers switch between relative and manual dates; calendar button formatting. At GA [2026-08]: relative options anchored to today, the first date or the last date; calendar and slider; a **Single date** option (Slicer settings > Selection controls); clear selections from a header icon.
  - **Dropdown formatting** [2026-08]: border color, open icon color, hierarchy expand/collapse icon colors.
  - **Slider colors** [2026-09]: handles, selected range and track for Between, Before, After and Date picker slicers; round handles when Responsive layout is on, bars when off.
- **Button slicer and list slicer**: Horizontal, Vertical or Grid layout; Fit to space or Fixed size [2026-04]; images and labels; Force selection; paste values [2026-02]; sort by value only; selections hidden by other filters are not cleared. "Show selected first" and the list slicer dropdown arrive in October 2026 (`releases/2026-10.md`).
- **Input slicer** [Preview before 2026, GA 2026-02]: operators Contains any (default), Contains all, Does not contain any, Starts with any, Does not start with any, Is any, Is not any; numeric entries like `1-2`, `>2`, `<2`, `<>2`, `2*` [2026-05]; conditional formatting [2026-03].
- **Sync slicers** pane: keep a slicer's selection in step across pages, with or without showing it.

## Buttons, shapes and navigators

- Button types: blank, arrows, back, reset, information, help, Q&A (retiring), bookmark, plus page navigator and bookmark navigator.
- Per-state formatting (Default, On hover, On press, Disabled; Loading for data functions): text, icon, fill (color or image), border, shadow, glow, shape, rotation.
- Actions are in `base/interactions.md`.

## Text box

Rich text with fonts, sizes, colors, hyperlinks, bulleted and numbered lists (list formatting improved [2026-05]), and dynamic values. Dynamic values were authored with Q&A until September 2026; from [2026-09] you pick a field, summarization and filters instead, and values made with Q&A become read-only. The narrative visual's custom values work the same way.

## Maps

- **Azure Maps**: style picker sync [2026-04]; refreshed format pane [2026-05]; selections on by default [2026-06]; reference layer shape matching, and the map loads the filtered selection and autozooms [2026-08]; geocoding and reference layers [2026-09]: filtering re-evaluates a large reference layer, so a filtered view shows all its features (up to 30,000). The tenant admin must allow Azure Maps.
- **Shape map** [Preview before 2026, GA 2026-06]: built-in maps, custom TopoJSON or GeoJSON upload, map by URL, download uploaded maps.

## Images from OneLake [2026-08]

`https://onelake.dfs.fabric.microsoft.com/{workspace-id}/{item-id}/Files/{path}` works in image visuals, table and matrix cells, cards, button and list slicers, icons, reference layers and shape map files; Power BI signs in for the viewer.
