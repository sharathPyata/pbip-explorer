---
name: power-bi-desktop
description: What Power BI Desktop can and cannot do, for agents building Power BI reports (PBIP/PBIR/TMDL) or HTML mockups of Power BI reports. Covers visuals and formatting, canvas limits, themes, interactions, bookmarks, DAX and visual calculations, file formats, plus one section per monthly Desktop release from June 2026 so work can be capped at a given version.
---

# Power BI Desktop: capabilities and limits

Researched 11 December 2026 from Microsoft Learn, the Power BI monthly feature summary blogs and the Desktop update archive. Part A is the stable base (true for the **May 2026 release, version 2.154**, and later). Part B adds one section per monthly release, **June 2026 (2.155) through November 2026 (2.160)**. December 2026 had not shipped when this was written.

## 0. How to use this skill (read first)

**Version cutoff rule.** The person or task may name a Desktop release, either by month ("up to September 2026") or by version ("2.158"). Then:

1. Read Part A, then read Part B **in order and stop after the named release**. Ignore every section after it.
2. A feature from a later section does not exist for this task, even if it would help. Do not design it into a mockup and do not write it into PBIR or TMDL.
3. If Part A says something "changed in <month>", the change applies only if that month is at or before the cutoff.
4. If no release is named, assume the newest release in Part B (November 2026, 2.160) and say so in your output.
5. If the cutoff is earlier than May 2026, also drop the items in A12 that are newer than the cutoff.
6. The version on the person's machine is in Desktop under Help > About. The middle number maps to the month (table below).

**Preview rule.** Items marked **Preview** must be turned on under File > Options and settings > Options > Preview features (unless the section says otherwise), can change, and may not work after publishing. Use them only if the person says preview features are fine. In a mockup, label a preview feature as "(Preview)". **GA** means generally available. **Unlabeled** means Microsoft gave no status; treat it as available in that release.

