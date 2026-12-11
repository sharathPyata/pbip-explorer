# Writing PBIR report files: reference

Use this with `base/files-and-formats.md` when an agent writes or edits a report's PBIR files directly. Tags such as `[2026-05]` give the release a feature arrived in (cutoff rule in `SKILL.md`). Checked on 11 December 2026 against Microsoft's public PBIR JSON schemas (github.com/microsoft/json-schemas, folder `fabric/item/report/definition`) and four Microsoft sample reports from github.com/microsoft/powerbi-desktop-samples: *Store Sales*, *Revenue Opportunities* and *Competitive Marketing Analysis* (folder `2026 Power BI Samples Revamp`, saved around August 2026) and *Power BI Visuals* (folder `Power BI Visuals report`, saved with the November 2026 release). The samples are PBIX files; their `Report/definition` folder is the same PBIR as in a PBIP.

The safest workflow is still: make one example of each visual type in the target Desktop release, save as PBIP, and copy its JSON.

## 1. Schema versions

Every file names its schema in `$schema`, for example `https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.13.0/schema.json`.

| File | Schema | Seen in August 2026 samples | Seen in November 2026 sample | Newest on the public GitHub mirror (Dec 2026) |
|---|---|---|---|---|
| `report.json` | `report` | 3.3.0 | 3.4.0 | 3.3.0 |
| `visuals/<v>/visual.json` | `visualContainer` | 2.13.0, 2.14.0 | 2.7.0 to 2.15.0 (mixed) | 2.13.0 |
| `pages/<p>/page.json` | `page` | 2.1.0 | 2.1.0 | 2.1.0 |
| `visuals/<v>/mobile.json` | `visualContainerMobileState` | 2.7.0 | 2.9.0 | 2.8.0 |
| `bookmarks/<b>.bookmark.json` | `bookmark` | | 2.1.0 | 2.1.0 |
| `pages/pages.json` | `pagesMetadata` | 1.1.0 | 1.1.0 | 1.1.0 |
| `bookmarks/bookmarks.json` | `bookmarksMetadata` | | 1.0.0 | 1.0.0 |
| `version.json` | `versionMetadata` (`"version": "2.0.0"`) | 1.0.0 | 1.0.0 | 1.0.0 |

- One report mixes versions: each visual keeps the schema version it was last saved with. That is normal.
- Never write a version newer than the target Desktop release writes itself; older Desktop builds can refuse files they don't know. When unsure, copy the versions from a file saved by the target release.
- `reportExtensions.json` (report-level measures) uses `reportExtension` 1.0.0; `definition.pbir` uses `definitionProperties` 2.0.0.

## 2. visual.json

```json
{
  "$schema": "https://developer.microsoft.com/json-schemas/fabric/item/report/definition/visualContainer/2.13.0/schema.json",
  "name": "2055a9552d55309a00a3",
  "position": { "x": 1323, "y": 112, "z": 27000, "height": 920, "width": 542, "tabOrder": 10 },
  "visual": {
    "visualType": "barChart",
    "query": {
      "queryState": {
        "Category": { "projections": [
          { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Product" } }, "Property": "Manufacturer" } },
            "queryRef": "Product.Manufacturer", "nativeQueryRef": "Manufacturer", "active": true },
          { "field": { "Column": { "Expression": { "SourceRef": { "Entity": "Product" } }, "Property": "Product" } },
            "queryRef": "Product.Product", "nativeQueryRef": "Product", "active": false } ] },
        "Y": { "projections": [
          { "field": { "Measure": { "Expression": { "SourceRef": { "Entity": "Calculations" } }, "Property": "Units YoY Change %" } },
            "queryRef": "Calculations.Units YoY Change %", "nativeQueryRef": "Units YoY Change %" } ] }
      },
      "sortDefinition": { "sort": [ { "field": { "Measure": { "Expression": { "SourceRef": { "Entity": "Calculations" } }, "Property": "Units YoY Change %" } }, "direction": "Descending" } ], "isDefaultSort": true }
    },
    "objects": {
      "dataPoint": [ { "properties": { "fill": { "solid": { "color": { "expr": { "Measure": { "Expression": { "SourceRef": { "Entity": "Calculations" } }, "Property": "Units YoY Status" } } } } } },
                       "selector": { "data": [ { "dataViewWildcard": { "matchingOption": 1 } } ] } } ],
      "categoryAxis": [ { "properties": { "concatenateLabels": { "expr": { "Literal": { "Value": "false" } } } } } ]
    }
  }
}
```
(Trimmed from the Store Sales sample. The second Category field with `"active": false` is the next drill level of the axis hierarchy.)

