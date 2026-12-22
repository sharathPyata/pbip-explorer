// Dropping a folder: handleDrop() walks it through the browser's FileSystemEntry API, whose reads
// report failure through an error callback. An entry that can't be read — a path longer than
// Windows allows, a file another program holds open — must be skipped and reported, not leave the
// drop waiting forever with nothing on screen.
'use strict';
const { loadApp, eq, has, defined, suite } = require('./harness');
const { tests, test } = suite();

const NAMES = ['App', 'handleDrop', 'getAllFilesFromEntry'];

/* Fake FileSystemEntry objects, as webkitGetAsEntry() returns them. A file is { content } or
   { fail: true }; a folder is an object of children, or { failList: true } to fail its listing.
   Folders list in batches of two, as readEntries batches (by 100 in Chrome). */
function entry(name, spec) {
  if (spec && (typeof spec.content === 'string' || spec.fail)) {
    return { name, isFile: true, isDirectory: false,
      file: (ok, fail) => setTimeout(() => spec.fail
        ? (fail ? fail(new Error('NotReadableError')) : undefined)
        : ok({ name, text: async () => spec.content }), 0) };
  }
  const kids = spec.failList ? [] : Object.entries(spec).map(([n, s]) => entry(n, s));
  return { name, isFile: false, isDirectory: true,
    createReader: () => {
      let i = 0;
      return { readEntries: (ok, fail) => setTimeout(() => {
        if (spec.failList) return fail ? fail(new Error('EncodingError')) : undefined;
        ok(kids.slice(i, i += 2));
      }, 0) };
    } };
}
const dropEvent = (...entries) => ({ preventDefault() {}, dataTransfer: { items: entries.map(e => ({ webkitGetAsEntry: () => e })) } });

/* Fails the test rather than hanging the run when a drop never settles. */
function settles(promise, what) {
  return Promise.race([promise, new Promise((_, rej) => setTimeout(() => rej(new Error(`${what} never settled`)), 1000))]);
}

const project = {
  'P.SemanticModel': {
    definition: {
      'model.tmdl': { content: 'model Model\n\tculture: en-US\n' },
      tables: {
        'Sales.tmdl': { content: 'table Sales\n\tmeasure Total = SUM(Sales[Amount])\n\tcolumn Amount\n\t\tdataType: double\n' },
        'Locked.tmdl': { fail: true },
      },
    },
    '.pbi': { failList: true },
  },
};

test('every file of a dropped folder is found, across readEntries batches', async () => {
  const app = loadApp(NAMES, { dom: true });
  const walk = { found: 0, skipped: [] };
  const files = await settles(defined(app.getAllFilesFromEntry, 'getAllFilesFromEntry')(entry('Root', {
    a: { content: '1' }, b: { content: '2' }, c: { content: '3' }, sub: { d: { content: '4' }, e: { content: '5' } },
  }), '', walk), 'the walk');
  eq(files.map(f => f._path).sort(), ['Root/a', 'Root/b', 'Root/c', 'Root/sub/d', 'Root/sub/e'], 'paths');
  eq(walk.skipped, [], 'skipped');
});

test("a file or folder that can't be read is skipped and named, not waited on forever", async () => {
  const app = loadApp(NAMES, { dom: true });
  const walk = { found: 0, skipped: [] };
  const files = await settles(app.getAllFilesFromEntry(entry('Proj', project), '', walk), 'the walk');
  eq(files.map(f => f._path).sort(), ['Proj/P.SemanticModel/definition/model.tmdl', 'Proj/P.SemanticModel/definition/tables/Sales.tmdl'], 'paths');
  eq(walk.skipped.sort(), ['Proj/P.SemanticModel/.pbi/', 'Proj/P.SemanticModel/definition/tables/Locked.tmdl'], 'skipped');
});

test('a drop with an unreadable file still loads the project, and says what it skipped', async () => {
  const app = loadApp(NAMES, { dom: true });
  await settles(defined(app.handleDrop, 'handleDrop')(dropEvent(entry('Proj', project))), 'the drop');
  eq(app.App.state.tables.map(t => t.name), ['Sales'], 'tables');
  const warning = app.toasts.find(t => t.startsWith("Couldn't read"));
  if (!warning) throw new Error(`no skipped-files toast in ${JSON.stringify(app.toasts)}`);
  has(warning, '2 files or folders');
  has(app.toasts.join('\n'), 'Loaded 1 tables');
});

test('a drop holding no project says so', async () => {
  const app = loadApp(NAMES, { dom: true });
  await settles(app.handleDrop(dropEvent(entry('Empty', { 'notes.txt': { content: 'hi' } }))), 'the drop');
  has(app.toasts.join('\n'), 'No Power BI project found');
});

test("a repo's .git and node_modules folders aren't walked", async () => {
  const app = loadApp(NAMES, { dom: true });
  const walk = { found: 0, skipped: [] };
  const files = await settles(app.getAllFilesFromEntry(entry('Repo', {
    '.git': { HEAD: { content: 'ref' }, objects: { failList: true } }, node_modules: { x: { content: '' } }, P: { 'a.tmdl': { content: '' } },
  }), '', walk), 'the walk');
  eq([files.map(f => f._path), walk.skipped], [['Repo/P/a.tmdl'], []], 'files');
});

/* The same tree as FileSystemHandle objects, which is how Chrome lets a page opened from disk
   (file://) read a drop; the entry beside it fails every read there. */
function handle(name, spec) {
  if (spec && (typeof spec.content === 'string' || spec.fail)) {
    return { name, kind: 'file', getFile: async () => { if (spec.fail) throw new Error('NotReadableError'); return { name, text: async () => spec.content }; } };
  }
  return { name, kind: 'directory', async* values() {
    if (spec.failList) throw new Error('NotAllowedError');
    for (const [n, s] of Object.entries(spec)) yield handle(n, s);
  } };
}
const diskDrop = (getHandle) => ({ preventDefault() {}, dataTransfer: { items: [
  { webkitGetAsEntry: () => entry('Proj', { failList: true }), getAsFileSystemHandle: getHandle }] } });

test('a folder dropped on a page opened from disk is read through its handle', async () => {
  const app = loadApp(NAMES, { dom: true });
  app.document.location = { protocol: 'file:' };
  await settles(app.handleDrop(diskDrop(async () => handle('Proj', project))), 'the drop');
  eq(app.App.state.tables.map(t => t.name), ['Sales'], 'tables');
  has(app.toasts.join('\n'), "Couldn't read 2 files or folders");
  has(app.toasts.join('\n'), 'Loaded 1 tables');
});

test('a handle the browser refuses falls back to the entry', async () => {
  const app = loadApp(NAMES, { dom: true });
  app.document.location = { protocol: 'file:' };
  await settles(app.handleDrop(diskDrop(async () => { throw new Error('NotAllowedError'); })), 'the drop');
  has(app.toasts.join('\n'), "Couldn't read 1 file or folder in the drop, so it was skipped — first: Proj/");
});

module.exports = tests;
