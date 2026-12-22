// Bookmark options, one fixture per combination Power BI's bookmark menu offers: Data, Display and
// Current page (options.suppressData / suppressDisplay / suppressActiveSection), All visuals vs
// Selected visuals (applyOnlyToTargetVisuals + targetVisualNames), hidden visuals and groups, nested
// groups, spotlight / focus (display.mode "spotlight" / "maximize"), bookmark groups (bookmarks.json),
// and the same bookmark objects in a legacy report.json. Shapes follow Microsoft's PBIR schemas,
// fabric/item/report/definition/bookmark/2.0.0 and bookmarksMetadata/1.0.0 (microsoft/json-schemas).
'use strict';
const { loadApp, fileList, eq, has, hasNot, defined, suite } = require('./harness');
const X = loadApp(['App', 'parsePbirReport', 'parseLegacyBookmarks', 'parseReport', 'bookmarkState', 'bookmarkEffect',
  'bookmarksOnPage', 'bookmarkCaptures', 'visualRowHtml', 'buildMarkdownExport']);
const { tests, test } = suite();

// ── The report: two pages ─────────────────────────────────────────────────────────────
// Sales: chart and table shown; `detail` hidden by default; a panel group (hidden by default) holding
// a slicer and a nested group with a button. Returns: one card.
const def = 'r.Report/definition', root = `${def}/pages`, pos = { x: 0, y: 0, width: 10, height: 10 };
const vis = (name, type, extra = {}) => ({ name, position: pos, visual: { visualType: type }, ...extra });
const hidden = { singleVisual: { display: { mode: 'hidden' } } }, shown = { singleVisual: {} };
const mode = m => ({ singleVisual: { display: { mode: m } } });

// One bookmark: options as Power BI writes them (absent = on / all visuals), state per page.
const bm = (name, options, activeSection, sections) => ({
  $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmark/2.0.0/schema.json',
  name, displayName: name.replace(/^bm/, ''), ...(options ? { options } : {}),
  explorationState: { version: '1.3', activeSection, sections } });
const salesAll = (over = {}) => ({ visualContainers: { chart: shown, table: shown, detail: shown, slicer: shown, button: shown, ...over.visuals },
  visualContainerGroups: over.groups || { panel: { isHidden: false, children: { inner: { isHidden: false } } } } });

const BOOKMARKS = [
  // Defaults: Data, Display, Current page on; All visuals. Hides the table, shows detail and the panel.
  bm('bmDefaults', null, 'sales', { sales: salesAll({ visuals: { table: hidden } }) }),
  // Selected visuals: only the chart is selected. The table and detail are captured too — Power BI
  // keeps the whole page's state — but outside the selection they're left alone.
  bm('bmSelected', { applyOnlyToTargetVisuals: true, targetVisualNames: ['chart'] }, 'sales',
    { sales: salesAll({ visuals: { chart: hidden, table: hidden, detail: shown } }) }),
  // Selected visuals = the panel group only: its members follow the group.
  bm('bmPanel', { applyOnlyToTargetVisuals: true, targetVisualNames: ['panel'] }, 'sales',
    { sales: salesAll({ groups: { panel: { isHidden: false, children: { inner: { isHidden: true } } } } }) }),
  // Display off: a filter-only bookmark. Captured visibility is ignored.
  bm('bmDataOnly', { suppressDisplay: true }, 'sales', { sales: salesAll({ visuals: { chart: hidden } }) }),
  // Data off: visibility only (the usual show/hide bookmark).
  bm('bmDisplayOnly', { suppressData: true }, 'sales', { sales: salesAll({ visuals: { chart: hidden } }) }),
  // Current page off: applies to whichever page is open, with what it captured for that page.
  bm('bmAnyPage', { suppressActiveSection: true, suppressData: true }, 'sales',
    { sales: salesAll(), returns: { visualContainers: { card: hidden } } }),
  // Spotlight and focus mode on two visuals.
  bm('bmSpotlight', { suppressData: true }, 'sales', { sales: salesAll({ visuals: { chart: mode('spotlight'), table: mode('maximize') } }) }),
  // Made before `detail` existed: nothing captured for it.
  bm('bmOld', null, 'sales', { sales: { visualContainers: { chart: shown, table: shown } } }),
  // Switches to Returns (Current page on), though it also holds Sales state.
  bm('bmReturns', null, 'returns', { returns: { visualContainers: { card: hidden } }, sales: salesAll({ visuals: { chart: hidden } }) }),
];

