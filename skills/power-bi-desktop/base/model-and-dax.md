# Model, DAX and calculations

Desktop as of September 2026 (2.158). Tags such as `[2026-06]` give the release an item arrived in (cutoff rule in `SKILL.md`). TMDL syntax and the model's file layout are in `base/files-and-formats.md`.

## Storage and relationships

- **Storage modes**: Import, DirectQuery, Dual, Direct Lake (on OneLake [Preview before 2026, GA 2026-03]; on SQL endpoint), live connection to a Power BI semantic model or Analysis Services, and composite models (DirectQuery to Power BI semantic models and AS plus local tables).
- **Relationships**: one-to-many, one-to-one, many-to-many; single or both cross-filter direction; one active path between two tables (others inactive, used with `USERELATIONSHIP`); limited relationships across source groups.

## Calculations

- Measures, calculated columns, calculated tables, **calculation groups** (Model view), dynamic format strings, field parameters (GA July 2025), **visual calculations** [Preview before 2026, GA 2026-05] and **DAX user-defined functions** [Preview before 2026, GA 2026-06].
- Calculated columns and tables on Direct Lake models [2026-04 Preview]; DAX calculated columns on Direct Lake on OneLake, evaluated at query time [2026-08 Preview].
- User-context-aware calculated columns [2026-04 Preview].
- **Approximate distinct count** for Import and Direct Lake [2026-09 Preview]. String indexing and full-text search were announced as coming previews [2026-09].
- Avoid implicit measures in designs that use calculation groups or field parameters (they require explicit measures).
- `NAMEOF` and `TABLEOF` return an object's name or table reference [2026-02]; useful in field parameters, calculation groups and user-defined functions.
- A report-level default locale for format strings [2026-05].

## DAX user-defined functions

- Syntax: `FUNCTION Name = (param : TYPE [SUBTYPE] [VAL|EXPR] [= default]) => body`.
- Types `AnyVal`, `Scalar`, `Table`, `AnyRef`, `CalendarRef`, `ColumnRef`, `MeasureRef`, `TableRef`; scalar subtypes `Variant`, `Int64`, `Decimal`, `Double`, `String`, `DateTime`, `Boolean`, `Numeric`.
- Create them in DAX query view, TMDL view or Model view (New function). They are stored in `functions.tmdl`, usable in measures, calculated columns and visual calculations; renames are tracked; `INFO.USERDEFINEDFUNCTIONS` lists them.
- Optional parameters with default expressions [2026-06], for example `FUNCTION AddNum = (x : NUMERIC = 1, y : NUMERIC = 2) => x + y`, callable as `AddNum()` or `AddNum(,2)`.

## Visual calculations

DAX on a visual's own data, stored in the visual.
- Add with "New visual calculation"; edit in a visual matrix with a formula bar. Templates: running sum, moving average, percent of parent, percent of grand total, average of children, versus previous, next, first, last, look up with or without totals.
- Functions: `RUNNINGSUM`, `MOVINGAVERAGE`, `PREVIOUS`, `NEXT`, `FIRST`, `LAST`, `RANGE`, `LOOKUP`, `LOOKUPWITHTOTALS`, `COLLAPSE`, `COLLAPSEALL`, `EXPAND`, `EXPANDALL`, `ISATLEVEL`, plus most DAX. Axis argument: `ROWS`, `COLUMNS`, `ROWS COLUMNS`, `COLUMNS ROWS`, `ROWPAGES`. Reset: `NONE`, `HIGHESTPARENT`, `LOWESTPARENT` or an integer.
- `LOOKUP` takes an `AssociatedColumnsBehavior` of `EXPLICIT` (default) or `INFERRED` [2026-07].
- Visual calculations work in small multiples, using the `ROWPAGES` axis [2026-09].
- Fields can be hidden from the visual and still used in calculations.
- **Not supported** on slicers, R, Python, Key influencers, Decomposition tree, Q&A, Smart narrative, Metrics, Paginated report, Power Apps, Power Automate, and custom visuals. No filtering or sorting on them, no self-reference, no reuse across visuals, no dynamic format strings, no "See records", no pin to dashboard, no Publish to web; underlying-data exports exclude their values. `RELATED`, `RELATEDTABLE` and `USERELATIONSHIP` are unavailable.

## Parameters and groups

- **What-if parameters** (Modeling > New parameter > Numeric range): create a parameter with min, max and increment, a measure named `<Parameter> Value`, and optionally a slider slicer. At most 1,000 unique values; meant for measures, not dimension calculations.
- **Groups and bins**: right-click a column > New group. List groups for text, bins by size or count for numbers and dates. They become model fields (`GroupRef` in PBIR). Clusters can be created on scatter charts.
- **Field parameters**: `base/interactions.md`.

## Authoring surfaces

- Formula bar, **DAX query view** (run queries, update the model from code), **TMDL view** (script the model as TMDL and apply), Model view, Power Query editor (M).
- DAX query view: sort and filter the result grid [2026-06]; `///` comments above a measure become its description when saved with "Update model with changes" [2026-07].
- Power Query: a new Get Data experience [2026-05 Preview]; better contrast and dark mode connector icons in the new experience [2026-08]; a **new Power Query editor** [2026-09 Preview]; a Microsoft Outlook Mail connector [2026-09 Preview]; Data Privacy Firewall query patterns [2026-09 Preview].

## Security and metadata

- Row-level security roles are defined with DAX in Desktop; role members are assigned in the service. Object-level security exists in the model (TMDL or external tools).
- Other model metadata: display folders, descriptions, format strings, data categories (Web URL, **Image URL** so tables, matrices, cards and slicers show the image; geography), sort by column, default summarization, hierarchies, perspectives (used by Explore and personalization), translations (cultures).

## Modeling in the service

(service) Copilot in web modeling [2026-06 Preview]; Fabric Apps for semantic models [2026-06 Preview]; TMDL view on the web, model options in the service, and a semantic model settings pane (Preview) [2026-07]; more control over semantic model refresh [2026-08]; converting Direct Lake tables to Import in web modeling [2026-08 Preview]; creating and editing DirectQuery models in the service [2026-09].
