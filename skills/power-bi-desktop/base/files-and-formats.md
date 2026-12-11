# File formats: PBIX, PBIP, PBIR and TMDL

Desktop as of September 2026 (2.158). Tags such as `[2026-09]` give the release an item arrived in (cutoff rule in `SKILL.md`). Writing PBIR JSON by hand (schemas, examples, data roles, settings): `references/pbir-authoring.md`.

## Status in 2026

- **PBIP** (the project folder format) was a preview for years and became GA [2026-09].
- **PBIR** (the folder-based report format) was a preview with opt-out. It was planned as the Desktop default from March 2026, the rollout paused, the service rollout resumed [2026-06], and it became **the default report format for PBIX and PBIP, and GA** [2026-09]. New reports use it, and editing a PBIR-Legacy report converts it. To stay on PBIR-Legacy (`report.json`) you need a Desktop release from before September 2026.
- **PBIX** stays the main file type and holds the same PBIR inside (`Report/definition/...`). **PBIT** templates hold the report, model, queries and parameters without data.

## PBIP project layout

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

## PBIR rules

- One JSON file per page, visual and bookmark, each validated by a public schema (`https://developer.microsoft.com/json-schemas/fabric/item/report/definition/...`). Copy the `$schema` URL and version from a file saved by the target Desktop release; one report normally mixes visual schema versions.
- Names (folder and `name` property) are word characters or hyphens; Desktop uses 20-character hex ids. Non-conforming names are ignored. Renaming can break references.
- Limits: 1,000 pages per report, 1,000 visuals per page, 1,000 resource files, 300 MB of resource files, 300 MB of report files.
- A `visual.json` holds `position` (`x`, `y`, `z`, `width`, `height`, `tabOrder`), `visual.visualType`, `visual.query.queryState` (field projections by role, such as `Category`, `Y`, `Values`, `Rows`), `visual.objects` (visual-specific formatting) and `visual.visualContainerObjects` (title, background, border and so on). Values are expressions with literals such as `"4.34D"`, `"3L"`, `"'text'"`, `"true"`.
- Invalid JSON or schema errors block loading. Save files as UTF-8 without BOM. Keep paths short (260-character Windows limit).
- Not supported with PBIP: sensitivity labels, report linguistic schema, Power BI Report Server Desktop. You can't save a PBIP directly to OneDrive or SharePoint.

## Editing files outside Desktop

- Save in Desktop first, edit the files, then reopen them in Desktop.
- **Desktop Bridge** [2026-06 Preview]: its `file.reload/v1` method (or `powerbi-desktop reload`) reloads PBIP/PBIR from disk into a running Desktop (`base/ai-and-agents.md`).
- **PBIP external change detection** [2026-08 Preview]: Desktop notices edits to PBIP files and offers **Apply external changes** without a restart; **Open in VS Code** opens the project folder. (GA was announced in December 2026, `releases/2026-12.md`.)
- Microsoft's agent skills for PBIR and TMDL: `base/ai-and-agents.md`.

## Saving and sharing

- Version history in Desktop for files saved to OneDrive or SharePoint [2026-05].
- The old file picker was removed [2026-04]; see `base/retirements.md` for what that means for older Desktop releases.

## TMDL syntax essentials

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
- User-defined functions are stored in `functions.tmdl` (`base/model-and-dax.md`).
