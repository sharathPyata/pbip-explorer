---
name: power-bi-desktop
description: What Power BI Desktop can and cannot do, release by release, for agents that build Power BI reports (PBIX, PBIP, PBIR, TMDL, theme JSON) or HTML mockups of them. Use it to pick visuals and formatting that really exist, match the Fluent 2 look, wire up interactions and bookmarks, write PBIR and TMDL by hand, and avoid retiring features. Topic files describe Desktop as of September 2026 (version 2.158) with every 2026 feature tagged by month, and there is one file per monthly release after that, so work can be capped at a named month or Desktop version.
---

# Power BI Desktop: capabilities and limits

This skill is a folder of short files. Read this page first, then open only the files your task needs.

Researched on 11 December 2026 from Microsoft Learn, the Power BI monthly feature summaries and other Power BI blog posts, Microsoft's report theme JSON schema for each Desktop release, the public PBIR JSON schemas, and Microsoft's 2026 sample reports.

## 1. Find the target release

The person may name a release by month ("up to September 2026") or by Desktop version ("2.158"). Desktop shows its version under Help > About; the middle number gives the month. If nobody names a release, target the newest one in this skill (November 2026, 2.160) and say so in your output.

| Release | Desktop version | First build seen | Newest base theme |
|---|---|---|---|
| January 2026 | 2.150 | | `CY25SU12` (inferred) |
| February 2026 | 2.151 | 2.151.1052.0 | `CY26SU02` (inferred) |
| March 2026 | 2.152 | 2.152.882.0 | `CY26SU02` / `Fluent2-CY26SU03` (inferred) |
| April 2026 | 2.153 | 2.153.910.0 | `CY26SU04` / `Fluent2-CY26SU04` (inferred) |
| May 2026 | 2.154 | 2.154.956.0 / 2.154.1260.0 | `CY26SU05` / `Fluent2-CY26SU05` (inferred) |
| June 2026 | 2.155 | 2.155.756.0 | same as May (no SU06 theme exists) |
| July 2026 | 2.156 | 2.156.951.0 | `CY26SU07` / `Fluent2-CY26SU07` |
| August 2026 | 2.157 | 2.157.879.0 | `CY26SU08` / `Fluent2-CY26SU08` |
| **September 2026 (end of `base/`)** | **2.158** | 2.158.1177.0 | `CY26SU09` / `Fluent2-CY26SU09` |
| October 2026 | 2.159 | 2.159.883.0 | `CY26SU10` / `Fluent2-CY26SU10` |
| November 2026 | 2.160 | 2.160.1151.0 (2.160.1233.0 Store build, December 2026) | `CY26SU11` / `Fluent2-CY26SU11` |
| December 2026 | not released on 11 December 2026 | | |

Patch builds keep the same middle number, so 2.160.anything is the November 2026 release. Base theme names come from each release's theme schema (`baseTheme` list) and appear in a report's `report.json` under `themeCollection.baseTheme.name`; "inferred" means the name follows the calendar pattern but the release predates the `baseTheme` list. Build numbers came from Microsoft's feature summaries and Desktop update archive, except August to October, which came from a download catalog because Microsoft doesn't list them on Learn.

## 2. Apply the cutoff

1. The files in `base/` describe Desktop as of the **September 2026 release (2.158)**. Anything that arrived during 2026 carries a tag with its release month:
   - `[2026-07]` arrived in the July 2026 release (generally available, or announced without a status).
   - `[2026-06 Preview]` arrived as a preview feature.
   - `[2026-03 Preview, GA 2026-08]` was a preview first and became generally available later.
   - `[Preview before 2026, GA 2026-02]` was already a preview before 2026 and became generally available in that month.
   - No tag: available before 2026.
2. If a tag's month is later than the cutoff, the item doesn't exist for this task. Don't design it into a mockup and don't write it into PBIR, TMDL or a theme. When an item has two months, use the status that applies at the cutoff.
3. If the cutoff is after September 2026, also read `releases/` in order, up to and including the cutoff month, and never a later file. A release file overrides the base files: if it adds something a base file calls impossible, it is possible from that release on.
4. Files in `references/` use the same tags.
5. `base/retirements.md` applies whatever the cutoff, because it describes what will stop working.
6. **Preview** items must be turned on under File > Options and settings > Options > Preview features (unless the item says otherwise), can change, and may not work after publishing. Use one only if the person says preview features are fine, and label it "(Preview)" in a mockup. **GA** means generally available. **(service)** marks something that exists only in the Power BI service, not in Desktop.

