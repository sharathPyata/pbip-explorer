---
name: power-bi-desktop
description: What Power BI Desktop can and cannot do, for agents building Power BI reports (PBIP/PBIR/TMDL) or HTML mockups of Power BI reports. Covers visuals and formatting, canvas limits, themes and the Fluent 2 look, interactions, bookmarks, DAX and visual calculations, file formats, accessibility, performance and export limits, retirements, plus one section per monthly Desktop release from June 2026 so work can be capped at a given version. Reference files list every format card per visual and how to write PBIR files.
---

# Power BI Desktop: capabilities and limits

Researched 11 December 2026 (two passes) from Microsoft Learn, the Power BI monthly feature summaries and other Power BI blog announcements, Microsoft's report theme JSON schema for each Desktop release (2.154 to 2.160), the public PBIR JSON schemas, and Microsoft's 2026 sample reports. Part A is the stable base (true for the **May 2026 release, version 2.154**, and later). Part B adds one section per monthly release, **June 2026 (2.155) through November 2026 (2.160)**. December 2026 had not shipped when this was written.

Files in this skill:
- `SKILL.md` (this file): capabilities, limits and the monthly releases.
- `reference/format-cards.md`: every Format pane card for every visual type, with the release that added the newer ones.
- `reference/pbir-authoring.md`: how to write PBIR files by hand (schema versions, data roles per visual, literals, selectors, pages, bookmarks, report settings, custom visuals).

## 0. How to use this skill (read first)

**Version cutoff rule.** The person or task may name a Desktop release, either by month ("up to September 2026") or by version ("2.158"). Then:

1. Read Part A, then read Part B **in order and stop after the named release**. Ignore every section after it.
2. A feature from a later section does not exist for this task, even if it would help. Do not design it into a mockup and do not write it into PBIR or TMDL.
3. If Part A says something "changed in <month>", the change applies only if that month is at or before the cutoff.
4. If no release is named, assume the newest release in Part B (November 2026, 2.160) and say so in your output.
5. If the cutoff is earlier than May 2026, also drop the items in A12 that are newer than the cutoff.
6. The reference files tag anything newer than May 2026 with its release, for example `[2.157]`. Apply the same cutoff there.
7. Retirements (A13) apply whatever the cutoff, because they describe what will stop working.
8. The version on the person's machine is in Desktop under Help > About. The middle number maps to the month (table below).

**Preview rule.** Items marked **Preview** must be turned on under File > Options and settings > Options > Preview features (unless the section says otherwise), can change, and may not work after publishing. Use them only if the person says preview features are fine. In a mockup, label a preview feature as "(Preview)". **GA** means generally available. **Unlabeled** means Microsoft gave no status; treat it as available in that release.