| Release | Desktop version | First build seen | Source of the version number |
|---|---|---|---|
| March 2026 | 2.152 | 2.152.882.0 | March feature summary |
| April 2026 | 2.153 | 2.153.910.0 | April feature summary |
| May 2026 (base) | 2.154 | 2.154.956.0 / 2.154.1260.0 | Desktop update archive |
| June 2026 | 2.155 | 2.155.756.0 | Desktop update archive |
| July 2026 | 2.156 | 2.156.951.0 | Desktop update archive |
| August 2026 | 2.157 | 2.157.879.0 | download catalog (Microsoft doesn't list it on Learn) |
| September 2026 | 2.158 | 2.158.1177.0 | download catalog |
| October 2026 | 2.159 | 2.159.883.0 | download catalog |
| November 2026 | 2.160 | 2.160.1151.0 (2.160.1233.0 Store build, Dec 2026) | download catalog |

Patch builds keep the same 2.1xx number, so 2.160.anything is the November 2026 release.

---

# PART A: Base capabilities (up to and including May 2026, version 2.154)

## A1. Rules for faithful mockups and reports

- **Every element on the canvas must be one Power BI object**: a built-in visual (A3), a text box, shape, image, button or navigator, or a named custom visual from AppSource that you flag as custom. If you can't name the visual type and its formatting options, Power BI can't render it.
- **Positions are absolute pixels** on a fixed-size page. There is no flow layout, no CSS, no responsive grid. Visuals can overlap; layer order comes from the Selection pane.
- **Only formatting that exists in the Format pane or theme JSON is allowed** (A4, A5, A8). Common mockup traps that Power BI **cannot** do natively:
  - Gradient fills on bars, areas or shapes (only solid colors with transparency, plus gradient *conditional formatting* of colors).
  - Custom web fonts or font files. Fonts come from a fixed list (Segoe UI family, Arial, Calibri, Cambria, Candara, Consolas, Constantia, Corbel, Courier New, DIN, Georgia, Tahoma, Times New Roman, Trebuchet MS, Verdana and similar).
  - Hover animations, transitions, or CSS effects. Hover states exist only where Power BI offers them: button and navigator states, and a few visual-specific options such as the card image hover state.
  - Interactive controls inside tooltips (report page tooltips are not interactive and can't scroll).
  - Independent scrolling regions on a page. Only a visual's own content scrolls (table, matrix, slicer, card or button slicer in fixed-size mode).
  - Icons or images inside chart data labels or axis labels; images per bar.
  - Charts with no built-in equivalent: Sankey, chord, radar, word cloud, bullet, box plot, calendar heat map, violin, network graph, true histogram (use binning plus a column chart), and before October 2026 (Part B) a Gantt chart. Use an AppSource custom visual and say so.
  - Conditional formatting of table or matrix **headers** (only values, totals and subtotals).
  - Coloring a text value directly; it needs a measure that returns a color.
- **Decoration is often a background image.** Page background, page wallpaper and visual backgrounds can be images, so designers bake panels, lines and logos into an image (typically made at the page size).
- **Annotate behavior** in a mockup: which visuals cross-filter or highlight which, slicer sync, bookmarks and their buttons, drillthrough targets, tooltip pages.
- **Keep the visual count modest.** Every visual sends at least one query. The hard limit is 1,000 visuals per page (PBIR), but performance guidance is to keep pages light.
- **Avoid retiring features** in new designs: the Q&A visual and Q&A button (retired end of December 2026), and the Bing-based Map and Filled map (deprecation scheduled, no date). Use Azure Maps or Shape map instead.

## A2. Canvas, pages and page types

**Page size** (Format pane > Canvas settings, or the Design ribbon):

| Type | Size in px |
|---|---|
| 16:9 (default type) | presets 1280 x 720 (HD), 1920 x 1080 (Full HD), 2560 x 1440 (QHD), 3840 x 2160 (4K) |
| 4:3 | 960 x 720 |
| Letter | 816 x 1056 |
| Tooltip | 320 x 240 |
| Custom | any width and height in px (Learn states no minimum or maximum) |

- Default for new pages: **1280 x 720** in classic reports; **1920 x 1080** once the Fluent 2 modern defaults are on (preview from March 2026, GA in August 2026, Part B). Existing pages keep their size.
- A theme can set the page size for **new** pages (since March 2026): `visualStyles.page.*.pageSize: [{ "pageSizeTypes": "Custom", "pageSizeWidth": 1920, "pageSizeHeight": 1080 }]`.
- Page view: Fit to page (default), Fit to width (tall pages then scroll vertically), Actual size. Vertical alignment of the canvas: Top or Middle.
- **Page background** fills the canvas; **wallpaper** fills the area around it. Both take a color, transparency and an image with fit options.
- Pages can be hidden (still reachable by buttons, bookmarks and drillthrough), reordered, duplicated, and one can be set as the landing page (GA May 2026).
- **Page types by purpose**: normal, **drillthrough** (has fields in the Drillthrough well; Desktop adds a Back button automatically), **tooltip** (Page information > Tooltip on; usually Tooltip size), **mobile layout** (a separate phone layout per page, shown only in the iOS and Android apps).
- **Mobile layout**: drag visuals from the page onto a phone canvas with a fine snap grid, or auto-create the layout. Many format settings can be overridden for mobile. Tooltips are disabled on the mobile canvas (they work in the app). Background images and heavy overlap auto-create poorly.

## A3. Built-in visuals

PBIR `visualType` ids are given where known. Verify ids against a Desktop-saved file when you can; copy, don't guess.

| Visual | `visualType` | Use and notes |
|---|---|---|
| Stacked bar / column | `barChart` / `columnChart` | Part of whole by category. Legend = series. |
| Clustered bar / column | `clusteredBarChart` / `clusteredColumnChart` | Compare series side by side. |
| 100% stacked bar / column | `hundredPercentStackedBarChart` / `hundredPercentStackedColumnChart` | Share by category. |
| Line | `lineChart` | Trends. Secondary Y axis, markers, series labels, error bars, forecast, anomaly detection. |
| Area, stacked area, 100% stacked area | `areaChart`, `stackedAreaChart` | Magnitude over time. |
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
| ArcGIS for Power BI | `esriVisual` | Esri maps; some features need an ArcGIS account. |
| Gauge (radial) | `gauge` | Value vs min, max, target. |
| Card (new) | `cardVisual` | One or many KPI callouts, reference labels, images, categories. Legacy single card (`card`) and multi-row card (`multiRowCard`) still exist via "Restore default visuals". |
| KPI | `kpi` | Value, target, trend axis. |
| Slicer (classic) | `slicer` | Dropdown, Vertical list, Tile, Between, Before, After, Relative date, Relative time; Date picker in preview (Part B). |
| Button slicer | `advancedSlicerVisual` | Tile-like buttons with images, callouts, states, grid. |
| List slicer | `listSlicer` | Rich list with hierarchy, images, search. |
| Input slicer (was "Text slicer") | `textSlicer` | Free text or numbers with operators; GA February 2026; also an input box for translytical task flows. |
| Table | `tableEx` | Max 150 columns. Sparklines, conditional formatting. |
| Matrix | `pivotTable` | Rows, columns, values, drill, stepped layout, subtotals. |
| Key influencers, Decomposition tree | `keyDriversVisual`, `decompositionTreeVisual` | AI visuals. |
| Narrative (Copilot) / Smart narrative | | Generated text summaries. |
| Q&A | `qnaVisual` | **Do not use.** Retired end of December 2026. |
| Paginated report visual | | Embeds a paginated (RDL) report. |
| Power Apps, Power Automate | | Embed an app or a flow button. |
| Metrics (Goals) | | Scorecard metrics. |
| R, Python | `scriptVisual`, `pythonVisual` | Static images; 150,000-row input cap; no interactivity. |
| Text box, Shape, Image | `textbox`, `shape`, `image` | Rich text; shapes with text, fill, rotation, actions; images from file, URL or a data column. |
| Button, Page navigator, Bookmark navigator | `actionButton`, `pageNavigator`, `bookmarkNavigator` | See A7. |

## A4. Formatting shared by all visuals (Format pane > General)

- **Title** (text, font, size, color, bold/italic/underline, alignment, background, wrap; text can come from a measure with fx), **subtitle**, **divider** line, **spacing** between title, subtitle and visual.
- **Effects**: background color/transparency or image, **visual border** (color, width, rounded corners), **shadow**, and padding.
- **Header icons**: show or hide each icon (focus mode, filter indicator, more options, drill controls), colors, transparency.
- **Tooltips**: default, or a report page (A7), with modern tooltip styling and an Actions footer for drill (GA January 2026).
- **Alt text** for screen readers, **Lock aspect**, layer order, tab order (Selection pane).
- **Style presets** per visual type (built-in and theme-defined).
- **Size and position** in px; can be typed exactly.

## A5. Visual-specific formatting (highlights)

**Charts (bar, column, line, area, combo, ribbon, waterfall, scatter)**
- X and Y axes: type (categorical or continuous), range (min, max, logarithmic), title, labels, font, display units, decimals, concatenate labels, gridlines (style, color, width), invert range.
- Data labels: position, display units, background, per-series overrides, label density; **total labels** on stacked charts; **series labels** on line charts with leader lines (March 2026).
- Legend: position, title, font. Colors per series or per data point. Conditional formatting of bar and column colors (gradient, rules, field value).
- Line: stroke width, line style (solid, dashed, dotted), interpolation (linear, step, smooth), markers (shape, size, per series), shade area.
- **Zoom slider**, scroll bar on categorical axes, **small multiples** (bar, column, line and area only; grid up to **6 x 6**; scrolls for more; no forecast or trend line; no axis zoom).
- **Analytics pane** (varies by visual): constant line, min, max, average, median, percentile, trend line, **forecast** (line chart, continuous date axis, one series), **error bars** (line, bar and column charts, among others), anomaly detection (line), symmetry shading and ratio line (scatter).
- Secondary Y axis on line and combo charts.

**Table and matrix**
- Style presets, grid lines, row padding, alternating rows, column headers, values, totals and subtotals (per level in matrix), stepped layout and indent, +/- icons, word wrap.
- Column width: auto by content (default again since January 2026), Grow to fit, fixed width and default width in px (GA May 2026), drag to resize.
- **Conditional formatting** on values, totals and subtotals only: background color, font color (gradient, rules, field value), data bars, icons (built-in sets or image URLs), web URL.
- Sparklines (line or column) in table and matrix value cells.
- Matrix: rows, columns, drill on rows or columns, expand/collapse, "show on rows" for values. Matrix column header expand/collapse and freeze defaults arrived later (Part B).
- **Custom totals** (GA May 2026): choose the total per column, including Sum, Min, Max, Count, Count distinct, Average and None.

**Card (new card visual)**
- Several values in one visual (default up to 10 callouts per row since February 2026), **Fit to space** (max 4 rows) or **Fixed size** px per card (April 2026; mutually exclusive), grid arrangement.
- Callout (size, alignment, display units), reference labels (own area, default 50%, Detail values), divider, images (large image, callout image; image hover state GA in June 2026, Part B), accent and backgrounds, collage layout, categories (one section per category value; selecting one filters other visuals).
- Conditional formatting of font, background and border colors.
- Trend charts inside cards arrived only in November 2026 (preview, Part B).

**Slicers**
- Classic slicer: single select, Select all, search (Dropdown and Vertical list), hierarchy (Dropdown and Vertical list only), responsive layout (Tile and numeric range only). Relative date and time slicers show the rule, not the resolved dates. Paste a list of values to select them (February 2026).
- Button slicer and list slicer: Horizontal, Vertical or Grid layout; Fixed size or Fit to space; images and labels; Force selection; "Show selected first"; paste values; sort by value only; selections hidden by other filters are not cleared.
- Input slicer: operators Contains any (default), Contains all, Does not contain any, Starts with any, Does not start with any, Is any, Is not any; numeric entries like `1-2`, `>2`, `<2`, `<>2`, `2*` (GA May 2026); conditional formatting (March 2026).
- **Sync slicers** pane: keep a slicer's selection in step across pages, with or without showing it.

**Buttons, shapes, navigators**
- Button types: blank, arrows, back, reset, information, help, Q&A (retiring), bookmark, plus page navigator and bookmark navigator.
- Per-state formatting (Default, On hover, On press, Disabled; Loading for data functions): text, icon, fill (color or image), border, shadow, glow, shape, rotation.
- See A7 for actions.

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
| Azure Maps | 30,000 points |
| Shape map | 1,500 points; top 500 categories |
| KPI trend | bottom 3,500 |
| Table | window of 500 rows at a time; **max 150 columns** |
| Matrix | window of 500 rows at a time; top 100 grouping columns |
| Slicer, multi-row card | window of 200 rows at a time |
| Custom visuals, Power Apps | 1,000 points by default, up to 30,000 |
| R and Python | 150,000 rows |

## A7. Interactions and navigation

- **Cross-filter and cross-highlight**: selecting a data point filters or highlights other visuals on the page. Format > **Edit interactions** sets each pair to Filter, Highlight or None. Line, scatter and map visuals can be cross-filtered but **not** cross-highlighted. A report setting makes cross-filtering the default instead of highlighting. Ctrl+click selects multiple points.
- **Drill**: hierarchies on axes or rows; drill mode, drill up, next level, expand all. "Apply drill down filters to" can make drilling filter the whole page.
- **Drillthrough**: right-click a data point to go to a drillthrough page filtered to it. Options: Keep all filters, cross-report drillthrough (service only, same workspace, enabled in report settings), drillthrough by button. Field parameters can't be drillthrough fields.
- **Tooltips**: default, or a report page tooltip assigned automatically (by Tooltip fields) or manually (Format > Tooltips > Page). Not interactive, no scrolling, no R/Python visuals inside, not on dashboards.
- **Filters pane**: visual, page, report and drillthrough filters. Filter types: basic, advanced, Top N, relative date, relative time. Filters can be hidden or locked, the pane can be hidden or formatted, and an Apply button can be required.
- **Bookmarks** capture the current page, filters, slicers (and slicer type), selection, sort, drill location, visibility (Selection pane), spotlight and focus mode. Per bookmark: **Data**, **Display**, **Current page** on/off, **All visuals** or **Selected visuals**. Groups play in order in View mode. Bookmarks do **not** capture visual position or size; a slicer added to a page after its bookmarks were made is cleared when they are applied; custom visuals may not support them. Personal bookmarks are a service feature for viewers.
- **Button actions**: Back, Bookmark, Drill through, Page navigation, Q&A (retiring), Web URL, Apply all slicers, Clear all slicers, Data function (translytical task flows). Destinations and tooltips can come from a **text** measure (fx); a numeric measure can't be used. Ctrl+click to test in Desktop.
- **Page navigator** builds buttons for pages (can include or exclude hidden and tooltip pages). **Bookmark navigator** builds buttons for a bookmark group.
- **Show/hide pattern**: hide visuals in the Selection pane, save bookmarks with Display only, wire buttons to them.
- **Translytical task flows** (GA March 2026): a button with the Data function action calls a Fabric user data function, often fed by input slicers, to write back or call APIs. Needs Fabric.
- **Personalize visuals** lets viewers change a visual in the service if the report allows it.
- **Field parameters**: a slicer that swaps the fields or measures a visual uses. Not supported by AI visuals or Q&A; no "none" option; no implicit measures; not usable as drillthrough or tooltip fields. Persist hierarchy level is a report setting (January 2026).

## A8. Themes

- **Base theme** (managed by Microsoft) + optional **custom theme JSON** on top. A custom theme only overrides what it defines. Formatting set directly on a visual wins over the theme until "Reset to default".
- Base themes from 2026: **Fluent 2** (modern defaults: grey wallpaper and background, rounded corners, more padding, titles and subtitles on, axis titles off, smooth lines, slicers default to dropdown, small multiples start 1 x 4 or 4 x 1, buttons use the first data color), **Classic 2026**, **Classic 2018**. Fluent 2 was preview from March 2026 and became the default for new reports in August 2026 (Part B).
- The Fluent 2 palette's hex values are not published on Learn. If you need exact colors, read the base theme file in the report (`StaticResources/SharedResources/BaseThemes/*.json`). The classic default palette starts `#118DFF, #12239E, #E66C37, #6B007B, #E044A7, #744EC2, #D9B300, #D64554`.
- **Theme JSON** (top-level keys):
  - `name` (required), `$schema`, `dataColors` (series colors in order)
  - sentiment `good`, `neutral`, `bad`; divergent `maximum`, `center`, `minimum`, `null`
  - structural `firstLevelElements` (alias `foreground`), `secondLevelElements` (`foregroundNeutralSecondary`), `thirdLevelElements` (`backgroundLight`), `fourthLevelElements` (`foregroundNeutralTertiary`), `background`, `secondaryBackground` (`backgroundNeutral`), `tableAccent`, `hyperlink`, `visitedHyperlink`
  - `textClasses`: `callout`, `title`, `header`, `label` and secondary classes `largeTitle`, `semiboldLabel`, `largeLabel`, `smallLabel`, `lightLabel`, `boldLabel`, `largeLightLabel`, `smallLightLabel`; each takes `fontSize`, `fontFace`, `color`
  - `visualStyles`: `{ "<visualType or *>": { "<style preset or *>": { "<card or *>": [ { "<property>": value } ] } } }`. Colors are `{ "solid": { "color": "#RRGGBB" } }`. Theme colors are `{ "expr": { "ThemeDataColor": { "ColorId": 2, "Percent": 0.6 } } }`. Named style presets per visual type; `stylePreset` picks the default.
  - `page` styles include `pageSize` (above); since March 2026 structural colors can be referenced by name.
- A theme **can't** hold conditional formatting rules; unknown properties fail the import; importing or switching built-in themes removes current customizations.
- Accessible built-in palettes exist (for example "Accessible Default"); high-contrast mode is respected in reports.

## A9. Model, DAX and calculations

- **Storage modes**: Import, DirectQuery, Dual, Direct Lake (on OneLake, GA March 2026; on SQL endpoint), live connection to a Power BI semantic model or Analysis Services, and composite models (DirectQuery to Power BI semantic models and AS plus local tables).
- **Relationships**: one-to-many, one-to-one, many-to-many; single or both cross-filter direction; one active path between two tables (others inactive, used with `USERELATIONSHIP`); limited relationships across source groups.
- **Calculations**: measures, calculated columns, calculated tables, **calculation groups** (Model view), dynamic format strings, field parameters (GA July 2025), **visual calculations** (GA May 2026), **DAX user-defined functions** (preview until June 2026, Part B).
- Avoid implicit measures in designs that use calculation groups or field parameters (they require explicit measures).
- `NAMEOF` and `TABLEOF` return an object's name or table reference (February 2026); useful in field parameters, calculation groups and UDFs.
- Authoring surfaces: formula bar, **DAX query view** (run queries, update the model from code), **TMDL view** (script the model as TMDL and apply), Model view, Power Query editor (M).
- Security: row-level security roles defined with DAX in Desktop; role members are assigned in the service. Object-level security exists in the model (TMDL or external tools).
- Other model metadata: display folders, descriptions, format strings, data categories (Web URL, Image URL, geography), sort by column, default summarization, hierarchies, perspectives (used by Explore and personalization), translations (cultures).

**Visual calculations** (DAX on the visual's own data, stored in the visual)
- Add with "New visual calculation"; edit in a visual matrix with a formula bar. Templates: running sum, moving average, percent of parent, percent of grand total, average of children, versus previous, next, first, last, look up with or without totals.
- Functions: `RUNNINGSUM`, `MOVINGAVERAGE`, `PREVIOUS`, `NEXT`, `FIRST`, `LAST`, `RANGE`, `LOOKUP`, `LOOKUPWITHTOTALS`, `COLLAPSE`, `COLLAPSEALL`, `EXPAND`, `EXPANDALL`, `ISATLEVEL`, plus most DAX. Axis argument: `ROWS`, `COLUMNS`, `ROWS COLUMNS`, `COLUMNS ROWS`, `ROWPAGES`. Reset: `NONE`, `HIGHESTPARENT`, `LOWESTPARENT` or an integer.
- Fields can be hidden from the visual and still used in calculations.
- **Not supported** on slicers, R, Python, Key influencers, Decomposition tree, Q&A, Smart narrative, Metrics, Paginated report, Power Apps, Power Automate, and custom visuals. No filtering or sorting on them, no self-reference, no reuse across visuals, no dynamic format strings, no "See records", no pin to dashboard, no Publish to web; exports exclude their values. `RELATED`, `RELATEDTABLE` and `USERELATIONSHIP` are unavailable.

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

**PBIR rules**
- One JSON file per page, visual and bookmark, each validated by a public schema (`https://developer.microsoft.com/json-schemas/fabric/item/report/definition/...`). Copy the `$schema` URL and version from a Desktop-saved file.
- Names (folder and `name` property) are word characters or hyphens; Desktop uses 20-character hex ids. Non-conforming names are ignored. Renaming can break references.
- Limits: 1,000 pages per report, 1,000 visuals per page, 1,000 resource files, 300 MB of resource files, 300 MB of report files.
- A `visual.json` holds `position` (`x`, `y`, `z`, `width`, `height`, `tabOrder`), `visual.visualType`, `visual.query.queryState` (field projections by role, such as `Category`, `Y`, `Values`, `Rows`), `visual.objects` (formatting) and `visual.visualContainerObjects` (title, background, border and so on).
- Status in the base: PBIR was in preview with opt-out. It was planned as the Desktop default from March 2026, and the service rollout came first. It became the default and GA in September 2026 (Part B). Saving an edited PBIR-Legacy report converts it to PBIR.
- External edits: save in Desktop first, edit files, then use Desktop's "Apply external changes" banner (or reopen). Invalid JSON or schema errors block loading. Save files as UTF-8 without BOM. Keep paths short (260-character Windows limit).
- Not supported with PBIP: sensitivity labels, report linguistic schema, Power BI Report Server Desktop. You can't save a PBIP directly to OneDrive or SharePoint.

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

- Copilot in Desktop: report page creation, summaries, narrative visual, DAX help in query view. Needs Fabric or Premium capacity and tenant settings.
- **Power BI Desktop Bridge** (Preview, around May 2026): a local server inside a running Desktop that lets agents reload a model or capture screenshots for checking.
- Microsoft's agent skills and MCP servers (github.com/microsoft/skills-for-fabric, plugin `powerbi-authoring`): a **Power BI report skill** (`powerbi-report-cli`) that edits and validates PBIR, a **semantic model authoring skill**, and the **Power BI Authoring (Modeling) MCP server**. The report skill needs PBIP with PBIR, treats the files on disk as the source of truth, and avoids Q&A, Bing Map and Filled map.

## A12. Recent base changes worth knowing (January to May 2026)

Use this to sanity-check a Desktop older than May 2026.
- **January (2.150)**: modern visual tooltips GA (Actions footer for drill); table and matrix columns size to content by default again; field parameter "Persist hierarchy level" setting; Q&A deprecation announced (end of December 2026); format pane color picker and per-section reset.
- **February (2.151)**: input slicer GA; paste selections into any slicer; card default up to 10 callouts and category selection; Segoe UI renders on non-Windows devices; preview visuals labeled "(Preview)"; `TABLEOF` and `NAMEOF`.
- **March (2.152)**: translytical task flows GA; modern visual defaults (Preview); custom totals (Preview); series label leader lines on line charts; theme sets default page size; input slicer conditional formatting; Direct Lake on OneLake GA; UDFs (Preview); AI narrative auto refresh.
- **April (2.153)**: Fixed size layout for card, button slicer and list slicer; card category interactivity; Azure Maps style picker sync; Direct Lake calculated columns and tables (Preview); user-context-aware calculated columns (Preview); old file picker removed.
- **May (2.154)**: visual calculations GA; custom totals GA (adds None and Average); set as landing page; report-level default locale for format strings; input slicer numeric operators; table and matrix fixed and default column width; text box list formatting; Azure Maps format pane refresh; Desktop Bridge (Preview); new Get Data experience (Preview).

## A13. Retirements and deprecations to respect

| Item | Status | Use instead |
|---|---|---|
| Q&A visual, Q&A button, Q&A setup (synonyms, teach Q&A) | Retired by end of December 2026; no new Q&A visuals after that | Copilot; Prep data for AI |
| Map and Filled map (Bing) | Deprecation scheduled, date not set | Azure Maps (check region support), Shape map |
| Standalone Copilot (Home, Teams, mobile) and app-scoped Copilot | Ending January 2027 | Copilot inside reports |
| Old Desktop file picker | Removed April 2026 | New picker |
| PBIR-Legacy (`report.json`) | Converted to PBIR on edit from September 2026 | PBIR |

---

# PART B: Monthly releases (read in order, stop at the cutoff)

Each item is what changed for report and model authors in Desktop. Service-only items are listed briefly at the end of each month.

## B1. June 2026, version 2.155 (first build 2.155.756.0)

Reporting
- **Shape map**: GA. Built-in maps, custom TopoJSON or GeoJSON upload, map by URL, download uploaded maps.
- **Date picker for slicers**: Preview. Relative defaults that roll forward on refresh; viewers switch between relative and manual dates.
- **Matrix row and column header auto-expand**: GA. Newly added hierarchy levels can open expanded.
- **Scatter auto-fit markers**: Unlabeled. Markers near the edges stay fully visible.
- **Bar and column axis improvements**: GA. "Rounded range" control; axis range stays stable when data labels are on.
- **Card image hover state**: GA. Alternate image, transparency, effects and background on hover.
- **Slicer selection icon color**: GA.
- **Matrix and table fixed-width conditional formatting**: GA.
- **Azure Maps selections on by default**: GA.
- **Tooltip sentence options**: GA. Sentence-style tooltip text without a tooltip page.

Modeling and DAX
- **DAX user-defined functions**: GA. `FUNCTION Name = (param : TYPE [SUBTYPE] [VAL|EXPR] [= default]) => body`. Types `AnyVal`, `Scalar`, `Table`, `AnyRef`, `CalendarRef`, `ColumnRef`, `MeasureRef`, `TableRef`; scalar subtypes `Variant`, `Int64`, `Decimal`, `Double`, `String`, `DateTime`, `Boolean`, `Numeric`. Create in DAX query view, TMDL view or Model view; stored in `functions.tmdl`; usable in measures, calculated columns and visual calculations.
- **UDF optional parameters**: Unlabeled. Parameters can have default expressions.
- **DAX query view result grid sort and filter**: GA.

AI: AI-powered report authoring agent skills (Preview); Copilot in web modeling (Preview); Fabric Apps for semantic models (Preview).

## B2. July 2026, version 2.156 (first build 2.156.951.0)

Reporting
- **Modern visual defaults and color palettes**: Preview. "Customize current theme" sets report-wide visual defaults, color palettes, background, border, tooltips and shadows, page size and wallpaper for all pages; export the theme.
- **Conditional formatting for line charts and legends**: GA. Bar, column, pie, donut and line visuals with a legend can be colored by gradient (by total or by category) or by a DAX measure.
- **Page tab navigation**: GA. Tabs scroll while dragging pages; arrow buttons page through tabs.
- **Simplified title spacing**: Unlabeled. Title, subtitle, divider and plot area spacing use "space above". Existing reports keep their look.
- **Visual calculation `LOOKUP` with `INFERRED` mode**: Unlabeled. `AssociatedColumnsBehavior` `EXPLICIT` (default) or `INFERRED`.

Modeling
- **Measure descriptions with `///`** in DAX query view, saved with "Update model with changes".
- Service: TMDL view on the web, model options in the service, semantic model settings pane (Preview).

Service-only: org apps with audiences GA, bookmarks and storytelling in org apps, CRUD APIs for org apps and paginated reports.

## B3. August 2026, version 2.157 (first build 2.157.879.0)

Reporting
- **Modern visual defaults and Theme pane**: GA. **New reports start on the Fluent 2 base theme** (grey canvas, 1920 x 1080 new pages, rounded corners, titles and subtitles on). The Theme pane sets base theme, palettes, text styles and visual and page properties, and imports or exports themes. Font overrides were removed from the base theme.
- **Date picker for the slicer**: GA.
- **Donut center value**: GA. A value in the donut hole that follows filters and selections; no overlaid card needed.
- **Matrix column header expand/collapse**: GA. +/- icons on column headers when several fields are in Columns; icon color and size under Column headers > +/- icons.
- **Matrix default freeze of row headers**: Unlabeled. Layout > Freeze, saved with the report.
- **Outer padding**: GA. Space between the plot edge and the first and last category for bar, column, line, ribbon and waterfall charts (0% fills the plot).
- **OneLake file URLs for images**: GA. In image visuals, table and matrix cells, cards, button and list slicers, and icons.
- **Azure Maps**: reference layer shape matching; loads filtered selection and autozooms. GA.
- **Slicer dropdown formatting**: GA. Border color, open icon color, hierarchy expand/collapse icon colors.

Modeling and developer
- **Direct Lake calculated columns**: Preview. DAX calculated columns on Direct Lake on OneLake, evaluated at query time.
- **PBIP instant reload and VS Code entry point**: Unlabeled. Desktop detects external file changes and applies them in one click.
- Copilot summary and narrative can read visuals hidden by bookmarks.

## B4. September 2026, version 2.158 (first build 2.158.1177.0)

Developer and formats
- **PBIP**: GA. **PBIR is now the default report format for PBIX and PBIP**; new reports use it, and editing a PBIR-Legacy report converts it. To stay on PBIR-Legacy you need a Desktop release from before September 2026.

Reporting
- **Design ribbon**: GA. Themes, Theme pane, import and download themes, page size, page background and wallpaper. New built-in **Dark** and **Soft dark** themes use the Versa palette (return to light before publishing if needed).
- **Set and reset column widths** (table, matrix): GA. Right-click a header to set a width in px or reset to the author's width; viewer changes last for the session.
- **Visual calculations in small multiples**: GA (use the `ROWPAGES` axis).
- **Slider color options**: GA. Handles, selected range and track for Between, Before, After and Date picker slicers.
- **Format pane headers stay visible** while scrolling: GA.
- **Initial axis scroll position**: GA. Layout > Initial scroll position = End shows the latest categories on load.
- **Azure Maps reference layer filtering**: GA.
- **Data function details in translytical task flow buttons**: GA.
- **On-object interaction updates**: Preview.
- **Narrative visual value selection**: Unlabeled. Custom values built by picking fields, summarization and filters instead of Q&A.

Modeling and data
- **Approximate distinct count** for Import and Direct Lake: Preview. String indexing and full-text search announced (Preview, coming soon).
- **New Power Query editor**: Preview. Microsoft Outlook Mail connector (Preview). Data Privacy Firewall query patterns (Preview).

AI and service: Power BI agentic experiences GA; remote Power BI Authoring MCP server (Preview); report ribbon on the web (Preview); export to Excel row limit change (coming soon); third-party custom visuals listed.

## B5. October 2026, version 2.159 (first build 2.159.883.0)

Reporting
- **Gantt chart**: Preview (enable in Preview features and restart). Tasks, durations, progress, milestones, axis range, category colors, extra task columns, zoom axis.
- **List slicer dropdown**: Preview. Dropdown with dismissible selection pills, drawer size, search formatting; "Show selected first" in list and button slicers.
- **Chart plot area background color**: GA.
- **Auto-expand hierarchy axis with field parameters**: GA. Bar, column and line charts expand axes when several columns are chosen, including from field parameters.
- **Personal bookmarks keep table and matrix column widths**: GA (service viewers).

AI: Skills for Fabric report skill can add and format AppSource custom visuals (GA). Mobile page indicator.

## B6. November 2026, version 2.160 (first build 2.160.1151.0)

Reporting
- **Card visual trend charts**: Preview, no preview switch needed. Add a field to "Trend axis (Preview)"; Line, Column, Bar or Shape map; custom values, legend, markers, data labels; about 100 points max (sampled); all cards in one visual share one trend axis; not in legacy cards.
- **Add to style presets**: GA. Save a visual's formatting as a reusable preset, set a default preset, ship presets in themes; resetting keeps conditional formatting and actions.
- **List slicer multi-line selection box and dropdown**: GA. Pills wrap when "Single line" is off.
- **Gantt chart updates**: Preview. Column totals, row data labels, progress bar formatting, keyboard navigation, wider default columns.
- **Filter action button for tables and matrices**: Preview. A visual action button edits the visual's own filters.
- **Slicer mode in custom themes**: GA. Theme sets the default slicer mode (date picker, dropdown or list).
- **Date picker is the default mode for date slicers**: GA.
- **Conditional formatting icons in high-contrast mode**: GA.
- **Plot area background color and transparency**: GA, including conditional formatting and image URLs.
- **OneDrive and SharePoint integration**: GA. Open, save and share PBIX in OneDrive and SharePoint from Desktop.

Modeling and data
- **Semantic views**: Preview. A view of tables, relationships and shared metrics that publishes as a managed, read-only Direct Lake on OneLake model.
- **M parameters for Direct Lake on OneLake**: Preview.
- **Switch Power Query experiences from Get Data**: Preview.

General: **Power BI Desktop for Apps** (Preview, upcoming) for building Fabric apps from a semantic model. Retirements announced: standalone Copilot and app-scoped Copilot (January 2027).

## B7. December 2026

Not released when this skill was written (11 December 2026). Known for this month: Q&A retirement completes by the end of December 2026. Add the December section here once Microsoft publishes the December feature summary.

---

## Maintaining this skill

To add a month: append a `## B<n>. <Month Year>, version 2.1xx` section after the last one, using the Desktop update page on Learn (learn.microsoft.com/power-bi/fundamentals/desktop-latest-update) and that month's feature summary blog. Mark each item Preview, GA or Unlabeled, keep the version table in section 0 current, and never edit Part A for a feature that arrived after May 2026 (write it in Part B so the cutoff rule keeps working).

Sources: Microsoft Learn (Power BI Desktop update archive; visualization types; data point limits; report themes and custom themes; visual defaults; bookmarks; buttons; tooltips; drillthrough; field parameters; small multiples; visual calculations; DAX UDFs; PBIP, PBIR and semantic model folders; TMDL overview; Azure Maps conversion; agentic development), Power BI feature summary blogs January to November 2026, and the Microsoft 365 message center notice MC1218421 (Q&A retirement).
