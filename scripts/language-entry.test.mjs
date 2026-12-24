import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const html = readFileSync('dist/index.html', 'utf8');
const script = html.match(/<script>([\s\S]+?)<\/script>/)?.[1];
const languages = ['cs', 'pl', 'it', 'en', 'de', 'ru'];
const search = '?utm_source=facebook&utm_medium=social&name=C%2B%2B';
const hash = '#apartments';

function open({ tags = ['cs-CZ'], preferred, legacy, denied, path = '/' } = {}) {
  const links = Array.from(html.matchAll(/<a lang="(\w+)" href="([^"]+)"/g), ([, lang, pathname]) => ({
    lang, pathname, href: pathname, addEventListener(name, fn) { this[name] = fn; },
  }));
  const saved = new Map([['scalea_language', legacy], ['scalea_preferred_language', preferred]]);
  const writes = [], destinations = [];
  runInNewContext(script, {
    document: { querySelectorAll: selector => selector === 'nav a[lang]' ? links : [] },
    location: { pathname: path, search, hash, replace: url => destinations.push(url) },
    navigator: { languages: tags, language: tags[0] },
    get localStorage() {
      if (denied) throw new Error('Storage disabled');
      return { getItem: key => saved.get(key), setItem: (key, value) => writes.push([key, value]) };
    },
  });
  return { destinations, links, writes };
}

test('the entry offers all six static home links with scripting off', () => {
  const { links } = open();
  assert.deepEqual(links.map(l => l.lang).sort(), [...languages].sort());
  for (const link of links) assert.equal(link.href, '/' + link.lang + '/');
});

for (const code of languages) {
  test('home language ' + code + ' preserves the query, hash and explicit preference', () => {
    const expected = ['/' + code + '/' + search + hash];
    const automatic = open({ tags: [code.toUpperCase() + '-XX'] });
    assert.deepEqual(automatic.destinations, expected);
    assert.deepEqual(automatic.writes, []);
    assert.deepEqual(open({ preferred: code, tags: ['fr-FR'] }).destinations, expected);
    assert.deepEqual(open({ path: '/' + code + '/', preferred: 'it' }).destinations, []);
  });
}

test('ignore forced legacy ru, retain other legacy choices and support an explicit Russian choice', () => {
  assert.deepEqual(open({ legacy: 'ru' }).destinations, ['/cs/' + search + hash]);
  assert.deepEqual(open({ legacy: 'de' }).destinations, ['/de/' + search + hash]);
  assert.deepEqual(open({ legacy: 'de', preferred: 'ru' }).destinations, ['/ru/' + search + hash]);
});

test('first supported browser language wins if storage fails or is invalid', () => {
  for (const options of [{ denied: true }, { preferred: '//other.example', legacy: 'constructor' }]) {
    const result = open({ tags: ['fr', 'pl-PL', 'en-US'], ...options });
    assert.deepEqual(result.destinations, ['/pl/' + search + hash]);
  }
});

test('unmatched guests can choose any language and retain the original campaign', () => {
  const result = open({ tags: ['fr-FR', 'es'] });
  assert.deepEqual(result.destinations, []);
  for (const link of result.links) assert.equal(link.href, link.pathname + search + hash);
  result.links.find(link => link.lang === 'it').click();
  assert.deepEqual(result.writes, [['scalea_preferred_language', 'it']]);
});
