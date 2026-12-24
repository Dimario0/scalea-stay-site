import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const { outputText } = ts.transpileModule(readFileSync('src/components/LanguageSwitcher.tsx', 'utf8'), {
  fileName: 'LanguageSwitcher.tsx',
  compilerOptions: { jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
});

// Keep the actual button callbacks alive during the dropdown's exit animation.
function menu(language) {
  const events = [], navigations = [], preferences = [];
  const languages = ['ru', 'en', 'de'].map(code => ({ code, displayCode: code }));
  const mocks = {
    react: { useState: () => [true, () => {}], useRef: current => ({ current }), useEffect() {} },
    '../context/LanguageContext': { useLanguage: () => ({
      language, currentLanguage: languages.find(l => l.code === language),
      setLanguage: code => navigations.push(code),
    }) },
    '../languages': { LANGUAGES: languages },
    '../context/storage': { siteStorage: { setItem: (...args) => preferences.push(args) } },
    '../analytics': { trackEvent: (...args) => events.push(args) },
  };
  const component = {};
  new Function('require', 'exports', 'window', 'setTimeout', outputText)(
    id => mocks[id] ?? require(id), component, { location: { pathname: '/' + language + '/' } }, fn => fn(),
  );
  const tree = component.LanguageSwitcher({});
  function buttons(node) {
    if (Array.isArray(node)) return node.flatMap(buttons);
    if (!node?.props) return [];
    return node.type === 'button' ? [node] : buttons(node.props.children);
  }
  const options = buttons(tree);
  return { events, navigations, preferences, click: code => options.find(button => button.key === code).props.onClick() };
}

test('choosing the current locale neither navigates nor records a switch', () => {
  const m = menu('ru');
  m.click('ru');
  assert.deepEqual(m.preferences, [['scalea_preferred_language', 'ru']]);
  assert.deepEqual(m.events, []);
  assert.deepEqual(m.navigations, []);
});

test('rapid activations in one menu cause exactly one transition and event', () => {
  const m = menu('en');
  m.click('de');
  m.click('de');
  m.click('ru');
  assert.deepEqual(m.events, [['language_switch', { from_language: 'en', to_language: 'de', page_path: '/en/' }]]);
  assert.deepEqual(m.navigations, ['de']);
  assert.deepEqual(m.preferences, [['scalea_preferred_language', 'de']]);
});
