import assert from 'node:assert/strict';
import test from 'node:test';
import { migrateApartmentImages } from '../src/content/apartmentImages.mjs';

const legacyImages = [
  'https://i.postimg.cc/rmgf10N5/IMG_0338.jpg',
  'https://i.postimg.cc/vBX0rgth/IMG_0349.jpg',
  'https://i.postimg.cc/fL58ctvn/IMG_0329.jpg',
  'https://i.postimg.cc/tTDB3ZNM/IMG_0355.jpg',
  'https://i.postimg.cc/DZ5xrJPr/IMG_0348.jpg',
  'https://i.postimg.cc/j5vMHw4P/IMG_0357.jpg',
  'https://i.postimg.cc/ZRjw8Bx7/IMG_0358.jpg',
];

// Match the historical URLs even if the default gallery is reordered.
const legacyTargets = [
  '/images/scaleastay-living-kitchen.jpg',
  '/images/scaleastay-living-room.jpg',
  '/images/scaleastay-bedroom-ready.jpg',
  '/images/scaleastay-bathroom.jpg',
  '/images/scaleastay-terrace-seating.jpg',
  '/images/scaleastay-bathroom-details.jpg',
  '/images/scaleastay-kitchen-details.jpg',
];

test('saved gallery defaults migrate to the seven local originals', () => {
  assert.deepEqual(migrateApartmentImages(legacyImages), legacyTargets);
});

test('already migrated galleries stay unchanged on subsequent loads', () => {
  const once = migrateApartmentImages(legacyImages);
  assert.deepEqual(migrateApartmentImages(once), once);
});

test('custom photos, order and an extra photo survive without mutating saved data', () => {
  const saved = Object.freeze([
    legacyImages[6], '/images/custom-owner-photo.jpg', legacyImages[0],
    ...legacyImages.slice(1, 6), 'https://example.com/eighth-owner-photo.jpg',
  ]);
  const original = [...saved];
  assert.deepEqual(migrateApartmentImages(saved), [
    legacyTargets[6], '/images/custom-owner-photo.jpg', legacyTargets[0],
    ...legacyTargets.slice(1, 6), 'https://example.com/eighth-owner-photo.jpg',
  ]);
  assert.deepEqual(saved, original);
});

test('only known original URLs migrate', () => {
  const unknown = ['toString', '__proto__', 'https://i.postimg.cc/other/custom.jpg'];
  assert.deepEqual(migrateApartmentImages(unknown), unknown);
});

test('SiteProvider upgrades saved galleries before writing the new site data', async t => {
  const { createServer } = await import('vite');
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({
    configFile: false, envFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => vite.close());
  const { SiteProvider, useSiteData } = await vite.ssrLoadModule('/src/context/SiteContext.tsx');
  const { SITE_DATA_VERSION, APARTMENTS } = await vite.ssrLoadModule('/src/constants.tsx');
  const storage = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  let saved;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true, value: { getItem: key => key === 'scalea_site_data' ? saved : null },
  });
  t.after(() => {
    if (storage) Object.defineProperty(globalThis, 'localStorage', storage);
    else delete globalThis.localStorage;
  });

  function load(version, images, id = '1') {
    saved = JSON.stringify({ version, apartments: [{ id, images, price: 'old' }] });
    let result;
    function ReadData() {
      result = useSiteData().data;
      return null;
    }
    renderToStaticMarkup(createElement(SiteProvider, null, createElement(ReadData)));
    return result;
  }

  const order = [4, 1, 2, 3, 0, 5, 6];
  const old = order.map(i => legacyImages[i]);
  const expected = order.map(i => legacyTargets[i]);
  for (const version of [9, null, undefined, SITE_DATA_VERSION]) {
    const data = load(version, old);
    assert.equal(data.version, SITE_DATA_VERSION);
    assert.deepEqual(data.apartments[0].images, expected, 'version ' + version);
    if (version !== SITE_DATA_VERSION) assert.equal(data.apartments[0].price, APARTMENTS[0].price);
  }
  const custom = expected.with(2, '/images/custom.jpg');
  assert.deepEqual(load(9, custom).apartments[0].images, custom);
  assert.deepEqual(load(9, [null, ...old, ' ', '/images/extra.jpg']).apartments[0].images,
    [...expected, '/images/extra.jpg']);
  assert.deepEqual(load(9, old.slice(0, 2)).apartments[0].images, expected.slice(0, 2));
  assert.deepEqual(load(9, custom, 'other').apartments[0].images, APARTMENTS[0].images);
  for (const invalid of [[], null, 'invalid', [42], [' ']]) {
    assert.deepEqual(load(9, invalid).apartments[0].images, APARTMENTS[0].images);
  }
});
