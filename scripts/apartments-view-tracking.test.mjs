import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

const html = readFileSync('index.html', 'utf8');
const legacy = html.match(/<!-- ScaleaStay GA4 event tracking[\s\S]*?<script>([\s\S]*?)<\/script>/)[1];
const headTag = html.match(/<!-- Google tag \(gtag\.js\) -->\s*<script>([\s\S]*?)<\/script>/)[1];

function section(name) {
  return { name, isConnected: true, getBoundingClientRect: () => ({ top: 2000, bottom: 2600, height: 600 }) };
}

// Runs the inline tracking script with the given sections already in the DOM,
// like the static HTML a direct visit receives before React mounts.
function harness(initialNodes = [], { withObserver = true } = {}) {
  const state = { nodes: initialNodes.slice(), selectors: [], observers: [], mutationObservers: [], timers: [], dataLayer: [] };
  class FakeIntersectionObserver {
    constructor(callback) { this.callback = callback; this.targets = new Set(); state.observers.push(this); }
    observe(node) { this.targets.add(node); }
    unobserve(node) { this.targets.delete(node); }
    disconnect() { this.targets.clear(); }
  }
  class FakeMutationObserver {
    constructor(callback) { this.callback = callback; this.active = false; state.mutationObservers.push(this); }
    observe() { this.active = true; }
    disconnect() { this.active = false; }
  }
  const window = {
    location: { href: 'https://scaleastay.com/en/', origin: 'https://scaleastay.com', pathname: '/en/', hostname: 'scaleastay.com' },
    innerHeight: 715,
    addEventListener() {},
    removeEventListener() {},
  };
  window.dataLayer = state.dataLayer;
  window.gtag = (...args) => state.dataLayer.push(args);
  if (withObserver) {
    window.IntersectionObserver = FakeIntersectionObserver;
    window.MutationObserver = FakeMutationObserver;
  }
  const document = {
    documentElement: { lang: 'en', clientHeight: 715 },
    addEventListener() {},
    querySelectorAll(selector) { state.selectors.push(selector); return state.nodes.slice(); },
  };
  const context = vm.createContext({
    window, document, URL, Object,
    IntersectionObserver: window.IntersectionObserver,
    MutationObserver: window.MutationObserver,
    setTimeout: (fn) => { state.timers.push(fn); return state.timers.length; },
  });
  vm.runInContext(legacy, context);
  const flush = () => { while (state.timers.length) state.timers.shift()(); };
  const render = (nodes) => {
    state.nodes.forEach((node) => { if (!nodes.includes(node)) node.isConnected = false; });
    state.nodes = nodes;
    state.mutationObservers.forEach((observer) => observer.active && observer.callback([]));
    flush();
  };
  // Only sections the observer still watches can report intersection, as in a browser.
  const intersect = (node, isIntersecting) => state.observers.forEach((observer) => {
    if (observer.targets.has(node)) observer.callback([{ target: node, isIntersecting }]);
  });
  const watched = (node) => state.observers.some((observer) => observer.targets.has(node));
  const events = (name) => state.dataLayer.filter((entry) => !Array.isArray(entry) && entry.event === name);
  return { state, flush, render, intersect, watched, events };
}

test('direct /en/ visit: React replaces the static section, the rendered one is tracked once', () => {
  const staticSection = section('static');
  const reactSection = section('react');
  const h = harness([staticSection]);
  assert.ok(h.watched(staticSection));

  h.render([reactSection]);
  assert.ok(!h.watched(staticSection), 'detached static section is no longer observed');
  assert.ok(h.watched(reactSection), 'section rendered by React is observed');

  h.intersect(reactSection, false);
  assert.equal(h.events('apartments_section_view').length, 0, 'no event before the section is visible');

  h.intersect(reactSection, true);
  h.intersect(reactSection, false);
  h.intersect(reactSection, true);
  const views = h.events('apartments_section_view');
  assert.equal(views.length, 1, 'one event after leaving and returning');
  assert.equal(views[0].section, 'apartments');
  assert.equal(views[0].page_path, '/en/');
  const legacyViews = h.events('price_section_view');
  assert.equal(legacyViews.length, 1);
  assert.equal(legacyViews[0].section, 'apartments_legacy');
  assert.ok(h.state.mutationObservers.every((observer) => !observer.active), 'DOM watching stops after the event');
});

test('visit through / : a late re-render after route change is still tracked once', () => {
  const first = section('ru-static');
  const second = section('en-render');
  const third = section('en-rerender');
  const h = harness([first]);
  h.render([second]);
  h.render([third]);
  assert.deepEqual([h.watched(first), h.watched(second), h.watched(third)], [false, false, true]);
  h.intersect(third, true);
  h.intersect(third, true);
  assert.equal(h.events('apartments_section_view').length, 1);
});

test('section mounted only by React (no static markup) is picked up', () => {
  const h = harness([]);
  const later = section('late');
  h.render([later]);
  h.intersect(later, true);
  assert.equal(h.events('apartments_section_view').length, 1);
});

test('only the apartments section is matched, not other ids that contain "apartment"', () => {
  harness([]).state.selectors.forEach((selector) => {
    assert.equal(selector, "[data-analytics='apartments-section'], #apartments");
  });
});

test('fallback without IntersectionObserver ignores detached sections', () => {
  const detached = section('detached');
  detached.isConnected = false;
  detached.getBoundingClientRect = () => ({ top: 10, bottom: 600, height: 590 });
  const h = harness([detached], { withObserver: false });
  assert.equal(h.events('apartments_section_view').length, 0);
});

test('test collection: Google tag loads only on scaleastay.com', () => {
  for (const [hostname, loads] of [['scaleastay.com', true], ['www.scaleastay.com', true],
    ['deploy-preview-41--scaleastay.netlify.app', false], ['localhost', false]]) {
    const appended = [];
    const document = { head: { appendChild: (node) => appended.push(node) }, createElement: () => ({}) };
    const window = { location: { hostname }, document, Date };
    window.window = window;
    const context = vm.createContext(window);
    vm.runInContext(headTag, context);
    assert.equal(appended.length, loads ? 1 : 0, hostname);
    assert.equal(window.scaleaAnalyticsTestCollection, !loads, hostname);
    assert.equal(window.dataLayer.length, 2, 'gtag js + config still recorded in dataLayer');
  }
});
