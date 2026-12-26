export const RATE_YEAR = 2027;

export const MONTHLY_RATES = [60, 60, 60, 60, 70, 85, 110, 140, 95, 65, 60, 60] as const;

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
  title: string;
  intro: string;
  month: string;
  night: string;
  closedTitle: string;
  closedText: string;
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
    `${greeting} 👋`,
    intro,
    '',
    `📅 ${arrival}:`,
    `📅 ${departure}:`,
    `👥 ${guests}:`,
    '',
    question,
    '',
    thanks,
  ].join('\n');
}

const COPY: Record<string, RatesCopy> = {
  ru: {
    nav: 'Цены 2027',
    title: 'Прямые тарифы на 2027 год',
    intro: "Цена за ночь за всю квартиру для 1–4 гостей. Уборка и электричество включены. Постельное бельё и полотенца предоставляем.",
    month: 'Месяц',
    night: 'За ночь',
    closedTitle: 'Свободные даты нужно подтвердить',
    closedText: 'Онлайн-бронирование пока недоступно. Уточните свободные даты и стоимость вашего проживания у владельца в WhatsApp. Запрос не является подтверждённой бронью.',
    contact: 'Уточнить даты в WhatsApp',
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
    title: '2027 direct-booking rates',
    intro: "Nightly price for the whole apartment for 1–4 guests. Cleaning and electricity are included. Bed linen and towels are provided.",
    month: 'Month',
    night: 'Per night',
    closedTitle: 'Please confirm available dates',
    closedText: 'Online booking is not available yet. Contact the owner on WhatsApp to confirm availability and the price for your stay. An enquiry is not a confirmed reservation.',
    contact: 'Ask about dates on WhatsApp',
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
    title: 'Tariffe dirette per il 2027',
    intro: "Prezzo a notte per l’intero appartamento, da 1 a 4 ospiti. Pulizia ed elettricità sono incluse. Forniamo lenzuola e asciugamani.",
    month: 'Mese',
    night: 'A notte',
    closedTitle: 'La disponibilità va confermata',
    closedText: 'La prenotazione online non è ancora disponibile. Chiedi al proprietario su WhatsApp la disponibilità e il prezzo del tuo soggiorno. Una richiesta non è una prenotazione confermata.',
    contact: 'Chiedi disponibilità su WhatsApp',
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
    title: 'Preise bei Direktbuchung 2027',
    intro: "Preis pro Nacht für die gesamte Wohnung für 1–4 Gäste. Reinigung und Strom sind inbegriffen. Bettwäsche und Handtücher werden bereitgestellt.",
    month: 'Monat',
    night: 'Pro Nacht',
    closedTitle: 'Bitte verfügbare Termine bestätigen lassen',
    closedText: 'Onlinebuchungen sind noch nicht möglich. Fragen Sie den Eigentümer per WhatsApp nach Verfügbarkeit und Preis für Ihren Aufenthalt. Eine Anfrage ist keine bestätigte Reservierung.',
    contact: 'Termine per WhatsApp anfragen',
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
    title: 'Ceny při přímé rezervaci v roce 2027',
    intro: "Cena za noc za celý apartmán pro 1–4 hosty. Úklid a elektřina jsou v ceně. Ložní prádlo a ručníky jsou k dispozici.",
    month: 'Měsíc',
    night: 'Za noc',
    closedTitle: 'Dostupnost termínu je třeba potvrdit',
    closedText: 'Online rezervace zatím nejsou dostupné. Dostupnost a cenu pobytu si ověřte u majitele přes WhatsApp. Poptávka není potvrzenou rezervací.',
    contact: 'Ověřit termín přes WhatsApp',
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
    title: 'Ceny przy rezerwacji bezpośredniej na 2027 rok',
    intro: "Cena za noc za cały apartament dla 1–4 osób. Sprzątanie i prąd są wliczone w cenę. Pościel i ręczniki są zapewnione.",
    month: 'Miesiąc',
    night: 'Za noc',
    closedTitle: 'Dostępność terminu wymaga potwierdzenia',
    closedText: 'Rezerwacja online nie jest jeszcze dostępna. Potwierdź dostępność i cenę pobytu u właściciela przez WhatsApp. Zapytanie nie jest potwierdzoną rezerwacją.',
    contact: 'Zapytaj o termin przez WhatsApp',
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
