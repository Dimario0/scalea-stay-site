import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { Script } from 'node:vm';
import { JSDOM } from 'jsdom';
import { loadEnv } from 'vite';
import { checkPage, securityHeaders } from './security-headers.mjs';

const languages = ['ru', 'en', 'it', 'de', 'cs', 'pl'];
const loader = 'https://www.googletagmanager.com/gtag/js';
const measurement = 'G-6CLH40VT41';

test('all paths enforce framing and script restrictions in the published header file', () => {
  const headers = readFileSync('dist/_headers', 'utf8');
  assert.match(headers, /^\/\*\n  Content-Security-Policy: frame-ancestors 'none';/);
  assert.match(headers, /\n  X-Frame-Options: DENY\n/);
  assert.match(headers, /\n  X-Content-Type-Options: nosniff\n/);
  assert.match(headers, /\n  Permissions-Policy: camera=\(\), microphone=\(\), geolocation=\(\), payment=\(\)\n/);
  assert.match(headers, /\n  Referrer-Policy: strict-origin-when-cross-origin\n/);
  assert.match(headers, /; form-action 'none';/);
  assert.match(headers, /script-src-attr 'none';/);
  assert.match(headers, /script-src 'self' /);
  assert.doesNotMatch(headers, /unsafe-|report-only|data:|blob:|\*\./i);
  const hashes = new Set();
  const pages = readdirSync('dist', { recursive: true }).filter(path => path.endsWith('.html'));
  for (const file of pages) {
    const used = checkPage(readFileSync('dist/' + file, 'utf8'), file);
    for (const hash of used) hashes.add("'sha256-" + hash + "'");
  }
  assert.equal(hashes.size, pages.includes('it/eventi-scalea/index.html') ? 4 : 3);
  assert.deepEqual(new Set(headers.match(/'sha256-[^']+'/g)), hashes);
  for (const lang of languages) {
    const file = 'dist/' + lang + '/index.html';
    const html = readFileSync(file, 'utf8');
    assert.match(html, /src="\/site-fonts\.js"/);
    assert.ok(checkPage(html, file).size, file);
  }
});

// Exercise the actual built controls and consent.js on every build, including builds
// without a browser. Never load a third-party resource or infer the host from a page.
test('built consent controls and final script policy agree on all six homepages', () => {
  const live = process.env.CONTEXT
    ? process.env.CONTEXT === 'production'
    : loadEnv('production', '.', 'VITE_EVENTS_PREVIEW').VITE_EVENTS_PREVIEW !== 'true';
  const base = live ? 'https://scaleastay.com' : 'https://preview.invalid';
  const headers = readFileSync('dist/_headers', 'utf8');
  const sources = headers.match(/; script-src ([^;\n]+)/)[1].split(' ');
  assert.deepEqual(sources.filter(s => !s.startsWith("'sha256-")), live ? ["'self'", loader] : ["'self'"]);
  const consent = new Script(readFileSync('dist/consent.js', 'utf8'));
  for (const lang of languages) {
    const page = new JSDOM(readFileSync('dist/' + lang + '/index.html', 'utf8'), {
      url: base + '/' + lang + '/', runScripts: 'outside-only',
    });
    const { window } = page;
    try {
      const { document } = window;
      // JSDOM lacks native dialog methods. Chromium checks the real modal separately.
      const banner = document.querySelector('dialog#privacy-banner');
      banner.showModal ??= () => { banner.open = true; };
      banner.close ??= () => { banner.open = false; };
      const button = name => document.getElementById('privacy-' + name).click();
      const external = () => [...document.scripts].filter(s => s.src && !s.src.startsWith(base + '/')).map(s => s.src);
      assert.equal(document.documentElement.lang, lang);
      consent.runInContext(page.getInternalVMContext());
      assert.ok(banner.open);
      assert.equal(window.gtag, undefined);
      assert.deepEqual(external(), []);
      button('reject');
      assert.ok(!banner.open);
      assert.equal(window.gtag, undefined);
      assert.deepEqual(external(), []);
      button('settings');
      assert.ok(banner.open);
      button('accept');
      assert.ok(!banner.open);
      assert.deepEqual(external(), live ? [loader + '?id=' + measurement] : []);
      assert.deepEqual(Array.from(window.dataLayer).filter(a => a[0] === 'config').map(a => a[1]), [measurement]);
    } finally {
      window.close();
    }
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
  // The calendar's reviewed script has no bearing on whether a build is public.
  const calendar = new Set(['VEJNO61/98guolACLmjEyeP3aA1Ez902J5wsatNFkPg=']);
  assert.ok(securityHeaders(calendar, undefined).includes(loader));
  assert.ok(securityHeaders(calendar, 'production', true).includes(loader));
  assert.ok(!securityHeaders(hashes, 'deploy-preview').includes(loader));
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
