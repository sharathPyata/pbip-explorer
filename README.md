# PBIP Explorer

A self-contained HTML **viewer, explorer, and analyzer** for **Power BI Project (PBIP)** folders. Drop a PBIP folder into the browser and the tool parses TMDL, reads DAX, explores M code, draws relationships, and flags unused fields — all locally, no upload.

**No network calls. No uploads. No backend.** Open the HTML file, drop your folder, and inspect.

🔗 **[Try it live](https://sharathpyata.github.io/pbip-explorer/)** — no install needed. Your PBIP never leaves your browser.

---

## Screenshots

<table>
<tr>
<td width="50%" align="center">
<b>Drop a folder</b><br>
<img src="screenshots/Home.png" alt="The start screen, waiting for a PBIP folder">
</td>
<td width="50%" align="center">
<b>Summary</b><br>
<img src="screenshots/Summary.png" alt="Summary: the report in a sentence, then what is inside">
</td>
</tr>
<tr>
<td width="50%" align="center">
<b>Look something up</b><br>
<img src="screenshots/LookUp.png" alt="The look-up: results on the left, the measure it found marked">
</td>
<td width="50%" align="center">
<b>One table</b><br>
<img src="screenshots/Table.png" alt="A table's page: where it comes from, its columns, measures and connections">
</td>
</tr>
<tr>
<td width="50%" align="center">
<b>Tables</b><br>
<img src="screenshots/Tables.png" alt="Every table with its description, columns, measures and source">
</td>
<td width="50%" align="center">
<b>Measures</b><br>
<img src="screenshots/Measures.png" alt="Measures: what each means beside its formula">
</td>
</tr>
<tr>
<td width="50%" align="center">
<b>Pages</b><br>
<img src="screenshots/Pages.png" alt="A report page told in words: its items, their fields, its containers and bookmarks">
</td>
<td width="50%" align="center">
<b>Relationships</b><br>
<img src="screenshots/Relationships.png" alt="How the tables join, as a list or a map">
</td>
</tr>
<tr>
<td width="50%" align="center">
<b>Sources</b><br>
<img src="screenshots/Sources.png" alt="Where the data comes from and which tables each place fills">
</td>
<td width="50%" align="center">
<b>Not used</b><br>
<img src="screenshots/NotUsed.png" alt="Columns and measures nothing needs">
</td>
</tr>
</table>

*(Screenshots show a small made-up project in the style of Microsoft's AdventureWorks sample.)*

---

## Quick start

1. Open `pbip-explorer.html` in a modern browser (Chrome / Edge 113+, Firefox 113+, or Safari 16.4+).
2. **Drag** a PBIP folder into the page, or click **Pick a folder** and select one.
3. Read the Summary, then go on with **Next**, or look something up by name on the left.

The file can be opened directly from disk — no web server required.

---

## Power BI Desktop skill for AI agents

[`skills/power-bi-desktop/`](skills/power-bi-desktop/) is a separate download: a reference that AI agents (Claude, GitHub Copilot, Codex and others) can load as a skill when they build Power BI reports (PBIX, PBIP, PBIR, TMDL, themes) or HTML mockups of them. It isn't used by PBIP Explorer itself. It's built from Microsoft's documentation, schemas and sample files, and split into small files so an agent reads only what a task needs:

- `SKILL.md`: the starting point. How to pick a Desktop release, which files to read for which task, and rules that always apply.
- `base/`: what Desktop can and can't do as of September 2026 (version 2.158), one file per topic: mockups, canvas and pages, visuals, formatting, themes and the Fluent 2 look, interactions, model and DAX, file formats, AI and agents, accessibility, performance and limits, retirements. Every 2026 feature is tagged with the month it arrived.
- `releases/`: one file per monthly release after September 2026 (October and November, plus what has been announced for December).
- `references/`: every Format pane card per visual type, and how to write PBIR files by hand.

Tell the agent which release you use, for example "features up to October 2026 (2.159)". It then reads the base files, ignores anything tagged later, and adds the release files up to that month.

To install it, copy the `power-bi-desktop` folder into your agent's skills folder: `.github/skills/` in a repository or `~/.copilot/skills/` for GitHub Copilot, `.claude/skills/` or `~/.claude/skills/` for Claude Code, `.agents/skills/` or `~/.agents/skills/` for Codex. Other agents can be pointed at the folder and told to start with `SKILL.md`.

---

## What's a PBIP folder?

In Power BI Desktop, **File → Save As → Power BI Project (folder)** saves the report as a directory tree:

```
My report/
├── My report.SemanticModel/
│   └── definition/
│       ├── model.tmdl
│       ├── expressions.tmdl
│       ├── relationships.tmdl
│       └── tables/
│           └── *.tmdl
└── My report.Report/
    └── report.json
```

PBIP Explorer reads **both** semantic-model formats. TMDL (`.SemanticModel/definition/*.tmdl`, a folder of text files) and TMSL (`.SemanticModel/model.bim`, a single JSON file) are auto-detected — TMDL is still a Power BI Desktop preview option, so plenty of projects are saved as TMSL, and both load identically. Both report formats are auto-detected: the legacy single `.Report/report.json` and the newer **PBIR** per-file format (`.Report/definition/pages/[pageName]/visuals/[visualName]/visual.json`), the default for new reports since 2026.

You can drop a folder holding **several projects**. Models and reports are found by their files rather than their folder names, so `X.Dataset` (older projects, still used by e.g. microsoft/finops-toolkit) and suffix-less folders from Fabric Git work too. Each report is paired with the model its `definition.pbir` names: a folder (`byPath`), or for a live connection (`byConnection`, which Fabric Git writes even when the model is in the same export) the model here whose name matches the connection's. One project opens straight away; with several you pick which, and a model shared by several reports can open with **all of them** — their pages side by side, and a field counts as used if any report uses it.

A report whose model isn't there — live-connected to a model in the Power BI service, or dropped without its model folder — opens **on its own**: pages, visuals, bookmarks and report-level measures, with the model's chapters saying where the model is, and **Fields used** in place of Not used: every model field the report depends on, which is what the model's owner must keep.

---

## Finding your way

The page reads like a guide. **Look something up** and the list of chapters stay on the left, and one chapter at a time is on the right, with **Back** and **Next** at its end. Names are links: a table, page or measure mentioned anywhere opens its own place.

**Look something up** searches table, column, measure, calculation item, page, bookmark, source, function and role names, translated names, titles of visuals, descriptions and formulas. The closest names come first, and picking one opens its chapter with the name marked.

| Chapter | What it shows |
|---|---|
| **Summary** | The report in a sentence, then each chapter with its count and the main things in it. Below: Power BI Desktop version, how data loads, theme, custom visuals, phone layouts, translations, perspectives, DAX functions, and developer files (saved DAX queries, TMDL scripts, Copilot instructions) |
| **Sources** | Where the data comes from (Snowflake, SQL Server, Dataverse, SharePoint, Excel, OData, Web…), one entry per place, with the tables it fills and the shared queries that read it. Then the Power Query parameters, including those loaded as tables: type, value and suggested values, description, and the tables that use each one, directly or through other queries |
| **Tables** | A list of every table, and a page for each: its description, where its rows come from, what it connects to and which report pages use it; its columns with description, type, source and use; its measures by display folder; calculation items, drill paths, calendars, translations, and the roles that limit it (with their DAX); then how it's filled: the query step by step, partitions and incremental refresh, its SQL with a Copy button, typed-in rows, and the whole M code |
| **Measures** | Every measure by table and display folder, what it means beside its DAX, and where it's used: visuals (and the roles it fills), filters, formatting, bookmarks, other formulas, field parameters, perspectives. Filter by text, or to the used or not used ones. The model's DAX functions follow, with their descriptions |
| **Relationships** | Which table filters which, and on what column, as a list or a map (pan, zoom, drag, click a table to mark what it joins; arrows point to the table being filtered, two arrows mean both ways, a dotted line is inactive) |
| **Pages** | What each report page holds, as text: every item with its title, kind and fields, inside the container it belongs to. Hidden items, containers and pages say so, and name the bookmark that shows them. Each bookmark lists what it shows and hides, and a page can be read with a bookmark on. Filter by column or measure name; tick a box for table names, sizes, positions and IDs |
| **Security roles** | For each role: the rows it limits (with the DAX), the tables and columns it hides, and its members |
| **Not used** | Columns and measures with no references in visuals, filters, DAX, or M code, by table. Tick a box to also list the ones that only join or sort (relationships / sortBy / hierarchies). For a report opened without its model it becomes **Fields used**: each model field the report needs, and what uses it (visuals, filters and bookmarks, report-level measures) |
| **Export and share** | *One HTML file* saves this page with the project already loaded (see [Sharing](#sharing)). *One Markdown document* describes the whole model: paste it into an AI chat as context, share it, or copy all measures at once. Section toggles + presets (Everything / Measures only / Schema only / Tables + SQL / AI prompt), with copy-to-clipboard and download-`.md` buttons. Like the M, each table's SQL queries (native queries, `[Query="…"]` options, SQL strings) can sit under it, unescaped and labeled by partition: *Include SQL queries*. That includes SQL the table runs through a shared query. Parameters (value, suggested values, and the tables and queries that use each), security roles (each table filter's DAX), DAX functions and perspectives get sections of their own. Report pages list page IDs, hidden / drillthrough / tooltip flags, and a row per visual and group with its ID, title, hidden state and group: the IDs bookmark files use. Each page with bookmarks also gets a matrix of what every bookmark shows or hides (shown / hidden / via group / — for untouched) |
| **How it works** | Exactly what the parser supports. Opens without loading a folder |

---

## What's parsed

| Layer | Detail |
|---|---|
| **TMSL** (`model.bim`) | The same object tree as TMDL, in JSON — tables, columns, measures, partitions, hierarchies, calculation groups, relationships, shared expressions, roles, perspectives, data sources and functions. Converted to identical internal state, so every chapter behaves the same. The implicit TOM `RowNumber` column is skipped, and `string \| string[]` text properties are joined. |
| **TMDL** | Model annotations, tables, `///` descriptions of tables, columns, measures and calculation items, columns (data types, format strings, sort-by, lineage tags), measures (DAX, single-line / triple-backtick / indented, plus a dynamic format string, KPI target / status / trend and detail rows), calculated columns, hierarchies and their levels, calendars (calendar-based time intelligence: each category's primary and associated columns, and time-related columns), calculation groups (with precedence and items), partitions (Power Query M / calculated / calculation-group), table relationships (active or not) |
| **M (Power Query)** | Connector patterns, inline data (`Table.FromRecords`, `Table.FromRows`, base64+deflate-compressed inline data), generated tables such as Microsoft's `List.Dates` date table (shown as Computed, not inline data), SQL extracted from native queries, all M string escape sequences (`#(lf)`, `#(cr)`, `#(2605)`, etc.) |
| **Report JSON** | Pages, visuals, field bindings (structured `Column` / `Measure` / `Hierarchy` / `HierarchyLevel` refs, and `queryRef` — a stale `queryRef`, left behind when a measure is renamed or moved, gives way to the field actually bound), visual positions and z-order, filter references, conditional formatting refs. Page visibility and kind (drillthrough / tooltip); visual IDs, hidden state, titles (constant or measure-driven), textbox text; visual groups and membership — in both the legacy and PBIR formats |
| **Report extras** | `report.json` report-level filters, `reportExtensions.json` report-level measures (name, DAX, table), `bookmarks/*.bookmark.json` captured filter state and per-bookmark show/hide (visuals and groups, respecting "selected visuals" and "Display"); in legacy reports, bookmarks from `report.json`'s `config.bookmarks` and report-level measures from its `config.modelExtensions`. `definition.pbir`'s live connection: workspace, model and semantic model ID |
| **Security & curation** | `roles/*.tmdl` RLS roles (`modelPermission`, `tablePermission` filter DAX), `perspectives/*.tmdl` membership — both shown, and both count toward usage |
| **DAX functions** | `functions.tmdl` user-defined functions and their `///` descriptions — listed in Measures and the export; the body's column/measure references count as usage |
| **Declared sources** | `dataSources.tmdl` explicit provider data sources, with host/database pulled from the connection string |

---

## Data sources detected

| Connector | M pattern |
|---|---|
| SQL Server | `Sql.Database` |
| Oracle | `Oracle.Database` |
| Snowflake | `Snowflake.Databases` |
| Dataverse | `CommonDataService.Database` / `Cds.Contents` / `Dataverse.*` |
| SharePoint | `SharePoint.Files` / `SharePoint.Tables` / `SharePoint.Lists` |
| Excel | `Excel.Workbook(File.Contents(...))` |
| Web / API | `Web.Contents` / `Json.Document` / `OData.Feed` |
| Analysis Services / Power BI model | `AnalysisServices.Databases` / `PowerBI.Datasets` — a live connection to another semantic model |
| Inline | `Table.FromRecords` / `Table.FromRows` (incl. base64+deflate compressed) |
| Computed | `#table` / `Table.FromValue` / `List.Numbers` — no external source at all |

Multiple expressions pointing to the same host collapse into one source card.

---

## Unused-detection

**Not used** classifies each column / measure into:

- **Used** — referenced by a visual binding, filter, DAX expression, or M code of a used table; by a **row-level-security filter**; by a **report-level measure**; by a **bookmark's** captured state; by a **calculation item** (expression or format string) of a calculation group in use; by the DAX of a **calculated table** in use, field parameters included; by a used measure's **dynamic format string, KPI or detail-rows** DAX; by a **calendar** that a used DAX expression names (`TOTALYTD([Sales], 'Fiscal')` uses every column the calendar tags); or by a **DAX user-defined function** body
- **Structural only** — referenced only by relationships, `sortByColumn`, hierarchy levels, a **calendar** nothing names, or **perspective membership** (usually safe to keep)
- **Unused** — no references anywhere

Detection is regex-based and errs on the safe side: if a column name appears in an unrelated string literal, it'll be counted as used. A column referenced without its table — `[Qty] * [Price]` in a calculated column, `[Country] = "Canada"` in an RLS filter — is matched to the expression's own table or a table it names, and to every column of that name when neither has it. Names match in any case, as DAX matches them: `'Time intelligence'[Show as]` is the table `'Time Intelligence'`.

---

## Privacy & security

- **Local-only.** All parsing happens in your browser via the File API. No requests are made to any server.
- **No telemetry.** No analytics, no ping, nothing phones home.
- **The browser enforces it.** A Content-Security-Policy in the page blocks requests to anywhere, and any script that isn't the page's own. It backs up the page's own escaping, so text in a project from someone you don't know can't run as code.
- **No external dependencies.** Everything is embedded inline — D3.js (for the relationships graph), both webfonts (base64 WOFF2), all CSS, all JS. Nothing is fetched from a CDN or from Google Fonts, so the page loads and renders identically on an air-gapped machine.
- **Open directly from disk.** No web server required; double-click works.

This means you can drop a PBIP that contains internal SQL, schema names, or sensitive data into the page without worrying about anything leaving your machine.

---

## Browser requirements

- A modern Chromium-based browser (Chrome / Edge 113+), Firefox 113+, or Safari 16.4+
- The compressed-inline-data decoder uses the `DecompressionStream` API, which requires the versions above. Everything else works in slightly older browsers
- Folder drop & picker rely on `webkitGetAsEntry()` and `<input type="file" webkitdirectory>` — supported in all modern browsers. When the page is opened from disk, Chrome and Edge read a dropped folder through `getAsFileSystemHandle()` instead

---

## Known limitations

- **`cultures/*.tmdl` (Q&A linguistic schema) is deliberately not counted as usage.** Power BI auto-generates a synonym entity for every table and every column, so treating the linguistic schema as a reference would mark the entire model "used" and make Not used meaningless. This is an intentional exclusion, not a gap.
- **GroupRef (binning)** is not specifically handled.

---

## Tips

- **How it works** opens without loading a folder. Read it to see the parser's full feature list.
- In the list of all **Pages**, click a page's name to read just that page. The filter box works in both.
- Look-up results stay on the left after you pick one, so you can open the next without typing again. Clear the box to get the chapters back.
- Hidden tables (auto-date tables, `isHidden` flags) are left out by default to match Power BI Desktop's Fields pane. Tick **Show hidden tables** at the top to see them.
- On a phone, the look-up and chapters sit above the page.

---

## Tests

The parsers, usage analysis and export have a test suite that needs nothing but Node — no `npm install` (tested with Node 20):

```bash
node tests/run.js
```

GitHub runs it on every pull request and on `main` (`.github/workflows/tests.yml`).

It loads the app's own `<script>` from `pbip-explorer.html` into Node and runs every `tests/*.test.js`: the rules for what counts as used, the look-up and chapters, report pages / visuals / bookmarks in both report formats, crafted hostile projects, and a small project loaded end to end in both model formats. Fixtures mirror real PBIP files.

To check that a new test really fails without a fix, point the runner at an older copy of the page:

```bash
git show HEAD~1:pbip-explorer.html > /tmp/before.html && node tests/run.js /tmp/before.html
```

---

## Credits & licences

PBIP Explorer itself is MIT-licensed (see [LICENSE](LICENSE)). Three third-party assets are bundled inline:

| Asset | Used for | Licence |
|---|---|---|
| [D3](https://d3js.org/) v7 | Relationships force-directed graph | ISC |
| [Source Sans 3](https://github.com/adobe-fonts/source-sans) | UI typeface | [SIL OFL 1.1](https://scripts.sil.org/OFL) |
| [JetBrains Mono](https://github.com/JetBrains/JetBrainsMono) | Code / DAX / M typeface | [SIL OFL 1.1](https://scripts.sil.org/OFL) |

The fonts remain under the OFL; their copyright notices travel with the `@font-face` block at the top of the file's `<style>` element.

---

## Sharing

**The tool.** This is a single static HTML file. Email it, drop it on Slack, copy it to a USB stick — it works the same everywhere. The folder you drop in stays on your machine.

**A project.** To show a loaded project to someone who doesn't have its files, open **Export and share** and click **Download .html**. You get one HTML file: the same page with that project already in it. It opens in a browser with nothing to load and no network, every chapter and the look-up work, and the top of the page says it's a shared copy and when it was saved. It doesn't change when the project does, so save a new one after changes.

Whoever has that file can read everything in it: SQL queries and M code (with any password or key written in them), server and database names, DAX, hidden tables, security role members, and data typed into tables. It holds what the page read from the project, not the project's files.
