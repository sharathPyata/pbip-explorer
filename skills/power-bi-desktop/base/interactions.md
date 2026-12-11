# Interactions, navigation and filters

Desktop as of September 2026 (2.158). Tags such as `[2026-05]` give the release an item arrived in (cutoff rule in `SKILL.md`). How these are stored in PBIR (interactions, bookmarks, drillthrough bindings): `references/pbir-authoring.md`.

## Selecting data

- **Cross-filter and cross-highlight**: selecting a data point filters or highlights other visuals on the page. Format > **Edit interactions** sets each pair to Filter, Highlight or None. Line, scatter and map visuals can be cross-filtered but **not** cross-highlighted. A report setting makes cross-filtering the default instead of highlighting. Ctrl+click selects multiple points.
- **Drill**: hierarchies on axes or rows; drill mode, drill up, next level, expand all. "Apply drill down filters to" can make drilling filter the whole page.
- **Drillthrough**: right-click a data point to go to a drillthrough page filtered to it. Options: Keep all filters, cross-report drillthrough (service only, same workspace, enabled in report settings), drillthrough by button. Field parameters can't be drillthrough fields.

## Tooltips

- Default tooltips, or a **report page tooltip** assigned automatically (by Tooltip fields) or manually (Format > Tooltips > Page; only pages marked as Tooltip are listed).
- Modern tooltips with an Actions footer for drill [Preview before 2026, GA 2026-01].
- Tooltip options [2026-06]: show only the fields in the Tooltips well, or a sentence you write that can reference those fields, without a tooltip page.
- Limits: report page tooltips aren't interactive and don't scroll, can't hold R or Python visuals, don't appear on dashboards, and screen readers can't read them. Clusters can't be tooltip fields.

## Filters

- **Filters pane**: visual, page, report and drillthrough filters. Filter types: basic, advanced, Top N, relative date, relative time. Filters can be hidden or locked, the pane can be hidden or formatted, and an Apply button can be required.
- **Slicers** filter too (types and formatting in `base/formatting.md`); the Sync slicers pane keeps a slicer's selection in step across pages.
- **Query reduction** (Optimize ribbon, `base/performance-and-limits.md`): the Query reduction preset turns off cross-highlighting and cross-filtering and adds an Apply button to the filter pane; Customize can add Apply buttons to slicers and filters.
- A filter button inside tables and matrices arrives in November 2026 (`releases/2026-11.md`).

## Bookmarks

- A bookmark captures the current page, filters, slicers (and slicer type), selection, sort, drill location, visibility (Selection pane), spotlight and focus mode.
- Options per bookmark: **Data**, **Display**, **Current page** on or off, and **All visuals** or **Selected visuals**.
- Bookmark groups play in order in View mode.
- Bookmarks do **not** capture visual position or size. A slicer added to a page after its bookmarks were made is cleared when they are applied. Custom visuals may not support bookmarks.
- Personal bookmarks are a service feature for viewers. Copilot summaries and the narrative visual can read visuals hidden by bookmarks [2026-08].

## Buttons and navigators

- **Button actions**: Back, Bookmark, Drill through, Page navigation, Q&A (retiring), Web URL, Apply all slicers, Clear all slicers, Data function (translytical task flows). Destinations and tooltips can come from a **text** measure (fx); a numeric measure can't be used. Ctrl+click tests a button in Desktop.
- **Page navigator** builds buttons for pages (can include or exclude hidden and tooltip pages). **Bookmark navigator** builds buttons for a bookmark group.
- **Show/hide pattern**: hide visuals in the Selection pane, save bookmarks with Display only, and wire buttons to them.
- Any visual can act as a button through Format > General > Action (`visualLink`) where the Format pane offers it.

## Translytical task flows

- A button with the Data function action calls a Fabric user data function, often fed by input slicers, to write data back or call APIs [Preview before 2026, GA 2026-03]. Needs Fabric.
- Optional parameters and default values [2026-05].
- Data function details on the button [2026-09].

## Field parameters and personalization

- **Field parameters**: a slicer that swaps the fields or measures a visual uses. Not supported by AI visuals or Q&A; no "none" option; no implicit measures; can't be drillthrough or tooltip fields. "Persist hierarchy level" is a report setting [2026-01]. Automatic axis expansion when a field parameter adds several columns arrives in October 2026 (`releases/2026-10.md`).
- **Personalize visuals** lets viewers change a visual in the service if the report allows it.
