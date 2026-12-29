import React, { Fragment, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Check, ChevronDown, MessageCircle } from 'lucide-react';
import { trackEvent } from '../analytics';
import { translate } from '../content/translations';
import { CONTACT_INFO } from '../constants';
import { MONTHLY_RATES, RATE_YEAR, WINTER_MONTH_RATE, getRatesCopy, groupMonthlyRates, formatRatePeriod } from '../content/seasonalRates';
import {
  SEASONS, SUNSET, bookedIn, formatBookedPeriod, formatMonths, formatPrice, formatSea, formatSeasonMonths,
  getSeasonsCopy, seasonFrom, seasonRows, type Season, type SeasonId,
} from '../content/seasons';
import { NEARBY_PHOTOS } from '../content/nearbyPhotos';
import { getLongStayRoute, type StayLanguage } from '../content/longStayRoutes';
import { getLongStayLanding } from '../content/longStayTranslations';

const CREDITED: Partial<Record<SeasonId, typeof NEARBY_PHOTOS[keyof typeof NEARBY_PHOTOS]>> = {
  summer: NEARBY_PHOTOS.scalea,
  winter: NEARBY_PHOTOS['scalea-winter'],
};

const PHONE = CONTACT_INFO.phone.replace(/^(\d{3})(\d{3})(\d{3})(\d{3})$/, '+$1\u00a0$2\u00a0$3\u00a0$4');

