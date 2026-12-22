// Storage and refresh: every partition of a table, Direct Lake entity partitions (whose source is
// the shared expression they name), incremental refresh policies, aggregation mappings and column
// settings — from TMDL and model.bim alike.
'use strict';
const { loadApp, fileList, words, tablePage, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'parseTable', 'parseTmslModel', 'renderTables', 'buildMarkdownExport',
  'tableSource', 'refreshPolicyText'];

const DIRECT_LAKE = [
  'table Sales', '\tlineageTag: 1', '',
  '\tcolumn Amount', '\t\tdataType: decimal', '\t\tsourceColumn: Amount', '',
  '\tcolumn City', '\t\tdataType: string', '\t\tdataCategory: City', '\t\tfullTextIndexingBehavior: full', '\t\tsourceColumn: City', '',
  '\tpartition Sales = entity', '\t\tmode: directLake', '\t\tsource', '\t\t\tentityName: sales', '\t\t\tschemaName: dbo',
  '\t\t\texpressionSource: DatabaseQuery', '',
].join('\n');
const EXPRESSIONS = [
  'expression DatabaseQuery =', '\t\tlet',
  '\t\t    database = AzureStorage.DataLake("https://onelake.dfs.fabric.microsoft.com/ws-id/lakehouse-id")',
  '\t\tin', '\t\t    database', '\tlineageTag: 2',
].join('\n');
const INCREMENTAL = [
  'table Orders',
  '\tcolumn OrderDate', '\t\tdataType: dateTime', '\t\tsourceColumn: OrderDate', '',
  '\trefreshPolicy', '\t\tpolicyType: basic', '\t\trollingWindowGranularity: year', '\t\trollingWindowPeriods: 5',
  '\t\tincrementalGranularity: day', '\t\tincrementalPeriods: 10', '\t\tmode: hybrid',
  '\t\tsourceExpression =', '\t\t\t\tlet', '\t\t\t\t    Source = Sql.Database("srv", "db"),',
  '\t\t\t\t    Rows = Table.SelectRows(Source, each [OrderDate] >= RangeStart and [OrderDate] < RangeEnd)',
  '\t\t\t\tin', '\t\t\t\t    Rows', '',
  '\tpartition Orders-2024 = m', '\t\tmode: import', '\t\tsource =', '\t\t\t\tlet', '\t\t\t\t    Source = Sql.Database("srv", "db")',
  '\t\t\t\tin', '\t\t\t\t    Source', '',
  '\tpartition Orders-2025 = m', '\t\tmode: directQuery', '\t\tsource = Sql.Database("srv", "db")', '',
].join('\n');
const AGG = [
  'table SalesAgg',
  '\tcolumn AmountSum', '\t\tdataType: decimal', '\t\tsourceColumn: AmountSum', '\t\talternateOf',
  '\t\t\tbaseColumn: Sales.Amount', '\t\t\tsummarization: sum', '',
  '\tcolumn Rows', '\t\tdataType: int64', '\t\tsourceColumn: Rows', '\t\talternateOf', '\t\t\tbaseTable: Sales',
  '\t\t\tsummarization: count', '',
].join('\n');

async function load(files) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}
const project = () => ({
  'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'P.SemanticModel/definition/expressions.tmdl': EXPRESSIONS,
  'P.SemanticModel/definition/tables/Sales.tmdl': DIRECT_LAKE,
  'P.SemanticModel/definition/tables/Orders.tmdl': INCREMENTAL,
  'P.SemanticModel/definition/tables/SalesAgg.tmdl': AGG,
});

test('a Direct Lake table: its entity partition, mode, and the source of the expression it names', async () => {
  const app = await load(project());
  const t = app.App.state.tables.find(x => x.name === 'Sales');
  eq([t.partitionKind, t.mode, t.partitionSource], ['entity', 'directLake', 'entity: sales (dbo)'], 'table');
  eq(t.partitions, [{ name: 'Sales', kind: 'entity', mode: 'directLake', source: '', entityName: 'sales', schemaName: 'dbo',
    expressionSource: 'DatabaseQuery' }], 'partitions');
  const src = app.tableSource(t, app.App.state.expressions, app.App.state.tables);
  eq([src.type, src.name, src.viaExpression], ['onelake', 'OneLake', 'DatabaseQuery'], 'source');
  const html = tablePage(app, 'Sales');
  has(html, '<h3>Storage and refresh</h3>');
  has(words(html), 'Sales Fabric table Read from OneLake (Direct Lake) entity: sales (dbo) through DatabaseQuery');
  has(words(html), 'City Category: City Full text indexing behavior: full');
});

test('a table with several partitions lists each, and keeps the first as its source', async () => {
  const app = await load(project());
  const t = app.App.state.tables.find(x => x.name === 'Orders');
  eq(t.partitions.map(p => [p.name, p.kind, p.mode]), [['Orders-2024', 'm', 'import'], ['Orders-2025', 'm', 'directQuery']], 'partitions');
  eq(t.partitionSource, 'let\n    Source = Sql.Database("srv", "db")\nin\n    Source', 'first partition source');
  eq(t.partitions[1].source, 'Sql.Database("srv", "db")', 'second partition source');
  const text = words(tablePage(app, 'Orders'));
  has(text, 'In 2 partitions');
  has(text, 'Orders-2024 Power Query Imported Source = Sql.Database("srv", "db")');
  has(text, 'Orders-2025 Power Query Read live from the source (DirectQuery) Sql.Database("srv", "db")');
});

