import { STATION_WALK } from './arrival.ts';

type Locale = keyof typeof STATION_WALK;

const answers = {
  ru: {
    airport: 'Из аэропорта Ламеция-Терме (SUF) на автобусе Lamezia Airlink доедьте до Lamezia Terme Centrale, затем на поезде до Scalea–Santa Domenica Talao. Проверьте расписание на дату поездки.',
    station: 'От вокзала до квартиры',
    capacity: 'Квартира рассчитана на компанию до 4 человек. В спальне двуспальная кровать, в гостиной раскладной диван на двоих.',
  },
  en: {
    airport: 'From Lamezia Terme Airport (SUF), take the Lamezia Airlink bus to Lamezia Terme Centrale, then a train to Scalea–Santa Domenica Talao. Check the timetable for your travel date.',
    station: 'From the train station to the apartment',
    capacity: 'The apartment sleeps up to 4 guests. There is a double bed in the bedroom and a sofa bed for two in the living room.',
  },
  it: {
    airport: 'Dall’aeroporto di Lamezia Terme (SUF) prendi il bus Lamezia Airlink fino a Lamezia Terme Centrale, poi il treno per Scalea–Santa Domenica Talao. Controlla gli orari per il giorno del viaggio.',
    station: 'Dalla stazione all’appartamento',
    capacity: 'L’appartamento ospita fino a 4 persone. Ci sono un letto matrimoniale in camera e un divano letto per due in soggiorno.',
  },
  de: {
    airport: 'Vom Flughafen Lamezia Terme (SUF) mit dem Bus Lamezia Airlink bis Lamezia Terme Centrale fahren, dann mit dem Zug nach Scalea–Santa Domenica Talao. Bitte den Fahrplan für den Reisetag prüfen.',
    station: 'Vom Bahnhof zur Wohnung',
    capacity: 'Die Wohnung bietet Platz für bis zu 4 Gäste. Im Schlafzimmer steht ein Doppelbett und im Wohnzimmer ein Schlafsofa für zwei.',
  },
  cs: {
    airport: 'Z letiště Lamezia Terme (SUF) jeďte autobusem Lamezia Airlink na nádraží Lamezia Terme Centrale a pak vlakem do stanice Scalea–Santa Domenica Talao. Ověřte si jízdní řád na den cesty.',
    station: 'Z nádraží do apartmánu',
    capacity: 'Apartmán je až pro 4 osoby. V ložnici je manželská postel a v obývacím pokoji rozkládací pohovka pro dva.',
  },
  pl: {
    airport: 'Z lotniska Lamezia Terme (SUF) pojedź autobusem Lamezia Airlink do stacji Lamezia Terme Centrale, a następnie pociągiem do Scalea–Santa Domenica Talao. Sprawdź rozkład na dzień podróży.',
    station: 'Z dworca do apartamentu',
    capacity: 'Apartament pomieści do 4 osób. W sypialni jest łóżko dwuosobowe, a w salonie rozkładana sofa dla dwóch osób.',
  },
} satisfies Record<Locale, {airport: string; station: string; capacity: string}>;

// Match travel terms before generic amenity words ("air", "ac", "car").
// Strip Latin diacritics so the same question works on a travel keyboard.
export function travelAnswer(input: string, language: string) {
  const text = input.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replaceAll('ł', 'l');
  const lang = Object.hasOwn(answers, language) ? language as Locale : 'en';
  const copy = answers[lang];
  const airport = /аэропорт|\b(airport|airlink|suf|aeroport\w*|flughafen|letist\w*|lotnisk\w*)\b/.test(text);
  const station = /вокзал|железнодорожн|поезд(?!к|о[кч])|станци|\b(station|railway|trains?|stazione|treno|bahnhof|hauptbahnhof|zug|nadraz\w*|stanic\w*|vlak\w*|dworzec|dworc\w*|stacj\w*|pociag\w*)\b/.test(text);
  if (airport || station) {
    const walk = STATION_WALK[lang];
    const lastLeg = copy.station + ' — ' + walk.metric + '. ' + walk.entrance;
    return airport ? copy.airport + ' ' + lastLeg : lastLeg;
  }
  if (/сколько (?:человек|гост|мест|спальн|спальных)|вместим|вмеща|на сколько (?:человек|гост)|разместит|\b(how many (?:people|persons|guests|beds)|accommodate|sleeps?|capacity|quant[ei] (?:ospiti|persone|posti|letti)|capienza|ospitare|wie viele? (?:personen|gaste|betten)|platz fur|kolik (?:osob|lidi|hostu|luzek)|kapacita|ile (?:osob|gosci|lozek)|ilu (?:gosci|osob)|pomiesci)\b/.test(text)) {
    return copy.capacity;
  }
}
