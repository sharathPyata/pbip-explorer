# Performance, refresh, export and the Desktop app

Desktop as of September 2026 (2.158). Tags such as `[2026-09]` give the release an item arrived in (cutoff rule in `SKILL.md`). Data point limits per visual are in `base/visuals.md`; PBIR file limits in `base/files-and-formats.md`.

## Optimize ribbon

- **Pause visuals**: no queries until refreshed; Refresh visuals updates them while staying paused; tooltips are off while paused.
- **Optimization presets**: **Query reduction** (no cross-highlighting or cross-filtering and an Apply button on the filter pane; best for DirectQuery), **Interactivity** (the default) and **Customize**.
- **Performance analyzer**: query and render time per visual.
- Every visual sends at least one query, so fewer visuals per page load faster.

## Automatic page refresh

- Format > Page refresh, per page; the card only appears for DirectQuery.
- Fixed interval (Desktop minimum 1 second, default 30 minutes) or change detection (one change detection measure per model; DirectQuery and composite models only).
- In the service, shared capacity allows 30 minutes minimum and no change detection; Fabric or Premium capacities default to 5 minutes (fixed) and 5 seconds (change detection), set by the capacity admin.
- Import and streaming models don't support it; mixed-mode visuals on Import tables don't refresh.

## Export data from visuals

- .xlsx up to 150,000 rows (matrix "Data with current layout": 150,000 data intersections), .csv up to 30,000 rows, DirectQuery about 16 MB uncompressed. (service) Export to Excel "Data with current layout" from tables was announced to rise from 150,000 to 500,000 rows (coming soon) [2026-09].
- Summarized or underlying data, controlled by Report settings (Allow summarized / summarized and underlying / none) and overridden by admin settings. Not every custom visual exports data. Visual calculation values are left out of underlying-data exports.

## The Desktop app

- **Desktop runs only on Windows** (Windows 10 or Server 2016 and later, 64-bit, Edge WebView2, at least 1440 x 900 display, 2 GB RAM minimum, 4 GB recommended). There is no Mac or Linux version.
- Install from the Microsoft Store (automatic updates) or the download (admin rights). Only the newest monthly release is supported.
- Power BI Report Server has its own Desktop build without the newer features in this skill.
- Version history for files saved to OneDrive or SharePoint [2026-05]. Older releases lose some saving options (`base/retirements.md`).

## Custom visuals

- Certified visuals keep extra features such as export to PDF or PowerPoint.
- An admin can block uncertified or public visuals in the service; Desktop still shows them, then they fail after publishing.
- Organizational visuals update for everyone when an admin uploads a new version.
- (service) Third-party custom visuals are listed [2026-09].

## Sensitivity labels

Sensitivity labels can be applied in Desktop to PBIX files (not PBIP), and protection carries into exports.
