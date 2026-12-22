// Object-level security, role members and translations — the TMDL and model.bim shapes from
// Microsoft's TMDL reference (role members, cultures/pt-PT) and the TOM ColumnPermission /
// TablePermission objects. Shown on the tables' pages, in the Summary, the look-up and the export.
'use strict';
const { loadApp, fileList, words, tablePage, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'processFiles', 'parseRoleTmdl', 'parseCultureTmdl', 'parseTmslModel', 'renderTables',
  'renderOverview', 'buildMarkdownExport', 'runGlobalSearch', 'roleHides'];

const col = (name) => [`\tcolumn ${name}`, '\t\tdataType: string', `\t\tsourceColumn: ${name}`];
const ROLE = [
  "role 'Store Managers'", '\tmodelPermission: read', '',
  "\ttablePermission Store = 'Store'[Store Code] IN {\"1\",\"2\"}", '',
  '\t\tcolumnPermission Margin = none', '',
  '\ttablePermission Payroll', '\t\tmetadataPermission: none', '',
  "\tmember 'user1@company.com'", "\tmember 'group@domain.com' = group", '\tmember user1FromCustomProvider',
  '\t\tidentityProvider = customProviderName', '',
  '\tannotation PBI_Id = 1',
].join('\n');
const CULTURE = [
  'culture pt-PT', '\ttranslations', '\t\tmodel Model', '\t\t\tcaption: Modelo',
  '\t\t\ttable Store', '\t\t\t\tcaption: Loja', '\t\t\t\tcolumn Margin', '\t\t\t\t\tcaption: Margem',
  "\t\t\t\tmeasure 'Sales Amount'", '\t\t\t\t\tcaption: Total de Vendas', '\t\t\t\t\tdisplayFolder: Métricas Base',
  '\t\t\t\tcolumn City', '\t\t\t\t\tdescription: Cidade da loja', '',
  '\tlinguisticMetadata =', '\t\t\t{', '\t\t\t  "Version": "1.0.0",', '\t\t\t  "table Store": {}', '\t\t\t}',
  '\t\tcontentType: json',
].join('\n');
const project = (extra = {}) => ({
  'P.SemanticModel/definition/model.tmdl': 'model Model\n\tculture: en-US\n',
  'P.SemanticModel/definition/tables/Store.tmdl': ['table Store', ...col('City'), ...col('Margin'),
    "\tmeasure 'Sales Amount' = 1"].join('\n'),
  'P.SemanticModel/definition/tables/Payroll.tmdl': ['table Payroll', ...col('Salary')].join('\n'),
  'P.SemanticModel/definition/roles/Store Managers.tmdl': ROLE,
  'P.SemanticModel/definition/cultures/pt-PT.tmdl': CULTURE,
  ...extra,
});

async function load(files) {
  const app = loadApp(NAMES, { dom: true });
  await app.processFiles(fileList(files));
  return app;
}

test('a role file: its row filter, the objects it hides, and its members', () => {
  const app = loadApp(NAMES);
  const r = app.parseRoleTmdl(ROLE);
  eq(r.tablePermissions, [
    { table: 'Store', dax: '\'Store\'[Store Code] IN {"1","2"}', metadataPermission: '', columnPermissions: [{ column: 'Margin', permission: 'none' }] },
    { table: 'Payroll', dax: '', metadataPermission: 'none', columnPermissions: [] },
  ], 'table permissions');
  eq(r.members, [{ name: 'user1@company.com', kind: '' }, { name: 'group@domain.com', kind: 'group' },
    { name: 'user1FromCustomProvider', kind: 'customProviderName' }], 'members');
  eq(app.roleHides(r), [{ table: 'Store', column: 'Margin' }, { table: 'Payroll', column: '' }], 'hides');
});

test('an indented filter body still ends before the column permissions under it', () => {
  const app = loadApp(NAMES);
  const r = app.parseRoleTmdl(['role R', '\ttablePermission Store =', '\t\t\tVAR c = 1', '\t\t\tRETURN [City] = c',
    '\t\tcolumnPermission City = none'].join('\n'));
  eq(r.tablePermissions, [{ table: 'Store', dax: 'VAR c = 1\nRETURN [City] = c', metadataPermission: '',
    columnPermissions: [{ column: 'City', permission: 'none' }] }], 'permission');
});

test('a culture file: captions, folders and descriptions by object; Q&A synonyms skipped', () => {
  const app = loadApp(NAMES);
  const c = app.parseCultureTmdl(CULTURE);
  eq(c.name, 'pt-PT', 'name');
  eq(c.translations.map(x => [x.kind, x.table, x.name, x.caption, x.displayFolder, x.description]), [
    ['model', '', 'Model', 'Modelo', '', ''],
    ['table', 'Store', 'Store', 'Loja', '', ''],
    ['column', 'Store', 'Margin', 'Margem', '', ''],
    ['measure', 'Store', 'Sales Amount', 'Total de Vendas', 'Métricas Base', ''],
    ['column', 'Store', 'City', '', '', 'Cidade da loja'],
  ], 'translations');
  // Microsoft's own example is indented with single spaces: it reads the same.
  const spaced = app.parseCultureTmdl(CULTURE.replace(/\t/g, ' '));
  eq(spaced.translations.length, 5, 'space-indented');
});

