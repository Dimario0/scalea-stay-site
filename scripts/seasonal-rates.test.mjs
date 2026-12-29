import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MONTHLY_RATES, RATE_YEAR, WINTER_MONTH_RATE, groupMonthlyRates, formatRatePeriod } from '../src/content/seasonalRates.ts';
import {
  BOOKED_PERIODS, SEASONS, SEASON_LANGUAGES, formatBookedPeriod, formatPrice, getSeasonsCopy, seasonFrom, seasonRows,
} from '../src/content/seasons.ts';

test('2027 periods preserve all twelve approved prices and only merge consecutive equal months', () => {
  assert.equal(RATE_YEAR, 2027);
  assert.deepEqual(MONTHLY_RATES, [60,60,60,60,70,85,110,140,95,65,60,60]);
  const periods=groupMonthlyRates(MONTHLY_RATES);
  assert.equal(periods.length, 8);
  assert.deepEqual(periods.flatMap(p=>Array(p.lastMonth-p.firstMonth+1).fill(p.price)), MONTHLY_RATES);
  assert.deepEqual(periods.map(p=>[p.firstMonth,p.lastMonth]), [[1,4],[5,5],[6,6],[7,7],[8,8],[9,9],[10,10],[11,12]]);
});

test('localized range labels use the guest language and the first and last months', () => {
  const periods=groupMonthlyRates(MONTHLY_RATES);
  for (const lang of ['ru','en','it','de','cs','pl']) {
    const fmt=new Intl.DateTimeFormat(lang,{month:'long',timeZone:'UTC'});
    const month=n=>fmt.format(new Date(Date.UTC(RATE_YEAR,n-1,1)));
    assert.equal(formatRatePeriod(periods[0],lang),month(1)+' – '+month(4));
    assert.equal(formatRatePeriod(periods[1],lang),month(5));
    assert.equal(formatRatePeriod(periods.at(-1),lang),month(11)+' – '+month(12));
  }
});

const LANGUAGES = ['ru', 'en', 'it', 'de', 'cs', 'pl'];
const plain = text => text.replace(/[\u00a0\u202f]/g, ' ');

test('four seasons cover every month once and take the lowest price from the price list', () => {
  assert.deepEqual(SEASONS.map(season => season.id), ['spring', 'summer', 'autumn', 'winter']);
  assert.deepEqual(SEASONS.flatMap(season => season.months).sort((a, b) => a - b), [1,2,3,4,5,6,7,8,9,10,11,12]);
  assert.deepEqual(SEASONS.map(seasonFrom), [60, 85, 65, 60]);
  assert.deepEqual(SEASONS.map(seasonRows), [[[4], [5]], [[6], [7], [8]], [[9], [10]], [[11, 12, 3]]]);
});

test('booked periods are valid, in order and shown in every language', () => {
  let previous = `${RATE_YEAR}-01-01`;
  for (const { from, to } of BOOKED_PERIODS) {
    for (const date of [from, to]) assert.equal(new Date(`${date}T00:00:00Z`).toISOString().slice(0, 10), date);
    assert.ok(previous <= from && from <= to, from);
    previous = to;
  }
  const june = { from: '2027-06-04', to: '2027-06-21' };
  assert.deepEqual(LANGUAGES.map(language => plain(formatBookedPeriod(june, language))),
    ['4–21 июня', '4–21 June', '4–21 giugno', '4.–21. Juni', '4.–21. června', '4–21 czerwca']);
  assert.equal(formatBookedPeriod({ from: '2027-01-01', to: '2027-02-28' }, 'ru'), 'Январь – февраль');
  assert.equal(plain(formatBookedPeriod({ from: '2027-07-28', to: '2027-08-03' }, 'en')), '28 July – 3 August');
});

test('season texts are complete in six languages, lead to WhatsApp and promise neither discounts nor free dates', () => {
  assert.deepEqual([...SEASON_LANGUAGES].sort(), [...LANGUAGES].sort());
  const keys = value => (value && typeof value === 'object' ? Object.keys(value).map(key => [key, keys(value[key])]) : null);
  const reference = JSON.stringify(keys(getSeasonsCopy('ru')));
  for (const language of LANGUAGES) {
    const copy = getSeasonsCopy(language);
    assert.equal(JSON.stringify(keys(copy)), reference, language);
    const text = JSON.stringify(copy);
    assert.doesNotMatch(text, /""/, language);
    assert.doesNotMatch(text, /скидк|свободн|discount|available|scont|disponibil|rabatt|frei|slev|voln|rabat|zniżk|woln|dostępn/i, language);
    for (const [key, mark] of [['from', '{price}'], ['perMonth', '{price}'], ['sea', '{value}'], ['sunset', '{time}'], ['booked', '{dates}'], ['allPrices', '{year}']]) {
      assert.equal(copy[key].split(mark).length, 2, `${language} ${key}`);
    }
    assert.match(copy.managerText, /WhatsApp/, language);
    assert.match(plain(formatPrice(60, language)), /^(?:€60|60 €)$/, language);
  }
});

test('the winter month costs the same in the season panel and in the winter terms of all six languages', () => {
  const prices = ['longStayLanding', 'longStayTranslations'].flatMap(file =>
    [...readFileSync(new URL(`../src/content/${file}.ts`, import.meta.url), 'utf8').matchAll(/offer: \{\s+price: '([^']+)'/g)].map(match => match[1]));
  assert.equal(prices.length, 6);
  for (const price of prices) assert.match(price, new RegExp(`(?:^|\\D)${WINTER_MONTH_RATE}(?:\\D|$)`));
});
