# Maintaining this skill

For people updating the skill. Agents doing report work don't need this file.

## Layout and rules

- `SKILL.md` is the index: the cutoff rule, the release table, which files to read for which task, and rules that always apply. Keep it short (the Agent Skills guidance is under 500 lines); details go in the other files.
- `base/` describes Desktop as of September 2026 (2.158). Every 2026 item in it carries a month tag (`[2026-07]`, `[2026-06 Preview]`, `[2026-03 Preview, GA 2026-08]`, or `[Preview before 2026, GA 2026-02]`). Don't add later features to `base/`, except as a short forward pointer to the release file ("arrives in October 2026, `releases/2026-10.md`").
- `releases/` has one file per monthly release after September 2026, named `YYYY-MM.md`, each opening with the version, first build seen and newest base theme.
- `base/retirements.md` is the one `base/` file kept current: add new retirements there whenever they are announced, with the announcement month, and mention them in that month's release file.
- Paths inside the files are written relative to the skill folder (`base/visuals.md`, `references/format-cards.md`).

## Adding a month

1. Read the Desktop update page on Learn (learn.microsoft.com/power-bi/fundamentals/desktop-latest-update), that month's feature summary on the Power BI Updates Blog (community.fabric.microsoft.com, board `fbc_pbiupdatesblog`, category `fabricupdatesblogs`) and the other posts on that board.
2. Create `releases/YYYY-MM.md` with the sections Reporting, Modeling and data, Developer, AI and service (drop empty ones). Mark each item Preview, GA or "no status given", and mark service-only items "(service)".
3. Add the release to the table in `SKILL.md` (version, first build, base theme) and to the file list.
4. Refresh `references/format-cards.md` (below) and tag new cards with the month.
5. If the month changes a retirement, update `base/retirements.md`.
6. Replace `releases/2026-12.md` once the December 2026 summary is published.

## Refreshing the references

- `references/format-cards.md`: download the new `reportThemeSchema-2.1xx.json` from the `Report Theme JSON Schema` folder of github.com/microsoft/powerbi-desktop-samples (raw files on raw.githubusercontent.com), diff it with the previous release's schema, tag new cards with the release month, and add property renames to the "Property changes" section. Cards sometimes appear in the schema a release or two before the feature is announced.
- `references/pbir-authoring.md`: open a sample saved by the new release (for example `Power BI Visuals report/Power BI Visuals.pbix` in the same repository) as a zip and check its schema versions, data roles and `report.json` settings. Base theme files sit under `Report/StaticResources/SharedResources/BaseThemes/` when the PBIX embeds them.
- The public PBIR schemas are at github.com/microsoft/json-schemas (`fabric/item/report/definition`), but the mirror can lag behind what Desktop writes (report 3.4.0 and visualContainer 2.15.0 were missing in December 2026).

## Moving the base forward

Once several release files have piled up, a later edition can move the base cutoff: fold the release files into the topic files with month tags, change "September 2026 (2.158)" in `SKILL.md` and the `base/` file headers, and delete the folded release files.

## Sources used on 11 December 2026

Microsoft Learn (Power BI Desktop update archive and latest update; visualization types; data point limits; report themes and visual defaults; creating custom themes; bookmarks; buttons; tooltips; drillthrough; field parameters; what-if parameters; small multiples; visual calculations; DAX UDFs; PBIP, PBIR and semantic model folders; TMDL overview; accessibility; Optimize ribbon; automatic page refresh; export data; get Power BI Desktop; custom visuals FAQ; Azure Maps conversion), Power BI feature summaries January to November 2026 and these Power BI blog posts: Desktop Bridge (30 June 2026), PBIP reload (18 August 2026), refreshed sample reports (2 September 2026), Q&A retirement timeline update (10 September 2026), R and Python visuals retirement (9 November 2026), Power BI at Ignite (17 November 2026) and the agentic analytics launcher (10 December 2026); Microsoft 365 message center MC1218421; Microsoft's report theme JSON schemas 2.149 to 2.160 and PBIR JSON schemas; Microsoft's sample reports (Store Sales, Revenue Opportunities, Competitive Marketing Analysis, Power BI Visuals); the Agent Skills specification (agentskills.io).