const pbir = {
  [`${root}/pages.json`]: { pageOrder: ['sales', 'returns'] },
  [`${root}/sales/page.json`]: { name: 'sales', displayName: 'Sales', width: 1280, height: 720 },
  [`${root}/returns/page.json`]: { name: 'returns', displayName: 'Returns', width: 1280, height: 720 },
  [`${root}/sales/visuals/chart/visual.json`]: vis('chart', 'barChart'),
  [`${root}/sales/visuals/table/visual.json`]: vis('table', 'tableEx'),
  [`${root}/sales/visuals/detail/visual.json`]: vis('detail', 'card', { isHidden: true }),
  [`${root}/sales/visuals/panel/visual.json`]: { name: 'panel', position: pos, isHidden: true, visualGroup: { displayName: 'Filter panel' } },
  [`${root}/sales/visuals/inner/visual.json`]: { name: 'inner', position: pos, parentGroupName: 'panel', visualGroup: { displayName: 'Buttons' } },
  [`${root}/sales/visuals/slicer/visual.json`]: vis('slicer', 'slicer', { parentGroupName: 'panel' }),
  [`${root}/sales/visuals/button/visual.json`]: vis('button', 'actionButton', { parentGroupName: 'inner' }),
  [`${root}/returns/visuals/card/visual.json`]: vis('card', 'card'),
  // Bookmark groups: "Views" holds two; bmDataOnly stands alone; the rest aren't listed (file order, last).
  [`${def}/bookmarks/bookmarks.json`]: { $schema: 'https://developer.microsoft.com/json-schemas/fabric/item/report/definition/bookmarksMetadata/1.0.0/schema.json',
    items: [{ name: 'grp1', displayName: 'Views', children: ['bmSelected', 'bmDefaults'] }, { name: 'bmDataOnly' }] },
  ...Object.fromEntries(BOOKMARKS.map(b => [`${def}/bookmarks/${b.name}.bookmark.json`, b])),
};
const toByPath = files => Object.fromEntries(Object.entries(files).map(([k, v]) => [k, { text: async () => JSON.stringify(v) }]));
const load = async () => {
  const r = await X.parsePbirReport(toByPath(pbir), root);
  const byId = Object.fromEntries(r.bookmarks.map(b => [b.id, b]));
  const page = n => r.pages.find(p => p.name === n);
  const groupsById = new Map(page('sales').groups.map(g => [g.id, g]));
  const item = id => page('sales').visuals.find(v => v.id === id) || page('sales').groups.find(g => g.id === id);
  return { r, byId, page, groupsById, item };
};
const effect = (b, it, gb) => { const e = X.bookmarkEffect(b, it, !it.type, gb); return e.state + (e.sets ? '' : ' (unchanged)'); };

// ── Options ───────────────────────────────────────────────────────────────────────────
test('options: Data, Display and Current page read from suppress* (absent = on)', async () => {
  const { byId } = await load();
  const opts = id => [byId[id].data, byId[id].display, byId[id].navigates];
  eq(opts('bmDefaults'), [true, true, true], 'defaults');
  eq(opts('bmDataOnly'), [true, false, true], 'display off');
  eq(opts('bmDisplayOnly'), [false, true, true], 'data off');
  eq(opts('bmAnyPage'), [false, true, false], 'current page off');
  eq(['bmDefaults', 'bmDataOnly', 'bmDisplayOnly', 'bmAnyPage'].map(id => defined(X.bookmarkCaptures, 'bookmarkCaptures')(byId[id])),
    ['data, display, current page', 'data, current page', 'display, current page', 'display'], 'captures');
});

test('options: All visuals vs Selected visuals', async () => {
  const { byId } = await load();
  eq(byId.bmDefaults.targets, null, 'all visuals');
  eq(byId.bmSelected.targets, ['chart'], 'selected visuals');
  // targetVisualNames without applyOnlyToTargetVisuals is still "all visuals"
  const legacyish = { ...BOOKMARKS[0], options: { targetVisualNames: ['chart'] } };
  const one = await X.parsePbirReport(toByPath({ ...pbir, [`${def}/bookmarks/bmDefaults.bookmark.json`]: legacyish }), root);
  eq(one.bookmarks.find(b => b.id === 'bmDefaults').targets, null, 'targets ignored when not applied only to them');
});

