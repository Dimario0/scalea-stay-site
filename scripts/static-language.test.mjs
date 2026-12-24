import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('only explicit local language links persist a preference, even without analytics', () => {
  const handlers = {}, writes = [], location = new URL('https://scaleastay.com/en/privacy/');
  const localStorage = { setItem: (...args) => writes.push(args) };
  runInNewContext(readFileSync('public/language-preference.js', 'utf8'), {
    location, localStorage,
    document: { addEventListener: (name, fn) => { handlers[name] = fn; } },
  });
  const click = (href, lang, props = {}) => handlers.click({
    target: { closest: () => lang && Object.assign(new URL(href, location), {
      lang, hreflang: lang, hasAttribute: () => false,
    }) }, ...props,
  });
  click('/en/');
  click('/fr/', 'fr');
  click('/it/', 'pl');
  click('https://example.org/it/', 'it');
  click('/pl/', 'pl', {defaultPrevented: true});
  assert.equal(writes.length, 0);
  for (const lang of ['ru', 'en', 'cs', 'de', 'pl', 'it']) {
    click('/' + lang + '/privacy/', lang);
    assert.deepEqual(writes.at(-1), ['scalea_preferred_language', lang]);
  }
  localStorage.setItem = () => { throw Error('disabled'); };
  assert.doesNotThrow(() => click('/cs/', 'cs'));
});
