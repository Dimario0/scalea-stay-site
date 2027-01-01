import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { Script } from 'node:vm';
import { JSDOM, VirtualConsole } from 'jsdom';

// Keep this independent of CONTACT_INFO and the page generators. Only the message may vary.
const owner = 'https://wa.me/420774620060';
const languages = ['cs', 'de', 'en', 'it', 'pl', 'ru'];
const sources = new Set([
  'navigation', 'hero', 'apartment_card', 'rates_2027_question', 'footer', 'ai_concierge',
  'commercial_landing_header', 'commercial_landing_direct', 'apartment_stay_inquiry',
  'guide_header', 'guide_footer', 'long_stay_landing', 'events_preview', 'direct_booking_benefits',
]);

function checkDestination(href, where) {
  // Do not log URLs or message contents. Allow only the site's canonical click-to-chat format.
  assert.ok(href === owner || (href?.startsWith(owner + '?text=') && !/[&#\s]/u.test(href)),
    where + ': expected WhatsApp +420 774 620 060');
}

function checkLinks(document, where) {
  let count = 0;
  for (const link of document.querySelectorAll('a, area')) {
    const href = link.getAttribute('href');
    const source = link.dataset.analyticsSource || link.dataset.source;
    const label = [link.textContent, link.getAttribute('aria-label'), link.title].join(' ');
    if (!sources.has(source) && !link.matches('[data-whatsapp], .stay-inquiry-fallback') &&
        !/whats\s?app|wa\.me/i.test(href || '') && !/whats\s?app/i.test(label)) continue;
    checkDestination(href, where + ' / ' + (source || 'link'));
    count++;
  }
  return count;
}

test('WhatsApp guard rejects a changed recipient, host, missing link or extra parameter', () => {
  const { document } = new JSDOM('<a data-analytics-source="hero">Contact</a>').window;
  const link = document.querySelector('a');
  for (const bad of [null, 'https://wa.me/000000000000', 'https://example.org/', owner + '1',
    'http://wa.me/420774620060', 'https://wa.me.example.org/420774620060', owner + '?text=Hi&phone=0']) {
    if (bad) link.setAttribute('href', bad);
    assert.throws(() => checkLinks(document, 'fixture'), /expected WhatsApp/);
  }
  link.removeAttribute('data-analytics-source');
  assert.throws(() => checkLinks(document, 'fixture'), /expected WhatsApp/);
  link.href = owner + '?text=Dobr%C3%BD%20den%20%26%20grazie';
  assert.equal(checkLinks(document, 'fixture'), 1);
});

const inquiry = new Script(readFileSync('dist/stay-inquiry.js', 'utf8'));
function checkFallback(document, route) {
  for (const form of document.querySelectorAll('form[data-stay-inquiry]')) {
    assert.ok(form.hidden && form.hasAttribute('inert'), route + ': form exposed before initialization');
    const direct = form.closest('section')?.querySelector('a[href^="https://wa.me/"]');
    assert.ok(direct && !direct.closest('form, [hidden], [inert]'), route + ': missing direct fallback');
    checkDestination(direct.getAttribute('href'), route + ' fallback');
  }
}

function checkForms(page, route) {
  const { window } = page;
  const forms = [...window.document.querySelectorAll('form[data-stay-inquiry]')];
  if (!forms.length) return 0;
  assert.ok(window.document.querySelector('script[src="/stay-inquiry.js"]'), route);
  const opened = [];
  window.open = url => { opened.push(url); return null; };
  inquiry.runInContext(page.getInternalVMContext());
  const year = new Date().getFullYear() + 1;
  for (const form of forms) {
    assert.ok(!form.hidden && !form.hasAttribute('inert'), route + ': form unavailable after initialization');
    form.elements.arrival.value = year + '-11-01';
    form.elements.departure.value = year + '-12-01';
    form.elements.guests.value = '2';
    form.querySelector('button[type="submit"]').click();
    assert.equal(opened.length, 1, route + ': one WhatsApp action per form');
    checkDestination(opened.pop(), route + ' / ' + (form.dataset.analyticsSource || 'guide form'));
  }
  return forms.length;
}

async function waitFor(condition, where) {
  for (let i = 0; i < 150; i++) {
    if (condition()) return;
    await delay(20);
  }
  assert.fail(where + ' did not render');
}

async function checkChat(window, route) {
  const dialog = window.document.querySelector('#concierge-chat');
  const input = dialog.querySelector('input[type="text"]');
  const text = 'price https://wa.me/000000000000';
  // Drive the local React reply only. A pasted URL must remain plain text.
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(input, text);
  input.dispatchEvent(new window.Event('input', { bubbles: true }));
  input.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await waitFor(() => dialog.querySelector('a[data-analytics-source="ai_concierge"]'), route + ' chat');
  assert.ok(dialog.textContent.includes(text), route + ': guest text changed');
  assert.equal(dialog.querySelectorAll('a').length, 1, route + ': only the assistant may offer a link');
  checkDestination(dialog.querySelector('a').getAttribute('href'), route + ' chat');
}

const scripts = new Map();
async function renderApp(page, entry, route) {
  // No remote resources or inline scripts. Run only the locally built entry in a fresh DOM.
  assert.match(entry, /^\/assets\/index-[\w-]+\.js$/);
  if (!scripts.has(entry)) scripts.set(entry, new Script(readFileSync('dist' + entry, 'utf8')));
  const { window } = page;
  window.IntersectionObserver = class { observe() {} unobserve() {} disconnect() {} };
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  window.fetch = async () => ({ ok: true, json: async () => ({ daily: { time: [] } }) });
  window.scrollTo = () => {};
  const root = window.document.getElementById('root');
  const previous = root.firstElementChild;
  scripts.get(entry).runInContext(page.getInternalVMContext());
  await waitFor(() => root.firstElementChild && root.firstElementChild !== previous, route);
}

test('WhatsApp destinations in final HTML, mounted React, forms and chat', async () => {
  const files = readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html'));
  const homes = new Set();
  let staticLinks = 0, mountedLinks = 0, forms = 0;
  for (const file of files) {
    const route = '/' + file.replace(/index\.html$/, '');
    const errors = [];
    const virtualConsole = new VirtualConsole().on('jsdomError', e => errors.push(e.message));
    const page = new JSDOM(readFileSync('dist/' + file, 'utf8'), {
      url: 'https://preview.invalid' + route, runScripts: 'outside-only',
      pretendToBeVisual: true, virtualConsole,
    });
    try {
      const { document } = page.window;
      const home = /^\/[a-z]{2}\/$/.test(route);
      const entry = document.querySelector('script[type="module"][src]')?.getAttribute('src');
      const count = checkLinks(document, route + ' HTML');
      checkFallback(document, route + ' HTML');
      staticLinks += count;
      if (home) assert.ok(entry && count >= 4, route + ': missing home links or app');
      if (entry) {
        await renderApp(page, entry, route);
        checkFallback(document, route + ' React');
        const mounted = checkLinks(document, route + ' React');
        assert.ok(mounted >= (home ? 6 : 2), route + ': missing React contact links');
        mountedLinks += mounted;
      }
      if (home) {
        assert.equal(document.querySelectorAll('a[data-analytics-source="navigation"]').length, 2, route);
        await checkChat(page.window, route);
        homes.add(route.split('/')[1]);
      }
      forms += checkForms(page, route);
      assert.deepEqual(errors, [], route + ' failed to render');
    } finally {
      page.window.close();
    }
  }
  assert.deepEqual(homes, new Set(languages));
  assert.ok(forms >= 14, 'Missing inquiry forms');
  console.log('WhatsApp verified', { pages: files.length, staticLinks, mountedLinks, forms, chats: homes.size });
});