| Release | Desktop version | First build seen | Newest base theme in that release | Source of the version number |
|---|---|---|---|---|
| March 2026 | 2.152 | 2.152.882.0 | | March feature summary |
| April 2026 | 2.153 | 2.153.910.0 | | April feature summary |
| May 2026 (base) | 2.154 | 2.154.956.0 / 2.154.1260.0 | `CY26SU05` / `Fluent2-CY26SU05` (inferred) | Desktop update archive |
| June 2026 | 2.155 | 2.155.756.0 | same as May (no SU06 theme exists) | Desktop update archive |
| July 2026 | 2.156 | 2.156.951.0 | `CY26SU07` / `Fluent2-CY26SU07` | Desktop update archive |
| August 2026 | 2.157 | 2.157.879.0 | `CY26SU08` / `Fluent2-CY26SU08` | download catalog (Microsoft doesn't list it on Learn) |
| September 2026 | 2.158 | 2.158.1177.0 | `CY26SU09` / `Fluent2-CY26SU09` | download catalog |
| October 2026 | 2.159 | 2.159.883.0 | `CY26SU10` / `Fluent2-CY26SU10` | download catalog |
| November 2026 | 2.160 | 2.160.1151.0 (2.160.1233.0 Store build, Dec 2026) | `CY26SU11` / `Fluent2-CY26SU11` | November feature summary |

Patch builds keep the same 2.1xx number, so 2.160.anything is the November 2026 release. Base theme names come from each release's theme schema (`baseTheme` list) and appear in a report's `report.json` (`themeCollection.baseTheme.name`).

---

# PART A: Base capabilities (up to and including May 2026, version 2.154)

## A1. Rules for faithful mockups and reports

- **Every element on the canvas must be one Power BI object**: a built-in visual (A3), a text box, shape, image, button or navigator, or a named custom visual from AppSource that you flag as custom. If you can't name the visual type and its formatting options, Power BI can't render it.
- **Positions are absolute pixels** on a fixed-size page. There is no flow layout, no CSS, no responsive grid. Visuals can overlap; layer order comes from the Selection pane.
- **Only formatting that exists in the Format pane or theme JSON is allowed** (A4, A5, A8 and `reference/format-cards.md`). Common mockup traps that Power BI **cannot** do natively:
  - Gradient fills on bars, areas or shapes (only solid colors with transparency, plus gradient *conditional formatting* of colors).
  - Custom web fonts or font files. Fonts come from a fixed list (Segoe UI family, Arial, Calibri, Cambria, Candara, Consolas, Constantia, Corbel, Courier New, DIN, Georgia, Tahoma, Times New Roman, Trebuchet MS, Verdana and similar). Font sizes are in points (theme schema allows 8 to 60); in an HTML mockup at 100% zoom, 1 pt = 1.333 px.
  - Hover animations, transitions, or CSS effects. Hover states exist only where Power BI offers them: button, navigator and new slicer states, and a few visual-specific options such as the card image hover state.
  - Interactive controls inside tooltips (report page tooltips are not interactive and can't scroll).
  - Independent scrolling regions on a page. Only a visual's own content scrolls (table, matrix, slicer, card or button slicer in fixed-size mode).
  - Icons or images inside chart data labels or axis labels; images per bar.
  - Charts with no built-in equivalent: Sankey, chord, radar, word cloud, bullet, box plot, calendar heat map, violin, network graph, true histogram (use binning plus a column chart), and before October 2026 (Part B) a Gantt chart. Use an AppSource custom visual and say so. Microsoft's own "Power BI Visuals" sample uses **Deneb** (Vega and Vega-Lite) and **HTML Content** for bespoke visuals. Core HTML and Vega visuals are only "planned" on Microsoft's roadmap (November 2026), not available.
  - Conditional formatting of table or matrix **headers** (only values, totals and subtotals).
  - Coloring a text value directly; it needs a measure that returns a color.
- **Decoration**: prefer built-in titles, subtitles, padding, borders, rounded corners and the new card visual over stacks of shapes and text boxes; Microsoft's 2026 sample refresh removed extra shapes and text boxes this way. Page background, page wallpaper and visual backgrounds can still be images when a design needs baked-in panels or logos.
- **Annotate behavior** in a mockup: which visuals cross-filter or highlight which, slicer sync, bookmarks and their buttons, drillthrough targets, tooltip pages.
- **Keep the visual count modest.** Every visual sends at least one query. The hard limit is 1,000 visuals per page (PBIR), but performance guidance is to keep pages light.
- **Avoid retiring features** in new designs (A13): the Q&A visual and Q&A button (retire February 2027), R and Python visuals (retire May 2027), and the Bing-based Map and Filled map (deprecation scheduled). Use Copilot or the narrative visual, built-in or custom visuals, Azure Maps or Shape map instead.
- **Accessibility is part of a faithful report** (A14): alt text, tab order, contrast, not relying on color alone.

## A2. Canvas, pages and page types

**Page size** (Format pane > Canvas settings, or the Design ribbon):

| Type (theme `pageSizeTypes` value) | Size in px |
|---|---|
| 16:9 (`Widescreen`, default type) | presets 1280 x 720 (HD), 1920 x 1080 (Full HD), 2560 x 1440 (QHD), 3840 x 2160 (4K) |
| 4:3 (`Standard`) | 960 x 720 |
| Letter (`Letter`) | 816 x 1056 |
| Tooltip (`Tooltip`) | 320 x 240. Learn says only that it's "optimized for tooltips"; Microsoft's 2026 sample reports use custom 600 x 450 tooltip pages |
| Custom (`Custom`) | any width and height in px (Learn states no minimum or maximum) |

The 4:3, Letter and Tooltip pixel sizes are long-standing Desktop behavior, not stated on Learn.

- Default for new pages: **1280 x 720** in classic reports; **1920 x 1080** (a Custom size set by the Fluent 2 base theme) once the Fluent 2 modern defaults are on (preview from March 2026, GA in August 2026, Part B). Existing pages keep their size.
- A theme can set the page size for **new** pages (since March 2026): `visualStyles.page.*.pageSize: [{ "pageSizeTypes": "Custom", "pageSizeWidth": 1920, "pageSizeHeight": 1080 }]`.
- Page view: Fit to page (default), Fit to width (tall pages then scroll vertically), Actual size. Vertical alignment of the canvas: Top or Middle.
- **Page background** fills the canvas; **wallpaper** fills the area around it. Both take a color, transparency and an image with fit options.
- Pages can be hidden (still reachable by buttons, bookmarks and drillthrough), reordered, duplicated, and one can be set as the landing page (GA May 2026).
- **Page types by purpose**: normal, **drillthrough** (has fields in the Drillthrough well; Desktop adds a Back button automatically), **tooltip** (Page information > Tooltip on; usually hidden), **mobile layout** (a separate phone layout per page, shown only in the iOS and Android apps).
- **Mobile layout**: drag visuals from the page onto a phone canvas with a fine snap grid, or auto-create the layout. Many format settings can be overridden for mobile (for example table and matrix column widths). Tooltips are disabled on the mobile canvas (they work in the app). Background images and heavy overlap auto-create poorly.
- **Automatic page refresh** (DirectQuery and some live connections only) is a per-page setting; see A15.

## A3. Built-in visuals

PBIR `visualType` ids below are checked against Microsoft's theme schema and sample files. Data roles for each visual are in `reference/pbir-authoring.md`.

| Visual | `visualType` | Use and notes |
|---|---|---|
| Stacked bar / column | `barChart` / `columnChart` | Part of whole by category. Legend = series. |
| Clustered bar / column | `clusteredBarChart` / `clusteredColumnChart` | Compare series side by side. |
| 100% stacked bar / column | `hundredPercentStackedBarChart` / `hundredPercentStackedColumnChart` | Share by category. |
| Line | `lineChart` | Trends. Secondary Y axis, markers, series labels, error bars, forecast, anomaly detection. |
| Area, stacked area, 100% stacked area | `areaChart`, `stackedAreaChart`, `hundredPercentStackedAreaChart` | Magnitude over time. |
| Line and stacked / clustered column | `lineStackedColumnComboChart` / `lineClusteredColumnComboChart` | Two value scales; one or two Y axes. |
| Ribbon | `ribbonChart` | Rank changes over periods. |
| Waterfall | `waterfallChart` | Running contributions; Breakdown field optional. |
| Funnel | `funnel` | Stages. |
| Scatter / bubble / dot plot | `scatterChart` | X, Y, size, legend, play axis. |
| Pie, donut | `pieChart`, `donutChart` | Few categories. Donut center value (GA August 2026, Part B). |
| Treemap | `treemap` | Hierarchical part to whole. |
| Map, filled map (Bing) | `map`, `filledMap` | **Avoid**: deprecation scheduled. Desktop offers "Upgrade maps" to Azure Maps. |
| Azure Maps | `azureMap` | Bubbles, heat map, filled, 3D columns, reference layers, markers. Tenant admin must allow it. |
| Shape map | `shapeMap` | Custom TopoJSON regions (GA June 2026, Part B; preview before). |
| ArcGIS for Power BI | (not in Microsoft's theme schema; copy from a saved file) | Esri maps; some features need an ArcGIS account. |
| Gauge (radial) | `gauge` | Value vs min, max, target. |
| Card (new) | `cardVisual` | One or many KPI callouts, reference labels, images, categories. Legacy single card (`card`) and multi-row card (`multiRowCard`) still exist via "Restore default visuals". |
| KPI | `kpi` | Value, target, trend axis. |
| Slicer (classic) | `slicer` | Dropdown, Vertical list, Tile, Between, Before, After, Relative date, Relative time; Date picker from June 2026 (Part B). |
| Button slicer | `advancedSlicerVisual` | Tile-like buttons with images, callouts, states, grid. |
| List slicer | `listSlicer` | Rich list with hierarchy, images, search. |
| Input slicer (was "Text slicer") | `textSlicer` | Free text or numbers with operators; GA February 2026; also an input box for translytical task flows. |
| Table | `tableEx` | Max 150 columns. Sparklines, conditional formatting. |
| Matrix | `pivotTable` | Rows, columns, values, drill, stepped layout, subtotals. |
| Key influencers, Decomposition tree | `keyDriversVisual`, `decompositionTreeVisual` | AI visuals. |
| Narrative (Copilot or custom text) | `aiNarratives` | Generated or authored text summaries. Opens in Copilot mode for users with a Copilot license (April 2026). |
| Q&A | `qnaVisual` | **Do not use.** Retires February 2027 (A13). |
| Paginated report visual | `rdlVisual` | Embeds a paginated (RDL) report. |
| Metrics (Goals) | `scorecard` | Scorecard metrics. |
| Power Apps, Power Automate | (certified visuals; copy the id from a saved file) | Embed an app or a flow button. |
| R, Python | `scriptVisual`, `pythonVisual` | Static images; 150,000-row input cap; no interactivity. **Retire May 2027** (A13). |
| Text box, Shape, Image | `textbox`, `shape`, `image` | Rich text; shapes with text, fill, rotation, actions; images from file, URL or a data column. |
| Button, Page navigator, Bookmark navigator | `actionButton`, `pageNavigator`, `bookmarkNavigator` | See A7. |
| Group (Selection pane) | `visualGroup` container, not a `visualType` | Groups visuals for layering, hiding and bookmarks. |

**Shapes** (`shape` tile shapes): rectangle, rounded rectangle (by % or px), oval, line, triangle (isosceles, right), arrow, chevron arrow, pentagon arrow, pentagon, hexagon, octagon, parallelogram, trapezoid, heart, pill, speech bubble, tab shapes (cut or rounded corners).

## A4. Formatting shared by all visuals (Format pane > General)

Theme and PBIR card names in brackets (full list in `reference/format-cards.md`).
- **Title** (`title`: text, font, size, color, bold/italic/underline, alignment, background, wrap; text can come from a measure with fx), **subtitle** (`subTitle`), **divider** line (`divider`), **spacing** between title, subtitle, divider and visual (`spacing`).
- **Effects**: background color/transparency or image (`background`), **visual border** (`border`: color, width, rounded corners), **shadow** (`dropShadow`: preset, position, color, transparency, blur, distance, spread, angle), and padding (`padding`).
- **Header icons** (`visualHeader`): show or hide each icon (focus mode, filter indicator, more options, drill controls, copy visual image, pin, see data layout, comment and others), colors, transparency; header tooltip (`visualHeaderTooltip`).
- **Tooltips** (`visualTooltip`): default, or a report page (A7), with modern tooltip styling and an Actions footer for drill (GA January 2026).
- **Alt text** (`general.altText`, 250 characters), size and position (`general`: x, y, width, height), **Lock aspect** (`lockAspect`), layer order, tab order (Selection pane), **Action** (`visualLink`: the visual acts like a button, where the Format pane offers it).
- **Style presets** per visual type (`stylePreset`; built-in and theme-defined).

## A5. Visual-specific formatting (highlights)

**Charts (bar, column, line, area, combo, ribbon, waterfall, scatter)**
- X and Y axes: type (categorical or continuous), range (min, max, logarithmic), title, labels, font, display units, decimals, concatenate labels, gridlines (style, color, width), invert range, space between categories.
- Data labels: position, display units, background, per-series overrides, label density; **total labels** on stacked charts; **series labels** on line charts with leader lines (March 2026).
- Legend: position, title, font. Colors per series or per data point. Conditional formatting of bar and column colors (gradient, rules, field value).
- Line: stroke width, line style (solid, dashed, dotted), interpolation (linear, step, smooth), markers (shape, size, per series), shade area.
- Plot area: background image with transparency (a plot area color arrived in October and November 2026, Part B).
- **Zoom slider**, scroll bar on categorical axes, **small multiples** (bar, column, line and area only; grid up to **6 x 6**; scrolls for more; no forecast or trend line; no axis zoom).
- **Analytics pane** (varies by visual): constant line, min, max, average, median, percentile, trend line, **forecast** (line chart, continuous date axis, one series), **error bars** (line, bar and column charts, among others), anomaly detection (line), symmetry shading and ratio line (scatter).
- Secondary Y axis on line and combo charts.

**Table and matrix**
- Style presets, grid lines, row padding, alternating rows, column headers, values, totals and subtotals (per level in matrix), stepped layout and indent, +/- icons, word wrap, blank rows (matrix).
- Column width: auto by content (default again since January 2026), Grow to fit, fixed width and default width in px (GA May 2026, can differ on mobile), drag to resize.
- **Conditional formatting** on values, totals and subtotals only: background color, font color (gradient, rules, field value), data bars, icons (built-in sets or image URLs), web URL.
- Sparklines (line or column) in table and matrix value cells.
- Matrix: rows, columns, drill on rows or columns, expand/collapse, "show on rows" for values. Matrix column header expand/collapse and freeze defaults arrived later (Part B).
- **Custom totals** (GA May 2026): choose the total per column, including Sum, Min, Max, Count, Count distinct, Average and None.

**Card (new card visual)**
- Several values in one visual (default up to 10 callouts per row since February 2026), **Fit to space** (max 4 rows) or **Fixed size** px per card (April 2026; mutually exclusive), grid arrangement.
- Callout (size, alignment, display units), reference labels (own area, default 50%, Detail values), divider, images (large image, callout image; image hover state GA in June 2026, Part B), accent bar and backgrounds, collage layout, categories (one small-multiple card per category value; selecting one filters other visuals).
- Conditional formatting of font, background and border colors.
- Trend charts inside cards arrived only in November 2026 (preview, Part B).

**Slicers**
- Classic slicer: single select, Select all, search (Dropdown and Vertical list), hierarchy (Dropdown and Vertical list only), responsive layout (Tile and numeric range only). Relative date and time slicers show the rule, not the resolved dates. Paste a list of values to select them (February 2026).
- Button slicer and list slicer: Horizontal, Vertical or Grid layout; Fixed size or Fit to space; images and labels; Force selection; "Show selected first" arrived later (Part B); paste values; sort by value only; selections hidden by other filters are not cleared.
- Input slicer: operators Contains any (default), Contains all, Does not contain any, Starts with any, Does not start with any, Is any, Is not any; numeric entries like `1-2`, `>2`, `<2`, `<>2`, `2*` (GA May 2026); conditional formatting (March 2026).
- **Sync slicers** pane: keep a slicer's selection in step across pages, with or without showing it.

**Buttons, shapes, navigators**
- Button types: blank, arrows, back, reset, information, help, Q&A (retiring), bookmark, plus page navigator and bookmark navigator.
- Per-state formatting (Default, On hover, On press, Disabled; Loading for data functions): text, icon, fill (color or image), border, shadow, glow, shape, rotation.
- See A7 for actions.

**Text box**: rich text with fonts, sizes, colors, hyperlinks, bulleted and numbered lists (list formatting improved May 2026), and dynamic values (authored with Q&A before September 2026; see Part B).

## A6. Data point limits (what the visual shows before sampling)

| Visual | Limit |
|---|---|
| Bar/column, ribbon (categorical axis) | window of 500 categories at a time; top 60 series |
| Bar/column (continuous axis) | 10,000 points; sample of 500 categories; top 20 series |
| Line, area | high-density line sampling (designed to keep peaks) |
| Scatter (high density) | 3,500 points by default, up to 10,000 |
| Pie, donut | 3,500 points; legend only top 1,000; with details top 500 x 20 |
| Treemap | 3,500 points; group top 500; details top 20 |
| Funnel | top 3,500 |
| Waterfall | 3,500; with breakdown, window of 30 categories and top 200 breakdowns |
| Map, filled map | 3,500 points (filled: top 500 categories, top 20 series) |
| Azure Maps | 30,000 points; reference layers render up to 30,000 features at a time |
| Shape map | 1,500 points; top 500 categories |
| KPI trend | bottom 3,500 |
| Table | window of 500 rows at a time; **max 150 columns** |
| Matrix | window of 500 rows at a time; top 100 grouping columns |
| Slicer, multi-row card | window of 200 rows at a time |
| Custom visuals, Power Apps | 1,000 points by default, up to 30,000 |
| R and Python | 150,000 rows |
| What-if parameter | 1,000 unique values (more are evenly sampled) |

## A7. Interactions, navigation and filters

- **Cross-filter and cross-highlight**: selecting a data point filters or highlights other visuals on the page. Format > **Edit interactions** sets each pair to Filter, Highlight or None. Line, scatter and map visuals can be cross-filtered but **not** cross-highlighted. A report setting makes cross-filtering the default instead of highlighting. Ctrl+click selects multiple points.
- **Drill**: hierarchies on axes or rows; drill mode, drill up, next level, expand all. "Apply drill down filters to" can make drilling filter the whole page.
- **Drillthrough**: right-click a data point to go to a drillthrough page filtered to it. Options: Keep all filters, cross-report drillthrough (service only, same workspace, enabled in report settings), drillthrough by button. Field parameters can't be drillthrough fields.
- **Tooltips**: default, or a report page tooltip assigned automatically (by Tooltip fields) or manually (Format > Tooltips > Page; only pages marked as Tooltip are listed). Not interactive, no scrolling, no R/Python visuals inside, clusters can't be tooltip fields, not on dashboards, and screen readers can't read them.
- **Filters pane**: visual, page, report and drillthrough filters. Filter types: basic, advanced, Top N, relative date, relative time. Filters can be hidden or locked, the pane can be hidden or formatted, and an Apply button can be required.
- **Bookmarks** capture the current page, filters, slicers (and slicer type), selection, sort, drill location, visibility (Selection pane), spotlight and focus mode. Per bookmark: **Data**, **Display**, **Current page** on/off, **All visuals** or **Selected visuals**. Groups play in order in View mode. Bookmarks do **not** capture visual position or size; a slicer added to a page after its bookmarks were made is cleared when they are applied; custom visuals may not support them. Personal bookmarks are a service feature for viewers.
- **Button actions**: Back, Bookmark, Drill through, Page navigation, Q&A (retiring), Web URL, Apply all slicers, Clear all slicers, Data function (translytical task flows). Destinations and tooltips can come from a **text** measure (fx); a numeric measure can't be used. Ctrl+click to test in Desktop.
- **Page navigator** builds buttons for pages (can include or exclude hidden and tooltip pages). **Bookmark navigator** builds buttons for a bookmark group.
- **Show/hide pattern**: hide visuals in the Selection pane, save bookmarks with Display only, wire buttons to them.
- **Translytical task flows** (GA March 2026): a button with the Data function action calls a Fabric user data function, often fed by input slicers, to write back or call APIs. Optional parameters and default values GA in May 2026. Needs Fabric.
- **Personalize visuals** lets viewers change a visual in the service if the report allows it.
- **Field parameters**: a slicer that swaps the fields or measures a visual uses. Not supported by AI visuals or Q&A; no "none" option; no implicit measures; not usable as drillthrough or tooltip fields. Persist hierarchy level is a report setting (January 2026).
- **Query reduction** (Optimize ribbon, A15): the Query reduction preset turns off cross-highlighting and cross-filtering and adds an Apply button to the filter pane; Customize can add Apply buttons to slicers and filters.

## A8. Themes

- **Base theme** (managed by Microsoft) + optional **custom theme JSON** on top. A custom theme only overrides what it defines. Formatting set directly on a visual wins over the theme until "Reset to default".
- Base themes from 2026: **Fluent 2** (modern defaults; values in B3), **Classic 2026**, **Classic 2018**. Fluent 2 was preview from March 2026 and became the default for new reports in August 2026 (Part B). Base theme files are named `CYyySUmm` (classic) and `Fluent2-CY26SUmm` (calendar year and month of the service update).
- The default data colors are the same in the classic and Fluent 2 base themes: `#118DFF, #12239E, #E66C37, #6B007B, #E044A7, #744EC2, #D9B300, #D64550, #197278, #1AAB40, #15C6F4, #4092FF, #FFA058, #BE5DC9, #F472D0, #B5A1FF, #C4A200, #FF8080, #00DBBC, #5BD667, #0091D5, #4668C5, #FF6300, #99008A, #EC008C, #533285, #99700A, #FF4141, #1F9A85, #25891C, #0057A2, #002050` (from the `Fluent2-CY26SU08` base theme file in Microsoft's samples).
- **Theme JSON** (top-level keys in the 2.154 theme schema):
  - `name` (required), `$schema`, `dataColors` (series colors in order)
  - sentiment `good`, `neutral`, `bad`; divergent `maximum`, `center`, `minimum`, `null`
  - structural colors: `foreground` (alias `firstLevelElements`), `foregroundNeutralSecondary` (`secondLevelElements`), `backgroundLight` (`thirdLevelElements`), `foregroundNeutralTertiary` (`fourthLevelElements`), `background`, `secondaryBackground`, `backgroundNeutral`, `backgroundDark`, `foregroundLight`, `foregroundDark`, `foregroundNeutralLight`, `foregroundNeutralDark`, `foregroundNeutralSecondaryAlt`, `foregroundNeutralSecondaryAlt2`, `foregroundNeutralTertiaryAlt`, `foregroundSelected`, `foregroundButton`, `accent`, `shapeStroke`, `disabledText`, `tableAccent`, `hyperlink`, `visitedHyperlink`, `mapPushpin`; plus `icons` (custom icon sets)
  - `textClasses`: `callout`, `title`, `header`, `label` and secondary classes `largeTitle`, `semiboldLabel`, `largeLabel`, `smallLabel`, `lightLabel`, `boldLabel`, `largeLightLabel`, `smallLightLabel`; each takes `fontSize` (8 to 60), `fontFace`, `fontWeight`, `color`
  - `visualStyles`: `{ "<visualType or *>": { "<style preset or *>": { "<card or *>": [ { "<property>": value } ] } } }`. Colors are `{ "solid": { "color": "#RRGGBB" } }` or a structural color name such as `"foreground"`. Theme colors are `{ "expr": { "ThemeDataColor": { "ColorId": 2, "Percent": 0.6 } } }`. Named style presets per visual type; `stylePreset` picks the default. Card and property names per visual: `reference/format-cards.md`.
  - `page` styles include `pageSize` (A2), `background`, `outspace` (wallpaper), `displayArea` (vertical alignment); since March 2026 structural colors can be referenced by name.
  - `baseTheme` (pick the base theme by name) arrived in July 2026 (Part B).
- A theme **can't** hold conditional formatting rules; unknown properties fail the import; importing or switching built-in themes removes current customizations.
- Accessible built-in palettes exist (for example "Accessible Default"); high-contrast mode is respected in reports.

## A9. Model, DAX and calculations

- **Storage modes**: Import, DirectQuery, Dual, Direct Lake (on OneLake, GA March 2026; on SQL endpoint), live connection to a Power BI semantic model or Analysis Services, and composite models (DirectQuery to Power BI semantic models and AS plus local tables).
- **Relationships**: one-to-many, one-to-one, many-to-many; single or both cross-filter direction; one active path between two tables (others inactive, used with `USERELATIONSHIP`); limited relationships across source groups.
- **Calculations**: measures, calculated columns, calculated tables, **calculation groups** (Model view), dynamic format strings, field parameters (GA July 2025), **visual calculations** (GA May 2026), **DAX user-defined functions** (preview until June 2026, Part B).
- **What-if parameters** (Modeling > New parameter > Numeric range): create a parameter with min, max and increment, a measure named `<Parameter> Value`, and optionally a slider slicer. At most 1,000 unique values; meant for measures, not dimension calculations.
- **Groups and bins**: right-click a column > New group. List groups for text, bins by size or count for numbers and dates. They become model fields (`GroupRef` in PBIR). Clusters can be created on scatter charts.
- Avoid implicit measures in designs that use calculation groups or field parameters (they require explicit measures).
- `NAMEOF` and `TABLEOF` return an object's name or table reference (February 2026); useful in field parameters, calculation groups and UDFs.
- Authoring surfaces: formula bar, **DAX query view** (run queries, update the model from code), **TMDL view** (script the model as TMDL and apply), Model view, Power Query editor (M; a new Get Data experience in preview from May 2026).
- Security: row-level security roles defined with DAX in Desktop; role members are assigned in the service. Object-level security exists in the model (TMDL or external tools).
- Other model metadata: display folders, descriptions, format strings, data categories (Web URL, **Image URL** so tables, matrices, cards and slicers show the image; geography), sort by column, default summarization, hierarchies, perspectives (used by Explore and personalization), translations (cultures).

**Visual calculations** (DAX on the visual's own data, stored in the visual)
- Add with "New visual calculation"; edit in a visual matrix with a formula bar. Templates: running sum, moving average, percent of parent, percent of grand total, average of children, versus previous, next, first, last, look up with or without totals.
- Functions: `RUNNINGSUM`, `MOVINGAVERAGE`, `PREVIOUS`, `NEXT`, `FIRST`, `LAST`, `RANGE`, `LOOKUP`, `LOOKUPWITHTOTALS`, `COLLAPSE`, `COLLAPSEALL`, `EXPAND`, `EXPANDALL`, `ISATLEVEL`, plus most DAX. Axis argument: `ROWS`, `COLUMNS`, `ROWS COLUMNS`, `COLUMNS ROWS`, `ROWPAGES`. Reset: `NONE`, `HIGHESTPARENT`, `LOWESTPARENT` or an integer.
- Fields can be hidden from the visual and still used in calculations.
- **Not supported** on slicers, R, Python, Key influencers, Decomposition tree, Q&A, Smart narrative, Metrics, Paginated report, Power Apps, Power Automate, and custom visuals. No filtering or sorting on them, no self-reference, no reuse across visuals, no dynamic format strings, no "See records", no pin to dashboard, no Publish to web; underlying-data exports exclude their values. `RELATED`, `RELATEDTABLE` and `USERELATIONSHIP` are unavailable.

## A10. File formats: PBIX, PBIP, PBIR, TMDL

**PBIP project layout**
```
MyReport.pbip                 pointer file (optional)
MyReport.Report/
  definition.pbir             required; datasetReference byPath or byConnection
  definition/                 PBIR (replaces report.json)
    version.json  report.json  reportExtensions.json (optional)
    pages/pages.json
    pages/<pageName>/page.json
    pages/<pageName>/visuals/<visualName>/visual.json  (+ mobile.json)
    bookmarks/bookmarks.json  bookmarks/<name>.bookmark.json
  StaticResources/ (RegisteredResources/, SharedResources/BaseThemes/)
  CustomVisuals/
  .pbi/localSettings.json     user-specific, git-ignored
MyReport.SemanticModel/
  definition.pbism            version 4.0+ allows TMDL
  definition/                 TMDL
    database.tmdl  model.tmdl  relationships.tmdl  expressions.tmdl
    functions.tmdl  dataSources.tmdl
    tables/<Table>.tmdl  roles/  cultures/  perspectives/
  diagramLayout.json          don't edit externally
  DAXQueries/<tab>.dax        DAX query view tabs
  TMDLScripts/<tab>.tmdl      TMDL view tabs
  .pbi/cache.abf (git-ignored), editorSettings.json, unappliedChanges.json
.gitignore
```

**PBIR rules** (details, examples and data roles: `reference/pbir-authoring.md`)
- One JSON file per page, visual and bookmark, each validated by a public schema (`https://developer.microsoft.com/json-schemas/fabric/item/report/definition/...`). Copy the `$schema` URL and version from a file saved by the target Desktop release; one report normally mixes visual schema versions.
- Names (folder and `name` property) are word characters or hyphens; Desktop uses 20-character hex ids. Non-conforming names are ignored. Renaming can break references.
- Limits: 1,000 pages per report, 1,000 visuals per page, 1,000 resource files, 300 MB of resource files, 300 MB of report files.
- A `visual.json` holds `position` (`x`, `y`, `z`, `width`, `height`, `tabOrder`), `visual.visualType`, `visual.query.queryState` (field projections by role, such as `Category`, `Y`, `Values`, `Rows`), `visual.objects` (visual-specific formatting) and `visual.visualContainerObjects` (title, background, border and so on). Values are expressions with literals such as `"4.34D"`, `"3L"`, `"'text'"`, `"true"`.
- Status in the base: PBIR was in preview with opt-out. It was planned as the Desktop default from March 2026, the rollout paused, and it became the default and GA in September 2026 (Part B). Saving an edited PBIR-Legacy report converts it to PBIR.
- External edits: save in Desktop first, edit files, then reopen (an "Apply external changes" prompt and the Desktop Bridge reload arrive in Part B). Invalid JSON or schema errors block loading. Save files as UTF-8 without BOM. Keep paths short (260-character Windows limit).
- Not supported with PBIP: sensitivity labels, report linguistic schema, Power BI Report Server Desktop. You can't save a PBIP directly to OneDrive or SharePoint.
- **PBIX** stays the main file type and holds the same PBIR inside (`Report/definition/...`). **PBIT** templates hold the report, model, queries and parameters without data.

**TMDL syntax essentials**
```tmdl
table Sales

	/// Total sales amount
	measure 'Total Sales' = SUM(Sales[Amount])
		formatString: #,##0

	measure 'Sales (LY)' =
			CALCULATE([Total Sales], SAMEPERIODLASTYEAR('Date'[Date]))
		formatString: #,##0

	column Amount
		dataType: decimal
		sourceColumn: Amount
		summarizeBy: none

	partition Sales = m
		mode: import
		source =
				let
				    Source = ...
				in
				    Source
```
- Tabs for indentation: declaration, then properties one level deeper, then multi-line expressions one more level. Names with spaces or `.` `=` `:` `'` go in single quotes (`''` escapes a quote).
- Properties use `:`; expressions use `=`; boolean shorthand (`isHidden` means true). `///` lines before an object are its description. `ref` sets collection order. Triple backticks keep exact whitespace in an expression.
- Relationships live in `relationships.tmdl` (`relationship <id>` with `fromColumn: Sales.ProductKey`, `toColumn: Product.ProductKey`, optional `crossFilteringBehavior`, `isActive: false`).
- Calculation groups are tables with a `calculationGroup` block of `calculationItem` entries.
- UDFs are stored in `functions.tmdl`.

## A11. Copilot, AI and agent tooling (base)

- Copilot in Desktop: report page creation, summaries, narrative visual (Copilot mode, prompts up to 10,000 characters since April 2026), DAX help in query view. Needs a paid Fabric (F) or Premium (P) capacity, plus tenant settings.
- Microsoft's agent skills and MCP servers (github.com/microsoft/skills-for-fabric, plugin `powerbi-authoring`): a **Power BI report skill** that edits and validates PBIR, a **semantic model authoring skill**, and the **Power BI Authoring (Modeling) MCP server**. The report skill needs PBIP with PBIR, treats the files on disk as the source of truth, and avoids Q&A, Bing Map and Filled map.
- The **Power BI Desktop Bridge** (screenshots and reload from agents) arrived in June 2026 (Part B), not in the base.

## A12. Recent base changes worth knowing (January to May 2026)

Use this to sanity-check a Desktop older than May 2026.
- **January (2.150)**: modern visual tooltips GA (Actions footer for drill); table and matrix columns size to content by default again; field parameter "Persist hierarchy level" setting; Q&A retirement announced (then for December 2026; later moved to February 2027); format pane color picker and per-section reset.
- **February (2.151)**: input slicer GA; paste selections into any slicer; card default up to 10 callouts and category selection; Segoe UI renders on non-Windows devices; `TABLEOF` and `NAMEOF`.
- **March (2.152)**: translytical task flows GA; modern visual defaults (Preview); custom totals (Preview); series label leader lines on line charts; theme sets default page size; input slicer conditional formatting; Direct Lake on OneLake GA; UDFs (Preview); AI narrative auto refresh.
- **April (2.153)**: Fixed size layout for card, button slicer and list slicer; card category interactivity; Azure Maps style picker sync; preview visuals show "(Preview)" and sit below the divider in the Visualizations pane; narrative visual opens in Copilot mode for Copilot users (10,000-character prompts); Direct Lake calculated columns and tables (Preview); user-context-aware calculated columns (Preview); old file picker removed.
- **May (2.154)**: visual calculations GA; custom totals GA (adds None and Average); set as landing page; report-level default locale for format strings; translytical task flow optional parameters and defaults; input slicer numeric operators; matrix auto-expand for embedded visuals and Explore; table and matrix fixed and default column width; text box list formatting; Azure Maps format pane refresh; version history in Desktop for files saved to OneDrive or SharePoint; new Get Data experience (Preview).

## A13. Retirements and deprecations (apply whatever the cutoff)

| Item | Status | Use instead |
|---|---|---|
| Q&A visual, Q&A button, Q&A in dashboards, mobile and embedding, Q&A setup (synonyms, teach Q&A) | Retirement moved from December 2026 to **February 2027** (announced 10 September 2026). Then Q&A stops working and reports show an error in place of Q&A visuals. No Copilot replacement for embedded (PaaS) Q&A. | Copilot; narrative visual; Prep data for AI |
| R and Python visuals (`scriptVisual`, `pythonVisual`) and R-powered custom visuals | Retire **May 2027** (announced 9 November 2026). They stop working in the service, even in reports published earlier, and are removed from later Desktop releases. Python and R scripts in Power Query are not affected. | Built-in visuals, AppSource custom visuals (for example Deneb), Fabric notebooks or Fabric apps |
| Map and Filled map (Bing) | Deprecation scheduled, date not set | Azure Maps (check region support), Shape map |
| Standalone Power BI Copilot (web, Home, Teams, mobile) and app-scoped Copilot in workspace apps | Standalone support planned to end by the end of January 2027; app-scoped Copilot removed in January 2027 | Copilot inside reports (stays in Desktop and the service); Microsoft Copilot |
| Old Desktop file picker | Removed April 2026. From October 2026, Desktop releases from March 2026 or earlier can't save or share to OneDrive and SharePoint | Current Desktop |
| PBIR-Legacy (`report.json`) | Converted to PBIR on edit from September 2026 | PBIR |

## A14. Accessibility

- **Alt text** on every visual that carries meaning (Format > General > Alt text, **250 characters**; can come from a measure for dynamic text). Describe the insight, not the visual type.
- **Tab order** (Selection pane > Tab order): set a logical order; hide decorative shapes and images from it.
- **Contrast**: at least **4.5:1** between text and background. Don't use color as the only signal; add markers, icons or text. Avoid pairing red and green, green and brown, blue and purple, green and blue, light green and yellow, blue and grey, green and grey, green and black.
- **Markers**: turn them on for line, area, combo and scatter charts and use a different marker shape per series.
- Keep titles plain (no jargon), font sizes consistent, slicers in the same place on every page, and visual counts low.
- Viewers can use the keyboard everywhere (Shift+? lists shortcuts) and Alt+Shift+F11 shows a screen-reader table of a visual's data, in the visual's sort order. Report page tooltips aren't read by screen readers, so don't put essential information only in tooltips.
- Desktop and the service apply Windows high-contrast themes to reports automatically.

## A15. Performance, refresh, export and the Desktop app

- **Optimize ribbon**: Pause visuals (no queries until refreshed; Refresh visuals updates them while staying paused; tooltips are off while paused), Optimization presets (**Query reduction**: no cross-highlighting or cross-filtering and an Apply button on the filter pane, best for DirectQuery; **Interactivity**: the default; **Customize**), and **Performance analyzer** (query and render time per visual).
- **Automatic page refresh** (Format > Page refresh, per page; the card only appears for DirectQuery): fixed interval (Desktop minimum 1 second, default 30 minutes) or change detection (one change detection measure per model; DirectQuery and composite models only). In the service, shared capacity allows 30 minutes minimum and no change detection; Fabric or Premium capacities default to 5 minutes (fixed) and 5 seconds (change detection), set by the capacity admin. Import and streaming models don't support it; mixed-mode visuals on Import tables don't refresh.
- **Export data** from visuals: .xlsx up to 150,000 rows (matrix "Data with current layout": 150,000 data intersections), .csv up to 30,000 rows, DirectQuery about 16 MB uncompressed. Summarized or underlying data, controlled by Report settings (Allow summarized / summarized and underlying / none) and overridden by admin settings. Not every custom visual exports data.
- **Desktop runs only on Windows** (Windows 10 or Server 2016 and later, 64-bit, Edge WebView2, at least 1440 x 900 display, 2 GB RAM minimum, 4 GB recommended). No Mac or Linux version. Install from the Microsoft Store (automatic updates) or the download (admin rights). Only the newest monthly release is supported. Power BI Report Server has its own Desktop build without the newer features in this skill.
- **Custom visuals**: certified visuals keep extra features such as export to PDF or PowerPoint; an admin can block uncertified or public visuals in the service (Desktop still shows them, then they fail after publishing); organizational visuals update for everyone when an admin uploads a new version.
- **Sensitivity labels** can be applied in Desktop to PBIX files (not PBIP), and protection carries into exports.

---

# PART B: Monthly releases (read in order, stop at the cutoff)

Each item is what changed for report and model authors in Desktop. Service-only items are listed briefly at the end of each month. Format property names added in each release are listed at the end of `reference/format-cards.md`.

## B1. June 2026, version 2.155 (first build 2.155.756.0)

Reporting
- **Shape map**: GA. Built-in maps, custom TopoJSON or GeoJSON upload, map by URL, download uploaded maps.
- **Date picker for slicers**: Preview. Relative defaults that roll forward on refresh; viewers switch between relative and manual dates; calendar button formatting.
- **Matrix row and column header auto-expand**: GA. Newly added hierarchy levels can open expanded.
- **Scatter auto-fit markers**: Unlabeled. Markers near the edges stay fully visible.
- **Bar and column axis improvements**: GA. "Rounded range" control; axis range stays stable when data labels are on.
- **Card image hover state**: GA. Alternate image, transparency, effects and background on hover.
- **Slicer selection icon color**: GA.
- **Matrix and table fixed-width conditional formatting**: GA.
- **Azure Maps selections on by default**: GA.
- **Tooltip options**: GA. Show only the Tooltips-well fields, or a sentence you write that can reference those fields, without a tooltip page.

Modeling and DAX
- **DAX user-defined functions**: GA. `FUNCTION Name = (param : TYPE [SUBTYPE] [VAL|EXPR] [= default]) => body`. Types `AnyVal`, `Scalar`, `Table`, `AnyRef`, `CalendarRef`, `ColumnRef`, `MeasureRef`, `TableRef`; scalar subtypes `Variant`, `Int64`, `Decimal`, `Double`, `String`, `DateTime`, `Boolean`, `Numeric`. Create in DAX query view, TMDL view or Model view (New function); stored in `functions.tmdl`; usable in measures, calculated columns and visual calculations; renames are tracked; `INFO.USERDEFINEDFUNCTIONS` lists them.
- **UDF optional parameters**: GA. Default expressions, for example `FUNCTION AddNum = (x : NUMERIC = 1, y : NUMERIC = 2) => x + y`, callable as `AddNum()` or `AddNum(,2)`.
- **DAX query view result grid sort and filter**: GA.

Developer
- **Power BI Desktop Bridge**: Preview, on by default (Options > Preview features > "Enable external tool access to Power BI Desktop through secure local APIs"). A local server in a running Desktop that agents call: `bridge.manifest` (what this Desktop can do), `application.state.get/v1` (open file, unsaved changes), `report.snapshot.capture/v1` (PNG of a page at any resolution), `file.reload/v1` (reload PBIP/PBIR from disk, optionally the model). The `powerbi-desktop` CLI wraps it: `manifest`, `status`, `reload`, `screenshot-all`.
- **PBIR default-on plan**: rollout resumed in the service; Desktop default planned for July or August (it came in September, B4).

AI: AI-powered report authoring agent skills (Preview); Copilot in web modeling (Preview); Fabric Apps for semantic models (Preview).

## B2. July 2026, version 2.156 (first build 2.156.951.0)

Reporting
- **Modern visual defaults and color palettes**: Preview ("Modern visual defaults and customize theme improvements" in Preview features). With nothing selected, the Format pane shows "Customize current theme": report-wide visual defaults (background, border, header icons, tooltips, shadow, border thickness, corner radius, padding), color palettes, page size, background and wallpaper for all pages, and filter pane formatting. Changes form a custom theme on top of the base theme; export it or add it to organizational themes.
- **Conditional formatting for line charts and legends**: GA. Bar, column, pie, donut and line visuals with a legend can be colored by gradient (by total or by category) or by a DAX measure; markers and series labels inherit it.
- **Page tab navigation**: GA. Tabs scroll while dragging pages; arrow buttons page through tabs.
- **Simplified title spacing**: Unlabeled. Space above subtitle, Space above divider and Space above plot area replace the "space below" settings. Existing reports keep their look; update custom themes to the new properties.
- **Visual calculation `LOOKUP` with `INFERRED` mode**: Unlabeled. `AssociatedColumnsBehavior` `EXPLICIT` (default) or `INFERRED`.
- Theme JSON gains `baseTheme` (pick the base theme by name).

Modeling
- **Measure descriptions with `///`** in DAX query view, saved with "Update model with changes".
- Service: TMDL view on the web, model options in the service, semantic model settings pane (Preview).

Service-only: org apps with audiences GA, bookmarks and storytelling in org apps, CRUD APIs for org apps and paginated reports.

## B3. August 2026, version 2.157 (first build 2.157.879.0)

Reporting
- **Modern visual defaults and Theme pane**: GA. **New reports start on the Fluent 2 base theme** in Desktop and the service. The Theme pane sets base theme, palettes, text styles, visual properties, page settings and the filter pane look, and imports or exports themes. Font overrides were removed from the base theme, so one font change in Text styles updates every visual.
- **Date picker for the slicer**: GA. Relative options anchored to today, the first date or the last date; calendar and slider; new **Single date** option (Slicer settings > Selection controls); clear selections from a header icon.
- **Donut center value**: GA. Shows the total or a custom measure in the hole, with format, display units, font, a label above or below, an image, and a center fill or image. Follows filters, cross-highlighting and drill.
- **Matrix column header expand/collapse**: GA. +/- icons on column headers when several fields are in Columns; icon color and size under Column headers > +/- icons.
- **Matrix default freeze of row headers**: Unlabeled. Layout > Freeze > Row headers, saved with the report, can differ on the mobile layout; right-click freeze stays session-only.
- **Outer padding**: GA. Columns, Bars or Lines > Layout > Outer padding for bar, column, line, ribbon and waterfall charts; with Space between categories at 0% the bars fill the plot.
- **OneLake file URLs for images**: GA. `https://onelake.dfs.fabric.microsoft.com/{workspace-id}/{item-id}/Files/{path}` works in image visuals, table and matrix cells, cards, button and list slicers, icons, reference layers and shape map files; Power BI signs in for the viewer.
- **Azure Maps**: reference layer shape matching; loads filtered selection and autozooms. GA.
- **Slicer dropdown formatting**: GA. Border color, open icon color, hierarchy expand/collapse icon colors.

**The Fluent 2 look** (values from the `Fluent2-CY26SU08` base theme file in Microsoft's sample reports; use them for mockups at a cutoff of August 2026 or later):
- Page: 1920 x 1080, canvas aligned Middle, wallpaper `#E6E6E6`, page background `#FAFAFA` at 14% transparency.
- Every visual: white background (`#FFFFFF`), 1 px border `#E6E6E6` with **8 px corner radius**, no shadow, padding 16 left, 14 top, 16 right, 16 bottom; title on at 15 pt, subtitle on at 12 pt; space above subtitle 2, above divider 16, above plot area 16.
- Text: foreground `#242424`, secondary text `#616161`, tertiary `#BDBDBD`, accent `#0A5599`, secondary background `#F5F5F5`, shape stroke `#D1D1D1`, disabled `#B3B3B3`, hyperlink `#0078D4`. Text classes: callout Segoe UI Semibold 21 pt, header Segoe UI Semibold 12 pt, label Segoe UI 10.5 pt, title class DIN 12 pt.
- Charts: axis titles off, axis labels 10.5 pt in `#616161`, solid gridlines `#F0F0F0` (no gridlines on the category axis), legend at the bottom without a title, line width 3 and **smooth** lines, 50% space between categories, stacked gap 2; small multiples start as 1 column x 4 rows (column and line charts) or 4 columns x 1 row (bar charts). Pie and donut: legend right, labels "Data value, percent of total", donut inner radius 80% with the center value on.
- Slicers: no title, background or border; dropdown style with 4 px corners and an accent bar. Buttons and navigators: 4 px corners, 10.5 pt text; button fill is the first data color darkened 20% (40% on hover, 60% when selected), with white text.
- Tables and matrices: style "None" with transparent header and value backgrounds, row padding 4, no horizontal gridlines.
- Data colors are unchanged from the classic palette (A8).

Modeling and developer
- **Direct Lake calculated columns**: Preview. DAX calculated columns on Direct Lake on OneLake, evaluated at query time.
- **PBIP external change detection**: Preview. Desktop notices edits to PBIP files and offers **Apply external changes** without a restart; **Open in VS Code** opens the project folder.
- Power Query (new experience): better contrast and dark mode connector icons.
- Copilot summary and narrative can read visuals hidden by bookmarks.

Service and mobile: comments in org apps; more control over semantic model refresh; convert Direct Lake tables to Import in web modeling (Preview); rotate view and Export to Excel in the mobile apps; pick a workspace and embed a single visual in SharePoint Online.

## B4. September 2026, version 2.158 (first build 2.158.1177.0)

Developer and formats
- **PBIP**: GA. **PBIR is now the default report format for PBIX and PBIP**; new reports use it, and editing a PBIR-Legacy report converts it. To stay on PBIR-Legacy you need a Desktop release from before September 2026.

Reporting
- **Design ribbon**: GA. Themes, Theme pane, import and download themes, page size, page background and wallpaper. New built-in **Dark** and **Soft dark** themes use the Versa palette and follow Fluent 2 styling (return to light before publishing if needed).
- **Set and reset column widths** (table, matrix): GA. Right-click a header to set a width in px or reset to the author's width; viewer changes last for the session.
- **Visual calculations in small multiples**: GA (use the `ROWPAGES` axis).
- **Slider color options**: GA. Handles, selected range and track for Between, Before, After and Date picker slicers; round handles when Responsive layout is on, bars when off.
- **Format pane headers stay visible** while scrolling: GA.
- **Initial axis scroll position**: GA. Layout > Initial scroll position = End shows the latest categories on load.
- **Azure Maps geocoding and reference layers**: GA. Filtering re-evaluates a large reference layer, so a filtered view shows all its features (up to 30,000).
- **Data function details in translytical task flow buttons**: GA.
- **On-object interaction updates**: Preview. The Build flyout opens only from Add data; title and subtitle are separate in Add to your visual. With the latest base theme, **table, matrix and card visuals start with title and subtitle off**; existing reports get this via Theme pane > Update theme.
- **Narrative visual value selection**: Unlabeled. Custom values in the narrative visual and text box are picked from a field, summarization and filters instead of Q&A; values made with Q&A become read-only.

Modeling and data
- **Approximate distinct count** for Import and Direct Lake: Preview. String indexing and full-text search announced (Preview, coming soon).
- **New Power Query editor**: Preview. Microsoft Outlook Mail connector (Preview). Data Privacy Firewall query patterns (Preview).

General: Desktop releases from March 2026 or earlier lose save and share to OneDrive and SharePoint from October (old file picker retirement). Q&A retirement moved to February 2027 (A13). Copilot runs on every Fabric capacity from F2, and a Fabric Copilot capacity can be F2 or larger.

AI and service: Power BI agentic experiences GA; remote Power BI Authoring MCP server (Preview); report ribbon on the web (Preview); create and edit DirectQuery models in the service; Export to Excel "Data with current layout" from tables rising from 150,000 to 500,000 rows (coming soon); mobile page indicator and contact details in the Info drawer GA; third-party custom visuals listed.

## B5. October 2026, version 2.159 (first build 2.159.883.0)

Reporting
- **Gantt chart** (`ganttChart`): Preview (enable in Preview features and restart). Task bars with progress and milestones, a date axis with range and format, colors by category, extra task columns, zoom axis.
- **List slicer dropdown**: Preview. Dropdown mode with selections shown as dismissible pills (a count pill when they overflow, "Not (item)" pills after Select all), drawer size, search formatting; "Show selected first" in list and button slicers.
- **Chart plot area background color**: GA (announced). Single color or conditional formatting for the plot area of bar, column, line, area, combo, ribbon, waterfall and scatter charts. The 2.159 theme schema names it `plotArea.color`; November renamed it (B6).
- **Auto-expand hierarchy axis with field parameters**: GA. Bar, column and line charts expand axes when several columns are chosen, including from field parameters, also in Personalize this visual.
- **Personal bookmarks keep table and matrix column widths**: GA (service viewers).
- New common format card for visual action buttons (`actionButtonSection`), used from November (B6).

AI: Skills for Fabric report skill can add and format AppSource custom visuals (GA). Service: surge protection reads semantic model capacity use continuously.

## B6. November 2026, version 2.160 (first build 2.160.1151.0)

Reporting
- **Card visual trend charts**: Preview, no preview switch needed. Add a field to "Trend axis (Preview)"; Line, Column, Bar or Shape map; custom values, legend, markers, data labels; about 100 points max (sampled); all cards in one visual share one trend axis; not in legacy cards.
- **Add to style presets**: GA. Save a visual's formatting as a named preset or into the base style, set a default preset per visual type, ship presets in themes. "Reset all style settings to default" removes manual formatting but keeps conditional formatting, actions and data-bound elements.
- **List slicer multi-line selection box and dropdown**: GA. Pills wrap when Selection box > Layout > Single line is off.
- **Gantt chart updates**: Preview. Column totals (Columns > Totals), data labels (Rows > Data labels), progress bar and keyboard fixes, wider default columns.
- **Filter action button for tables and matrices**: Preview. Format > General > Action buttons adds a Filter button in, above or below the title that edits the visual's own filters (page and report filters stay in the Filters pane) and shows how many apply. Table and matrix only for now; a Sort button is planned.
- **Slicer mode in custom themes**: GA. A theme sets the default slicer mode (date picker, dropdown or list); incompatible columns fall back automatically.
- **Date picker is the default mode for date slicers**: GA.
- **Conditional formatting icons in high-contrast mode**: GA.
- **Plot area background color and transparency**: GA in Desktop, including conditional formatting and image URLs. Properties are now `plotArea.backgroundColor` and `plotArea.backgroundColorTransparency`.
- **OneDrive and SharePoint integration**: GA. Open, save and share PBIX in OneDrive and SharePoint from Desktop, with version history.
- **Azure Maps in sovereign clouds** (Azure Government, GCC, GCC High): GA.

Modeling and data
- **Semantic views**: Preview. A view of tables, relationships and shared metrics in OneLake (Apache Ossie format) that publishes as a managed, read-only Direct Lake on OneLake model.
- **M parameters for Direct Lake on OneLake**: Preview. Parameterize workspace and lakehouse ids (or the OneLake URI) in TMDL view for deployment pipeline rules.
- **Switch Power Query experiences from Get Data**: Preview. Toggle the new Power Query experience from the Get Data menu, no restart.

General
- **Power BI Desktop for Apps**: Preview (announced at Ignite, rolling out). Builds Fabric apps (not reports) from a published semantic model with an agent; apps use a separate set of Fabric visuals, so don't mix them into a Power BI report design.
- Retirements announced: R and Python visuals (May 2027) and standalone and app-scoped Copilot (January 2027); see A13. Microsoft Copilot becomes the default Copilot in the service from 8 December 2026 (tenant setting).
- Service: guidance for blank reports on the web, org app navigation reordering and audiences conversion, faster Power BI add-in for PowerPoint, embedding workspace apps in SharePoint (coming soon).

## B7. December 2026

Not released when this skill was written (11 December 2026). Known so far:
- Announced 10 December 2026: PBIP external change detection and reload is GA, and **Open in VS Code** on the Home ribbon launches the current PBIP in VS Code with GitHub Copilot and the Power BI Authoring plugin (needs VS Code, GitHub Copilot access and organization permissions; PBIX must be saved as PBIP first). The Desktop release that carries it wasn't stated.
- The Q&A retirement no longer happens in December; it moved to February 2027.

Add the December section here once Microsoft publishes the December feature summary.

---

## Maintaining this skill

To add a month: append a `## B<n>. <Month Year>, version 2.1xx` section after the last one, using the Desktop update page on Learn (learn.microsoft.com/power-bi/fundamentals/desktop-latest-update), that month's feature summary on the Power BI Updates Blog (community.fabric.microsoft.com, board `fbc_pbiupdatesblog`) and the other posts on that board. Mark each item Preview, GA or Unlabeled, keep the version table in section 0 current, and never edit Part A for a feature that arrived after May 2026 (write it in Part B so the cutoff rule keeps working). Retirements go in A13.

To refresh `reference/format-cards.md`, download the new `reportThemeSchema-2.1xx.json` from the `Report Theme JSON Schema` folder of github.com/microsoft/powerbi-desktop-samples and diff it with the previous one. For PBIR details and real base theme values, open a sample saved by the new release (for example `Power BI Visuals report/Power BI Visuals.pbix` in the same repository) as a zip.

Sources: Microsoft Learn (Power BI Desktop update archive and latest update; visualization types; data point limits; report themes and visual defaults; bookmarks; buttons; tooltips; drillthrough; field parameters; what-if parameters; small multiples; visual calculations; DAX UDFs; PBIP, PBIR and semantic model folders; TMDL overview; accessibility; Optimize ribbon; automatic page refresh; export data; get Power BI Desktop; custom visuals FAQ; Azure Maps conversion), Power BI feature summaries January to November 2026 and these Power BI blog posts: Desktop Bridge (30 June 2026), PBIP reload (18 August 2026), refreshed sample reports (2 September 2026), Q&A retirement timeline update (10 September 2026), R and Python visuals retirement (9 November 2026), Power BI at Ignite (17 November 2026) and the agentic analytics launcher (10 December 2026); Microsoft 365 message center MC1218421; Microsoft's report theme JSON schemas 2.154 to 2.160 and PBIR JSON schemas; Microsoft's sample reports (Store Sales, Revenue Opportunities, Competitive Marketing Analysis, Power BI Visuals).