- Container keys: `$schema`, `name`, `position` (`x`, `y`, `z`, `width`, `height`, `tabOrder`, optional `angle`), `visual` or `visualGroup`, `parentGroupName`, `filterConfig`, `isHidden`, `howCreated`, `annotations`. Positions may be fractional.
- `visual` keys seen: `visualType`, `query`, `objects` (visual-specific format cards), `visualContainerObjects` (common cards: `title`, `subTitle`, `background`, `border`, `dropShadow`, `padding`, `visualHeader` and so on), `drillFilterOtherVisuals`, `expansionStates` (matrix and drill expansion), `syncGroup` (slicer sync).
- `z` is layer order and `tabOrder` the keyboard order; Desktop spaces them in steps (1000 and so on).
- A field is a `Column`, `Measure`, `Aggregation` (implicit measure over a column), `HierarchyLevel`, `GroupRef` (a group or bin) or `NativeVisualCalculation` (a visual calculation, stored in the visual); `queryRef` is `Table.Field`; `nativeQueryRef` is the display name; an optional `displayName` renames the field for this visual only.
- Card names and properties per visual type: see `format-cards.md`.

## 3. Data roles (`queryState` keys)

Seen in Microsoft's sample files (other roles exist, for example gauge minimum and maximum, and tooltips on most visuals):

| visualType | Roles |
|---|---|
| `areaChart`, `stackedAreaChart`, `hundredPercentStackedAreaChart` | `Category`, `Y`, `Series`, `Rows` |
| `barChart`, `columnChart`, `clusteredBarChart`, `clusteredColumnChart`, `hundredPercentStacked*Chart`, `ribbonChart` | `Category`, `Y`, `Series`, `Rows`, `Tooltips` |
| `lineChart` | `Category`, `Y`, `Y2`, `Series`, `Rows`, `Tooltips` |
| `lineClusteredColumnComboChart`, `lineStackedColumnComboChart` | `Category`, `Y` (columns), `Y2` (lines), `Series`, `Rows` |
| `waterfallChart` | `Category`, `Y`, `Breakdown` |
| `scatterChart` | `Category` (Values), `X`, `Y`, `Size`, `Series` (Legend), `Play` |
| `pieChart`, `donutChart`, `funnel` | `Category`, `Y` |
| `treemap` | `Group`, `Details`, `Values` |
| `gauge` | `Y`, `TargetValue`, `Tooltips` |
| `kpi` | `Indicator`, `TrendLine`, `Goal` |
| `cardVisual` | `Data`, `Rows` (categories), `TrendVisualCategory` (trend axis) [2026-11 Preview] |
| `tableEx` | `Values` |
| `pivotTable` | `Rows`, `Columns`, `Values` |
| `slicer`, `listSlicer`, `textSlicer` | `Values` |
| `advancedSlicerVisual` (button slicer) | `Values`, `Label` |
| `azureMap` | `Category` (Location), `Series`, `Size`, `Tooltips` |
| `shapeMap` | `Category` (Location), `Series`, `Value`, `Tooltips` |
| `keyDriversVisual` | `Target` (Analyze), `ExplainBy` |
| `decompositionTreeVisual` | `Analyze`, `ExplainBy` |
| `ganttChart` [2026-10 Preview] | `Category`, `Task`, `StartDate`, `EndDate`, `Progress` |

