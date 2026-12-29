import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync, readdirSync } from 'node:fs';
const code = readFileSync('public/conversion-tracking.js', 'utf8');
const legacy = readFileSync('index.html', 'utf8').match(/<!-- ScaleaStay GA4 event tracking[\s\S]*?<script>([\s\S]*?)<\/script>/)[1];
function harness(existingTag = true) {
  const calls = [], listeners = new Map(), scripts = [];
  const window = {
    location: { href: 'https://scaleastay.com/it/', origin: 'https://scaleastay.com', pathname: '/it/' },
    addEventListener() {},
  };
  if (existingTag) window.gtag = (...args) => calls.push(args);
  const document = {
    documentElement: { lang: 'it' },
    head: { appendChild: s => scripts.push(s) },
    createElement: () => ({}),
    querySelectorAll: () => [],
    querySelector: () => null,
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
  };
  const context = vm.createContext({ window, document, URL, setTimeout() {} });
  vm.runInContext(legacy, context);
  vm.runInContext(code, context);
  function activate({ tag = 'a', href, attrs = {}, text = 'Ask for dates', type = 'click', replacedIcon = false, ...event }) {
    const element = {
      href, innerText: text, textContent: text, parentNode: document,
      getAttribute: name => name === 'href' ? href || null : attrs[name] ?? null,
      hasAttribute: name => name in attrs,
      matches(selector) {
        return selector.split(', ').some(part => part === tag || (part === 'a[href]' && tag === 'a' && !!href)
          || ((part === '[data-faq-question]' || part === tag + '[data-faq-question]') && 'data-faq-question' in attrs));
      },
      closest(selector) {
        return this.matches(selector) ? this : null;
      },
    };
    const target = { closest: selector => replacedIcon ? null : element.closest(selector), parentNode: replacedIcon ? null : element };
    const composedPath = () => [target, element, document, window];
    for (const fn of listeners.get(type) || []) fn({ type, target, composedPath, ...event });
  }
  function click(href, attrs = {}) {
    activate({ href, attrs });
  }
  return { window, context, calls, scripts, click, activate };
}
test('existing tag: one WhatsApp event per click, even after repeated initialization', () => {
  const h = harness();
  vm.runInContext(code, h.context);
  h.click('https://wa.me/420774620060?text=private-message', { 'data-analytics-source': 'hero' });
  assert.equal(h.scripts.length, 0);
  assert.equal(h.calls.length, 1);
  assert.equal(h.calls[0][1], 'whatsapp_click');
  assert.equal(h.calls[0][2].source, 'hero');
  assert.equal(h.calls[0][2].tracking_version, '3');
  assert.ok(!JSON.stringify(h.calls).includes('private-message'));
  h.click('https://wa.me/420774620060');
  assert.equal(h.calls.length, 2, 'separate intentional clicks must remain measurable');
});
test('standalone guide without consent neither loads Google nor queues clicks', () => {
  const h = harness(false);
  vm.runInContext(code, h.context);
  h.click('https://api.whatsapp.com/send?phone=420774620060');
  assert.equal(h.scripts.length, 0);
  assert.equal(h.window.dataLayer, undefined);
});
test('all supported WhatsApp hosts are measured once', () => {
  for (const host of ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com']) {
    const h = harness(); h.click(`https://${host}/send`);
    assert.equal(h.calls.filter(x => x[1] === 'whatsapp_click').length, 1);
  }
});
test('lookalike domains and unrelated links are not WhatsApp conversions', () => {
  const h = harness();
  for (const url of ['https://wa.me.evil.example/', 'https://example.com/?whatsapp=yes', '#faq']) h.click(url);
  assert.equal(h.calls.filter(x => x[1] === 'whatsapp_click').length, 0);
});
test('apartment links are measured separately from outbound contact', () => {
  const h = harness();
  h.click('https://scaleastay.com/it/appartamento-scalea-vicino-mare/');
  h.click('https://scaleastay.com/it/#apartments');
  assert.equal(h.calls.filter(x => x[1] === 'apartment_link_click').length, 2);
  assert.equal(h.calls.filter(x => x[1] === 'whatsapp_click').length, 0);
});
test('one existing WhatsApp click carries only a valid season from the rates button', () => {
  const h = harness();
  vm.runInContext(code, h.context);
  const href = 'https://wa.me/420774620060?text=private-message';
  for (const season of ['spring', 'summer', 'autumn', 'winter', 'general', null, 'arbitrary text']) {
    h.click(href, { 'data-analytics-source': 'rates_2027_question', 'data-analytics-season': season });
    const [, name, params] = h.calls.at(-1);
    assert.equal(name, 'whatsapp_click');
    assert.equal(params.source, 'rates_2027_question');
    assert.equal(params.destination, 'whatsapp');
    assert.equal(params.season, !season || season === 'arbitrary text' ? undefined : season);
  }
  h.click(href, { 'data-analytics-source': 'hero', 'data-analytics-season': 'spring' });
  assert.equal(h.calls.at(-1)[2].season, undefined);
  assert.equal(h.calls.length, 8);
  assert.doesNotMatch(JSON.stringify(h.calls), /private-message|arbitrary text/);
});
test('manual telephone handling is not repeated by the legacy listener', () => {
  const h = harness(); h.click('tel:+420774620060', { 'data-analytics-manual': 'true' });
  assert.equal(h.calls.length, 0);
});
test('trailing slash is normalized and static landing source survives', () => {
  const h = harness(); h.window.location.pathname = '/pl';
  h.click('https://wa.me/420774620060', { 'data-source': 'long_stay_landing' });
  assert.equal(h.calls[0][2].page_path, '/pl/');
  assert.equal(h.calls[0][2].source, 'long_stay_landing');
});
test('React components cannot reintroduce manual WhatsApp or overlapping booking counts', () => {
  const files = readdirSync('src/components').filter(f => f.endsWith('.tsx')).map(f => `src/components/${f}`);
  for (const file of [...files, 'src/App.tsx']) {
    assert.doesNotMatch(readFileSync(file, 'utf8'), /trackEvent\(['"](?:whatsapp_click|booking_button_click|booking_link_click|faq_question_click)['"]/, file);
  }
});

test('only activation of a link to this property counts toward booking, once per click', () => {
  const h = harness();
  vm.runInContext(code, h.context);
  const booking = 'https://www.booking.com/hotel/it/scalea-stay-near-the-sea-apartments';
  const airbnb = 'https://www.airbnb.com/rooms/1693246998427623240';
  h.activate({ href: booking + '.it.html?checkin=2027-07-07#availability', text: 'Посмотреть варианты',
    attrs: { 'data-analytics-source': 'property_card' } });
  h.activate({ href: airbnb.replace('.com', '.de') + '?guests=3', type: 'auxclick', button: 1 });
  assert.deepEqual(h.calls.map(call => call[1]), ['booking_link_click', 'booking_link_click']);
  const params = h.calls.map(call => call[2]);
  assert.deepEqual(params.map(p => p.destination), [booking + '.html', airbnb]);
  assert.deepEqual(params.map(p => p.link_url), [booking + '.html', airbnb]);
  assert.deepEqual(params.map(p => p.source), ['property_card', 'booking_link']);
  assert.ok(!JSON.stringify(h.calls).includes('checkin') && !JSON.stringify(h.calls).includes('guests'));
  for (const href of [booking + '-other.html', booking + '.html#tab-reviews', airbnb + '7',
    airbnb + '?modal=PHOTO_TOUR_SCROLLABLE', 'https://www.booking.com/', 'https://www.airbnb.com/help',
    airbnb.replace('.com/', '.com.example/'), '#apartments', '#faq', 'mailto:guest@example.com',
    'https://wa.me/420774620060', 'https://www.google.com/maps/']) {
    h.activate({ href, text: 'Забронировать' });
  }
  for (const event of [{ defaultPrevented: true }, { attrs: { download: '' } },
    { attrs: { 'aria-disabled': 'true' } }, { type: 'auxclick', button: 2 }, { altKey: true }]) {
    h.activate({ href: airbnb, ...event });
  }
  h.activate({ tag: 'button', text: 'Забронировать' });
  assert.equal(h.calls.filter(call => call[1] === 'booking_link_click').length, 2);
  assert.ok(!h.calls.some(call => call[1] === 'booking_button_click'));
});

test('FAQ buttons and question summaries count toggles separately from booking, contact and navigation', () => {
  const h = harness();
  const text = 'Как забронировать апартаменты в Скалее напрямую?';
  h.window.location.pathname = '/ru';
  h.activate({ tag: 'button', attrs: { 'data-faq-question': '' }, text, detail: 0 });
  h.activate({ tag: 'button', attrs: { 'data-faq-question': '' }, text, replacedIcon: true });
  h.activate({ tag: 'summary', attrs: { 'data-faq-question': '' }, text });
  h.activate({ tag: 'summary', text: 'Фотографии' });
  h.activate({ tag: 'button', text });
  h.activate({ tag: 'summary', attrs: { 'data-faq-question': '' }, text, type: 'auxclick', button: 1 });
  assert.deepEqual(h.calls.map(call => call[1]), Array(3).fill('faq_question_click'));
  for (const [, , params] of h.calls) {
    assert.equal(params.page_path, '/ru/');
    assert.equal(params.link_text, text);
    assert.equal(params.source, 'faq');
    assert.equal(params.destination, 'faq_answer');
  }
});


test('an anchor on the commercial page is not an apartment transition, while an incoming guide link is', () => {
  const h = harness();
  const destination = 'https://scaleastay.com/it/appartamento-scalea-vicino-mare/#apartment-stay-inquiry';
  h.window.location.pathname = '/it/appartamento-scalea-vicino-mare';
  h.click(destination);
  assert.equal(h.calls.filter(c => c[1] === 'apartment_link_click').length, 0);
  h.window.location.pathname = '/it/dove-mangiare-scalea/';
  h.click(destination);
  assert.equal(h.calls.filter(c => c[1] === 'apartment_link_click').length, 1);
});

test('language selector owns its event, static locale links are counted once', () => {
  const h = harness();
  h.activate({ tag: 'button', text: 'Italiano IT' });
  h.activate({ tag: 'button', text: 'English EN' });
  h.click('/it/privacy/');
  h.click('https://example.com/en/');
  assert.equal(h.calls.length, 0);
  h.click('/en/');
  assert.deepEqual(h.calls.map(row => row[1]), ['language_switch']);
});
