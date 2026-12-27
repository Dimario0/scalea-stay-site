// Run after npm run build. Select the expected target independently of the build.
// Chromium enforces the generated response headers. No requests leave this browser.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { chromium } from 'playwright';

const target = process.argv[2];
assert.ok(['production', 'preview'].includes(target), 'Specify production or preview');
const live = target === 'production';
const origin = live ? 'https://scaleastay.com' : 'https://preview.invalid';
const id = 'G-6CLH40VT41';
const tag = 'https://www.googletagmanager.com/gtag/js?id=' + id;
const files = new Set(readdirSync('dist', { recursive: true }));
const [scope, ...lines] = readFileSync('dist/_headers', 'utf8').trim().split('\n');
assert.equal(scope, '/*');
const headers = Object.fromEntries(lines.map(line => {
  const colon = line.indexOf(':');
  return [line.slice(0, colon).trim().toLowerCase(), line.slice(colon + 1).trim()];
}));
assert.equal(headers['content-security-policy'].includes(tag.split('?')[0]), live);

async function checkHome(browser, lang) {
  const context = await browser.newContext({ locale: lang, serviceWorkers: 'block' });
  const errors = [];
  let loads = 0;
  try {
    await context.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.href === tag && request.resourceType() === 'script') {
        loads++;
        // Respond locally so transient Google outages cannot block releases.
        return route.fulfill({ contentType: 'text/javascript', body: 'window.testTagLoaded = true;' });
      }
      if (/(^|\.)(google-analytics|googletagmanager)\.com$/.test(url.hostname)) {
        errors.push('Unexpected analytics request ' + url.hostname + url.pathname);
      }
      if (url.origin === origin && ['document', 'stylesheet', 'script'].includes(request.resourceType())) {
        const file = url.pathname.slice(1) + (url.pathname.endsWith('/') ? 'index.html' : '');
        if (files.has(file)) return route.fulfill({ path: 'dist/' + file, headers });
        errors.push('Missing ' + file);
      }
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    page.on('pageerror', error => errors.push(error.message));
    await page.exposeFunction('recordPolicyViolation', directive => errors.push(directive));
    await page.addInitScript(() => document.addEventListener('securitypolicyviolation',
      e => window.recordPolicyViolation(e.effectiveDirective)));
    const home = origin + '/' + lang + '/';
    await page.goto(home);
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    const click = name => page.locator('#privacy-' + name).click();
    const disabled = async () => {
      assert.ok(await page.evaluate(id => window['ga-disable-' + id] === true &&
        !window.gtag && !window.testTagLoaded && !window.dataLayer?.length, id), lang);
      assert.ok(!(await context.cookies()).some(c => c.name.startsWith('_ga')), lang);
    };
    await page.locator('#privacy-banner[open]').waitFor();
    await disabled();
    assert.equal(loads, 0);
    await click('reject');
    await disabled();
    assert.equal(loads, 0);
    await click('settings');
    await click('accept');
    if (live) await page.waitForFunction(() => window.testTagLoaded === true);
    assert.ok(await page.evaluate(id => window['ga-disable-' + id] === false &&
      localStorage.getItem('scalea_analytics_v1') === 'yes', id), lang);
    assert.equal(loads, live ? 1 : 0);
    const configs = await page.evaluate(() => window.dataLayer.filter(a => a[0] === 'config')
      .map(a => [a[1], a[2]?.send_page_view !== false]));
    assert.deepEqual(configs, [[id, true]]);
    assert.equal(await page.evaluate(() => window.dataLayer.some(a =>
      a[0] === 'event' && a[1] === 'page_view')), false, 'duplicate manual page view');
    await page.locator('#faq button[data-faq-question]').first().click();
    await page.waitForFunction(() => window.dataLayer.some(a => a[1] === 'faq_question_click'));
    assert.equal(await page.evaluate(() => window.dataLayer.some(a => a[1] === 'booking_link_click')), false);
    await context.addCookies([{ name: '_ga', value: 'test', url: origin }]);
    await click('settings');
    await Promise.all([page.waitForEvent('load'), click('reject')]);
    assert.equal(await page.evaluate(() => localStorage.getItem('scalea_analytics_v1')), 'no');
    await disabled();
    assert.equal(loads, live ? 1 : 0);
    assert.deepEqual(errors, [], lang);
    console.log(target, lang, 'consent, script policy, FAQ and withdrawal OK');
  } finally {
    await context.close();
  }
}

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined });
try {
  for (const lang of ['ru', 'en', 'it', 'de', 'cs', 'pl']) await checkHome(browser, lang);
} finally {
  await browser.close();
}