`Rows` on a chart is the **Small multiples** well. Custom visuals define their own roles (Deneb: `dataset`; HTML Content: `content`).

## 4. Values, colors and selectors

- Every property value is an expression: `{ "expr": { "Literal": { "Value": "<literal>" } } }`.
- Literals: double `"4.34D"`, integer `"3L"`, text `"'New Store'"` (single quotes inside the string), boolean `"true"`, date `"datetime'2026-01-01T00:00:00'"`.
- Fixed color: `{ "solid": { "color": { "expr": { "Literal": { "Value": "'#118DFF'" } } } } }`.
- Theme color: `{ "solid": { "color": { "expr": { "ThemeDataColor": { "ColorId": 2, "Percent": -0.4 } } } } }`. ColorId 0 and 1 are the first two swatches of the color picker (white and black, from the theme's background and foreground) and 2 onward are the data colors in order, so ColorId 2 is the first data color. Percent darkens (negative) or lightens (positive).
- Value from a measure (the fx button): `{ "expr": { "Measure": { "Expression": { "SourceRef": { "Entity": "Sales" } }, "Property": "Color Measure" } } }`.
- `selector` scopes an entry: `{ "metadata": "Sales.Total Sales" }` (one series or field), `{ "data": [ { "dataViewWildcard": { "matchingOption": 1 } } ] }` (all data points, used for conditional formatting; 0 and 2 also occur), `{ "id": "default" }` or state ids such as `"hover"`, `"selected"`, `"interaction:hover"` (buttons, navigators, new slicers and cards).
- Gradient and rule-based conditional formatting is stored as `FillRule` expressions; build one in Desktop and copy it rather than writing it by hand.
- Fonts: a `fontFamily` property holds a font stack as a text literal, with the inner quotes doubled, for example `"'''Segoe UI Bold'', wf_segoe-ui_bold, helvetica, arial, sans-serif'"`. Font sizes are numbers in points (`"12D"`).
- Text boxes keep their content in `visual.objects.general[0].properties.paragraphs`: each paragraph has `textRuns`, each run a `value` and a `textStyle` (`fontFamily` such as `"Segoe UI"` or `"Segoe (Bold)"`, and `fontSize` with a unit such as `"15pt"` or `"20px"`).

## 5. page.json and pages.json

```json
{
  "$schema": ".../page/2.1.0/schema.json",
  "name": "b0fde3829a423469762b",
  "displayName": "Tooltip report page",
  "displayOption": "FitToPage",
  "height": 450,
  "width": 600,
  "visibility": "HiddenInViewMode",
  "type": "Tooltip"
}
```
- `displayOption`: `FitToPage`, `FitToWidth`, `ActualSize`, `ActualSizeTopLeft`.
- `type`: omit for a normal page; `Drillthrough` or `Tooltip`. `visibility`: `AlwaysVisible` or `HiddenInViewMode` (hidden page).
- `pageBinding` holds drillthrough and tooltip parameters (`type` `Drillthrough`, `parameters` with a `boundFilter`, `acceptsFilterContext`), matching a filter in `filterConfig` with `"howCreated": "Drillthrough"`.
- `visualInteractions`: `[ { "source": "<visual name>", "target": "<visual name>", "type": "DataFilter" | "HighlightFilter" | "NoFilter" | "Default" } ]`, the result of Edit interactions.
- `objects` holds page formatting cards (`background`, `outspace` = wallpaper, `displayArea`, `pageRefresh`, `pageInformation`, `filterCard`, `outspacePane`).
- `pages.json`: `pageOrder` (array of page names), `activePageName`, `landingPageName` [2026-05].
- Microsoft's 2026 samples use 1920 x 1080 normal pages and 600 x 450 tooltip pages.

## 6. Bookmarks

- `bookmarks/bookmarks.json`: `items`, each a bookmark name or a group `{ "name", "displayName", "children": [ ... ] }`.
- `<name>.bookmark.json`: `displayName`, `name`, `options`, `explorationState` (`version`, `activeSection`, `sections` with per-visual state, `objects`).
- `options`: `applyOnlyToTargetVisuals` + `targetVisualNames` (Selected visuals), `suppressData` (Data off), `suppressDisplay` (Display off), `suppressActiveSection` (Current page off).

## 7. Visual groups

A group is a visual container with `visualGroup: { "displayName": "...", "groupMode": "ScaleMode" }` and no `visual`. Members set `"parentGroupName": "<group name>"`. `ScrollMode` exists in the schema but isn't a documented Desktop feature, so don't rely on it.

## 8. report.json

- `themeCollection`: `baseTheme` (`{ "name": "Fluent2-CY26SU08", "type": "SharedResources" }`) and optional `customTheme` (`{ "name": "<file>.json", "type": "RegisteredResources" }`).
- `resourcePackages`: `SharedResources` (types `BaseTheme`, `ShapeMap`) and `RegisteredResources` (types `CustomTheme`, `Image`, and `CustomVisual` for visuals imported from a file). Files live under `StaticResources/SharedResources/...` and `StaticResources/RegisteredResources/...`. A PBIX doesn't always embed the base theme file.
- `publicCustomVisuals`: ids of AppSource visuals used in the report; their packages are cached in `CustomVisuals/<id>/` (`package.json`, `resources/<id>.pbiviz.json`). `organizationCustomVisuals` lists organizational visuals (loaded from the org store, not packaged). In `visual.json`, `visualType` is that id, for example `deneb7E15AEF80B9E4D4F8E12924291ECE89A` (Deneb) or `htmlContent443BE3AD55E043BF878BED274D3A6855` (HTML Content). Copy ids from a saved file.
- `settings` (Report settings in Options): `exportDataMode` (`AllowSummarized`, `AllowSummarizedAndUnderlying`, `None`), `defaultFilterActionIsDataFilter` (selection cross-filters instead of highlighting), `defaultDrillFilterOtherVisuals`, `useCrossReportDrillthrough`, `isPersistentUserStateDisabled`, `hideVisualContainerHeader`, `useStylableVisualContainerHeader`, `isReportAnnotationsDisabled`, `allowChangeFilterTypes`, `allowInlineExploration` (Personalize visuals), `useEnhancedTooltips`, `useScaledTooltips`, `filterPaneHiddenInEditMode`, `disableFilterPaneSearch`, `pagesPosition` (`PagesPane` or `Bottom`), `allowAutomatedInsightsNotification`, `useDefaultAggregateDisplayName`, `enableDeveloperMode`, `pauseQueries`, `queryLimitOption` (`None`, `Shared`, `Premium`, `SQLServerAS`, `AzureAS`, `Custom`, `Auto`) with `customMemoryLimit` and `customTimeoutLimit`, `fieldParameterReportSettings`, `defaultDataExplorePerspective`, `locale`, `defaultDisplayUnitsToNone`.
- `slowDataSourceSettings` (query reduction): `isCrossHighlightingDisabled`, `isSlicerSelectionsButtonEnabled`, `isFilterSelectionsButtonEnabled`, `isFieldWellButtonEnabled`, `isApplyAllButtonEnabled`.
- Also: `filterConfig` (report-level filters), `objects` (`section` alignment, `outspacePane` = filter pane formatting), `annotations`, `dataSourceVariables`.

## 9. Validation tips

- Validate each file against its `$schema` before opening it in Desktop; a schema error blocks loading the whole report.
- Names are word characters or hyphens (Desktop uses 20-character hex ids). Keep `name` equal to the folder name.
- Save files as UTF-8 without BOM (the sample files have none).
- After external edits, Desktop's "Apply external changes" banner [2026-08 Preview] or the Desktop Bridge `file.reload/v1` method [2026-06 Preview] reloads them; without those, reopen the file.
