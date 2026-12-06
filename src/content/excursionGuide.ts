const guides: Record<string, { slug: string; title: string; back: string }> = {
  ru: { slug: 'marshruty-i-pompei', title: 'Маршруты из Скалеи и поездка в Помпеи', back: 'Вернуться в раздел «О Скалее»' },
  en: { slug: 'day-trips-and-pompeii', title: 'Day trips from Scalea and a visit to Pompeii', back: 'Back to About Scalea' },
  it: { slug: 'escursioni-e-pompei', title: 'Escursioni da Scalea e una giornata a Pompei', back: 'Torna alla sezione su Scalea' },
  de: { slug: 'ausfluege-und-pompeji', title: 'Ausflüge ab Scalea und ein Tag in Pompeji', back: 'Zurück zu „Über Scalea“' },
  cs: { slug: 'vylety-a-pompeje', title: 'Výlety ze Scalei a návštěva Pompejí', back: 'Zpět na informace o Scalee' },
  pl: { slug: 'wycieczki-i-pompeje', title: 'Wycieczki ze Scalei i dzień w Pompejach', back: 'Wróć do informacji o Scalei' },
};

export function excursionGuide(language: string) {
  const guide = guides[language] || guides.en;
  return { ...guide, path: `/${guides[language] ? language : 'en'}/${guide.slug}/` };
}