// ── What each bookmark does, visual by visual ─────────────────────────────────────────
test('All visuals: hides, shows a visual hidden by default, shows a group hidden by default', async () => {
  const { byId, item, groupsById } = await load();
  const b = byId.bmDefaults;
  eq(['chart', 'table', 'detail', 'panel', 'slicer', 'button'].map(id => effect(b, item(id), groupsById)),
    ['shown', 'hidden', 'shown', 'shown', 'shown', 'shown'], 'preview');
  eq(['chart', 'table', 'detail', 'slicer'].map(id => X.bookmarkState(b, item(id), false, groupsById)),
    ['shown', 'hidden', 'shown', 'shown'], 'export');
});

test('Selected visuals: only the selection changes; the rest keep their saved state', async () => {
  const { byId, item, groupsById } = await load();
  const b = byId.bmSelected;
  eq(['chart', 'table', 'detail', 'slicer'].map(id => effect(b, item(id), groupsById)),
    ['hidden', 'shown (unchanged)', 'hidden (unchanged)', 'via group (unchanged)'], 'preview');
  eq(['chart', 'table', 'detail'].map(id => X.bookmarkState(b, item(id), false, groupsById)), ['hidden', '', ''], 'export');
});

test('Selected visuals = a group: its members, nested group included, follow it', async () => {
  const { byId, item, groupsById } = await load();
  const b = byId.bmPanel;
  eq(['panel', 'inner', 'slicer', 'button', 'chart'].map(id => effect(b, item(id), groupsById)),
    ['shown', 'shown', 'shown', 'shown', 'shown (unchanged)'], 'preview');
  // inner isn't selected, so the "hidden" captured for it doesn't apply: it keeps its saved state
  // (shown), and the button inside it shows with the panel.
  eq(X.bookmarkState(b, item('button'), false, groupsById), '', 'export: the button itself is untouched');
});

test('Display off: nothing changes visibility', async () => {
  const { byId, item, groupsById } = await load();
  eq(['chart', 'detail'].map(id => effect(byId.bmDataOnly, item(id), groupsById)), ['shown (unchanged)', 'hidden (unchanged)'], 'preview');
  eq(X.bookmarkState(byId.bmDataOnly, item('chart'), false, groupsById), '', 'export');
});

test('Data off: visibility still applies', async () => {
  const { byId, item, groupsById } = await load();
  eq(effect(byId.bmDisplayOnly, item('chart'), groupsById), 'hidden', 'chart');
});

test('a visual added after the bookmark was made is left alone', async () => {
  const { byId, item, groupsById } = await load();
  eq(effect(byId.bmOld, item('detail'), groupsById), 'hidden (unchanged)', 'preview');
  eq(X.bookmarkState(byId.bmOld, item('detail'), false, groupsById), '', 'export');
});

test('spotlight and focus mode are kept as modes of a shown visual', async () => {
  const { byId, item, groupsById } = await load();
  const b = byId.bmSpotlight;
  eq(b.modes, { chart: 'spotlight', table: 'focus' }, 'modes');
  eq(b.visuals.chart, 'shown', 'spotlight is shown');
  has(X.visualRowHtml(item('chart'), groupsById, { bookmark: b }), '>Shown in the spotlight</span>');
  has(X.visualRowHtml(item('table'), groupsById, { bookmark: b }), '>Shown full screen</span>');
});

// ── Which page a bookmark shows on ───────────────────────────────────────────────────
test('Current page on: a bookmark belongs to the page it switches to, whatever else it holds', async () => {
  const { r } = await load();
  const on = name => defined(X.bookmarksOnPage, 'bookmarksOnPage')(r.bookmarks, name).map(b => b.id);
  hasNot(on('sales').join(), 'bmReturns');
  eq(on('returns'), ['bmReturns', 'bmAnyPage'], 'returns');
});

test('Current page off: listed on every page it captured, with that page\'s state', async () => {
  const { r, page } = await load();
  const onReturns = X.bookmarksOnPage(r.bookmarks, 'returns').find(b => b.id === 'bmAnyPage');
  eq([onReturns.page, onReturns.capturedOn, onReturns.visuals], ['returns', 'sales', { card: 'hidden' }], 'on returns');
  const card = page('returns').visuals[0];
  eq(X.bookmarkEffect(onReturns, card, false, new Map()).state, 'hidden', 'card hidden there');
  const onSales = X.bookmarksOnPage(r.bookmarks, 'sales').find(b => b.id === 'bmAnyPage');
  eq([onSales.capturedOn, onSales.visuals.chart], [undefined, 'shown'], 'on sales');
});

// ── Bookmark groups ───────────────────────────────────────────────────────────────────
test('bookmark groups: bookmarks.json sets folders and order; unlisted ones follow in file order', async () => {
  const { r } = await load();
  eq(r.bookmarks.slice(0, 3).map(b => [b.id, b.folder]), [['bmSelected', 'Views'], ['bmDefaults', 'Views'], ['bmDataOnly', '']], 'listed');
  eq(r.bookmarks.length, BOOKMARKS.length, 'none dropped');
});

