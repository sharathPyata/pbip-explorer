# Format cards by visual type (Desktop 2.154 to 2.160)

Generated on 11 December 2026 from Microsoft's report theme JSON schemas, one per Desktop release: `reportThemeSchema-2.154.json` to `reportThemeSchema-2.160.json` in the `Report Theme JSON Schema` folder of github.com/microsoft/powerbi-desktop-samples (raw files on raw.githubusercontent.com).

A **card** is a section of the Format pane. The same name is used in three places:
- in a theme: `visualStyles.<visualType>.<preset or *>.<card>`
- in PBIR `visual.json`: `visual.objects.<card>` (visual-specific cards) or `visual.visualContainerObjects.<card>` (the common cards such as `title`, `background`, `border`)
- in the Format pane, under a friendlier label (for example `categoryAxis` is X-axis, `valueAxis` is Y-axis, `labels` is Data labels, `dataPoint` is Colors or Bars)

**Cutoff rule.** A tag such as `[2.157]` means the card first appears in that release. If the task's cutoff is earlier, the card does not exist. Untagged cards are in 2.154 (May 2026) already.

This list names cards only. For a card's properties in a given release, open that release's schema and look under `definitions.visual-<visualType>` (or `definitions.commonCards`). Property names can change between releases (see the end of this file), so write the names from the target release's schema, or copy them from a file saved by that Desktop version.

## Common cards (all visuals)

`actionButtonSection` [2.159], `background`, `border`, `divider`, `dropShadow`, `general`, `lockAspect`, `padding`, `spacing`, `stylePreset`, `subTitle`, `title`, `visualHeader`, `visualHeaderTooltip`, `visualLink`, `visualTooltip`

Not every common card shows in the Format pane for every visual.

## Cards per visual type

`page` and `report` are not visuals: they hold canvas and report-level formatting that a theme can set. `filter` styles filter cards and `group` styles visual groups (theme only).

