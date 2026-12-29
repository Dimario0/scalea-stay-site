import { MONTHLY_RATES, RATE_YEAR } from './seasonalRates.ts';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';
export type Season = { id: SeasonId; months: readonly number[] };
export type BookedPeriod = { from: string; to: string };

export const SEASONS: readonly Season[] = [
  { id: 'spring', months: [4, 5] },
  { id: 'summer', months: [6, 7, 8] },
  { id: 'autumn', months: [9, 10] },
  { id: 'winter', months: [11, 12, 1, 2, 3] },
];

// The owner's calendar, both dates included. Update it after every booking.
// Any other date is unconfirmed: never call it free.
export const BOOKED_PERIODS: readonly BookedPeriod[] = [
  { from: '2027-01-01', to: '2027-02-28' },
  { from: '2027-06-04', to: '2027-06-21' },
];

// Average sea temperature off Scalea, °C, January to December: ten-year average, seatemperature.info.
export const SEA_TEMPERATURE = [15, 14, 15, 16, 19, 24, 27, 27, 25, 22, 20, 17] as const;

// Local sunset in the middle of the month, rounded to five minutes (NOAA formula, 39.81° N, 15.79° E).
export const SUNSET: Partial<Record<number, string>> = {
  4: '19:35', 5: '20:05', 6: '20:25', 7: '20:25', 8: '19:55', 9: '19:05', 10: '18:20',
};

const isoDate = (month: number, day: number) => new Date(Date.UTC(RATE_YEAR, month - 1, day)).toISOString().slice(0, 10);
const rate = (month: number): number => MONTHLY_RATES[month - 1];

export const bookedIn = (months: readonly number[]) => BOOKED_PERIODS.filter(({ from, to }) =>
  months.some(month => from <= isoDate(month + 1, 0) && to >= isoDate(month, 1)));

const isFullyBooked = (month: number) => BOOKED_PERIODS.some(({ from, to }) =>
  from <= isoDate(month, 1) && to >= isoDate(month + 1, 0));

/** The lowest nightly price of the season, taken from the price list. */
export const seasonFrom = (season: Season) => Math.min(...season.months.map(rate));

/** What the season panel lists: every month of a short season, or one row for a long one, without the fully booked months. */
export const seasonRows = ({ months }: Season): number[][] => (months.length > 3
  ? [months.filter(month => !isFullyBooked(month))]
  : months.map(month => [month]));

const locale = (language: string) => (language === 'en' ? 'en-GB' : language);
const capitalize = (text: string, language: string) => text.charAt(0).toLocaleUpperCase(language) + text.slice(1);
const monthName = (month: number, language: string) =>
  new Intl.DateTimeFormat(locale(language), { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(RATE_YEAR, month - 1, 1)));

export const formatPrice = (value: number, language: string) => new Intl.NumberFormat(locale(language), {
  style: 'currency', currency: 'EUR', maximumFractionDigits: 0,
}).format(value);

export const formatMonths = (months: readonly number[], language: string) =>
  capitalize(months.map(month => monthName(month, language)).join(', '), language);

export const formatSeasonMonths = ({ months }: Season, language: string) => (months.length > 2
  ? capitalize(`${monthName(months[0], language)} – ${monthName(months[months.length - 1], language)}`, language)
  : formatMonths(months, language));

export function formatSea(months: readonly number[]): string {
  const values = months.map(month => SEA_TEMPERATURE[month - 1]);
  const [low, high] = [Math.min(...values), Math.max(...values)];
  return low === high ? `${low}°` : `${low}–${high}°`;
}

export function formatBookedPeriod({ from, to }: BookedPeriod, language: string): string {
  const [start, end] = [from, to].map(date => new Date(`${date}T00:00:00Z`));
  const [firstMonth, lastMonth] = [start, end].map(date => date.getUTCMonth() + 1);
  if (from === isoDate(firstMonth, 1) && to === isoDate(lastMonth + 1, 0)) {
    const names = [...new Set([firstMonth, lastMonth])].map(month => monthName(month, language));
    return capitalize(names.join(' – '), language);
  }
  const format = new Intl.DateTimeFormat(locale(language), { day: 'numeric', month: 'long', timeZone: 'UTC' });
  if (firstMonth !== lastMonth) return `${format.format(start)} – ${format.format(end)}`;
  // "4–21 June", but "4.–21. Juni": keep the point that German and Czech put after a day.
  const point = /^\d+\./.test(format.format(start)) ? '.' : '';
  return `${start.getUTCDate()}${point}–${format.format(end)}`;
}

