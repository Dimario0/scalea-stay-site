import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { checkPage, securityHeaders } from './security-headers.mjs';

test('all paths enforce framing and script restrictions in the published header file', () => {
  const headers = readFileSync('dist/_headers', 'utf8');
  assert.match(headers, /^\/\*\n  Content-Security-Policy: frame-ancestors 'none';/);
  assert.match(headers, /\n  X-Frame-Options: DENY\n/);
  assert.match(headers, /script-src-attr 'none';/);
  assert.match(headers, /script-src 'self' /);
  assert.doesNotMatch(headers, /unsafe-|report-only|data:|blob:|\*\./i);
  const hashes = new Set();
  const pages = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html'));
  const production = (process.env.CONTEXT || 'production') === 'production' && !pages.includes('it/eventi-scalea/index.html');
  assert.equal(headers.includes('https://www.googletagmanager.com/gtag/js'), production);
  for (const file of pages) {
    const used = checkPage(readFileSync('dist/' + file, 'utf8'), file);
    for (const hash of used) hashes.add("'sha256-" + hash + "'");
  }
  assert.equal(hashes.size, pages.includes('it/eventi-scalea/index.html') ? 4 : 3);
  assert.deepEqual(new Set(headers.match(/'sha256-[^']+'/g)), hashes);
  for (const lang of ['ru', 'en', 'it', 'de', 'cs', 'pl']) {
    const file = 'dist/' + lang + '/index.html';
    const html = readFileSync(file, 'utf8');
    assert.match(html, /src="\/site-fonts\.js"/);
    assert.ok(checkPage(html, file).size, file);
  }
});

test('only the production consent loader needs the Google script entry', () => {
  const url = 'https://www.googletagmanager.com/gtag/js';
  for (const context of ['deploy-preview', 'branch-deploy', 'dev', 'production']) {
    const policy = securityHeaders(new Set(), context);
    assert.equal(policy.includes(url), context === 'production');
    assert.doesNotMatch(policy.replace(url, ''), /https?:|unsafe-/);
  }
});

test('plain npm run build preserves the production script policy without Netlify variables', () => {
  const hashes = new Set();
  for (const context of [undefined, '']) {
    assert.equal(securityHeaders(hashes, context), securityHeaders(hashes, 'production'));
    assert.equal(securityHeaders(hashes, context, true), securityHeaders(hashes, 'deploy-preview'));
  }
});

test('unapproved code stops the build and JSON data stays inert', () => {
  const data = '<script type="application/ld+json">{"@type":"WebSite"}</script>';
  assert.equal(checkPage(data, 'schema').size, 0);
  for (const html of [
    '<script>window.testMarker = true</script>',
    '<link rel="stylesheet" onload="this.media=\'all\'">',
    '<script src="https://unapproved.invalid/file.js"></script>',
    '<script src="//unapproved.invalid/file.js"></script>',
    '<script src="https://www.googletagmanager.com/gtag/js"></script>',
  ]) assert.throws(() => checkPage(html, 'fixture'), /fixture:/);
});
