// The guide around the chapters: the look-up and what each result opens, Next and Back, the Summary's
// opening sentence, the security chapter, and what a bookmark is said to show and hide. The chapters'
// own content is covered by the suites for each feature.
'use strict';
const { loadApp, fileList, words, tablePage, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'lookUp', 'runGlobalSearch', 'goTo', 'stepsHtml', 'renderOverview', 'renderTables', 'renderMeasures',
  'renderPages', 'renderSecurity', 'renderRelationships', 'renderUnused', 'renderNotes'];
const EVIL = '<img src=x onerror=alert(1)>';

const col = (name, more = []) => [`\tcolumn ${name}`, '\t\tdataType: string', `\t\tsourceColumn: ${name}`, ...more];
const sqlTable = name => [`\tpartition ${name} = m`, '\t\tmode: import', '\t\tsource =', '\t\t\t\tlet',
  '\t\t\t\t    Source = Sql.Database("sql.contoso.com", "Shop")', '\t\t\t\tin', '\t\t\t\t    Source'];
const pos = { x: 0, y: 0, width: 10, height: 10 };
const visual = (name, type, refs = [], more = {}) => ({ name, position: pos, ...more,
  visual: { visualType: type, query: { queryState: { Values: { projections: refs.map(queryRef => ({ queryRef })) } } } } });
const bookmark = (name, panelHidden) => ({ name, displayName: name, options: { suppressData: true }, explorationState: { activeSection: 'p1',
  sections: { p1: { visualContainers: {}, visualContainerGroups: { panel: { isHidden: panelHidden } } } } } });
const project = () => ({
  'Shop.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'Shop.SemanticModel/definition/tables/Sales.tmdl': ['/// One row per order line', 'table Sales',
    '\t/// What the customer paid', "\tmeasure 'Total Sales' = SUM(Sales[Amount])", '\tmeasure Unneeded = 1', '',
    '\t/// Before tax', ...col('Amount'), ...col('Store'), ...sqlTable('Sales')].join('\n'),
  'Shop.SemanticModel/definition/tables/Store.tmdl': ['table Store', ...col('Store'), ...col('City'), ...sqlTable('Store')].join('\n'),
  'Shop.SemanticModel/definition/tables/Helper.tmdl': ['table Helper', '\tisHidden', ...col('Sales note')].join('\n'),
  'Shop.SemanticModel/definition/relationships.tmdl': ['relationship r1', '\tfromColumn: Sales.Store', '\ttoColumn: Store.Store'].join('\n'),
  'Shop.SemanticModel/definition/roles/West.tmdl': ['role West', '\tmodelPermission: read', '', "\ttablePermission Store = [City] = \"Reno\"", '',
    "\tmember 'a@contoso.com'"].join('\n'),
  'Shop.Report/definition.pbir': { version: '4.0', datasetReference: { byPath: { path: '../Shop.SemanticModel' } } },
  'Shop.Report/definition/pages/pages.json': { pageOrder: ['p1', 'p2'] },
  'Shop.Report/definition/pages/p1/page.json': { name: 'p1', displayName: 'Front', width: 100, height: 100 },
  'Shop.Report/definition/pages/p1/visuals/v1/visual.json': visual('v1', 'card', ['Sales.Total Sales']),
  'Shop.Report/definition/pages/p1/visuals/v2/visual.json': visual('v2', 'slicer', ['Store.City'], { parentGroupName: 'panel' }),
  'Shop.Report/definition/pages/p1/visuals/panel/visual.json': { name: 'panel', position: pos, isHidden: true, visualGroup: { displayName: 'Filter panel', groupMode: 'ScaleMode' } },
  'Shop.Report/definition/pages/p2/page.json': { name: 'p2', displayName: 'Back', width: 100, height: 100, visibility: 'HiddenInViewMode' },
  'Shop.Report/definition/pages/p2/visuals/v3/visual.json': visual('v3', 'tableEx', ['Store.City']),
  'Shop.Report/definition/bookmarks/open.bookmark.json': bookmark('Open filters', false),
  'Shop.Report/definition/bookmarks/close.bookmark.json': bookmark('Close filters', true),
});

