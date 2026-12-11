# Copilot, AI and agent tooling

Desktop as of September 2026 (2.158). Tags such as `[2026-06]` give the release an item arrived in (cutoff rule in `SKILL.md`). AI visuals (key influencers, decomposition tree, narrative) are in `base/visuals.md`.

## Copilot in reports

- Copilot in Desktop: report page creation, summaries, the narrative visual, and DAX help in DAX query view. It needs a paid Fabric (F) or Premium (P) capacity plus tenant settings. Copilot runs on every Fabric capacity from F2, and a Fabric Copilot capacity can be F2 or larger [2026-09].
- Narrative visual: auto refresh [2026-03]; opens in Copilot mode for users with a Copilot license, with prompts up to 10,000 characters [2026-04]; custom values picked from fields instead of Q&A [2026-09].
- Copilot summaries and the narrative visual can read visuals hidden by bookmarks [2026-08].
- Copilot is changing in the service (standalone Copilot and app-scoped Copilot are retiring): see `base/retirements.md`.

## Microsoft's agent skills and MCP servers

- Microsoft publishes agent skills and MCP servers at github.com/microsoft/skills-for-fabric (plugin `powerbi-authoring`): a **Power BI report skill** that edits and validates PBIR, a **semantic model authoring skill**, and the **Power BI Authoring (Modeling) MCP server**. The report skill needs PBIP with PBIR, treats the files on disk as the source of truth, and avoids Q&A, Bing Map and Filled map.
- AI-powered report authoring agent skills [2026-06 Preview]; Power BI agentic experiences [2026-09]; a remote Power BI Authoring MCP server [2026-09 Preview].
- (service) Copilot in web modeling [2026-06 Preview]; a report ribbon on the web [2026-09 Preview].

## Power BI Desktop Bridge [2026-06 Preview]

On by default as a preview feature (Options > Preview features > "Enable external tool access to Power BI Desktop through secure local APIs"). It is a local server in a running Desktop that agents call:
- `bridge.manifest`: what this Desktop can do.
- `application.state.get/v1`: the open file and whether it has unsaved changes.
- `report.snapshot.capture/v1`: a PNG of a page at any resolution.
- `file.reload/v1`: reload PBIP/PBIR from disk, optionally including the model.

The `powerbi-desktop` CLI wraps it: `manifest`, `status`, `reload`, `screenshot-all`. An agent can edit PBIR files, reload them and take screenshots to check its work.
