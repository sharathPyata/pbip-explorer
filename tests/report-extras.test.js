// Visual calculations, phone layouts, the report theme and custom visuals — PBIR and legacy. The
// visual calculation's shape is the one microsoft/semantic-link-labs#848 quotes from a visual.json.
'use strict';
const { loadApp, fileList, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'parsePbirVisual', 'parseReport', 'renderOverview', 'renderPages',
  'buildMarkdownExport', 'visualRowHtml', 'pageFlagsHtml', 'visualMatchesSearch'];

const calcVisual = {
  name: 'v1', position: { x: 0, y: 0, width: 10, height: 10 },
  visual: { visualType: 'tableEx', query: { queryState: { Values: { projections: [
    { field: { Column: { Expression: { SourceRef: { Entity: 'Sales' } }, Property: 'Region' } }, queryRef: 'Sales.Region', nativeQueryRef: 'Region' },
    { field: { Aggregation: { Expression: { Column: { Expression: { SourceRef: { Entity: 'Sales' } }, Property: 'Amount' } }, Function: 0 } },
      queryRef: 'Sum(Sales.Amount)', nativeQueryRef: 'Sum of Amount' },
    { field: { NativeVisualCalculation: { Language: 'dax', Expression: '[Sum of Amount] - PREVIOUS([Sum of Amount])', Name: 'Versus previous' } },
      queryRef: 'select', nativeQueryRef: 'Versus previous' },
  ] } } } },
};
const col = (name) => [`\tcolumn ${name}`, '\t\tdataType: string', `\t\tsourceColumn: ${name}`];
const project = () => ({
  'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'P.SemanticModel/definition/tables/Sales.tmdl': ['table Sales', ...col('Region'), ...col('Amount')].join('\n'),
  'P.Report/definition.pbir': { version: '4.0', datasetReference: { byPath: { path: '../P.SemanticModel' } } },
  'P.Report/definition/report.json': {
    themeCollection: { baseTheme: { name: 'CY24SU06', reportVersionAtImport: '5.55', type: 'SharedResources' },
      customTheme: { name: 'Contoso8412.json', type: 'RegisteredResources' } },
    publicCustomVisuals: ['ChicletSlicer1448559807354'],
  },
  'P.Report/StaticResources/RegisteredResources/Contoso8412.json': { name: 'Contoso', dataColors: ['#118DFF', '#12239E', 'url(x)'] },
  'P.Report/CustomVisuals/myPrivateVisual0123/package.json': { visual: { name: 'myPrivateVisual' } },
  'P.Report/definition/pages/pages.json': { pageOrder: ['p1', 'p2'] },
  'P.Report/definition/pages/p1/page.json': { name: 'p1', displayName: 'Overview', width: 100, height: 100 },
  'P.Report/definition/pages/p1/visuals/v1/visual.json': calcVisual,
  'P.Report/definition/pages/p1/visuals/v1/mobile.json': { position: { x: 0, y: 0, width: 5, height: 5 } },
  'P.Report/definition/pages/p2/page.json': { name: 'p2', displayName: 'Detail', width: 100, height: 100 },
  'P.Report/definition/pages/p2/visuals/v2/visual.json': { name: 'v2', position: { x: 0, y: 0, width: 1, height: 1 },
    visual: { visualType: 'card', query: { queryState: { Values: { projections: [{ queryRef: 'Sales.Region' }] } } } } },
});

async function load(files) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}

test('a visual calculation is read as one, not as a field named "select"', () => {
  const app = loadApp(NAMES);
  const v = app.parsePbirVisual(calcVisual);
  eq(v.fields.map(f => f.ref), ['Sales.Region', 'Sum(Sales.Amount)'], 'fields');
  eq(v.calcs, [{ role: 'Values', name: 'Versus previous', dax: '[Sum of Amount] - PREVIOUS([Sum of Amount])', language: 'dax' }], 'calcs');
});

test('a legacy visual calculation and phone layout are read from the Select item and layout id 1', () => {
  const app = loadApp(NAMES);
  const cfg = { name: 'v1', layouts: [{ id: 0, position: { x: 1, y: 1, width: 2, height: 2 } }, { id: 1, position: { x: 0, y: 0, width: 1, height: 1 } }],
    singleVisual: { visualType: 'tableEx', projections: { Values: [{ queryRef: 'Sales.Region' }, { queryRef: 'Running' }] },
      prototypeQuery: { From: [{ Name: 's', Entity: 'Sales' }], Select: [
        { Column: { Expression: { SourceRef: { Source: 's' } }, Property: 'Region' }, Name: 'Sales.Region' },
        { NativeVisualCalculation: { Language: 'dax', Expression: 'RUNNINGSUM([x])', Name: 'Running sum' }, Name: 'Running' }] } } };
  const pages = app.parseReport(JSON.stringify({ sections: [{ name: 's1', displayName: 'P', visualContainers: [{ config: JSON.stringify(cfg) }] }] }));
  const v = pages[0].visuals[0];
  eq(v.fields.map(f => f.ref), ['Sales.Region'], 'fields');
  eq(v.calcs.map(c => [c.name, c.dax]), [['Running sum', 'RUNNINGSUM([x])']], 'calcs');
  eq([v.mobile, pages[0].mobileVisuals], [true, 1], 'mobile');
});

