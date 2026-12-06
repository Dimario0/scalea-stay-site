import React from 'react';
import { translate } from '../content/translations';
import { CONTACT_INFO } from '../constants';
import { getLongStayCopy } from '../content/longStay';
import { MONTHLY_RATES, RATE_YEAR, getRatesCopy, groupMonthlyRates, formatRatePeriod } from '../content/seasonalRates';
import { getLongStayRoute } from '../content/longStayRoutes';

const SeasonalRates: React.FC<{ language: string }> = ({ language }) => {
  const copy = getRatesCopy(language);
  const periods = groupMonthlyRates(MONTHLY_RATES);

  return (
    <section id="prices" aria-labelledby="rates-title" data-rates-year={RATE_YEAR} data-booking-status="closed" className="rates-section scroll-mt-40">
      <div className="rates-inner">
        <p className="rates-eyebrow">ScaleaStay · {RATE_YEAR}</p>
        <h2 id="rates-title">{copy.title}</h2>
        <p className="rates-intro">{copy.intro}</p>
        <div className="rates-status" role="note">
          <strong>{copy.closedTitle}</strong>
          <p>{copy.closedText}</p>
        </div>
        <table className="rates-table">
          <caption className="sr-only">{copy.month} · {copy.night}</caption>
          <thead><tr><th scope="col">{copy.month}</th><th scope="col">{copy.night}</th></tr></thead>
          <tbody>
            {periods.map(period => (
              <tr key={period.firstMonth} data-rate-month={period.firstMonth} data-rate-month-end={period.lastMonth} data-nightly-rate={period.price}>
                <th scope="row">{formatRatePeriod(period, language)}</th>
                <td>€{period.price}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <a className="rates-contact" href={CONTACT_INFO.whatsappLink(getLongStayCopy(language).inquiry)} target="_blank" rel="noopener noreferrer" data-analytics-source="rates_2027_question">{copy.contact} <span aria-hidden="true">→</span></a>
        <p className="rates-winter"><a href={getLongStayRoute(language).path}>{copy.winterNote} →</a> · <a href="#faq">{translate(language, "navFaq")} →</a></p>
      </div>
    </section>
  );
};

export default SeasonalRates;
