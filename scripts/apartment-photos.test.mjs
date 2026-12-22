import assert from 'node:assert/strict';
import test from 'node:test';
import { APARTMENT_IMAGES } from '../src/content/apartmentImages.mjs';
import { apartmentPhoto } from '../src/content/apartmentPhotos.ts';
import { expectedPhotos } from './expected-apartment-photos.mjs';

function checkPhotos() {
  assert.deepEqual([...APARTMENT_IMAGES].sort(), Object.keys(expectedPhotos).sort());
  for (const src of APARTMENT_IMAGES) {
    for (const language of ['ru', 'en', 'it', 'de', 'cs', 'pl']) {
      const [caption, alt] = expectedPhotos[src][language];
      assert.deepEqual(apartmentPhoto(src, language), { src, caption, alt }, language + ' ' + src);
    }
  }
}

test('all seven originals keep their exact captions and alt in six languages', checkPhotos);

test('changing the default cover preserves every caption and alt', () => {
  const original = [...APARTMENT_IMAGES];
  try {
    [APARTMENT_IMAGES[0], APARTMENT_IMAGES[4]] = [original[4], original[0]];
    checkPhotos();
  } finally {
    APARTMENT_IMAGES.splice(0, APARTMENT_IMAGES.length, ...original);
  }
});

test('unknown photos keep the supplied fallback', () => {
  for (const src of ['/images/custom.jpg', 'constructor', '__proto__']) {
    assert.deepEqual(apartmentPhoto(src, 'pl', 'Apartament'), {
      src, caption: 'Apartament', alt: 'Apartament',
    });
  }
});
