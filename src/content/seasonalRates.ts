export const RATE_YEAR = 2027;

export const MONTHLY_RATES = [60, 60, 60, 60, 70, 85, 110, 140, 95, 65, 60, 60] as const;

// November to March, for at least one month; utilities are paid separately.
export const WINTER_MONTH_RATE = 450;

export type RatePeriod = { firstMonth: number; lastMonth: number; price: number };

// Merge consecutive months only; the source array remains the authority for prices.
export function groupMonthlyRates(rates: readonly number[]): RatePeriod[] {
  const periods: RatePeriod[] = [];
  rates.forEach((price, index) => {
    const month = index + 1;
    const previous = periods[periods.length - 1];
    if (previous && previous.price === price) {
      previous.lastMonth = month;
    } else {
      periods.push({ firstMonth: month, lastMonth: month, price });
    }
  });
  return periods;
}

export function formatRatePeriod(period: RatePeriod, language: string, year = RATE_YEAR): string {
  const months = new Intl.DateTimeFormat(language, { month: 'long', timeZone: 'UTC' });
  const monthName = (month: number) => months.format(new Date(Date.UTC(year, month - 1, 1)));
  return period.firstMonth === period.lastMonth
    ? monthName(period.firstMonth)
    : `${monthName(period.firstMonth)} – ${monthName(period.lastMonth)}`;
}

export type RatesCopy = {
  nav: string;
  month: string;
  night: string;
  contact: string;
  inquiry: string;
  winterNote: string;
};

function ratesInquiry(
  greeting: string,
  intro: string,
  [arrival, departure, guests]: [string, string, string],
  question: string,
  thanks: string,
): string {
  return [
    greeting,
    intro,
    '',
    `${arrival}:`,
    `${departure}:`,
    `${guests}:`,
    '',
    question,
    '',
    thanks,
  ].join('\n');
}

const COPY: Record<string, RatesCopy> = {
  ru: {
    nav: 'Цены 2027',
    month: 'Месяц',
    night: 'За ночь',
    contact: 'Узнать цену в WhatsApp',
    inquiry: ratesInquiry(
      'Здравствуйте!',
      'Меня заинтересовали апартаменты ScaleaStay на сайте scaleastay.com.',
      ['Заезд', 'Выезд', 'Количество гостей'],
      'Подскажите, пожалуйста, свободны ли эти даты и какова окончательная стоимость за весь период проживания?',
      'Спасибо!',
    ),
    winterNote: 'Зимняя аренда: подробные условия',
  },
  en: {
    nav: '2027 rates',
    month: 'Month',
    night: 'Per night',
    contact: 'Ask for the price on WhatsApp',
    inquiry: ratesInquiry(
      'Hello!',
      'I’m interested in the ScaleaStay apartment I saw on scaleastay.com.',
      ['Check-in', 'Check-out', 'Number of guests'],
      'Could you please confirm whether the apartment is available for these dates and what the total price would be for the entire stay?',
      'Thank you!',
    ),
    winterNote: 'Winter monthly rental: terms',
  },
  it: {
    nav: 'Tariffe 2027',
    month: 'Mese',
    night: 'A notte',
    contact: 'Chiedi il prezzo su WhatsApp',
    inquiry: ratesInquiry(
      'Buongiorno!',
      'Mi interessa l’appartamento ScaleaStay che ho visto su scaleastay.com.',
      ['Arrivo', 'Partenza', 'Numero di ospiti'],
      'Potreste dirmi se l’appartamento è disponibile per queste date e qual è il prezzo finale per l’intero soggiorno?',
      'Grazie!',
    ),
    winterNote: 'Affitto mensile invernale: condizioni',
  },
  de: {
    nav: 'Preise 2027',
    month: 'Monat',
    night: 'Pro Nacht',
    contact: 'Preis per WhatsApp anfragen',
    inquiry: ratesInquiry(
      'Guten Tag!',
      'Ich interessiere mich für die Ferienwohnung ScaleaStay auf scaleastay.com.',
      ['Anreise', 'Abreise', 'Anzahl der Gäste'],
      'Könnten Sie mir bitte sagen, ob die Wohnung in diesem Zeitraum frei ist und wie hoch der Endpreis für den gesamten Aufenthalt wäre?',
      'Vielen Dank!',
    ),
    winterNote: 'Wintermiete: Bedingungen',
  },
  cs: {
    nav: 'Ceny 2027',
    month: 'Měsíc',
    night: 'Za noc',
    contact: 'Zjistit cenu přes WhatsApp',
    inquiry: ratesInquiry(
      'Dobrý den!',
      'Na webu scaleastay.com mě zaujal apartmán ScaleaStay.',
      ['Příjezd', 'Odjezd', 'Počet hostů'],
      'Můžete mi prosím napsat, zda je apartmán v tomto termínu volný a jaká by byla konečná cena za celý pobyt?',
      'Děkuji!',
    ),
    winterNote: 'Zimní měsíční pronájem: podmínky',
  },
  pl: {
    nav: 'Ceny 2027',
    month: 'Miesiąc',
    night: 'Za noc',
    contact: 'Zapytaj o cenę przez WhatsApp',
    inquiry: ratesInquiry(
      'Dzień dobry!',
      'Na stronie scaleastay.com zainteresował mnie apartament ScaleaStay.',
      ['Data przyjazdu', 'Data wyjazdu', 'Liczba gości'],
      'Czy apartament jest dostępny w tym terminie? Jaka byłaby ostateczna cena za cały pobyt?',
      'Dziękuję!',
    ),
    winterNote: 'Zimowy wynajem miesięczny: warunki',
  },
};

export const getRatesCopy = (language: string): RatesCopy => COPY[language] || COPY.en;