const SeasonalRates: React.FC<{ language: string }> = ({ language }) => {
  const rates = getRatesCopy(language);
  const copy = getSeasonsCopy(language);
  const [open, setOpen] = useState<SeasonId | null>(null);
  const pressed = useRef<{ card: HTMLElement; top: number } | null>(null);

  // When a panel above closes, keep the pressed card where the guest sees it.
  useLayoutEffect(() => {
    if (!pressed.current) return;
    const { card, top } = pressed.current;
    pressed.current = null;
    window.scrollBy(0, card.getBoundingClientRect().top - top);
  }, [open]);

  const toggle = (id: SeasonId, card: HTMLElement) => {
    pressed.current = { card, top: card.getBoundingClientRect().top };
    const next = open === id ? null : id;
    setOpen(next);
    // Only the user's opening action counts. Closing and re-rendering do not.
    if (next) trackEvent('season_open', {
      season: next,
      source: 'rates_2027',
      page_path: window.location.pathname.replace(/\/+$/, '') + '/',
      language,
    });
  };

  // Exactly one WhatsApp button at a time: under the cards, or inside the open season.
  const ask = (
    <a className="rates-contact" href={CONTACT_INFO.whatsappLink(rates.inquiry)} target="_blank" rel="noopener noreferrer"
      data-analytics-source="rates_2027_question" data-analytics-season={open ?? 'general'}>
      {rates.contact}<ArrowRight aria-hidden="true" />
    </a>
  );
  const notBooking = <>{copy.notBooking} <a href="#faq">{translate(language, 'navFaq')}</a></>;

  const booked = (months: readonly number[]) => bookedIn(months).map(period => (
    <p className="season-booked" key={period.from}><span>{copy.booked.replace('{dates}', formatBookedPeriod(period, language))}</span></p>
  ));

  const panel = (season: Season, index: number) => {
    const rows = seasonRows(season);
    const listed = rows.flat();
    const winter = season.id === 'winter' ? getLongStayLanding(language as StayLanguage).offer : null;
    return (
      <div className={`season-panel season-panel-${index}`} id={`season-${season.id}`} role="region" aria-label={copy.seasons[season.id].name}>
        <div className="season-manager">
          <span className="season-manager-icon"><MessageCircle aria-hidden="true" /></span>
          <p className="season-manager-title">{copy.managerTitle}</p>
          <p className="season-manager-text">{copy.managerText}</p>
          {ask}
          <p className="season-phone">{copy.phone} <a href={`tel:+${CONTACT_INFO.phone}`}>{PHONE}</a></p>
          <p className="season-small">{notBooking}</p>
        </div>
        <div className="season-facts">
          <ul className="season-months">
            {rows.map(months => (
              <li key={months[0]}>
                <strong>{formatMonths(months, language)}</strong>
                <span>
                  {copy.sea.replace('{value}', formatSea(months))}
                  {months.length === 1 && SUNSET[months[0]] && `, ${copy.sunset.replace('{time}', SUNSET[months[0]]!)}`}
                </span>
                {booked(months)}
              </li>
            ))}
            {winter && (
              <li>
                <strong>{copy.monthStay}</strong>
                <span>{copy.perMonth.replace('{price}', formatPrice(WINTER_MONTH_RATE, language))}</span>
                {booked(season.months.filter(month => !listed.includes(month)))}
                <p className="season-small">{winter.utilities} <a href={getLongStayRoute(language).path}>{rates.winterNote}</a></p>
              </li>
            )}
          </ul>
          <p className="season-included-title">{winter ? copy.includedNightly : copy.included}</p>
          <ul className="season-included">{copy.includedItems.map(item => <li key={item}><Check aria-hidden="true" />{item}</li>)}</ul>
        </div>
      </div>
    );
  };

  return (
    <section id="prices" aria-labelledby="rates-title" data-rates-year={RATE_YEAR} data-booking-status="closed" className="rates-section scroll-mt-40">
      <div className="rates-inner">
        <p className="rates-eyebrow">{copy.eyebrow} · {RATE_YEAR}</p>
        <h2 id="rates-title">{copy.title}</h2>
        <p className="rates-intro">{copy.intro}</p>

        <div className="seasons">
          {SEASONS.map((season, index) => {
            const isOpen = open === season.id;
            const { name, text } = copy.seasons[season.id];
            const [before, after] = copy.from.split('{price}');
            return (
              <Fragment key={season.id}>
                <button type="button" className={`season-card season-card-${index}`} data-season={season.id} data-season-from={seasonFrom(season)}
                  aria-expanded={isOpen} aria-controls={isOpen ? `season-${season.id}` : undefined} onClick={event => toggle(season.id, event.currentTarget)}>
                  <picture>
                    <source media="(max-width: 1023px)" srcSet={`/images/seasons/${season.id}-wide.webp`} />
                    <img src={`/images/seasons/${season.id}-tall.webp`} width="640" height="994" alt="" loading="lazy" decoding="async" />
                  </picture>
                  <span className="season-from">{before}<b>{formatPrice(seasonFrom(season), language)}</b>{after}</span>
                  <span className="season-text">
                    <span className="season-when">
                      <span>{formatSeasonMonths(season, language)}</span>
                      <span>{copy.sea.replace('{value}', formatSea(season.months))}</span>
                    </span>
                    <span className="season-name">{name}</span>
                    <span className="season-line">{text}</span>
                    <span className="season-more">
                      {isOpen ? copy.close : copy.details}
                      <ChevronDown aria-hidden="true" />
                    </span>
                  </span>
                </button>
                {isOpen && panel(season, index)}
              </Fragment>
            );
          })}
        </div>

        {!open && <div className="season-ask">{ask}<p>{copy.managerNote} {notBooking}</p></div>}

        <details className="rates-all">
          <summary>{copy.allPrices.replace('{year}', String(RATE_YEAR))}<ChevronDown aria-hidden="true" /></summary>
          <table className="rates-table">
            <caption className="sr-only">{rates.month} · {rates.night}</caption>
            <thead><tr><th scope="col">{rates.month}</th><th scope="col">{rates.night}</th></tr></thead>
            <tbody>
              {groupMonthlyRates(MONTHLY_RATES).map(period => (
                <tr key={period.firstMonth} data-rate-month={period.firstMonth} data-rate-month-end={period.lastMonth} data-nightly-rate={period.price}>
                  <th scope="row">{formatRatePeriod(period, language)}</th>
                  <td>{formatPrice(period.price, language)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="season-small">{copy.managerNote}</p>
        </details>

        <p className="rates-sources">
          {copy.sources} {copy.photos}: {SEASONS.filter(({ id }) => CREDITED[id]).map(({ id }, index) => {
            const photo = CREDITED[id]!;
            const { name } = copy.seasons[id];
            return (
              <Fragment key={id}>
                {index > 0 && '; '}{language === 'de' ? name : name.toLocaleLowerCase(language)}, <a href={photo.source} target="_blank" rel="noopener noreferrer">{photo.author}</a>, <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer">{photo.license}</a>
              </Fragment>
            );
          })}.
        </p>
      </div>
    </section>
  );
};

export default SeasonalRates;
