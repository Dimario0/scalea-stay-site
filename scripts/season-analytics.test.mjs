import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { StrictMode, createElement } from 'react';
import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';

test('changing, closing and reopening a season attributes only the current rates button', async t => {
  const vite = await createServer({
    configFile: false, envFile: false, server: { middlewareMode: true, hmr: false, watch: null, ws: false },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { default: Rates } = await vite.ssrLoadModule('/src/components/SeasonalRates.tsx');
  const { window } = new JSDOM('<html lang="cs"><body><main></main></body></html>', {
    url: 'https://scaleastay.com/cs?ignored=private', runScripts: 'outside-only',
  });
  const doc = window.document;
  window.scrollBy = () => {};
  globalThis.window = window;
  globalThis.document = doc;
  const root = createRoot(doc.querySelector('main'));
  t.after(async () => {
    root.unmount();
    await new Promise(resolve => setImmediate(resolve));
    window.close();
    delete globalThis.window;
    delete globalThis.document;
  });
  const log = [];
  window.eval(readFileSync('public/conversion-tracking.js', 'utf8'));
  doc.addEventListener('click', e => { if (e.target.closest('a')) e.preventDefault(); });
  const render = () => flushSync(() => root.render(createElement(StrictMode, {}, createElement(Rates, { language: 'cs' }))));
  const toggle = id => flushSync(() => doc.querySelector('[data-season="' + id + '"]').click());
  const ask = () => doc.querySelector('.rates-contact').click();
  render();
  toggle('spring');
  ask();
  toggle('spring');
  window.gtag = (_, event, data) => log.push([event, data]);
  render();
  assert.equal(log.length, 0, 'no replay after consent');
  ask();
  for (const id of ['spring', 'summer', 'autumn', 'winter']) {
    toggle(id);
    render();
    ask();
  }
  toggle('winter');
  ask();
  toggle('winter');
  assert.deepEqual(log.map(([event, data]) => [event, data.season]), [
    ['whatsapp_click', 'general'],
    ...['spring', 'summer', 'autumn', 'winter'].flatMap(id => [['season_open', id], ['whatsapp_click', id]]),
    ['whatsapp_click', 'general'], ['season_open', 'winter'],
  ]);
  for (const [event, params] of log) {
    assert.equal(params.page_path, '/cs/');
    assert.equal(params.language, 'cs');
    assert.equal(params.source, event === 'season_open' ? 'rates_2027' : 'rates_2027_question');
  }
  assert.doesNotMatch(JSON.stringify(log), /private|wa\.me|420774620060/);
});