test('an incremental refresh policy: its windows in words, and its M', async () => {
  const app = await load(project());
  const rp = app.App.state.tables.find(x => x.name === 'Orders').refreshPolicy;
  eq([rp.rollingWindowPeriods, rp.rollingWindowGranularity, rp.incrementalPeriods, rp.incrementalGranularity, rp.mode],
    [5, 'year', 10, 'day', 'hybrid'], 'policy');
  has(rp.sourceExpression, 'Table.SelectRows(Source, each [OrderDate] >= RangeStart');
  eq(app.refreshPolicyText(rp), 'keeps 5 years, refreshes the last 10 days, newest data in DirectQuery (hybrid)', 'words');
  const html = tablePage(app, 'Orders');
  has(words(html), 'How it loads Imported A part at a time (incremental refresh)');
  has(words(html), 'Refreshed a part at a time (incremental refresh): keeps 5 years, refreshes the last 10 days');
  hasNot(app.App.state.tables.find(x => x.name === 'Orders').columns.map(c => c.name).join(), 'refreshPolicy');
});

test('aggregation columns name the detail they stand in for', async () => {
  const app = await load(project());
  const cols = app.App.state.tables.find(x => x.name === 'SalesAgg').columns;
  eq(cols.map(c => c.alternateOf), [{ summarization: 'sum', baseColumn: 'Sales.Amount', baseTable: '' },
    { summarization: 'count', baseColumn: '', baseTable: 'Sales' }], 'alternateOf');
  const html = tablePage(app, 'SalesAgg');
  has(html, 'Holds ready-made totals: sum of Sales.Amount');
  has(html, 'Holds ready-made totals: count of Sales');
});

test('model.bim: partitions, refresh policy, aggregations and column settings to the same shapes', () => {
  const app = loadApp(NAMES);
  const { tables } = app.parseTmslModel({ model: { tables: [{
    name: 'T',
    columns: [{ name: 'A', dataType: 'decimal', dataCategory: 'Longitude', alternateOf: { baseColumn: 'F.A', summarization: 'max' } }],
    partitions: [{ name: 'p1', mode: 'directLake', source: { type: 'entity', entityName: 'f', expressionSource: 'DatabaseQuery' } },
      { name: 'p2', mode: 'import', source: { type: 'm', expression: ['let', '  S = 1', 'in', '  S'] } }],
    refreshPolicy: { policyType: 'basic', rollingWindowGranularity: 'month', rollingWindowPeriods: 24,
      incrementalGranularity: 'month', incrementalPeriods: 1, sourceExpression: ['let', 'x = 1', 'in', 'x'] },
  }] } });
  const t = tables[0];
  eq(t.partitions.map(p => [p.name, p.kind, p.mode, p.entityName, p.source]),
    [['p1', 'entity', 'directLake', 'f', ''], ['p2', 'm', 'import', '', 'let\n  S = 1\nin\n  S']], 'partitions');
  eq(app.refreshPolicyText(t.refreshPolicy), 'keeps 24 months, refreshes the last 1 month', 'policy');
  eq(t.columns[0].alternateOf, { summarization: 'max', baseColumn: 'F.A', baseTable: '' }, 'alternateOf');
  eq(t.columns[0].settings, { dataCategory: 'Longitude' }, 'settings');
});

test('the export: storage mode, partitions, incremental refresh and aggregation notes', async () => {
  const app = await load(project());
  const md = app.buildMarkdownExport(app.App.state.exportOpts);
  has(md, '- **Storage mode:** directLake');
  has(md, '- **Partitions:** Sales (entity, directLake, entity: sales (dbo) via DatabaseQuery)');
  has(md, '- **Partitions:** Orders-2024 (m, import); Orders-2025 (m, directQuery)');
  has(md, '- **Incremental refresh:** keeps 5 years, refreshes the last 10 days');
  has(md, 'aggregation: sum of Sales.Amount');
  has(md, 'dataCategory: City');
});

test('an M partition still reads as before: one partition, its source, no storage block', async () => {
  const app = loadApp(NAMES);
  const t = app.parseTable(['table T', '\tcolumn A', '\t\tsourceColumn: A', '',
    '\tpartition T = m', '\t\tmode: import', '\t\tsource =', '\t\t\t\tlet', '\t\t\t\t    S = 1', '\t\t\t\tin', '\t\t\t\t    S', '',
    '\tannotation PBI_ResultType = Table'].join('\n'));
  eq([t.partitionKind, t.mode, t.partitionSource, t.partitions.length, t.refreshPolicy], ['m', 'import', 'let\n    S = 1\nin\n    S', 1, null], 'table');
});

module.exports = tests;
