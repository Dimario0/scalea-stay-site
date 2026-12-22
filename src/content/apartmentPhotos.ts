import { APARTMENT_IMAGES } from './apartmentImages.mjs';
import type { StayLanguage } from './longStayRoutes';

type PhotoText = readonly [caption: string, alt: string];

// Same order as the local originals. Match by source, not by the slide number
// in the visitor's saved gallery (which may contain reordered or custom images).
const descriptions: Record<StayLanguage, PhotoText[]> = {
  ru: [
    ['Гостиная с кухней', 'Светлый диван и круглый столик рядом с кухонными шкафами'],
    ['Вид из гостиной в спальню', 'Над диваном две картины, в дверном проёме видна кровать'],
    ['Спальня у окна', 'На кровати с деревянным изголовьем лежат сложенные полотенца'],
    ['Ванная с душем', 'Стиральная машина, раковина с круглым зеркалом и душ за стеклом'],
    ['Столик на террасе', 'Два кресла у круглого столика с растением в горшке'],
    ['Ящик под раковиной', 'В открытом ящике лежат фен и рулоны туалетной бумаги'],
    ['Посуда на кухне', 'Тарелки, чашки и стаканы в открытом шкафу над мойкой'],
  ],
  en: [
    ['Living room and kitchen', 'Light grey sofa and round coffee table beside the kitchen cabinets'],
    ['Bedroom seen from the living room', 'Two prints above the sofa and a bed visible through the doorway'],
    ['Bed by the window', 'Folded towels on a bed with a wooden headboard'],
    ['Bathroom with shower', 'Washing machine, basin with a round mirror and a glass shower screen'],
    ['Table on the terrace', 'Two chairs around a round table with a potted plant'],
    ['Drawer under the basin', 'Hair dryer and toilet rolls in an open drawer'],
    ['Kitchen cupboard', 'Plates, cups and glasses on open shelves above the sink'],
  ],
  it: [
    ['Soggiorno con cucina', 'Divano grigio chiaro e tavolino rotondo accanto ai mobili della cucina'],
    ['Camera vista dal soggiorno', 'Due stampe sopra il divano e un letto visibile dalla porta aperta'],
    ['Letto accanto alla finestra', 'Asciugamani piegati sul letto con testiera in legno'],
    ['Bagno con doccia', 'Lavatrice, lavabo con specchio rotondo e doccia con parete in vetro'],
    ['Tavolino in terrazza', 'Due poltroncine accanto a un tavolino rotondo con una pianta in vaso'],
    ['Cassetto sotto il lavabo', 'Asciugacapelli e rotoli di carta igienica nel cassetto aperto'],
    ['Stoviglie in cucina', 'Piatti, tazze e bicchieri nel pensile aperto sopra il lavello'],
  ],
  de: [
    ['Wohnzimmer mit Küche', 'Hellgraues Sofa und runder Couchtisch neben den Küchenschränken'],
    ['Blick ins Schlafzimmer', 'Zwei Bilder über dem Sofa, durch die offene Tür ist ein Bett zu sehen'],
    ['Bett am Fenster', 'Gefaltete Handtücher auf einem Bett mit Holzkopfteil'],
    ['Bad mit Dusche', 'Waschmaschine, Waschbecken mit rundem Spiegel und Dusche mit Glaswand'],
    ['Tisch auf der Terrasse', 'Zwei Sessel an einem runden Tisch mit einer Topfpflanze'],
    ['Schublade unter dem Waschbecken', 'Föhn und Toilettenpapierrollen in der offenen Schublade'],
    ['Geschirr im Küchenschrank', 'Teller, Tassen und Gläser im offenen Schrank über der Spüle'],
  ],
  cs: [
    ['Obývací pokoj s kuchyní', 'Světle šedá pohovka a kulatý stolek vedle kuchyňské linky'],
    ['Pohled do ložnice', 'Nad pohovkou visí dva obrazy, otevřenými dveřmi je vidět postel'],
    ['Postel u okna', 'Složené ručníky na posteli s dřevěným čelem'],
    ['Koupelna se sprchou', 'Pračka, umyvadlo s kulatým zrcadlem a sprcha se skleněnou zástěnou'],
    ['Stolek na terase', 'Dvě křesla u kulatého stolku s rostlinou v květináči'],
    ['Zásuvka pod umyvadlem', 'Fén a role toaletního papíru v otevřené zásuvce'],
    ['Nádobí v kuchyni', 'Talíře, šálky a sklenice v otevřené skříňce nad dřezem'],
  ],
  pl: [
    ['Salon z kuchnią', 'Jasnoszara sofa i okrągły stolik obok szafek kuchennych'],
    ['Widok z salonu na sypialnię', 'Dwa obrazy nad sofą i łóżko widoczne przez otwarte drzwi'],
    ['Łóżko przy oknie', 'Złożone ręczniki na łóżku z drewnianym zagłówkiem'],
    ['Łazienka z prysznicem', 'Pralka, umywalka z okrągłym lustrem i prysznic za szklaną ścianką'],
    ['Stolik na tarasie', 'Dwa fotele przy okrągłym stoliku z rośliną w doniczce'],
    ['Szuflada pod umywalką', 'Suszarka do włosów i rolki papieru toaletowego w otwartej szufladzie'],
    ['Naczynia w kuchni', 'Talerze, filiżanki i szklanki w otwartej szafce nad zlewem'],
  ],
};

export function apartmentPhoto(src: string, language: string, fallback = 'ScaleaStay') {
  const localized = descriptions[language as StayLanguage] || descriptions.ru;
  const [caption, alt] = localized[APARTMENT_IMAGES.indexOf(src)] || [fallback, fallback];
  return { src, caption, alt };
}