## 3. Pick the files for the task

| Task | Read |
|---|---|
| HTML mockup of a report | `base/mockups.md`, `base/themes-and-look.md`, `base/canvas-and-pages.md`, `base/visuals.md`; add `base/formatting.md` for detailed styling and `base/interactions.md` when the mockup shows behavior |
| New or edited report in PBIP / PBIR | `base/files-and-formats.md`, `references/pbir-authoring.md`, `base/visuals.md`, `base/formatting.md`, `references/format-cards.md`, `base/themes-and-look.md` |
| Theme JSON | `base/themes-and-look.md`, `references/format-cards.md` |
| Bookmarks, buttons, drillthrough, tooltips, filters | `base/interactions.md` |
| Semantic model, DAX, TMDL, Power Query | `base/model-and-dax.md`, `base/files-and-formats.md` |
| Copilot, Microsoft's agent skills, Desktop Bridge | `base/ai-and-agents.md` |
| Accessibility review | `base/accessibility.md` |
| Performance, page refresh, export limits, installing Desktop, custom visuals | `base/performance-and-limits.md` |
| What a given month added | `base/changes-2026.md` (January to September 2026) or that month's file in `releases/` |

Always read `base/retirements.md` (it's short), plus the `releases/` files up to the cutoff.

## 4. Files

Paths in every file are relative to this skill's folder.

`base/` (Desktop as of September 2026, 2.158):
- `base/mockups.md`: rules for faithful mockups, what Power BI can't do, how to build an HTML mockup that converts to PBIR, and a check before delivery.
- `base/canvas-and-pages.md`: page sizes, page types (drillthrough, tooltip, mobile layout), backgrounds, page view, landing page.
- `base/visuals.md`: every built-in visual with its PBIR `visualType`, shapes, and data point limits.
- `base/formatting.md`: Format pane options for all visuals and per visual (charts, tables and matrices, cards, slicers, buttons, text boxes, maps).
- `base/themes-and-look.md`: base and custom themes, theme JSON, the Fluent 2 look with exact values, Theme pane and Design ribbon.
- `base/interactions.md`: cross-filtering, drill, drillthrough, tooltips, filters, bookmarks, buttons, translytical task flows, field parameters.
- `base/model-and-dax.md`: storage modes, relationships, DAX, user-defined functions, visual calculations, what-if parameters, groups, Power Query.
- `base/files-and-formats.md`: PBIX and PBIP layout, PBIR rules, TMDL syntax, editing files outside Desktop.
- `base/ai-and-agents.md`: Copilot in Desktop, Microsoft's agent skills and MCP servers, the Desktop Bridge.
- `base/accessibility.md`: alt text, tab order, contrast, markers, keyboard and screen reader behavior.
- `base/performance-and-limits.md`: Optimize ribbon, automatic page refresh, export limits, system requirements, custom visuals, sensitivity labels.
- `base/retirements.md`: what is retiring or removed and what to use instead (kept current; always read).
- `base/changes-2026.md`: what each release from January to September 2026 added, including service-only items.

`releases/` (one file per monthly release after September 2026):
- `releases/2026-10.md`: October 2026, version 2.159.
- `releases/2026-11.md`: November 2026, version 2.160.
- `releases/2026-12.md`: December 2026, announcements so far (not released on 11 December 2026).

`references/`:
- `references/format-cards.md`: every Format pane card for every visual type, tagged by release, and property renames.
- `references/pbir-authoring.md`: writing PBIR by hand: schema versions, `visual.json`, data roles per visual, literals, colors and selectors, pages, bookmarks, groups, `report.json` settings.

`MAINTAINING.md`: how to add a month and refresh the references (for people updating this skill, not needed for report work).

## 5. Rules that always apply

- Every element on a canvas is one Power BI object: a built-in visual, text box, shape, image, button or navigator, or a named AppSource custom visual that you flag as custom.
- Positions are absolute pixels on a fixed-size page. There is no flow layout, no CSS and no responsive grid.
- Use only formatting that exists in the Format pane or theme JSON (`base/formatting.md`, `references/format-cards.md`).
- Don't design with retiring features: the Q&A visual and Q&A button (retire February 2027), R and Python visuals (retire May 2027), and the Bing Map and Filled map (deprecation scheduled). See `base/retirements.md`.
- Build accessibility in: alt text, a logical tab order, at least 4.5:1 text contrast, and never color as the only signal (`base/accessibility.md`).
- In your output, state the release you targeted and list any Preview features and custom visuals you used.
