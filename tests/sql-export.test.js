// The export's SQL queries section: every query the Tables tab extracts from the model's Power
// Query, unescaped from its M, by table and partition — every partition, not only the first, and an
// incremental refresh policy's own M — then the SQL in shared queries, with the tables each feeds.
// A model.bim `query` partition's source is the SQL itself. The SQL queries preset exports that
// section alone, hidden tables included.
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
const sqlOnly = app => { app.applyExportPreset('sql'); return app.buildMarkdownExport(app.App.state.exportOpts); };
const section = md => {
  const i = md.indexOf('## SQL queries'), j = md.indexOf('\n## ', i + 1);
  return md.slice(i, j < 0 ? undefined : j);
};

test('a native query comes out as SQL, unescaped from its M, under its table and partition', async () => {
  const md = sqlOnly(await load());
  has(md, `### Orders\n\n- **Source:** `);
  has(md, `#### Partition Orders · Native Query\n\`\`\`sql\n${ORDERS_SQL}\n\`\`\``);
  hasNot(md, '#(lf)');
});

test('every partition is read, and SQL repeated across partitions and the refresh policy is listed once', async () => {
  const app = await load();
  const t = app.App.state.tables.find(x => x.name === 'Returns');
  eq(app.tableSqlQueries(t).map(q => [q.kind, q.sql, q.partitions, q.policy]), [
    ['Query parameter', 'SELECT * FROM dbo.Returns', ['Returns-2024', 'Returns-2025'], ['source']],
    ['Query parameter', 'SELECT * FROM archive.Returns', ['Returns-Archive'], []],
  ], 'queries');
  const md = sqlOnly(app);
  has(md, '#### Partitions Returns-2024, Returns-2025; incremental refresh source · Query parameter · 1 of 2\n```sql\nSELECT * FROM dbo.Returns\n```');
  has(md, '#### Partition Returns-Archive · Query parameter · 2 of 2\n```sql\nSELECT * FROM archive.Returns\n```');
});

test("a shared query's SQL names the tables it feeds, through other queries too", async () => {
  const app = await load();
  const s = app.App.state;
  eq(app.expressionSqlQueries(s.expressions, s.tables).map(x => [x.name, x.parameter, x.tables, x.queries.map(q => q.kind)]),
    [['BaseOrders', false, ['OrderLines', 'OrderLineTotals'], ['Native Query']]], 'shared queries');
  const md = sqlOnly(app);
  has(md, '### BaseOrders _(shared query)_\n\n- **Feeds tables:** OrderLines, OrderLineTotals\n\n#### Native Query\n```sql\nSELECT * FROM SALES.PUBLIC.V_ORDER_LINES\n```');
  // The tables that only reference it hold no SQL of their own, and a table with no SQL isn't listed.
  hasNot(md, '### OrderLines\n');
  hasNot(md, '### Budget');
});

test('the section counts its queries, and says when hidden tables hold more', async () => {
  const app = await load();
  const o = app.App.state.exportOpts;
  eq([o.sql, o.includeHidden], [true, false], 'defaults');
  const md = section(app.buildMarkdownExport(o));
  has(md, "_4 queries from the model's Power Query (2 tables, 1 shared query), unescaped from the M strings that hold them.");
  has(md, '_1 more query is in hidden tables. Turn on Include hidden tables to add it._');
  hasNot(md, 'stage.Keys');
  o.includeHidden = true;
  const all = section(app.buildMarkdownExport(o));
  has(all, '### Staging _(hidden)_');
  has(all, '#### Partition Staging · Native Query\n```sql\nSELECT Id FROM stage.Keys\n```');
  hasNot(all, 'more query is in hidden tables');
});

test('the SQL queries preset exports that section alone, hidden tables included; others leave it out', async () => {
  const app = await load();
  const md = sqlOnly(app);
  const o = app.App.state.exportOpts;
  eq([o.sql, o.includeHidden, o.tables, o.measures, o.sources], [true, true, false, false, false], 'preset');
  eq(md.split('\n').filter(l => l.startsWith('## ')), ['## SQL queries'], 'sections');
  has(md, 'stage.Keys');
  for (const preset of ['measures', 'schema']) {
    app.applyExportPreset(preset);
    hasNot(app.buildMarkdownExport(o), '## SQL queries');
  }
  app.applyExportPreset('everything');
  has(app.buildMarkdownExport(o), '## SQL queries');
});

test('Include SQL under tables puts each table\'s SQL under it in Tables & columns, as Include M does the M', async () => {
  const app = await load();
  const o = app.App.state.exportOpts;
  eq([o.includeM, o.includeSql], [true, true], 'defaults');
  const tablesSection = md => { const i = md.indexOf('## Tables'), j = md.indexOf('\n## ', i + 1); return md.slice(i, j < 0 ? undefined : j); };
  const md = tablesSection(app.buildMarkdownExport(o));
  has(md, `**Partition (Power Query M)**\n\`\`\`m\n${ORDERS_M.join('\n')}\n\`\`\`\n\n**SQL** · Partition Orders · Native Query\n\`\`\`sql\n${ORDERS_SQL}\n\`\`\``);
  has(md, '**SQL** · Partitions Returns-2024, Returns-2025; incremental refresh source · Query parameter · 1 of 2\n```sql\nSELECT * FROM dbo.Returns\n```');
  // A table whose SQL is in a shared query has none of its own; hidden tables stay out.
  hasNot(md.slice(md.indexOf('### OrderLines'), md.indexOf('### OrderLineTotals')), '**SQL**');
  hasNot(md, 'stage.Keys');
  o.includeSql = false;
  hasNot(tablesSection(app.buildMarkdownExport(o)), '```sql');
  for (const [preset, want] of [['everything', true], ['ai', true], ['measures', false], ['schema', false], ['sql', false]]) {
    app.applyExportPreset(preset);
    eq(o.includeSql, want, preset);
  }
});

test('no SQL anywhere, no section', async () => {
  const app = await load({
    'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
    'P.SemanticModel/definition/tables/Budget.tmdl': project()['P.SemanticModel/definition/tables/Budget.tmdl'],
  });
  hasNot(sqlOnly(app), '## SQL queries');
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
