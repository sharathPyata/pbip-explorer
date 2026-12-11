# Mockups that Power BI can really build

Use this for HTML (or image) mockups of Power BI reports, and to check that any report design can be built. It describes Desktop as of September 2026 (2.158); tags such as `[2026-08]` give the release an item arrived in (cutoff rule in `SKILL.md`). Exact colors, fonts and spacing are in `base/themes-and-look.md`; visual types are in `base/visuals.md`.

## Rules

- **Every element on the canvas must be one Power BI object**: a built-in visual (`base/visuals.md`), a text box, shape, image, button or navigator, or a named custom visual from AppSource that you flag as custom. If you can't name the visual type and its formatting options, Power BI can't render it.
- **Positions are absolute pixels** on a fixed-size page (`base/canvas-and-pages.md`). There is no flow layout, no CSS and no responsive grid. Visuals can overlap; layer order comes from the Selection pane.
- **Only formatting that exists in the Format pane or theme JSON is allowed** (`base/formatting.md`, `base/themes-and-look.md`, `references/format-cards.md`).
- **Decoration**: prefer built-in titles, subtitles, padding, borders, rounded corners and the new card visual over stacks of shapes and text boxes; Microsoft's 2026 sample refresh removed extra shapes and text boxes this way. Page background, page wallpaper and visual backgrounds can still be images when a design needs baked-in panels or logos.
- **Annotate behavior**: which visuals cross-filter or highlight which, slicer sync, bookmarks and their buttons, drillthrough targets, tooltip pages (`base/interactions.md`).
- **Keep the visual count modest.** Every visual sends at least one query. The hard limit is 1,000 visuals per page (PBIR), but performance guidance is to keep pages light.
- **Avoid retiring features** (`base/retirements.md`): the Q&A visual and Q&A button (retire February 2027), R and Python visuals (retire May 2027), and the Bing-based Map and Filled map (deprecation scheduled). Use Copilot or the narrative visual, built-in or custom visuals, Azure Maps or Shape map instead.
- **Accessibility is part of a faithful report** (`base/accessibility.md`): alt text, tab order, contrast, not relying on color alone.

## What Power BI can't do natively

Common mockup traps:
- Gradient fills on bars, areas or shapes. Only solid colors with transparency, plus gradient *conditional formatting* of colors.
- Custom web fonts or font files. Fonts come from a fixed list (Segoe UI family, Arial, Calibri, Cambria, Candara, Consolas, Constantia, Corbel, Courier New, DIN, Georgia, Tahoma, Times New Roman, Trebuchet MS, Verdana and similar). Font sizes are in points (the theme schema allows 8 to 60).
- Hover animations, transitions or CSS effects. Hover states exist only where Power BI offers them: button, navigator and new slicer states, and a few visual-specific options such as the card image hover state [2026-06].
- Interactive controls inside tooltips. Report page tooltips are not interactive and can't scroll.
- Independent scrolling regions on a page. Only a visual's own content scrolls (table, matrix, slicer, and card or button slicer in Fixed size mode).
- Icons or images inside chart data labels or axis labels; an image per bar.
- Charts with no built-in equivalent: Sankey, chord, radar, word cloud, bullet, box plot, calendar heat map, violin, network graph, true histogram (use binning plus a column chart) and Gantt (a built-in Gantt arrives as a preview in October 2026, `releases/2026-10.md`). Use an AppSource custom visual and say so. Microsoft's own "Power BI Visuals" sample uses **Deneb** (Vega and Vega-Lite) and **HTML Content** for bespoke visuals. Core HTML and Vega visuals are only "planned" on Microsoft's roadmap (November 2026), not available.
- A color fill for a chart's plot area. Only a plot area image exists; a plot area color arrives in October 2026 (`releases/2026-10.md`).
- Trend charts inside the new card visual. They arrive in November 2026 (`releases/2026-11.md`).
- Conditional formatting of table or matrix **headers** (only values, totals and subtotals).
- Coloring a text value directly; it needs a measure that returns a color.

## Building an HTML mockup

The goal is a mockup that looks like the real report and converts to PBIR without guesswork.

- **Page**: one fixed-size element per report page, sized in px like the real page (`base/canvas-and-pages.md`): 1920 x 1080 for new reports on the Fluent 2 base theme [2026-08], 1280 x 720 for classic reports. Use `position: relative; overflow: hidden`, the page background color on the page and the wallpaper color around it (`base/themes-and-look.md`). To preview it smaller, scale the whole page with a CSS transform; never let it reflow.
- **Visuals**: one absolutely positioned element per visual, with `left`, `top`, `width` and `height` in page px. They become `position.x`, `y`, `width` and `height` in PBIR unchanged. Give overlapping elements a `z-index` in the intended layer order.
- **Visual container**: the outer box carries the container formatting (background, border, corner radius, shadow, padding, title, subtitle, divider). The chart, table or card content sits inside the padding, below the title area.
- **Fonts and sizes**: Power BI sizes are points. At 100% zoom 1 pt = 1.333 px, so 10.5 pt = 14 px, 12 pt = 16 px, 15 pt = 20 px and 21 pt = 28 px. Use the theme's fonts (`base/themes-and-look.md`) with fallbacks, for example `"Segoe UI", Arial, sans-serif`. DIN is rarely installed outside Power BI; Bahnschrift (a DIN-style font that ships with Windows 10 and later) is a close stand-in, and the mockup should say the real report uses DIN.
- **Name each visual** with data attributes so the mockup can be turned into PBIR later:
  ```html
  <div class="pbi-visual"
       data-visual-type="clusteredColumnChart"
       data-roles='{"Category": ["Date.Month"], "Y": ["Sales.Total Sales"]}'
       data-title="Sales by month"
       style="left: 32px; top: 120px; width: 600px; height: 360px">
  ```
  Use `visualType` ids from `base/visuals.md`, role names from `references/pbir-authoring.md`, and `Table.Field` names from the semantic model (or clearly invented ones that the person can map later).
- **Charts**: draw them with SVG or a chart library, but only with features the chosen visual has (axes, labels, legend positions, markers, line styles and so on in `base/formatting.md`), and use the theme's data colors in order.
- **Behavior**: describe interactions in notes beside the page, not as working code: cross-filter and highlight pairs, slicer sync, bookmark buttons and what they show or hide, drillthrough targets, report page tooltips. A clickable prototype may switch pages and show or hide groups the way bookmarks would.
- **Labels**: mark preview features "(Preview)" and custom visuals "(custom visual: name)".
- **Phone layout**: if the design needs one, draw it as a separate canvas (`base/canvas-and-pages.md`).

## Check before delivering

1. Every element maps to a `visualType` (or text box, shape, image, button, navigator or group) that exists at the cutoff.
2. Every formatting choice exists in that visual's Format pane cards at the cutoff (`references/format-cards.md`).
3. Fonts come from Power BI's list, with sizes between 8 and 60 pt.
4. Every visual fits inside the page, and nothing relies on the page scrolling (except a Fit to width page).
5. Nothing is tagged after the cutoff, nothing is retiring, and preview features are labeled.
6. Every visual that carries meaning has planned alt text, the tab order makes sense, and text contrast is at least 4.5:1.
7. The behavior notes cover filters, bookmarks, drillthrough and tooltips.
