// The page is dropped files it didn't write, some of them from repos on the internet, so a crafted
// project must not run code, send anything out or take the browser down. Three layers: the
// Content-Security-Policy, escaping (also in escaping.test.js), and limits on what's unpacked.
'use strict';
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const { loadApp, fileList, eq, has, hasNot, suite } = require('./harness');
const { tests, test } = suite();

const html = fs.readFileSync(process.env.PBIP_HTML || path.join(__dirname, '..', 'pbip-explorer.html'), 'utf8');
const EVIL = '<img src=x onerror=alert(1)>';

test('the policy allows the page its own two scripts and no request of any kind', () => {
  const m = html.match(/<meta http-equiv="Content-Security-Policy" content="([^"]*)">/);
  if (!m) throw new Error('no Content-Security-Policy');
  const policy = Object.fromEntries(m[1].split(';').map(d => d.trim().split(/\s+/)).map(([name, ...v]) => [name, v.join(' ')]));
  const nonce = (policy['script-src'] || '').match(/^'nonce-([^']+)'$/);
  if (!nonce) throw new Error(`script-src must be a nonce alone, got ${policy['script-src']}`);
  eq([policy['default-src'], policy['connect-src'], policy['base-uri'], policy['form-action']], ["'none'", undefined, "'none'", "'none'"], 'policy');
  eq([policy['img-src'], policy['font-src']], ['data:', 'data:'], 'images and fonts');
  eq((html.match(/^\s*<script\b[^>]*>/gm) || []).map(s => s.trim()), Array(2).fill(`<script nonce="${nonce[1]}">`), 'script tags');
  // It only covers what comes after it.
  if (m.index > html.search(/^<(style|script|title|link)\b/m)) throw new Error('the policy must come first in <head>');
});

test("the page has no inline event handlers, which the policy would block", () => {
  const app = html.slice(html.lastIndexOf('<script'));
  eq([html.slice(0, html.indexOf('<script')), app].flatMap(s => s.match(/<[a-z][^<>]*\son[a-z]+\s*=\s*["'][^"']*/gi) || []), [], 'handlers');
});

test("a column's data type is escaped on the Unused tab (crafted model.bim)", async () => {
  const app = loadApp(['App', 'processFiles', 'renderUnused'], { dom: true });
  await app.processFiles(fileList({ 'X.SemanticModel/model.bim': { model: { tables: [{ name: 'T', columns: [{ name: 'C', dataType: EVIL }] }] } } }));
  app.renderUnused();
  has(app.App.els.unusedContent.innerHTML, '&lt;img src=x');
  hasNot(app.App.els.unusedContent.innerHTML, EVIL);
});

test("a bookmark's targets that aren't a list are ignored, not written to the page (crafted bookmark)", async () => {
  const app = loadApp(['App', 'processFiles', 'renderSinglePageDetail'], { dom: true });
  await app.processFiles(fileList({
    'X.SemanticModel/definition/model.tmdl': 'model Model\n',
    'X.Report/definition.pbir': { datasetReference: { byPath: { path: '../X.SemanticModel' } } },
    'X.Report/definition/pages/pages.json': { pageOrder: ['p1'] },
    'X.Report/definition/pages/p1/page.json': { name: 'p1', displayName: 'P' },
    'X.Report/definition/bookmarks/b.bookmark.json': { name: 'b', displayName: 'b', options: { applyOnlyToTargetVisuals: true, targetVisualNames: { length: EVIL } },
      explorationState: { activeSection: 'p1', sections: { p1: {} } } },
  }));
  Object.assign(app.App.state, { activePage: 'p1', pageBookmark: { p1: 0 } });
  const root = app.element();
  app.renderSinglePageDetail(root);
  has(root.innerHTML, 'pageBookmarkSelect');
  hasNot(root.innerHTML, EVIL);
});

test('inline data that unpacks to far more than it takes up is refused, and ordinary data still opens', async () => {
  const app = loadApp(['decompressInlineData'], { globals: { atob, Blob, DecompressionStream, TextDecoder, Uint8Array } });
  const pack = text => ({ base64: zlib.deflateRawSync(text).toString('base64'), algorithm: 'deflate-raw', columns: ['Name', 'Value'] });
  eq((await app.decompressInlineData(pack(JSON.stringify([['a', '1']])))).rows, [{ Name: 'a', Value: '1' }], 'rows');
  const bomb = pack(Buffer.alloc(80 * 1024 * 1024, ' '));
  if (bomb.base64.length > 200000) throw new Error('the test data should be small');
  has((await app.decompressInlineData(bomb)).error, 'unpacks to more than 64 MB');
});

module.exports = tests;
