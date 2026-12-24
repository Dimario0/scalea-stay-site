import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { rondinellaMenuUrl } from './food-guide-references.mjs';

const read = p => readFileSync('dist' + p + 'index.html', 'utf8');
const languages = ['ru', 'en', 'it', 'de', 'cs', 'pl'];
const listed = [...readFileSync('dist/sitemap.xml', 'utf8').matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(([, url]) => new URL(url).pathname).filter(path => path !== '/');
const paths = [...new Set([...listed, ...languages.map(lang => '/' + lang + '/privacy/')])];

test('the six locales allow zoom and offer explicit language controls on standalone pages', () => {
  const versions = new Set(), staticPages = [];
  for (const path of paths) {
    const html = read(path);
    versions.add(path.split('/')[1]);
    assert.doesNotMatch(html, /<meta name="viewport"[^>]*(maximum-scale|user-scalable)/i, path);
    if (/<a\b[^>]*\shreflang=/.test(html)) {
      staticPages.push(path);
      assert.match(html, /src="\/language-preference.js"/, path);
    }
  }
  assert.deepEqual(versions, new Set(languages));
  assert.ok(staticPages.length >= 24);
});

test('each promotional guide shows the registration code near the offer before JavaScript', () => {
  const guides = listed.filter(p => /^\/(it|pl)\/.+/.test(p) &&
    /id="guide-stay-inquiry"|Scopri l’appartamento|Zobacz apartament/.test(read(p)));
  assert.ok(guides.length >= 10);
  for (const path of guides) {
    const body = read(path).split('<body')[1].replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
    assert.match(body, /CIN: IT078138C2VN4E3MCD/, path);
  }
  for (const p of ['/pl/gdzie-zjesc-scalea/', '/it/dove-mangiare-scalea/']) {
    assert.ok(read(p).includes(rondinellaMenuUrl), p);
  }
});

test('distinct Polish titles, absolute social images and available local files', () => {
  const title = p => read(p).match(/<title>(.+?)<\/title>/)[1];
  assert.notEqual(title('/pl/'), title('/pl/apartament-scalea-blisko-morza/'));
  for (const path of listed) {
    const image = read(path).match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    assert.match(image, /^https:\/\//, path);
    const url = new URL(image);
    if (url.hostname === 'scaleastay.com') assert.ok(existsSync('dist' + url.pathname), path);
  }
});
