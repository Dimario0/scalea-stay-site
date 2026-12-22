const guides: Record<string, { slug: string; title: string; description: string; back: string }> = {
  ru: { slug: 'marshruty-i-pompei', title: 'Маршруты из Скалеи и поездка в Помпеи', description: 'Что посмотреть рядом со Скалеей и как спланировать поездку в Помпеи на один день. Маршруты, время в пути и советы для самостоятельной прогулки.',
    back: 'Вернуться в раздел «О Скалее»' },
  en: { slug: 'day-trips-and-pompeii', title: 'Day trips from Scalea and a visit to Pompeii', description: 'Explore day trips from Scalea and plan a visit to Pompeii. Compare routes, travel times and practical tips for a day out in southern Italy.',
    back: 'Back to About Scalea' },
  it: { slug: 'escursioni-e-pompei', title: 'Escursioni da Scalea e una giornata a Pompei', description: 'Scopri le escursioni nei dintorni di Scalea e organizza una giornata a Pompei con itinerari, tempi di viaggio e consigli pratici.',
    back: 'Torna alla sezione su Scalea' },
  de: { slug: 'ausfluege-und-pompeji', title: 'Ausflüge ab Scalea und ein Tag in Pompeji', description: 'Entdecken Sie Ausflugsziele rund um Scalea und planen Sie einen Tag in Pompeji mit Routen, Fahrzeiten und praktischen Tipps.',
    back: 'Zurück zu „Über Scalea“' },
  cs: { slug: 'vylety-a-pompeje', title: 'Výlety ze Scalei a návštěva Pompejí', description: 'Objevte tipy na výlety do okolí Scalei a naplánujte si den v Pompejích. Najdete zde trasy, dobu cesty a praktické rady.',
    back: 'Zpět na informace o Scalee' },
  pl: { slug: 'wycieczki-i-pompeje', title: 'Wycieczki ze Scalei i dzień w Pompejach', description: 'Poznaj pomysły na wycieczki ze Scalei i zaplanuj dzień w Pompejach. Sprawdź trasy, czas podróży i praktyczne wskazówki.',
    back: 'Wróć do informacji o Scalei' },
};

export function excursionGuide(language: string) {
  const guide = guides[language] || guides.en;
  return { ...guide, path: `/${guides[language] ? language : 'en'}/${guide.slug}/` };
}