- **`actionButton`**: `fill`, `glow`, `icon`, `outline`, `rotation`, `shadow`, `shape`, `text`
- **`advancedSlicerVisual`**: `accentBar`, `actionState`, `behavior`, `data`, `fillCustom`, `glowCustom`, `icon`, `image`, `label`, `layout`, `outline`, `overFlow`, `rotation`, `search` [2.159], `selectedOnly` [2.159], `selection`, `selectionIcon`, `shadowCustom`, `shapeCustomRectangle`, `value`
- **`aiNarratives`**: `narrativeSelection`, `summary`, `text`, `userPrompt`
- **`areaChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `filters`, `labels`, `layout`, `legend`, `lineStyles`, `markers`, `plotArea`, `referenceLine`, `scalarKey`, `seriesLabels`, `smallMultiplesLayout`, `subheader`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `y2Axis`, `zoom`
- **`azureMap`**: `barChart`, `bubbleLayer`, `categoryLabels`, `commonDataOptions`, `dataPoint`, `filledMap`, `heatMapLayer`, `labels`, `legend`, `mapControls`, `pathLayer`, `referenceLayer`, `tileLayer`, `traffic`
- **`barChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `ribbonBands`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`bookmarkNavigator`**: `accentBar`, `bookmarks`, `fill`, `glow`, `layout`, `outline`, `rotation`, `shadow`, `shape`, `text`
- **`card`**: `categoryLabels`, `labels`, `wordWrap`
- **`cardVisual`**: `accentBar`, `barColumnTrendVisual` [2.160], `cardCalloutArea`, `cardImage`, `cartesianTrendVisual` [2.160], `fillCustom`, `glowCustom`, `grid`, `image`, `label`, `layout`, `lineTrendVisual` [2.160], `outline`, `overFlow`, `referenceLabel`, `referenceLabelDetail`, `referenceLabelLayout`, `referenceLabelTitle`, `referenceLabelValue`, `rotation`, `shadowCustom`, `shapeCustomRectangle`, `shapeMapTrendVisual` [2.160], `smallMultiplesAccentBar`, `smallMultiplesBorder`, `smallMultiplesCellBackGround`, `smallMultiplesGrid`, `smallMultiplesHeader`, `smallMultiplesLayout`, `smallMultiplesOuterShape`, `smallMultiplesOverFlow`, `trendVisualLibrary` [2.160], `trendVisualSubtotals` [2.160], `value`, `valueAxis` [2.160]
- **`clusteredBarChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `referenceLine`, `smallMultiplesLayout`, `subheader`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`clusteredColumnChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `referenceLine`, `smallMultiplesLayout`, `subheader`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`columnChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `ribbonBands`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`decompositionTreeVisual`**: `analysis`, `categoryLabels`, `dataBars`, `dataLabels`, `insights`, `levelHeader`, `tree`
- **`donutChart`**: `annotationTemplate`, `centerBackground` [2.156], `centerValue` [2.156], `dataPoint`, `image` [2.156], `label` [2.156], `labels`, `legend`, `slices`, `value` [2.156]
- **`filledMap`**: `categoryLabels`, `dataPoint`, `labels`, `legend`, `mapControls`, `mapStyles`, `stroke`
- **`filter`**: (common cards only)
- **`funnel`**: `categoryAxis`, `dataPoint`, `labels`, `percentBarLabel`
- **`ganttChart`** [2.159]: `axis`, `axisTick`, `bar`, `columnHeaders`, `columnPanel`, `columnTotals` [2.160], `columnValue`, `columnWidth`, `milestone`, `progress`, `row`
- **`gauge`**: `axis`, `calloutValue`, `dataPoint`, `labels`, `target`
- **`group`**: (common cards only)
- **`hundredPercentStackedAreaChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `filters`, `labels`, `layout`, `legend`, `lineStyles`, `markers`, `plotArea`, `scalarKey`, `seriesLabels`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `y2Axis`, `zoom`
- **`hundredPercentStackedBarChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `ribbonBands`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`hundredPercentStackedColumnChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `ribbonBands`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`image`**: `image`, `imageScaling`
- **`keyDriversVisual`**: `keyDrivers`, `keyDriversDrillVisual`, `keyInfluencersVisual`
- **`kpi`**: `goals`, `indicator`, `lastDate`, `status`, `trendline`
- **`lineChart`**: `annotationTemplate`, `anomalyDetection`, `categoryAxis`, `dataPoint`, `error`, `filters`, `forecast`, `labels`, `layout`, `legend`, `lineStyles`, `markers`, `plotArea`, `referenceLine`, `scalarKey`, `seriesLabels`, `smallMultiplesLayout`, `subheader`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `y2Axis`, `zoom`
- **`lineClusteredColumnComboChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `lineStyles`, `markers`, `plotArea`, `referenceLine`, `seriesLabels`, `smallMultiplesLayout`, `subheader`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`lineStackedColumnComboChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `lineStyles`, `markers`, `plotArea`, `seriesLabels`, `smallMultiplesLayout`, `subheader`, `totals`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`listSlicer`**: `accentBar`, `actionState`, `data`, `dropdownButton` [2.159], `dropdownMenu` [2.159], `expansionIcon`, `fillCustom`, `glowCustom`, `icon`, `image`, `label`, `layout`, `outline`, `overFlow`, `pills` [2.159], `rotation`, `search` [2.159], `selectedOnly` [2.159], `selection`, `selectionBox` [2.159], `selectionIcon`, `shadowCustom`, `shapeCustomRectangle`, `value`
- **`map`**: `bubbles`, `categoryLabels`, `dataPoint`, `heatMap`, `legend`, `mapControls`, `mapStyles`
- **`multiRowCard`**: `card`, `cardTitle`, `categoryLabels`, `dataLabels`
- **`page`**: `displayArea`, `filterCard`, `outspace`, `outspacePane`, `pageInformation`, `pageRefresh`, `pageSize`, `personalizeVisual`
- **`pageNavigator`**: `accentBar`, `fill`, `glow`, `layout`, `outline`, `pages`, `rotation`, `shadow`, `shape`, `text`
- **`pieChart`**: `annotationTemplate`, `dataPoint`, `labels`, `legend`, `slices`
- **`pivotTable`**: `accessibility`, `annotationTemplate`, `blankRows`, `columnFormatting`, `columnHeaders`, `columnTotal`, `columnWidth`, `grid`, `rowHeaders`, `rowTotal`, `sparklines`, `subTotals`, `total`, `values`
- **`pythonVisual`**: `script`
- **`qnaVisual`**: `hiddenProperties`, `inputBox`, `suggestions`
- **`rdlVisual`**: `autoFilter`, `export`, `parameterMapping`, `reportInfo`, `toolbar`
- **`report`**: `outspacePane`, `section`
- **`ribbonChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `error`, `filters`, `labels`, `layout`, `legend`, `plotArea`, `ribbonBands`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`scatterChart`**: `bubbles`, `categoryAxis`, `categoryLabels`, `clustering`, `colorBorder`, `colorByCategory`, `currentFrameIndex`, `dataPoint`, `fillPoint`, `legend`, `markers`, `plotArea`, `plotAreaShading`, `ratioLine`, `referenceLine`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `zoom`
- **`scorecard`**: `columnHeaders`, `detailsPane`, `goals`, `header`, `scorecard`, `visualization`
- **`scriptVisual`**: `script`
- **`shape`**: `fill`, `glow`, `outline`, `rotation`, `shadow`, `shape`, `text`
- **`shapeMap`**: `dataPoint`, `defaultColors`, `legend`, `shape`, `zoom`
- **`slicer`**: `calendarButton` [2.155], `data`, `date`, `dateRange`, `dateRangeText` [2.155], `dropdown` [2.157], `header`, `items`, `numericInputStyle`, `pendingChangesIcon`, `relativeText` [2.155], `searchBox`, `selection`, `selectionIcon`, `slider`
- **`stackedAreaChart`**: `annotationTemplate`, `categoryAxis`, `dataPoint`, `filters`, `labels`, `layout`, `legend`, `lineStyles`, `markers`, `plotArea`, `scalarKey`, `seriesLabels`, `smallMultiplesLayout`, `subheader`, `totals`, `trend`, `valueAxis`, `xAxisReferenceLine`, `y1AxisReferenceLine`, `y2Axis`, `zoom`
- **`tableEx`**: `accessibility`, `clustering`, `columnFormatting`, `columnHeaders`, `columnWidth`, `grid`, `sparklines`, `total`, `values`
- **`textbox`**: `text`, `values`
- **`textSlicer`**: `applyButton`, `dropdown`, `filterOperator`, `inputText`, `inputTextBox`, `slicerSettings`
- **`treemap`**: `categoryLabels`, `dataPoint`, `labels`, `layout`, `legend`
- **`waterfallChart`**: `breakdown`, `categoryAxis`, `labels`, `legend`, `plotArea`, `sentimentColors`, `valueAxis`, `y1AxisReferenceLine`

## Property changes after May 2026 (by release)

Additions, renames and removals of theme/format properties, from diffing consecutive schemas. Only the main changes are listed; `+` adds a property, `-` removes it.

### 2.155 (June 2026)
- `slicer`: new cards `calendarButton`, `dateRangeText`, `relativeText` (date picker). `relativeAnchor` and `relativeOffset` left the `data` card; `backgroundTransparency` left `header` and `items`; `transparency` left `selectionIcon`.
- `azureMap`: clustered bubble settings in `bubbleLayer` (`clusteredBubbleAutoStrokeColor`, `clusteredBubbleMatchFillColor`, `clusteredBubbleStrokeTransparency`, `clusteredBubbleTransparency`); `filledMap` gets `autoStrokeColor` and `matchFillColor`.

### 2.156 (July 2026)
- Theme top level: `baseTheme` (for example `CY26SU07` or `Fluent2-CY26SU07`).
- `spacing` (all visuals): `spaceAboveSubtitle`, `spaceAboveDivider`, `spaceAbovePlotArea` (the "space above" model).
- `donutChart`: new cards `centerValue`, `value`, `label`, `image`, `centerBackground`.
- `pivotTable.columnHeaders`: `showExpandCollapseButtons`, `expandCollapseButtonsColor`, `expandCollapseButtonsSize`.

### 2.157 (August 2026)
- Cartesian charts (area, bar, column, line, combo, ribbon, scatter, waterfall and their stacked and 100% variants): `categoryAxis.initialScrollPosition` and `categoryAxis.outerPadding`.
- `slicer`: new card `dropdown` (accent bar, border, corners, icon); `items.expandCollapseIconColor`; `selection.singleDate`.
- `donutChart.value`: the `value*` font properties were renamed to `fontSize`, `fontColor`, `fontFamily`, `bold`, `italic`, `underline`, plus `labelDisplayUnits`, `labelPrecision`, `textWrap`; `label.textWrap` added.
- `cardVisual.smallMultiplesLayout.concatenateCategories`.

### 2.158 (September 2026)
- `slicer.slider`: `handleSize`, `handleWidth`, `handleHeight`. `slicer.dropdown`: `accentBarShow` added, `iconSize` removed.

### 2.159 (October 2026)
- New visual `ganttChart` (preview).
- New common card `actionButtonSection` (visual action buttons, see SKILL.md B6).
- Cartesian charts: `categoryAxis.autoExpand`; `plotArea` gets `color`, `colorTransparency` and image settings (`sourceType`, `url`, `imageData`, `fit`).
- `listSlicer`: `data.dropdownMode`; new cards `dropdownButton`, `dropdownMenu`, `pills`, `search`, `selectedOnly`, `selectionBox`.
- `advancedSlicerVisual` (button slicer): new cards `search` and `selectedOnly`.
- `donutChart.image` and `donutChart.centerBackground`: `imageType`, `imageUrl`, `imageData`.

### 2.160 (November 2026)
- Cartesian charts: `plotArea.color` and `plotArea.colorTransparency` were renamed to `backgroundColor` and `backgroundColorTransparency`.
- `actionButtonSection`: reorganized into label (`labelFontSize`, `labelColor` and so on), divider (`dividerShow`, `dividerColor` and so on) and section padding properties.
- `stylePreset.presetName` (save current formatting as a named preset).
- `cardVisual`: trend chart cards `trendVisualLibrary`, `lineTrendVisual`, `barColumnTrendVisual`, `cartesianTrendVisual`, `shapeMapTrendVisual`, `trendVisualSubtotals` and `valueAxis`. The matching data role is `TrendVisualCategory`.
- `ganttChart.columnTotals`.
- `listSlicer.selectionBox.singleLine`; `label.formatString` in list and button slicers.