test('model.bim: column and table permissions, members and cultures, to the same shapes', () => {
  const app = loadApp(NAMES);
  const { roles, cultures } = app.parseTmslModel({ model: {
    roles: [{ name: 'R', modelPermission: 'read', members: [{ memberName: 'a@b.com', identityProvider: 'AzureAD' }],
      tablePermissions: [{ name: 'Payroll', metadataPermission: 'none' },
        { name: 'Store', filterExpression: '[City] = "X"', columnPermissions: [{ name: 'Margin', metadataPermission: 'none' }] }] }],
    cultures: [{ name: 'fr-FR', translations: { model: { name: 'Model', tables: [{ name: 'Store', translatedCaption: 'Magasin',
      columns: [{ name: 'City', translatedCaption: 'Ville' }], hierarchies: [{ name: 'Geo', translatedCaption: 'Géo',
        levels: [{ name: 'City', translatedCaption: 'Ville' }] }] }] } } }],
  } });
  eq(roles[0].members, [{ name: 'a@b.com', kind: 'AzureAD' }], 'members');
  eq(app.roleHides(roles[0]), [{ table: 'Payroll', column: '' }, { table: 'Store', column: 'Margin' }], 'hides');
  eq(cultures[0].translations.map(x => [x.kind, x.table, x.name, x.caption]), [
    ['table', 'Store', 'Store', 'Magasin'], ['column', 'Store', 'City', 'Ville'],
    ['hierarchy', 'Store', 'Geo', 'Géo'], ['level', 'Store', 'Geo / City', 'Ville'],
  ], 'cultures');
});

test('a table\'s page: secured columns, a hidden table, and the translations block', async () => {
  const app = await load(project());
  const store = tablePage(app, 'Store');
  const text = words(store);
  has(text, "Margin Can't be seen by Store Managers");
  has(text, "What some roles can't see For people in these roles");
  has(text, 'Translated into pt-PT');
  has(text, 'Translations Name pt-PT Store Table Loja');
  has(text, 'Sales Amount Measure Total de Vendas Folder: Métricas Base');
  has(text, 'Cidade da loja');
  has(text, 'Rows limited by Store Managers');
  const payroll = tablePage(app, 'Payroll');
  has(words(payroll), 'Hidden from Store Managers');
  has(words(payroll), 'Hidden From The whole table Store Managers');
  hasNot(payroll, 'Who sees which rows');   // hiding a table isn't a row filter
  hasNot(payroll, 'Translations');
});

test('the Summary: what each role filters and hides, its members, and each culture', async () => {
  const app = await load(project());
  app.renderOverview();
  const text = words(app.App.els.overviewContent.innerHTML);
  has(text, 'Store Managers (limits the rows of Store, hides 2 tables or columns, has 3 members).');
  has(text, 'Translations pt-PT (5 names).');
});

test('the look-up finds a translated caption and an OLS-only role', async () => {
  const app = await load(project({
    'P.SemanticModel/definition/roles/Auditors.tmdl': 'role Auditors\n\ttablePermission Payroll\n\t\tmetadataPermission: none\n',
  }));
  app.App.state.searchTerm = 'margem';
  app.runGlobalSearch();
  has(words(app.App.els.searchPanel.innerHTML), 'Margem pt-PT for the column Store[Margin]');
  app.App.state.searchTerm = 'auditors';
  app.runGlobalSearch();
  has(words(app.App.els.searchPanel.innerHTML), 'Auditors Security role, hides Payroll');
});

test('the export: members and hidden objects per role, and a Translations section with its own toggle', async () => {
  const app = await load(project());
  const o = app.App.state.exportOpts;
  const md = app.buildMarkdownExport(o);
  has(md, '- **Members:** user1@company.com, group@domain.com (group), user1FromCustomProvider (customProviderName)');
  has(md, '- **Hides (object-level security):** Store[Margin], table Payroll');
  has(md, '| Translations | pt-PT |');
  has(md, '## Translations\n\n### pt-PT\n\n| Object | Caption | Display folder | Description |');
  has(md, '| measure Store[Sales Amount] | Total de Vendas | Métricas Base |  |');
  hasNot(app.buildMarkdownExport({ ...o, translations: false }), '## Translations');
});

test('translations and member names from the files render as text', async () => {
  const app = await load(project({
    'P.SemanticModel/definition/cultures/xx.tmdl': 'culture xx\n\ttranslations\n\t\tmodel Model\n\t\t\ttable Store\n\t\t\t\tcaption: <img src=x onerror=alert(1)>\n',
  }));
  app.renderOverview();
  const views = { tables: tablePage(app, 'Store'), overview: app.App.els.overviewContent.innerHTML };
  for (const [view, html] of Object.entries(views)) if (html.includes('<img src=x')) throw new Error(`${view}: unescaped`);
  has(views.tables, '&lt;img src=x onerror=alert(1)&gt;');
});

test("a hierarchy's translated name is shown with the table's other translations", async () => {
  const app = await load({
    'P.SemanticModel/definition/model.tmdl': 'model Model\n',
    'P.SemanticModel/definition/tables/Date.tmdl': ['table Date', ...col('Year'), '', '\thierarchy Calendar', '\t\tlevel Year', '\t\t\tcolumn: Year'].join('\n'),
    'P.SemanticModel/definition/cultures/fr-FR.tmdl': ['culture fr-FR', '\ttranslations', '\t\tmodel Model', '\t\t\ttable Date',
      '\t\t\t\thierarchy Calendar', '\t\t\t\t\tcaption: Calendrier'].join('\n'),
  });
  has(tablePage(app, 'Date'), 'Calendrier');
});

module.exports = tests;
