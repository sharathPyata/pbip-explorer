// Include SQL queries: every query the Tables tab extracts from the model's Power Query, unescaped
// from its M, under its table in Tables & columns, as Include M puts the M there. Every partition is
// read, not only the first, and an incremental refresh policy's own M; a model.bim `query`
// partition's source is the SQL itself. SQL a table runs through a shared query or parameter goes
// under that table too, so each table's SQL is in one place. Tables + SQL exports just that.
'use strict';
const { loadApp, fileList, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'buildMarkdownExport', 'applyExportPreset', 'renderTableDetail',
  'tableSqlQueries', 'expressionSqlQueries', 'parseTmslModel'];

const table = (name, partitions, extra = []) => [`table ${name}`, ...extra,
  '\tcolumn Id', '\t\tdataType: int64', '\t\tsourceColumn: Id', '',
  ...partitions.flatMap(([pname, lines]) => [`\tpartition ${pname} = m`, '\t\tmode: import', '\t\tsource =',
    ...lines.map(l => '\t\t\t\t' + l), '']),
].join('\n');

// Snowflake SQL as Power Query writes it into M: quoted identifiers doubled, line breaks as #(lf).
const ORDERS_M = ['let',
  '    Source = Snowflake.Databases("xy12345.snowflakecomputing.com", "ANALYTICS_WH"),',
  '    Query = Value.NativeQuery(Source{[Name="SALES"]}[Data], "SELECT ""ORDER_ID"", ""AMOUNT""#(lf)FROM SALES.PUBLIC.V_DAILY_ORDERS#(lf)WHERE ""AMOUNT"" > 0", null, [EnableFolding=true])',
  'in', '    Query'];
const ORDERS_SQL = 'SELECT "ORDER_ID", "AMOUNT"\nFROM SALES.PUBLIC.V_DAILY_ORDERS\nWHERE "AMOUNT" > 0';
// Two partitions and an incremental refresh policy, all running the same query, and one more.
const RETURNS_M = ['let', '    Source = Sql.Database("srv", "db", [Query="SELECT * FROM dbo.Returns"])', 'in', '    Source'];
const RETURNS = table('Returns', [['Returns-2024', RETURNS_M], ['Returns-2025', RETURNS_M],
  ['Returns-Archive', ['let', '    Source = Sql.Database("srv", "db", [Query="SELECT * FROM archive.Returns"])', 'in', '    Source']]], [
  '\trefreshPolicy', '\t\tpolicyType: basic', '\t\trollingWindowGranularity: year', '\t\trollingWindowPeriods: 2',
  '\t\tincrementalGranularity: day', '\t\tincrementalPeriods: 3',
  '\t\tsourceExpression =', ...RETURNS_M.map(l => '\t\t\t\t' + l), '']);
const EXPRESSIONS = [
  'expression BaseOrders =', '\t\tlet',
  '\t\t    Source = Snowflake.Databases("xy12345.snowflakecomputing.com", "ANALYTICS_WH"),',
  '\t\t    Rows = Value.NativeQuery(Source{[Name="SALES"]}[Data], "SELECT * FROM SALES.PUBLIC.V_ORDER_LINES", null, [EnableFolding=true])',
  '\t\tin', '\t\t    Rows', '\tlineageTag: 1', '',
  'expression ServerName = "srv" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]', '\tlineageTag: 2', '',
].join('\n');

const project = () => ({
  'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'P.SemanticModel/definition/expressions.tmdl': EXPRESSIONS,
  'P.SemanticModel/definition/tables/Orders.tmdl': table('Orders', [['Orders', ORDERS_M]]),
  'P.SemanticModel/definition/tables/Returns.tmdl': RETURNS,
  // Uses BaseOrders directly; OrderLineTotals through OrderLines.
  'P.SemanticModel/definition/tables/OrderLines.tmdl': table('OrderLines', [['OrderLines', ['let', '    Source = BaseOrders', 'in', '    Source']]]),
  'P.SemanticModel/definition/tables/OrderLineTotals.tmdl': table('OrderLineTotals', [['OrderLineTotals',
    ['let', '    Source = OrderLines,', '    Grouped = Table.Group(Source, {"Id"}, {})', 'in', '    Grouped']]]),
  'P.SemanticModel/definition/tables/Staging.tmdl': table('Staging', [['Staging',
    ['let', '    Db = Sql.Database("srv", "db"),', '    Source = Value.NativeQuery(Db, "SELECT Id FROM stage.Keys")', 'in', '    Source']]], ['\tisHidden']),
  'P.SemanticModel/definition/tables/Budget.tmdl': table('Budget', [['Budget', ['let', '    Source = Excel.Workbook(File.Contents("C:\\budget.xlsx"))', 'in', '    Source']]]),
});
async function load(files = project()) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}
const tablesSection = md => {
  const i = md.indexOf('## Tables'), j = md.indexOf('\n## ', i + 1);
  return i < 0 ? '' : md.slice(i, j < 0 ? undefined : j);
};
const tableBlock = (md, name) => { const i = md.indexOf(`### ${name}\n`), j = md.indexOf('\n### ', i + 1); return md.slice(i, j < 0 ? undefined : j); };
const exportOf = app => tablesSection(app.buildMarkdownExport(app.App.state.exportOpts));

