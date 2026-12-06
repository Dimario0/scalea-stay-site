import test from 'node:test';
import assert from 'node:assert/strict';
import { MONTHLY_RATES, RATE_YEAR, groupMonthlyRates, formatRatePeriod } from '../src/content/seasonalRates.ts';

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
