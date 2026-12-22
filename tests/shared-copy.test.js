// Export tab → Download .html: the page with the loaded project inside, for someone without the
// project's files. The copy must open to the same tabs, carry nothing that a project's own text can
// break or run, and leave out what's only on the sender's screen.
'use strict';
const fs = require('fs');
const os = require('os');
const path = require('path');
const { loadApp, fileList, eq, has, hasNot, defined, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'buildMarkdownExport', 'renderOverview', 'renderMeasures', 'renderUnused', 'renderExport', 'handleDrop',
  'packProject', 'unpackProject', 'pageParts', 'sharedCopyHtml', 'openSharedCopy'];
const page = fs.readFileSync(process.env.PBIP_HTML || path.join(__dirname, '..', 'pbip-explorer.html'), 'utf8');
const SAVED = '2026-12-22T12:00:00.000Z';
// Text that would end the data block, or run, if it reached the file as it is.
const EVIL = '</script><script nonce="pbip-explorer">alert(1)</script><!--<script>';

const project = {
  'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'P.SemanticModel/definition/expressions.tmdl': `expression $set = "a" meta [IsParameterQuery=true, Type="Text"]\n\nexpression Orders = Sql.Database("srv", "db", [Query="SELECT 1 AS x /* ${EVIL.replace(/"/g, '""')} */"])\n`,
  'P.SemanticModel/definition/tables/Sales.tmdl': [
    `/// ${EVIL}`, 'table Sales',
    '\tmeasure Total = SUM(Sales[Amount])', `\tmeasure 'Café \u2028 తెలుగు' = [Total] + 1`,
    '\tcolumn Amount', '\t\tdataType: double', '\t\tsourceColumn: Amount',
    '\tcolumn __proto__', '\t\tdataType: string', '\t\tsourceColumn: __proto__',
    '\tpartition Sales = m', '\t\tmode: import', '\t\tsource = Orders',
  ].join('\n'),
  'P.SemanticModel/definition/roles/West.tmdl': 'role West\n\tmodelPermission: read\n\n\ttablePermission Sales = [Amount] > 1\n\n\tmember ann@contoso.com\n',
  'P.Report/definition.pbir': { datasetReference: { byPath: { path: '../P.SemanticModel' } } },
  'P.Report/definition/pages/pages.json': { pageOrder: ['p1'] },
  'P.Report/definition/pages/p1/page.json': { name: 'p1', displayName: EVIL },
  'P.Report/definition/pages/p1/visuals/v1/visual.json': { name: 'v1',
    visual: { visualType: 'card', query: { queryState: { Values: { projections: [{ queryRef: 'Sales.Total' }] } } } } },
};
const reportOnly = {
  'R.Report/definition.pbir': { datasetReference: { byConnection: { connectionString: 'Data Source=powerbi://api.powerbi.com/v1.0/myorg/Finance;initial catalog=Ledger' } } },
  'R.Report/definition/pages/pages.json': { pageOrder: ['p1'] },
  'R.Report/definition/pages/p1/page.json': { name: 'p1', displayName: 'Overview' },
  'R.Report/definition/pages/p1/visuals/v1/visual.json': { name: 'v1',
    visual: { visualType: 'card', query: { queryState: { Values: { projections: [{ queryRef: 'Sales.Total', field: { Measure: { Expression: { SourceRef: { Entity: 'Sales' } }, Property: 'Total' } } }] } } } } },
};

async function load(files) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}
/* The page as the browser holds it, for pageParts() — with a browser extension's style and script in it. */
function asBrowser(app) {
  const attr = (re) => ({ content: page.match(re)[1] });
  Object.assign(app.document, {
    querySelector: sel => (sel.includes('Content-Security-Policy') ? attr(/http-equiv="Content-Security-Policy" content="([^"]*)"/) : attr(/name="viewport" content="([^"]*)"/)),
    getElementById: id => (id === 'pageStyle' ? { textContent: page.match(/<style id="pageStyle">([\s\S]*?)<\/style>/)[1] } : null),
    querySelectorAll: sel => (sel !== 'script' ? [] : [{ nonce: '', textContent: 'extension()' },
      ...[...page.matchAll(/^<script nonce="([^"]+)">([\s\S]*?)<\/script>/gm)].map(m => ({ nonce: m[1], textContent: m[2] }))]),
  });
  app.App.pageMarkup = page.slice(page.indexOf('<body>') + 6, page.search(/^<script nonce/m)).trim();
}
function copyOf(app) {
  defined(app.sharedCopyHtml, 'sharedCopyHtml');
  asBrowser(app);
  return app.sharedCopyHtml(app.pageParts(), app.App.state, SAVED);
}
const dataBlock = html => html.match(/<script type="application\/json" id="sharedProject">([\s\S]*?)<\/script>/)[1];
/* Run the copy's own app script, from a file of its own, on the data block it carries. */
function open(html) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'pbip-copy-')), 'copy.html');
  const before = process.env.PBIP_HTML;
  fs.writeFileSync(file, html);
  process.env.PBIP_HTML = file;
  try {
    const app = loadApp(NAMES, { dom: true });
    app.openSharedCopy(dataBlock(html));
    return app;
  } finally {
    if (before === undefined) delete process.env.PBIP_HTML; else process.env.PBIP_HTML = before;
    fs.rmSync(path.dirname(file), { recursive: true });
  }
}
const everything = app => {
  const el = app.App.els;
  app.renderOverview(); app.renderMeasures(); app.renderUnused();
  return [el.projectName.textContent, el.cUnused.textContent, el.overviewContent.innerHTML, el.measuresContent.innerHTML, el.unusedContent.innerHTML,
    app.buildMarkdownExport({ ...app.App.state.exportOpts, includeHidden: true })];
};

