import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';

// Render the actual hero with the context of each locale. Expectations are
// independent of both the translations and the component's internal order.
const require = createRequire(import.meta.url);
const { outputText } = ts.transpileModule(readFileSync('src/components/Hero.tsx', 'utf8'), {
  fileName: 'Hero.tsx',
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});
const expected = {
  ru: ['Interspar · 3 мин', 'Вокзал · 7 мин'],
  en: ['Interspar · 3 min', 'Station · 7 min'],
  it: ['Interspar · 3 min', 'Stazione · 7 min'],
  de: ['Interspar · 3 Min.', 'Bahnhof · 7 Min.'],
  cs: ['Interspar · 3 min', 'Nádraží · 7 min'],
  pl: ['Interspar · 3 min', 'Dworzec · 7 min'],
};
for (const [language, labels] of Object.entries(expected)) {
  test('Hero badges · ' + language, () => {
    const mocks = {
      '../context/LanguageContext': { useLanguage: () => ({ language, t: key => key }) },
      '../context/SiteContext': { useSiteData: () => ({ data: { siteImages: {} } }) },
      '../constants': { CONTACT_INFO: { whatsappLink: () => '#' } },
      '../content/apartment': { getApartmentPageLink: () => null },
      '../content/longStay': { getLongStayCopy: () => ({}) },
    };
    const component = {};
    new Function('require', 'exports', outputText)(id => mocks[id] ?? require(id), component);
    const markup = renderToStaticMarkup(createElement(component.default));
    const actual = [...markup.matchAll(/data-hero-fact=""[^>]*><span[^>]*>[^<]*<\/span><span[^>]*>([^<]*)<\/span>/g)];
    assert.deepEqual(actual.map(match => match[1]), labels);
  });
}
