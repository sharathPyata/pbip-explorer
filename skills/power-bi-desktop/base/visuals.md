# Built-in visuals

Desktop as of September 2026 (2.158). Tags such as `[2026-06]` give the release an item arrived in (cutoff rule in `SKILL.md`). Data roles for each visual are in `references/pbir-authoring.md`; its Format pane cards are in `references/format-cards.md`; formatting options in `base/formatting.md`.

## Visual types

PBIR `visualType` ids below are checked against Microsoft's theme schema and sample files.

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
| Pie, donut | `pieChart`, `donutChart` | Few categories. Donut center value [2026-08]. |
| Treemap | `treemap` | Hierarchical part to whole. |
| Map, filled map (Bing) | `map`, `filledMap` | **Avoid**: deprecation scheduled. Desktop offers "Upgrade maps" to Azure Maps. |
| Azure Maps | `azureMap` | Bubbles, heat map, filled, 3D columns, reference layers, markers. Tenant admin must allow it. |
| Shape map | `shapeMap` | Custom TopoJSON or GeoJSON regions [Preview before 2026, GA 2026-06]. |
| ArcGIS for Power BI | (not in Microsoft's theme schema; copy from a saved file) | Esri maps; some features need an ArcGIS account. |
| Gauge (radial) | `gauge` | Value vs min, max, target. |
| Card (new) | `cardVisual` | One or many KPI callouts, reference labels, images, categories. Legacy single card (`card`) and multi-row card (`multiRowCard`) still exist via "Restore default visuals". |
| KPI | `kpi` | Value, target, trend axis. |
| Slicer (classic) | `slicer` | Dropdown, Vertical list, Tile, Between, Before, After, Relative date, Relative time, and Date picker [2026-06 Preview, GA 2026-08]. |
| Button slicer | `advancedSlicerVisual` | Tile-like buttons with images, callouts, states, grid. |
| List slicer | `listSlicer` | Rich list with hierarchy, images, search. |
| Input slicer (was "Text slicer") | `textSlicer` | Free text or numbers with operators [Preview before 2026, GA 2026-02]; also an input box for translytical task flows. |
| Table | `tableEx` | Max 150 columns. Sparklines, conditional formatting. |
| Matrix | `pivotTable` | Rows, columns, values, drill, stepped layout, subtotals. |
| Key influencers, Decomposition tree | `keyDriversVisual`, `decompositionTreeVisual` | AI visuals. |
| Narrative (Copilot or custom text) | `aiNarratives` | Generated or authored text summaries. Opens in Copilot mode for users with a Copilot license [2026-04]. |
| Q&A | `qnaVisual` | **Do not use.** Retires February 2027 (`base/retirements.md`). |
| Paginated report visual | `rdlVisual` | Embeds a paginated (RDL) report. |
| Metrics (Goals) | `scorecard` | Scorecard metrics. |
| Power Apps, Power Automate | (certified visuals; copy the id from a saved file) | Embed an app or a flow button. |
| R, Python | `scriptVisual`, `pythonVisual` | Static images; 150,000-row input cap; no interactivity. **Retire May 2027** (`base/retirements.md`). |
| Text box, Shape, Image | `textbox`, `shape`, `image` | Rich text; shapes with text, fill, rotation, actions; images from file, URL or a data column. |
| Button, Page navigator, Bookmark navigator | `actionButton`, `pageNavigator`, `bookmarkNavigator` | See `base/interactions.md`. |
| Group (Selection pane) | `visualGroup` container, not a `visualType` | Groups visuals for layering, hiding and bookmarks. |

Not built in as of September 2026: a Gantt chart (`ganttChart` arrives as a preview in October 2026, `releases/2026-10.md`) and HTML or Vega visuals (only planned). For those and other missing chart types, use an AppSource custom visual (`base/mockups.md`). How custom visuals are certified and controlled: `base/performance-and-limits.md`; how they are stored: `references/pbir-authoring.md`.

## Shapes

`shape` tile shapes: rectangle, rounded rectangle (by % or px), oval, line, triangle (isosceles, right), arrow, chevron arrow, pentagon arrow, pentagon, hexagon, octagon, parallelogram, trapezoid, heart, pill, speech bubble, tab shapes (cut or rounded corners).

## Data point limits

What a visual shows before it samples or windows the data:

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

Small multiples: bar, column, line and area charts only, grid up to 6 x 6 (`base/formatting.md`).