test('a native query comes out as SQL, unescaped from its M, under the M in its table', async () => {
  const app = await load();
  const o = app.App.state.exportOpts;
  eq([o.includeM, o.includeSql, o.includeHidden], [true, true, false], 'defaults');
  const md = exportOf(app);
  has(md, `**Partition (Power Query M)**\n\`\`\`m\n${ORDERS_M.join('\n')}\n\`\`\`\n\n**SQL** · Partition Orders · Native Query\n\`\`\`sql\n${ORDERS_SQL}\n\`\`\``);
  const i = md.indexOf('```sql');
  hasNot(md.slice(i, md.indexOf('```', i + 6)), '#(lf)');
  // In one place only: there's no separate SQL section.
  hasNot(app.buildMarkdownExport(o), '## SQL');
});

test('every partition is read, and SQL repeated across partitions and the refresh policy is listed once', async () => {
  const app = await load();
  const t = app.App.state.tables.find(x => x.name === 'Returns');
  eq(app.tableSqlQueries(t).map(q => [q.kind, q.sql, q.partitions, q.policy]), [
    ['Query parameter', 'SELECT * FROM dbo.Returns', ['Returns-2024', 'Returns-2025'], ['source']],
    ['Query parameter', 'SELECT * FROM archive.Returns', ['Returns-Archive'], []],
  ], 'queries');
  const md = tableBlock(exportOf(app), 'Returns');
  has(md, '**SQL** · Partitions Returns-2024, Returns-2025; incremental refresh source · Query parameter · 1 of 2\n```sql\nSELECT * FROM dbo.Returns\n```');
  has(md, '**SQL** · Partition Returns-Archive · Query parameter · 2 of 2\n```sql\nSELECT * FROM archive.Returns\n```');
});

test('SQL a table runs through a shared query goes under that table, through other queries too', async () => {
  const app = await load();
  const s = app.App.state;
  eq(app.expressionSqlQueries(s.expressions, s.tables).map(x => [x.name, x.parameter, x.tables, x.queries.map(q => q.kind)]),
    [['BaseOrders', false, ['OrderLines', 'OrderLineTotals'], ['Native Query']]], 'shared queries');
  const md = exportOf(app);
  for (const name of ['OrderLines', 'OrderLineTotals']) {
    has(tableBlock(md, name), '**SQL** · Via shared query BaseOrders · Native Query\n```sql\nSELECT * FROM SALES.PUBLIC.V_ORDER_LINES\n```');
  }
  hasNot(tableBlock(md, 'Orders'), 'V_ORDER_LINES');
  hasNot(tableBlock(md, 'Budget'), '**SQL**');
});

test('hidden tables follow Include hidden tables, as their M does', async () => {
  const app = await load();
  hasNot(exportOf(app), 'stage.Keys');
  app.App.state.exportOpts.includeHidden = true;
  has(tableBlock(exportOf(app), 'Staging'), '**SQL** · Partition Staging · Native Query\n```sql\nSELECT Id FROM stage.Keys\n```');
});

test('Include SQL queries off leaves the SQL out; Tables + SQL exports tables with their SQL and no M', async () => {
  const app = await load();
  const o = app.App.state.exportOpts;
  o.includeSql = false;
  hasNot(app.buildMarkdownExport(o), '```sql');
  app.applyExportPreset('sql');
  eq([o.tables, o.includeSql, o.includeHidden, o.includeM, o.measures, o.sources], [true, true, true, false, false, false], 'preset');
  const md = app.buildMarkdownExport(o);
  eq(md.split('\n').filter(l => l.startsWith('## ')), ['## Tables'], 'sections');
  hasNot(md, '```m');
  has(md, 'stage.Keys');
  for (const [preset, want] of [['everything', true], ['ai', true], ['measures', false], ['schema', false]]) {
    app.applyExportPreset(preset);
    eq(o.includeSql, want, preset);
  }
});

test("model.bim: a query partition's source is its SQL", () => {
  const app = loadApp(NAMES);
  const { tables } = app.parseTmslModel({ model: { tables: [{ name: 'Legacy', columns: [],
    partitions: [{ name: 'Legacy', source: { type: 'query', query: ['SELECT a,', '       b', 'FROM dbo.Legacy   '], dataSource: 'SqlServer srv db' } }] }] } });
  eq(app.tableSqlQueries(tables[0]).map(q => [q.kind, q.sql, q.partitions]),
    [['Query partition', 'SELECT a,\n       b\nFROM dbo.Legacy', ['Legacy']]], 'queries');
});

test('the Tables tab shows every partition\'s SQL and says which partition each is in', async () => {
  const app = await load();
  const detail = app.element();
  app.document.getElementById = id => (id === 'tableDetail' ? detail : null);
  app.App.state.activeTable = 'Returns';
  app.renderTableDetail();
  has(detail.innerHTML, '2 queries</span>');
  has(detail.innerHTML, 'partitions Returns-2024, Returns-2025; incremental refresh source</span>');
  has(detail.innerHTML, 'partition Returns-Archive</span>');
  // A table with one partition shows its SQL as before, without naming the partition.
  app.App.state.activeTable = 'Orders';
  app.renderTableDetail();
  has(detail.innerHTML, 'Native Query</span>');
  hasNot(detail.innerHTML, 'partition Orders</span>');
});

module.exports = tests;