async function load(files = project()) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}

test('the look-up: exact names first, then names that start with it, hold it, and formulas that do', async () => {
  const app = await load();
  eq(app.lookUp('sales').map(x => [x.name, x.about, x.to]), [
    ['Sales', 'Table', { view: 'tables', table: 'Sales' }],
    ['Total Sales', 'Measure in Sales', { view: 'measures', hit: 'measure:Sales.Total Sales' }],
    ['Front', 'Page with "Total Sales"', { view: 'pages', page: 'p1' }],
  ], 'sales');
  eq(app.lookUp('amount').map(x => [x.name, x.about, x.to]), [
    ['Amount', 'Column in Sales', { view: 'tables', table: 'Sales', hit: 'column:Sales.Amount' }],
    ['Total Sales', 'Measure in Sales, in its formula', { view: 'measures', hit: 'measure:Sales.Total Sales' }],
  ], 'amount');
  eq(app.lookUp('CUSTOMER PAID').map(x => x.name), ['Total Sales'], 'a description, in any case');
  eq(['contoso', 'front', 'west', 'open filters', 'nothing here'].map(t => app.lookUp(t).map(x => `${x.name}: ${x.about}`)), [
    ['sql.contoso.com: Source: SQL Server database'], ['Front: Page'], ['West: Security role, limits the rows of Store'],
    ['Open filters: Bookmark on Front'], []], 'sources, pages, roles, bookmarks, no match');
});

test('the look-up leaves hidden tables out until they are shown', async () => {
  const app = await load();
  eq(app.lookUp('helper'), [], 'hidden');
  app.App.state.showHidden = true;
  eq(app.lookUp('helper').map(x => x.about), ['Hidden table'], 'shown');
});

test('a result opens its chapter with the thing it found marked, whatever that chapter was filtered to', async () => {
  const app = await load();
  Object.assign(app.App.state, { measureFilter: 'unneeded', measureUse: 'unused' });
  app.goTo('measures', { hit: 'measure:Sales.Total Sales' });
  const measures = app.App.els.measuresContent.innerHTML;
  has(measures, '<span class="hit">Total Sales</span>');
  has(measures, 'Unneeded');
  app.goTo('tables', { table: 'Sales', hit: 'column:Sales.Amount' });
  has(app.App.els.tablesContent.innerHTML, '<th scope="row"><span class="hit">Amount</span>');
  app.goTo('tables');   // the mark goes with the next step
  hasNot(app.App.els.tablesContent.innerHTML, 'class="hit"');
});

test('Next and Back walk the chapters, and inside Tables and Pages each table and page', async () => {
  const app = await load();
  const steps = (view, to) => { app.goTo(view, to); return words(app.stepsHtml()); };
  eq(['overview', 'sources', 'tables', 'measures', 'relationships', 'pages', 'security', 'unused', 'export'].map(v => steps(v)), [
    'Next: Sources', 'Back: Summary Next: Tables', 'Back: Sources Next: Measures', 'Back: Tables Next: Relationships',
    'Back: Measures Next: Pages', 'Back: Relationships Next: Security roles', 'Back: Pages Next: Not used', 'Back: Security roles', ''], 'chapters');
  eq([steps('tables', { table: 'Sales' }), steps('tables', { table: 'Store' })],
    ['Back: All tables Next: Store', 'Back: Sales Next: Measures'], 'tables');
  eq([steps('pages', { page: 'p1' }), steps('pages', { page: 'p2' })],
    ['Back: All pages Next: Back', 'Back: Front Next: Security roles'], 'pages');
});

test('the Summary opens with the report in a sentence', async () => {
  const app = await load();
  app.renderOverview();
  has(words(app.App.els.overviewContent.innerHTML), 'Shop A Power BI report with 1 page and 1 hidden page. It reads 2 tables from a SQL Server database, and calculates 2 measures.');
});

