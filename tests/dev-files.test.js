// The semantic model folder's developer files: saved DAX query view and TMDL view tabs (in the order
// their .pbi settings give), the Copilot "prep data for AI" folder, unapplied Power Query changes and
// the .platform file. Layout from Microsoft's "Power BI Desktop project semantic model folder" page.
'use strict';
const { loadApp, fileList, words, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'renderOverview', 'buildMarkdownExport', 'renderExport', 'applyExportPreset', 'usageStatus'];
const col = (name) => [`\tcolumn ${name}`, '\t\tdataType: string', `\t\tsourceColumn: ${name}`];
const project = (extra = {}) => ({
  'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'P.SemanticModel/definition/tables/Sales.tmdl': ['table Sales', ...col('Region')].join('\n'),
  'P.SemanticModel/DAXQueries/Query 1.dax': 'EVALUATE TOPN(10, Sales)\r\n',
  'P.SemanticModel/DAXQueries/Totals by region.dax': 'DEFINE MEASURE Sales[n] = COUNTROWS(Sales)\nEVALUATE SUMMARIZECOLUMNS(Sales[Region], "n", [n])',
  'P.SemanticModel/.pbi/daxQueries.json': { version: '1.0.0', tabOrder: ['Totals by region', 'Query 1'], defaultTab: 'Query 1' },
  'P.SemanticModel/TMDLScripts/Script 1.tmdl': 'createOrReplace\n\ttable Sales',
  'P.SemanticModel/Copilot/Instructions/instructions.md': 'Fiscal year starts in July.\nUse Sales[Region] for "territory".',
  'P.SemanticModel/Copilot/Instructions/version.json': { version: '1.0.0' },
  'P.SemanticModel/Copilot/VerifiedAnswers/definitions/a1/definition.json': {},
  'P.SemanticModel/Copilot/VerifiedAnswers/definitions/a2/definition.json': {},
  'P.SemanticModel/Copilot/examplePrompts.json': { examplePrompts: [{ prompt: 'Sales by region' }, 'Top products'] },
  'P.SemanticModel/Copilot/schema.json': {},
  'P.SemanticModel/.pbi/unappliedChanges.json': {},
  'P.SemanticModel/.platform': { metadata: { type: 'SemanticModel', displayName: 'Sales Model' }, config: { version: '2.0', logicalId: 'a1b2c3d4-0000-0000-0000-000000000000' } },
  ...extra,
});

async function load(files) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}

test('DAX queries and TMDL scripts are read in tab order, and the Copilot folder loosely', async () => {
  const app = await load(project());
  const dev = app.App.state.devFiles;
  eq(dev.daxQueries.map(q => q.name), ['Totals by region', 'Query 1'], 'tab order');
  eq(dev.daxQueries[1].text, 'EVALUATE TOPN(10, Sales)', 'query text');
  eq(dev.tmdlScripts, [{ name: 'Script 1', text: 'createOrReplace\n\ttable Sales' }], 'scripts');
  eq([dev.copilot.instructions, dev.copilot.verifiedAnswers, dev.copilot.examplePrompts, dev.copilot.hasSchema],
    ['Fiscal year starts in July.\nUse Sales[Region] for "territory".', 2, ['Sales by region', 'Top products'], true], 'copilot');
  eq([dev.unappliedChanges, dev.platform.displayName, dev.platform.logicalId], [true, 'Sales Model', 'a1b2c3d4-0000-0000-0000-000000000000'], 'pbi');
});

test("a project without them has none, and a DAX query's measures don't count as model usage", async () => {
  const app = await load({
    'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
    'P.SemanticModel/definition/tables/Sales.tmdl': ['table Sales', ...col('Region')].join('\n'),
  });
  const dev = app.App.state.devFiles;
  eq([dev.daxQueries.length, dev.tmdlScripts.length, dev.copilot, dev.unappliedChanges, dev.platform], [0, 0, null, false, null], 'empty');
  app.renderOverview();
  hasNot(app.App.els.overviewContent.innerHTML, 'Developer files');
  // Sales[Region] is named only by a saved DAX query: still unused.
  eq((await load(project())).usageStatus('Sales.Region'), 'unused', 'usage');
});

test('the Summary: the unapplied-changes warning, the Fabric item, and the Developer files section', async () => {
  const app = await load(project());
  app.renderOverview();
  const html = app.App.els.overviewContent.innerHTML, text = words(html);
  has(text, 'Power Query changes are waiting. Someone chose "Apply later" (.pbi/unappliedChanges.json)');
  has(text, 'Fabric item Sales Model (SemanticModel, ID ');
  has(html, '<h2>Developer files</h2>');
  has(text, 'Saved DAX queries (2) Totals by region DEFINE MEASURE');
  has(html, '<summary>Totals by region</summary>');
  has(text, 'TMDL scripts (1) Script 1');
  has(text, 'Verified answers 2');
  has(text, 'Example prompts Sales by region Top products');
  has(text, 'Fiscal year starts in July.');
});

test('the export: a Developer files section with its own toggle, left out of the schema preset', async () => {
  const app = await load(project());
  const o = app.App.state.exportOpts;
  const md = app.buildMarkdownExport(o);
  has(md, '## Developer files\n\n_Power Query has unapplied changes');
  has(md, '### DAX query: Totals by region\n\n```dax\nDEFINE MEASURE');
  has(md, '### TMDL script: Script 1');
  has(md, '**AI instructions:**\n\n```markdown\nFiscal year starts in July.');
  hasNot(app.buildMarkdownExport({ ...o, devFiles: false }), '## Developer files');
  app.applyExportPreset('schema');
  eq(o.devFiles, false, 'schema preset');
});

test('query names and Copilot text from the files render as text', async () => {
  const app = await load(project({
    'P.SemanticModel/DAXQueries/<img src=x onerror=alert(1)>.dax': 'EVALUATE {1}',
    'P.SemanticModel/Copilot/Instructions/instructions.md': '<script>alert(1)</script>',
  }));
  app.renderOverview();
  const html = app.App.els.overviewContent.innerHTML;
  hasNot(html, '<img src=x');
  hasNot(html, '<script>');
  has(html, '&lt;script&gt;alert(1)&lt;/script&gt;');
});

test('text that holds a Markdown code fence is exported inside a longer one', async () => {
  const app = await load(project({ 'P.SemanticModel/TMDLScripts/Script 1.tmdl': 'createOrReplace\n\tmeasure A = ```\n\t\t1\n\t\t```' }));
  const md = app.buildMarkdownExport(app.App.state.exportOpts);
  has(md, '\n````tmdl\ncreateOrReplace\n\tmeasure A = ```\n\t\t1\n\t\t```\n````\n');
});

test('the export preview of a huge model is cut short; the export itself is not', async () => {
  const app = await load(project({ 'P.SemanticModel/DAXQueries/Huge.dax': `EVALUATE {"${'x'.repeat(300000)}"}` }));
  const box = app.element();
  app.document.getElementById = id => (id === 'exportPreview' ? box : null);
  app.renderExport();
  eq(box.value.length, 200000, 'preview length');
  has(app.App.els.exportContent.innerHTML, 'The preview stops after');
  if (app.buildMarkdownExport(app.App.state.exportOpts).length < 300000) throw new Error('the export was cut too');
});

module.exports = tests;
