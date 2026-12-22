import type { StayLanguage } from './longStayRoutes';

type PhotoText = readonly [caption: string, alt: string];

const descriptions = new Map<string, Record<StayLanguage, PhotoText>>([
  ['/images/scaleastay-living-kitchen.jpg', {
    ru: ['Гостиная с кухней', 'Светлый диван и круглый столик рядом с кухонными шкафами'],
    en: ['Living room and kitchen', 'Light grey sofa and round coffee table beside the kitchen cabinets'],
    it: ['Soggiorno con cucina', 'Divano grigio chiaro e tavolino rotondo accanto ai mobili della cucina'],
    de: ['Wohnzimmer mit Küche', 'Hellgraues Sofa und runder Couchtisch neben den Küchenschränken'],
    cs: ['Obývací pokoj s kuchyní', 'Světle šedá pohovka a kulatý stolek vedle kuchyňské linky'],
    pl: ['Salon z kuchnią', 'Jasnoszara sofa i okrągły stolik obok szafek kuchennych'],
  }],
  ['/images/scaleastay-living-room.jpg', {
    ru: ['Вид из гостиной в спальню', 'Над диваном две картины, в дверном проёме видна кровать'],
    en: ['Bedroom seen from the living room', 'Two prints above the sofa and a bed visible through the doorway'],
    it: ['Camera vista dal soggiorno', 'Due stampe sopra il divano e un letto visibile dalla porta aperta'],
    de: ['Blick ins Schlafzimmer', 'Zwei Bilder über dem Sofa, durch die offene Tür ist ein Bett zu sehen'],
    cs: ['Pohled do ložnice', 'Nad pohovkou visí dva obrazy, otevřenými dveřmi je vidět postel'],
    pl: ['Widok z salonu na sypialnię', 'Dwa obrazy nad sofą i łóżko widoczne przez otwarte drzwi'],
  }],
  ['/images/scaleastay-bedroom-ready.jpg', {
    ru: ['Спальня у окна', 'На кровати с деревянным изголовьем лежат сложенные полотенца'],
    en: ['Bed by the window', 'Folded towels on a bed with a wooden headboard'],
    it: ['Letto accanto alla finestra', 'Asciugamani piegati sul letto con testiera in legno'],
    de: ['Bett am Fenster', 'Gefaltete Handtücher auf einem Bett mit Holzkopfteil'],
    cs: ['Postel u okna', 'Složené ručníky na posteli s dřevěným čelem'],
    pl: ['Łóżko przy oknie', 'Złożone ręczniki na łóżku z drewnianym zagłówkiem'],
  }],
  ['/images/scaleastay-bathroom.jpg', {
    ru: ['Ванная с душем', 'Стиральная машина, раковина с круглым зеркалом и душ за стеклом'],
    en: ['Bathroom with shower', 'Washing machine, basin with a round mirror and a glass shower screen'],
    it: ['Bagno con doccia', 'Lavatrice, lavabo con specchio rotondo e doccia con parete in vetro'],
    de: ['Bad mit Dusche', 'Waschmaschine, Waschbecken mit rundem Spiegel und Dusche mit Glaswand'],
    cs: ['Koupelna se sprchou', 'Pračka, umyvadlo s kulatým zrcadlem a sprcha se skleněnou zástěnou'],
    pl: ['Łazienka z prysznicem', 'Pralka, umywalka z okrągłym lustrem i prysznic za szklaną ścianką'],
  }],
  ['/images/scaleastay-terrace-seating.jpg', {
    ru: ['Столик на террасе', 'Два кресла у круглого столика с растением в горшке'],
    en: ['Table on the terrace', 'Two chairs around a round table with a potted plant'],
    it: ['Tavolino in terrazza', 'Due poltroncine accanto a un tavolino rotondo con una pianta in vaso'],
    de: ['Tisch auf der Terrasse', 'Zwei Sessel an einem runden Tisch mit einer Topfpflanze'],
    cs: ['Stolek na terase', 'Dvě křesla u kulatého stolku s rostlinou v květináči'],
    pl: ['Stolik na tarasie', 'Dwa fotele przy okrągłym stoliku z rośliną w doniczce'],
  }],
  ['/images/scaleastay-bathroom-details.jpg', {
    ru: ['Ящик под раковиной', 'В открытом ящике лежат фен и рулоны туалетной бумаги'],
    en: ['Drawer under the basin', 'Hair dryer and toilet rolls in an open drawer'],
    it: ['Cassetto sotto il lavabo', 'Asciugacapelli e rotoli di carta igienica nel cassetto aperto'],
    de: ['Schublade unter dem Waschbecken', 'Föhn und Toilettenpapierrollen in der offenen Schublade'],
    cs: ['Zásuvka pod umyvadlem', 'Fén a role toaletního papíru v otevřené zásuvce'],
    pl: ['Szuflada pod umywalką', 'Suszarka do włosów i rolki papieru toaletowego w otwartej szufladzie'],
  }],
  ['/images/scaleastay-kitchen-details.jpg', {
    ru: ['Посуда на кухне', 'Тарелки, чашки и стаканы в открытом шкафу над мойкой'],
    en: ['Kitchen cupboard', 'Plates, cups and glasses on open shelves above the sink'],
    it: ['Stoviglie in cucina', 'Piatti, tazze e bicchieri nel pensile aperto sopra il lavello'],
    de: ['Geschirr im Küchenschrank', 'Teller, Tassen und Gläser im offenen Schrank über der Spüle'],
    cs: ['Nádobí v kuchyni', 'Talíře, šálky a sklenice v otevřené skříňce nad dřezem'],
    pl: ['Naczynia w kuchni', 'Talerze, filiżanki i szklanki w otwartej szafce nad zlewem'],
  }],
]);

export function apartmentPhoto(src: string, language: string, fallback = 'ScaleaStay') {
  const texts = descriptions.get(src);
  if (!texts) return { src, caption: fallback, alt: fallback };
  const [caption, alt] = Object.hasOwn(texts, language) ? texts[language as StayLanguage] : texts.ru;
  return { src, caption, alt };
}