export type SeasonsCopy = {
  eyebrow: string;
  title: string;
  intro: string;
  from: string; // {price}
  sea: string; // {value}
  sunset: string; // {time}
  details: string;
  close: string;
  managerTitle: string;
  managerText: string;
  managerNote: string;
  phone: string;
  notBooking: string;
  booked: string; // {dates}
  monthStay: string;
  perMonth: string; // {price}
  included: string;
  includedNightly: string;
  includedItems: [string, string, string];
  allPrices: string;
  sources: string;
  photos: string;
  seasons: Record<SeasonId, { name: string; text: string }>;
};

const COPY: Record<string, SeasonsCopy> = {
  ru: {
    eyebrow: 'Когда приехать',
    title: 'Выберите свой сезон в Скалее',
    intro: 'До пляжа 5–8 минут пешком круглый год. Цена за всю квартиру, от 1 до 4 гостей.',
    from: 'от {price} за ночь',
    sea: 'море {value}',
    sunset: 'закат {time}',
    details: 'Узнать цену',
    close: 'Свернуть',
    managerTitle: 'Окончательную цену назовёт менеджер',
    managerText: 'Напишите или позвоните нам в WhatsApp. Менеджер проверит ваши даты и сориентирует по ценам.',
    managerNote: 'Менеджер проверит ваши даты и назовёт окончательную цену.',
    phone: 'WhatsApp и телефон:',
    notBooking: 'Запрос ещё не бронь.',
    booked: '{dates}: занято',
    monthStay: 'Месяц и дольше',
    perMonth: '{price} за месяц',
    included: 'Уже в цене',
    includedNightly: 'Уже в цене за ночь',
    includedItems: ['Вся квартира, от 1 до 4 гостей', 'Уборка и электричество', 'Постельное бельё и полотенца'],
    allPrices: 'Все цены {year} года одной таблицей',
    sources: 'Температура моря: средняя за 10 лет, seatemperature.info. Время заката примерное, на середину месяца.',
    photos: 'Фото',
    seasons: {
      spring: { name: 'Весна', text: 'Прогулки по старому городу, поездки в Диаманте и Помпеи' },
      summer: { name: 'Лето', text: 'Пляж каждый день. Зонт для вас уже есть' },
      autumn: { name: 'Осень', text: 'В сентябре вода теплее, чем в июне' },
      winter: { name: 'Зима', text: 'Месяц у моря: газовое отопление, Wi‑Fi и своя кухня' },
    },
  },
  en: {
    eyebrow: 'When to visit',
    title: 'Pick your season in Scalea',
    intro: 'The beach is a 5–8 minute walk all year round. Prices are for the whole apartment, for 1 to 4 guests.',
    from: 'from {price} a night',
    sea: 'sea {value}',
    sunset: 'sunset {time}',
    details: 'Get the price',
    close: 'Close',
    managerTitle: 'Our manager will tell you the final price',
    managerText: 'Message or call us on WhatsApp. The manager will check your dates and talk you through the prices.',
    managerNote: 'Our manager will check your dates and tell you the final price.',
    phone: 'WhatsApp and phone:',
    notBooking: 'An enquiry is not a booking yet.',
    booked: '{dates}: booked',
    monthStay: 'A month or longer',
    perMonth: '{price} per month',
    included: 'Already included',
    includedNightly: 'Included in the nightly price',
    includedItems: ['The whole apartment, 1 to 4 guests', 'Cleaning and electricity', 'Bed linen and towels'],
    allPrices: 'All {year} prices in one table',
    sources: 'Sea temperature: ten-year average, seatemperature.info. Sunset times are approximate, for the middle of the month.',
    photos: 'Photos',
    seasons: {
      spring: { name: 'Spring', text: 'Walks in the old town, day trips to Diamante and Pompeii' },
      summer: { name: 'Summer', text: 'Beach every day. We have an umbrella for you' },
      autumn: { name: 'Autumn', text: 'The sea is warmer in September than in June' },
      winter: { name: 'Winter', text: 'A month by the sea: gas heating, Wi‑Fi and your own kitchen' },
    },
  },
  it: {
    eyebrow: 'Quando venire',
    title: 'Scegli la tua stagione a Scalea',
    intro: 'La spiaggia è a 5–8 minuti a piedi tutto l’anno. Il prezzo è per l’intero appartamento, da 1 a 4 ospiti.',
    from: 'da {price} a notte',
    sea: 'mare {value}',
    sunset: 'tramonto {time}',
    details: 'Chiedi il prezzo',
    close: 'Chiudi',
    managerTitle: 'Il prezzo finale te lo dice il nostro responsabile',
    managerText: 'Scrivici o chiamaci su WhatsApp. Il responsabile controlla le tue date e ti dà indicazioni sui prezzi.',
    managerNote: 'Il nostro responsabile controlla le tue date e ti dice il prezzo finale.',
    phone: 'WhatsApp e telefono:',
    notBooking: 'La richiesta non è ancora una prenotazione.',
    booked: '{dates}: occupato',
    monthStay: 'Un mese o più',
    perMonth: '{price} al mese',
    included: 'Già incluso',
    includedNightly: 'Incluso nel prezzo a notte',
    includedItems: ['L’intero appartamento, da 1 a 4 ospiti', 'Pulizia ed elettricità', 'Lenzuola e asciugamani'],
    allPrices: 'Tutti i prezzi {year} in una tabella',
    sources: 'Temperatura del mare: media di dieci anni, seatemperature.info. Orario del tramonto indicativo, a metà mese.',
    photos: 'Foto',
    seasons: {
      spring: { name: 'Primavera', text: 'Passeggiate nel centro storico, gite a Diamante e Pompei' },
      summer: { name: 'Estate', text: 'Spiaggia ogni giorno. L’ombrellone per te c’è già' },
      autumn: { name: 'Autunno', text: 'A settembre il mare è più caldo che a giugno' },
      winter: { name: 'Inverno', text: 'Un mese al mare: riscaldamento a gas, Wi‑Fi e cucina tutta tua' },
    },
  },
  de: {
    eyebrow: 'Reisezeit',
    title: 'Wählen Sie Ihre Jahreszeit in Scalea',
    intro: 'Zum Strand sind es das ganze Jahr über 5–8 Minuten zu Fuß. Der Preis gilt für die ganze Wohnung, für 1 bis 4 Gäste.',
    from: 'ab {price} pro Nacht',
    sea: 'Meer {value}',
    sunset: 'Sonnenuntergang {time}',
    details: 'Preis erfahren',
    close: 'Schließen',
    managerTitle: 'Den Endpreis nennt Ihnen unser Ansprechpartner',
    managerText: 'Schreiben Sie uns oder rufen Sie uns über WhatsApp an. Unser Ansprechpartner prüft Ihre Termine und berät Sie zu den Preisen.',
    managerNote: 'Unser Ansprechpartner prüft Ihre Termine und nennt Ihnen den Endpreis.',
    phone: 'WhatsApp und Telefon:',
    notBooking: 'Eine Anfrage ist noch keine Buchung.',
    booked: '{dates}: belegt',
    monthStay: 'Ein Monat oder länger',
    perMonth: '{price} pro Monat',
    included: 'Schon im Preis',
    includedNightly: 'Schon im Preis pro Nacht',
    includedItems: ['Die ganze Wohnung, 1 bis 4 Gäste', 'Reinigung und Strom', 'Bettwäsche und Handtücher'],
    allPrices: 'Alle Preise {year} in einer Tabelle',
    sources: 'Meerestemperatur: Zehnjahresmittel, seatemperature.info. Sonnenuntergang ungefähr, zur Monatsmitte.',
    photos: 'Fotos',
    seasons: {
      spring: { name: 'Frühling', text: 'Spaziergänge in der Altstadt, Ausflüge nach Diamante und Pompeji' },
      summer: { name: 'Sommer', text: 'Jeden Tag Strand. Ein Sonnenschirm ist schon da' },
      autumn: { name: 'Herbst', text: 'Im September ist das Meer wärmer als im Juni' },
      winter: { name: 'Winter', text: 'Ein Monat am Meer: Gasheizung, WLAN und eigene Küche' },
    },
  },
  cs: {
    eyebrow: 'Kdy přijet',
    title: 'Vyberte si své roční období ve Scalee',
    intro: 'Na pláž je to po celý rok 5–8 minut pěšky. Cena je za celý apartmán pro 1 až 4 hosty.',
    from: 'od {price} za noc',
    sea: 'moře {value}',
    sunset: 'západ slunce {time}',
    details: 'Zjistit cenu',
    close: 'Zavřít',
    managerTitle: 'Konečnou cenu vám řekne náš správce',
    managerText: 'Napište nám nebo zavolejte přes WhatsApp. Správce ověří váš termín a poradí vám s cenou.',
    managerNote: 'Náš správce ověří váš termín a řekne vám konečnou cenu.',
    phone: 'WhatsApp a telefon:',
    notBooking: 'Poptávka ještě není rezervace.',
    booked: '{dates}: obsazeno',
    monthStay: 'Měsíc a déle',
    perMonth: '{price} za měsíc',
    included: 'Už v ceně',
    includedNightly: 'Už v ceně za noc',
    includedItems: ['Celý apartmán pro 1 až 4 hosty', 'Úklid a elektřina', 'Ložní prádlo a ručníky'],
    allPrices: 'Všechny ceny {year} v jedné tabulce',
    sources: 'Teplota moře: desetiletý průměr, seatemperature.info. Čas západu slunce je přibližný, pro polovinu měsíce.',
    photos: 'Fotografie',
    seasons: {
      spring: { name: 'Jaro', text: 'Procházky starým městem, výlety do Diamante a Pompejí' },
      summer: { name: 'Léto', text: 'Pláž každý den. Slunečník už tu na vás čeká' },
      autumn: { name: 'Podzim', text: 'V září je moře teplejší než v červnu' },
      winter: { name: 'Zima', text: 'Měsíc u moře: plynové topení, Wi‑Fi a vlastní kuchyň' },
    },
  },
  pl: {
    eyebrow: 'Kiedy przyjechać',
    title: 'Wybierz swoją porę roku w Scalei',
    intro: 'Na plażę idzie się 5–8 minut przez cały rok. Cena za cały apartament, od 1 do 4 osób.',
    from: 'od {price} za noc',
    sea: 'morze {value}',
    sunset: 'zachód słońca {time}',
    details: 'Poznaj cenę',
    close: 'Zwiń',
    managerTitle: 'Ostateczną cenę poda nasz opiekun apartamentu',
    managerText: 'Napisz lub zadzwoń do nas przez WhatsApp. Opiekun sprawdzi Twój termin i doradzi w sprawie cen.',
    managerNote: 'Nasz opiekun apartamentu sprawdzi Twój termin i poda ostateczną cenę.',
    phone: 'WhatsApp i telefon:',
    notBooking: 'Zapytanie nie jest jeszcze rezerwacją.',
    booked: '{dates}: zajęte',
    monthStay: 'Miesiąc i dłużej',
    perMonth: '{price} za miesiąc',
    included: 'Już w cenie',
    includedNightly: 'Już w cenie za noc',
    includedItems: ['Cały apartament, od 1 do 4 osób', 'Sprzątanie i prąd', 'Pościel i ręczniki'],
    allPrices: 'Wszystkie ceny {year} w jednej tabeli',
    sources: 'Temperatura morza: średnia z 10 lat, seatemperature.info. Godzina zachodu słońca przybliżona, w połowie miesiąca.',
    photos: 'Zdjęcia',
    seasons: {
      spring: { name: 'Wiosna', text: 'Spacery po starym mieście, wycieczki do Diamante i Pompejów' },
      summer: { name: 'Lato', text: 'Plaża codziennie. Parasol już na Was czeka' },
      autumn: { name: 'Jesień', text: 'We wrześniu morze jest cieplejsze niż w czerwcu' },
      winter: { name: 'Zima', text: 'Miesiąc nad morzem: ogrzewanie gazowe, Wi‑Fi i własna kuchnia' },
    },
  },
};

export const SEASON_LANGUAGES = Object.keys(COPY);
export const getSeasonsCopy = (language: string): SeasonsCopy => COPY[language] || COPY.en;