test('Tables lists them all; a table has its own page, with its columns, measures and connections', async () => {
  const app = await load();
  const list = words(tablePage(app, null));
  has(list, 'Sales One row per order line 2 2 SQL Server database');
  has(list, 'Store No description in the project. 2 None SQL Server database');
  has(list, '1 more table is hidden from report readers.');
  const sales = words(tablePage(app, 'Sales'));
  has(sales, 'Sales One row per order line Filled from sql.contoso.com SQL Server database');
  has(sales, 'Amount Before tax Text');
  has(sales, 'Total Sales What the customer paid');
  has(sales, 'Connects to Store');
});

test('Relationships names the table that filters first', async () => {
  const app = await load();
  app.renderRelationships();
  has(words(app.App.els.relationshipsContent.innerHTML), 'Table that filters Table it filters Matched on Store Sales Store');
});

test('Security roles: what each role limits, and who is in it', async () => {
  const app = await load();
  app.renderSecurity();
  const text = words(app.App.els.securityContent.innerHTML);
  has(text, 'West In Store, people in this role see only the rows where this is true: [City] = "Reno"');
  has(text, 'a@contoso.com');
});

test('a page tells which bookmark shows a hidden container, and what each bookmark shows and hides', async () => {
  const app = await load();
  app.App.state.activePage = 'p1';
  app.renderPages();
  const text = words(app.App.els.pagesContent.innerHTML);
  has(text, 'Filter panel container Hidden at first. The bookmark "Open filters" shows it.');
  has(text, 'Open filters Remembers display and current page Filter panel Nothing');
});

test('names and descriptions from the files render as text in every chapter', async () => {
  const swap = f => JSON.parse(JSON.stringify(f).replace(/Total Sales|One row per order line|What the customer paid|Before tax|Filter panel|Open filters|Front|a@contoso\.com/g, EVIL));
  const app = await load(swap(project()));
  const s = app.App.state;
  s.usageOpen = new Set(Object.keys(s.usage.byKey));
  Object.assign(s, { searchTerm: 'img', pageDetails: true });
  app.runGlobalSearch();
  for (const f of ['renderOverview', 'renderMeasures', 'renderPages', 'renderSecurity', 'renderUnused', 'renderRelationships']) app[f]();
  const html = [app.App.els.searchPanel, app.App.els.overviewContent, app.App.els.measuresContent, app.App.els.pagesContent, app.App.els.securityContent,
    app.App.els.unusedContent, app.App.els.relationshipsContent].map(el => el.innerHTML);
  s.activePage = 'p1';
  app.renderPages();
  html.push(app.App.els.pagesContent.innerHTML, tablePage(app, 'Sales'), tablePage(app, null));
  for (const [i, h] of html.entries()) if (h.includes('<img')) throw new Error(`view ${i}: unescaped ${EVIL}`);
  for (const i of [0, 1, 2, 3, 4, 7, 8, 9]) has(html[i], '&lt;img src=x onerror=alert(1)&gt;');
});

test('another project opens at its Summary, with nothing filtered; the same one again keeps the place', async () => {
  const app = await load();
  const s = app.App.state, name = s.projectName;
  const place = () => [s.activeView, s.activeTable, s.tableFilter, s.measureFilter, s.measureUse, s.pagesSearch, s.unusedFilter];
  const mine = ['measures', 'Sales', 'a', 'b', 'unused', 'c', 'd'];
  const leave = () => Object.assign(s, { activeView: 'measures', activeTable: 'Sales', tableFilter: 'a', measureFilter: 'b', measureUse: 'unused', pagesSearch: 'c', unusedFilter: 'd' });
  leave();
  await app.processFiles(fileList(project()));
  eq([s.projectName, place()], [name, mine], 'the same project again');
  leave();
  await app.processFiles(fileList(JSON.parse(JSON.stringify(project()).replaceAll('Shop.', 'Other.'))));
  eq([s.projectName, place()], ['Other', ['overview', null, '', '', 'all', '', '']], 'another project');
});

module.exports = tests;