test('mobile.json marks the page; theme and custom visuals come from report.json and the report folder', async () => {
  const app = await load(project());
  eq(app.App.state.pages.map(p => [p.displayName, p.mobileVisuals]), [['Overview', 1], ['Detail', 0]], 'pages');
  const rs = app.App.state.reportSettings;
  eq(rs.length, 1, 'one report');
  eq([rs[0].baseTheme, rs[0].customTheme], ['CY24SU06', { file: 'Contoso8412.json', name: 'Contoso', colors: ['#118DFF', '#12239E', 'url(x)'] }], 'theme');
  eq(rs[0].customVisuals, [{ type: 'ChicletSlicer1448559807354', kind: 'AppSource' }, { type: 'myPrivateVisual0123', kind: 'private' }], 'custom visuals');
});

test('the Overview: theme with its colors, custom visuals, mobile pages and visual calculations', async () => {
  const app = await load(project());
  app.renderOverview();
  const html = app.App.els.overviewContent.innerHTML;
  has(html, '<strong>Theme:</strong> Contoso <span style="color:var(--text-3)">(custom, on CY24SU06)</span>');
  has(html, 'background:#118DFF');
  hasNot(html, 'background:url(x)');   // only hex colors become swatches
  has(html, '<strong>Custom visuals (2):</strong> ChicletSlicer1448559807354 <span style="color:var(--text-3)">(AppSource)</span>');
  has(html, '<strong>Mobile layout:</strong> 1 of 2 pages — Overview');
  has(html, '<strong>Visual calculations:</strong> 1 in 1 visual — shown in the Pages tab');
});

test('the Pages tab: the calculation under its visual, findable by the page filter; the mobile pill', async () => {
  const app = await load(project());
  const p = app.App.state.pages[0], v = p.visuals[0];
  const row = app.visualRowHtml(v, new Map(), '', null);
  has(row, '<span class="visual-calc-name">ƒ Versus previous</span> = <span class="visual-calc-dax">[Sum of Amount] - PREVIOUS([Sum of Amount])</span>');
  hasNot(row, 'select');
  eq([app.visualMatchesSearch(v, 'previous'), app.visualMatchesSearch(v, 'nothing')], [true, false], 'search');
  has(app.pageFlagsHtml(p), 'mobile layout');
  hasNot(app.pageFlagsHtml(app.App.state.pages[1]), 'mobile layout');
});

test('the export: theme, custom visuals, the mobile flag, and each visual calculation with its DAX', async () => {
  const app = await load(project());
  const md = app.buildMarkdownExport(app.App.state.exportOpts);
  has(md, '- **Theme:** Contoso (custom, on CY24SU06) — data colors #118DFF, #12239E, url(x)');
  has(md, '- **Custom visuals:** ChicletSlicer1448559807354 (AppSource), myPrivateVisual0123 (private)');
  has(md, '### Overview _(100×100)_ · mobile layout');
  has(md, 'Sales.Region, Sum(Sales.Amount), Versus previous (visual calc)');
  has(md, '#### Visual calculations\n\n**Versus previous** _(`v1`, tableEx)_\n```dax\n[Sum of Amount] - PREVIOUS([Sum of Amount])\n```');
});

test('a theme name or visual calculation from the files renders as text', async () => {
  const files = project();
  files['P.Report/StaticResources/RegisteredResources/Contoso8412.json'] = { name: '<img src=x onerror=alert(1)>', dataColors: ['#fff" onmouseover="x'] };
  files['P.Report/definition/pages/p1/visuals/v1/visual.json'] = JSON.parse(JSON.stringify(calcVisual).replace('Versus previous', '<b>bad</b>'));
  const app = await load(files);
  app.renderOverview();
  const html = app.App.els.overviewContent.innerHTML;
  hasNot(html, '<img src=x');
  hasNot(html, 'onmouseover');
  const row = app.visualRowHtml(app.App.state.pages[0].visuals[0], new Map(), '', null);
  hasNot(row, '<b>bad</b>');
  has(row, '&lt;b&gt;bad&lt;/b&gt;');
});

module.exports = tests;
