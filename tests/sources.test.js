// Reading a table's Power Query: its connector, its SQL and its parameters come from the code that
// runs — not from comments or from text inside strings — and a query that leans on many others, or
// holds megabytes of text, takes no longer for it.
'use strict';
const { loadApp, eq, suite } = require('./harness');
const { detectSource, extractSqlFromM, inlineMParameters } = loadApp(['detectSource', 'extractSqlFromM', 'inlineMParameters']);
const { tests, test } = suite();

const m = (...lines) => ['let', ...lines.map(l => '    ' + l), 'in', '    Source'].join('\n');
const param = value => ({ sourceM: `"${value}" meta [IsParameterQuery=true, Type="Text", IsParameterQueryRequired=true]` });

test("a commented-out connector isn't the table's source", () => {
  const src = detectSource(m('// Source = Sql.Database("old-dev", "db"),', '/* Source = Oracle.Database("older") */', 'Source = Sql.Database("prod", "db")'), {}, []);
  eq([src.type, src.server], ['sql-server', 'prod / db'], 'source');
});

test("a // inside a string isn't a comment", () => {
  eq(detectSource(m('Url = "https://x.example/a",', 'Source = Sql.Database("prod", "db")'), {}, []).server, 'prod / db', 'source');
});

test("a quote in a comment doesn't hide the SQL after it, and commented-out SQL isn't listed", () => {
  eq(extractSqlFromM(m('// the 5" pipe', 'Source = Value.NativeQuery(Db, "SELECT a, b FROM dbo.Sales")')).map(q => q.sql), ['SELECT a, b FROM dbo.Sales'], 'quote');
  eq(extractSqlFromM(m('// Source = Value.NativeQuery(Db, "SELECT x FROM dbo.Old"),', 'Source = Value.NativeQuery(Db, "SELECT y FROM dbo.New")')).map(q => q.sql),
    ['SELECT y FROM dbo.New'], 'commented out');
});

test("parameters are filled in where the code names them: not in strings, comments or [fields], and '$' or quotes in a value survive", () => {
  const params = { Env: param('prod'), Db: param('RAW$$X'), Odd: param('a ""b"" c') };
  eq(inlineMParameters('Sql.Database("sql-Env-1", Env)', params, []), 'Sql.Database("sql-Env-1", "prod")', 'string');
  eq(inlineMParameters('Sql.Database(Db)', params, []), 'Sql.Database("RAW$$X")', '$');
  eq(inlineMParameters('f(Odd, #"Env")', params, []), 'f("a ""b"" c", "prod")', 'quotes');
  eq(inlineMParameters('each [Env] = 1 // Env', params, []), 'each [Env] = 1 // Env', 'field, comment');
});

test('twenty queries that each use all the ones before are followed once each', () => {
  // Every query was followed again on every path to it: each one more doubled the time (9 s here).
  const tables = Array.from({ length: 20 }, (_, i) => ({ name: `T${i}`, partitionKind: 'm',
    partitionSource: `let Source = Foo({${Array.from({ length: i }, (_, j) => `#"T${j}"`).join(', ')}}) in Source` }));
  const start = Date.now();
  detectSource(tables[19].partitionSource, {}, tables);
  if (Date.now() - start > 1000) throw new Error(`took ${Date.now() - start} ms`);
});

test("a query holding megabytes of text doesn't overflow the stack", () => {
  const big = `Source = Table.FromText("${'ab"" '.repeat(4e6)}"),\n    Rows = Value.NativeQuery(Db, "SELECT 1 FROM dbo.T")`;
  eq(extractSqlFromM(`let\n    ${big}\nin\n    Rows`).map(q => q.sql), ['SELECT 1 FROM dbo.T'], 'sql');
  eq(inlineMParameters(`${big} & Env`, { Env: param('prod') }, []).slice(-8), '& "prod"', 'parameters');
});

module.exports = tests;
