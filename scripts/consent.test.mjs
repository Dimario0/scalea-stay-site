import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { renderPolicy } from './privacy.mjs';

const code = readFileSync('public/consent.js', 'utf8');

function page(hostname, value, blocked = false) {
  const events = {}, loads = [], nodes = {};
  let reloads = 0;
  const localStorage = {
    getItem() { if (blocked) throw Error(); return value; },
    setItem(key, next) { if (blocked) throw Error(); value = next; },
    removeItem() { value = null; },
  };
  const window = { addEventListener(name, fn) { events[name] = fn; } };
  const document = {
    documentElement: { lang: 'ru' }, cookie: '',
    head: { appendChild(script) { loads.push(script.src); } },
    createElement: () => ({ remove() {} }),
    getElementById(id) { return nodes[id] ??= { hidden: true, textContent: '{"ru":{}}',
      showModal() { this.open = true; }, close() { this.open = false; } }; },
    querySelectorAll: () => [],
    dispatchEvent({type}) { events[type] = (events[type] || 0) + 1; },
  };
  const context = vm.createContext({ window, document, localStorage, CustomEvent,
    location: { hostname, pathname: '/ru/', reload: () => reloads++ },
    MutationObserver: class { observe() {} },
  });
  vm.runInContext(code, context);
  return { window, loads, events, localStorage, nodes, reloads: () => reloads,
    click: action => nodes['privacy-' + action].onclick(),
    runAgain: () => vm.runInContext(code, context) };
}

test('only explicit consent on a production host can load GA, once', () => {
  for (const host of ['scaleastay.com', 'www.scaleastay.com', 'localhost', 'scaleastay.com.example', 'preview.netlify.app']) {
    const p = page(host, 'invalid');
    p.window.gtag?.('event', 'before');
    assert.equal(p.loads.length, 0);
    assert.equal(p.window.dataLayer, undefined);
    p.click('reject');
    assert.equal(p.localStorage.getItem(), 'no');
    assert.equal(p.loads.length, 0);
    assert.equal(p.events['scaleastay:analytics-enabled'], undefined);
    p.click('settings');
    p.click('accept');
    p.runAgain();
    p.click('settings');
    p.click('accept');
    assert.equal(p.loads.length, ['scaleastay.com','www.scaleastay.com'].includes(host) ? 1 : 0);
    assert.equal(p.events['scaleastay:analytics-enabled'], 1);
    assert.deepEqual(Array.from(p.window.dataLayer, row => row[0]), ['js','config']);
    p.window.gtag('event','after');
    assert.equal(p.window.dataLayer.length, 3);
    p.click('settings');
    p.click('reject');
    p.window.gtag('event','late');
    assert.equal(p.window.dataLayer.length, 0);
    assert.equal(p.window['ga-disable-G-6CLH40VT41'], true);
    assert.equal(p.reloads(), 1);
    assert.equal(page(host, p.localStorage.getItem()).loads.length, 0);
  }
});
test('blocked storage fails closed', () => {
  const p = page('scaleastay.com', 'yes', true);
  p.click('accept');
  assert.equal(p.loads.length, 0);
  assert.equal(p.window.dataLayer, undefined);
});
test('stored consent, other tabs and cached navigation', () => {
  const p = page('scaleastay.com', 'yes');
  assert.equal(p.loads.length, 1);
  p.events.pageshow({persisted: true});
  assert.equal(p.loads.length, 1);
  p.localStorage.removeItem();
  p.events.storage({key: null});
  assert.equal(p.reloads(), 1);
  assert.equal(p.window['ga-disable-G-6CLH40VT41'], true);
});

const weatherTerms = {
  ru: ['прогноза погоды', 'IP-адрес'],
  en: ['weather forecast', 'IP address'],
  it: ['previsioni del tempo', 'indirizzo IP'],
  de: ['Wettervorhersage', 'IP-Adresse'],
  cs: ['předpovědi počasí', 'IP adresu'],
  pl: ['prognozy pogody', 'adres IP'],
};
for (const [lang, terms] of Object.entries(weatherTerms)) {
  test('Privacy policy discloses Open-Meteo and IP sharing · ' + lang, () => {
    const paragraphs = [...renderPolicy(lang).matchAll(/<p>(.*?)<\/p>/gs)];
    assert.ok(paragraphs.some(([, text]) =>
      ['Open-Meteo', ...terms].every(term => text.includes(term))));
  });
}

for (const lang of ['ru', 'en', 'it', 'de', 'cs', 'pl']) {
  test('Static privacy policy shows the CIN and direct contacts · ' + lang, () => {
    const paragraphs = [...renderPolicy(lang).matchAll(/<p>(.*?)<\/p>/gs)].map(match => match[1]);
    assert.ok(paragraphs.some(text => text.includes('(CIN)') && text.includes('IT078138C2VN4E3MCD')));
    const contact = paragraphs.find(text => text.includes('+420 774 620 060'));
    assert.ok(contact, 'Missing visible phone number');
    assert.ok(contact.includes('<a href="tel:+420774620060">+420 774 620 060</a>'));
    assert.ok(contact.includes('<a href="https://wa.me/420774620060">WhatsApp</a>'));
  });
}