// ── Export ────────────────────────────────────────────────────────────────────────────
const exportOf = (pages, bookmarks) => {
  Object.assign(X.App.state, { projectName: 'T', tables: [], sources: [], relationships: [], modelAnnotations: {}, pages, bookmarks });
  return X.buildMarkdownExport({ pages: true });
};

test('export: options column, spotlight cells, and a Current-page-off bookmark on the page it visits', async () => {
  const { r } = await load();
  const md = exportOf(r.pages, r.bookmarks);
  has(md, '| Selected | `bmSelected` | Views | 1 selected visual | data, display, current page |');
  has(md, '| DataOnly | `bmDataOnly` |  | all visuals | data, current page |');
  has(md, '| AnyPage _(made on Sales)_ | `bmAnyPage` |  | all visuals | display |');   // in Returns' table
  // Sales has 8 bookmarks, so it's one line each
  has(md, 'barChart (`chart`) in spotlight, tableEx (`table`) in focus');
  has(md, '| `card` | card | — |  | shown | hidden | hidden |');                           // Returns: bmReturns, bmAnyPage
  hasNot(md, 'Bookmarks without a matching page');
});

test('export: a Current-page-off bookmark whose own page is gone still shows where it applies', async () => {
  const { r } = await load();
  const pages = r.pages.filter(p => p.name !== 'sales');
  const md = exportOf(pages, r.bookmarks);
  has(md, '| AnyPage _(made on sales)_ | `bmAnyPage` |');
  has(md, '### Bookmarks without a matching page');
  hasNot(md.slice(md.indexOf('### Bookmarks without a matching page')), 'bmAnyPage');
});

// ── Legacy report.json: the same bookmark objects ─────────────────────────────────────
test('legacy: every option reads the same as PBIR, groups as folders', async () => {
  const { r } = await load();
  const vc = cfg => ({ config: JSON.stringify(cfg), x: 0, y: 0, z: 0, width: 10, height: 10 });
  const legacy = JSON.stringify({
    config: JSON.stringify({ bookmarks: [
      { name: 'grp1', displayName: 'Views', children: [BOOKMARKS[1], BOOKMARKS[0]] },
      ...BOOKMARKS.slice(2),
    ] }),
    sections: [
      { name: 'sales', displayName: 'Sales', config: '{}', visualContainers: [vc({ name: 'chart', singleVisual: { visualType: 'barChart' } })] },
      { name: 'returns', displayName: 'Returns', config: '{}', visualContainers: [vc({ name: 'card', singleVisual: { visualType: 'card' } })] },
    ],
  });
  const list = X.parseLegacyBookmarks(legacy);
  const strip = b => JSON.stringify(b);
  const pbirById = Object.fromEntries(r.bookmarks.map(b => [b.id, b]));
  for (const b of list) eq(strip(b), strip(pbirById[b.id]), `${b.id} matches PBIR`);
  eq(list.length, BOOKMARKS.length, 'count');
  eq(X.bookmarksOnPage(list, 'returns').map(b => b.id), ['bmReturns', 'bmAnyPage'], 'returns');
});

// ── Several reports: page names get the report as a prefix ────────────────────────────
test('several reports: a Current-page-off bookmark still finds its other pages', async () => {
  const app = loadApp(['App', 'processFiles', 'pickProject', 'bookmarksOnPage'], { dom: true });
  const model = { 'M.SemanticModel/definition.pbism': { version: '4.0' }, 'M.SemanticModel/definition/model.tmdl': 'model Model\n' };
  const rep = (name) => Object.fromEntries(Object.entries(pbir).map(([k, v]) => [k.replace(/^r\.Report/, `${name}.Report`), v]));
  const files = { ...model, ...rep('A'), ...rep('B'),
    'A.Report/definition.pbir': { version: '4.0', datasetReference: { byPath: { path: '../M.SemanticModel' } } },
    'B.Report/definition.pbir': { version: '4.0', datasetReference: { byPath: { path: '../M.SemanticModel' } } } };
  await app.processFiles(fileList(files));
  await app.pickProject(0);
  const ids = app.bookmarksOnPage(app.App.state.bookmarks, 'B/returns').map(b => [b.id, b.report]);
  eq(ids, [['bmReturns', 'B'], ['bmAnyPage', 'B']], 'B/returns');
});

module.exports = tests;