for (const [what, files] of [['a project', project], ['a report without its model', reportOnly]]) {
  test(`${what} opens from its copy alone, with the same tabs and export`, async () => {
    const app = await load(files);
    const copy = open(copyOf(app));
    eq(copy.toasts, [], 'messages');
    eq(everything(copy), everything(app), 'tabs');
    has(copy.App.els.sharedNote.textContent, 'Shared copy · ');
    has(copy.App.els.sharedNote.textContent, '2026');
  });
}

test("a project's own text can't end the data block or add a script (crafted names and SQL)", async () => {
  const app = await load({ ...project, [`P.SemanticModel/DAXQueries/Q.dax`]: EVIL });
  app.App.state.projectName = EVIL;
  const html = copyOf(app);
  eq((html.match(/<script\b[^>]*>(?=\/\* === embedded D3|\s*'use strict'|\{"savedAt")/g) || []), [
    '<script nonce="pbip-explorer">', '<script type="application/json" id="sharedProject">', '<script nonce="pbip-explorer">'], 'scripts');
  hasNot(html, EVIL);
  hasNot(dataBlock(html), '<');
  eq(open(html).App.state.pages[0].displayName, EVIL, 'the text itself');
});

test('Sets, Maps and names that start with $ come back as they were', () => {
  // The app runs in a VM; it's given this file's Set and Map, so that the ones made here are its own kind.
  const { packProject, unpackProject } = loadApp(NAMES, { globals: { Set, Map } });
  defined(packProject, 'packProject');
  const names = JSON.parse('{"$set":["a"],"$map":1,"$$set":[2],"__proto__":{"x":1},"plain":null}');
  const back = unpackProject(packProject({ names, refs: new Set(['a', 'b']), index: new Map([['k', { $set: [1] }]]) }, SAVED)).project;
  eq([back.names, Object.keys(back.names)], [names, Object.keys(names)], 'names');
  eq([back.refs instanceof Set, ...back.refs], [true, 'a', 'b'], 'Set');
  eq([back.index instanceof Map, ...back.index], [true, ['k', { $set: [1] }]], 'Map');
});

test("a copy leaves out what was on the sender's screen", async () => {
  const app = await load(project);
  Object.assign(app.App.state, { searchTerm: 'salary', measureFilter: 'salary', pagesSearch: 'salary', unusedFilter: 'salary', activeView: 'export', showHidden: true });
  const html = copyOf(app);
  hasNot(dataBlock(html), 'salary');
  const s = open(html).App.state;
  eq([s.activeView, s.showHidden, s.searchTerm], ['overview', false, ''], 'the copy opens as a fresh page');
});

test('a copy holds nothing of a project opened before the one shared', async () => {
  const withDev = { ...project, 'P.SemanticModel/DAXQueries/Q.dax': 'EVALUATE Sales' };
  for (const [first, second] of [[withDev, reportOnly], [reportOnly, withDev]]) {
    const app = await load(first), fresh = await load(second);
    await app.processFiles(fileList(second));
    // Field by field: the order the fields were first set in doesn't matter.
    const fields = a => JSON.parse(a.packProject(a.App.state, SAVED)).project;
    const got = fields(app), want = fields(fresh);
    for (const k of new Set([...Object.keys(got), ...Object.keys(want)])) eq(got[k] || null, want[k] || null, k);
  }
});

test("the copy has everything in the page's head, its policy, and none of a browser extension's scripts", async () => {
  const html = copyOf(await load(project));
  const head = h => h.slice(0, h.indexOf('</head>')).replace(/<style[^>]*>[\s\S]*?<\/style>/g, m => m.slice(0, m.indexOf('>') + 1)).replace(/<!--[\s\S]*?-->/g, '')
    .match(/<(?:meta|title|style|link|base)\b[^>]*>/g).map(t => t.replace(/&#39;/g, "'"));
  eq(head(html), head(page), 'head');
  hasNot(html, 'extension()');
  const between = (h, a, b) => h.slice(h.indexOf(a), h.indexOf(b));
  eq(between(html, '<header', '</main>'), between(page, '<header', '</main>'), 'body');
});

test('the Export tab says what a copy gives away, and a copy offers no copy of itself', async () => {
  const app = await load(project);
  app.renderExport();
  const card = app.App.els.exportContent.innerHTML;
  has(card, 'id="shareDownloadBtn"');
  has(card, 'SQL queries and M code');
  has(card, 'the member of its security roles');
  const copy = open(copyOf(app));
  copy.renderExport();
  hasNot(copy.App.els.exportContent.innerHTML, 'shareDownloadBtn');
  has(copy.App.els.exportContent.innerHTML, 'exportDownloadBtn');
});

test('a folder dropped on a copy says it is one, and a damaged copy says so', async () => {
  const copy = open(copyOf(await load(project)));
  await copy.handleDrop({ preventDefault() {}, dataTransfer: { items: [], files: [] } });
  has(copy.toasts.join(), 'This is a shared copy of P');
  const bad = loadApp(NAMES, { dom: true, globals: { console: { error() {} } } });
  defined(bad.openSharedCopy, 'openSharedCopy')('{"savedAt":');
  has(bad.toasts.join(), 'damaged');
});

module.exports = tests;
