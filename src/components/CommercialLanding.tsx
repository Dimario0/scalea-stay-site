import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Car, CheckCircle2, MapPin, MessageCircle, ShoppingBasket, TrainFront, Waves } from 'lucide-react';
import { CONTACT_INFO } from '../constants';
import { useLanguage } from '../context/LanguageContext';
import { useSiteData } from '../context/SiteContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { getLongStayCopy } from '../content/longStay';
import { getLongStayRoute } from '../content/longStayRoutes';
import { getCommercialFaqItems } from '../content/faq';
import { APARTMENT_COPY } from '../content/apartment';
import LongStay from './LongStay';
import StayInquiry from './StayInquiry';
import ApartmentGallery from './ApartmentGallery';
import MobileStayInquiry from './MobileStayInquiry';
import SeasonalRates from './SeasonalRates';
import ApartmentWalkingLinks from './ApartmentWalkingLinks';
import { STATION_WALK } from '../content/arrival';
import { APARTMENT_PAGE_COPY, IT_SEASIDE_INTRO } from '../content/apartmentPage';

type LandingFact = {
  label: string;
  value: string;
};

type LandingCopy = {
  eyebrow: string;
  title: string;
  subtitle: string;
  cta: string;
  homeLabel: string;
  apartmentTitle: string;
  apartmentText: string;
  amenities: [string, string, string, string];
  facts: [LandingFact, LandingFact, LandingFact, LandingFact];
  locationTitle: string;
  locationText: string;
  directTitle: string;
  directText: string;
  directPoints: [string, string, string];
  faqTitle: string;
  seoTitle: string;
  seoDescription: string;
  canonicalPath: string;
};

const COPY: Record<'it' | 'pl', LandingCopy> = {
  it: {
    eyebrow: 'Scalea • Calabria • Riviera dei Cedri',
    title: IT_SEASIDE_INTRO.title,
    subtitle: IT_SEASIDE_INTRO.sleeping,
    cta: 'Indica le tue date',
    homeLabel: 'Appartamenti a Scalea',
    apartmentTitle: 'Una base comoda per la vacanza in Calabria',
    apartmentText: 'L’appartamento è luminoso e accogliente, con aria condizionata, cucina attrezzata, terrazza e parcheggio. Ospita fino a 4 persone ed è adatto sia a soggiorni brevi sia a vacanze più lunghe.',
    amenities: ['Aria condizionata', 'Cucina attrezzata', 'Terrazza', 'Parcheggio'],
    facts: [
      { label: 'Spiaggia', value: 'Circa 500 m · 5–8 min' },
      { label: 'Interspar', value: '230 m · circa 3 min' },
      { label: 'Stazione di Scalea', value: STATION_WALK.it.metric },
      { label: 'Centro storico', value: '950 m · circa 13 min' },
    ],
    locationTitle: 'Mare e servizi quotidiani a pochi minuti',
    locationText: 'La posizione permette di vivere Scalea con semplicità: il mare è vicino, il supermercato è a pochi minuti e anche la stazione ferroviaria è raggiungibile a piedi. Il centro storico e Torre Talao sono comodi per una passeggiata serale.',
    directTitle: 'Contatto diretto con il proprietario',
    directText: 'Per conoscere disponibilità e condizioni del soggiorno puoi scrivere direttamente su WhatsApp. Ricevi una risposta sulle date senza dover cercare il contatto su altre piattaforme.',
    directPoints: ['Controllo rapido delle date', 'Contatto diretto', 'Informazioni pratiche prima dell’arrivo'],
    faqTitle: 'Domande frequenti su ScaleaStay',
    seoTitle: 'Appartamento a Scalea vicino al mare | ScaleaStay',
    seoDescription: 'Appartamento a Scalea fino a 4 ospiti: spiaggia a circa 500 m, 5–8 minuti a piedi, Wi-Fi, cucina, terrazza e parcheggio. Stazione a 550 m (7 min a piedi). Chiedi disponibilità e prezzo su WhatsApp.',
    canonicalPath: '/it/appartamento-scalea-vicino-mare/',
  },
  pl: {
    eyebrow: 'Scalea • Kalabria • Riviera dei Cedri',
    title: 'Apartament w Scalei blisko morza',
    subtitle: 'ScaleaStay to nowoczesny apartament w wygodnej części Scalei. Plaża, Interspar, dworzec i centrum są dostępne pieszo.',
    cta: 'Podaj swój termin',
    homeLabel: 'Apartamenty w Scalei',
    apartmentTitle: 'Wygodna baza na wakacje w Kalabrii',
    apartmentText: 'Jasny i przytulny apartament z klimatyzacją, wyposażoną kuchnią, tarasem i parkingiem. Może pomieścić do 4 gości i sprawdzi się zarówno na krótki wyjazd, jak i dłuższy urlop.',
    amenities: ['Klimatyzacja', 'Wyposażona kuchnia', 'Taras', 'Parking'],
    facts: [
      { label: 'Plaża', value: 'Około 500 m · 5–8 min' },
      { label: 'Interspar', value: '230 m · około 3 min' },
      { label: 'Dworzec Scalea', value: STATION_WALK.pl.metric },
      { label: 'Historyczne centrum', value: '950 m · około 13 min' },
    ],
    locationTitle: 'Morze i codzienne zakupy w zasięgu spaceru',
    locationText: 'Lokalizacja ułatwia pobyt bez ciągłego korzystania z samochodu: plaża jest blisko, Interspar kilka minut od apartamentu, a na dworzec można dojść pieszo. Historyczne centrum i Torre Talao są dobrym celem na wieczorny spacer.',
    directTitle: 'Bezpośredni kontakt z właścicielem',
    directText: 'Dostępność i warunki pobytu możesz szybko sprawdzić przez WhatsApp. Otrzymasz informację o terminach bez szukania kontaktu na innych platformach.',
    directPoints: ['Szybkie sprawdzenie terminów', 'Bezpośredni kontakt', 'Praktyczne informacje przed przyjazdem'],
    faqTitle: 'Najczęstsze pytania o ScaleaStay',
    seoTitle: 'Apartament w Scalei blisko morza | ScaleaStay',
    seoDescription: 'Apartament w Scalei do 4 gości: plaża około 500 m, 5–8 minut pieszo, Wi-Fi, kuchnia, taras i parking. Dworzec 550 m (7 min pieszo). Zapytaj o wolny termin i cenę przez WhatsApp.',
    canonicalPath: '/pl/apartament-scalea-blisko-morza/',
  },
};

const FACT_ICONS = [Waves, ShoppingBasket, TrainFront, MapPin];
const AMENITY_ICONS = [CheckCircle2, CheckCircle2, CheckCircle2, CheckCircle2];

const setDescription = (value: string) => {
  const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (meta) meta.setAttribute('content', value);
};

const setCanonical = (value: string) => {
  const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (canonical) canonical.setAttribute('href', value);
};

const CommercialLanding: React.FC = () => {
  const { language, t } = useLanguage();
  const { data } = useSiteData();
  const navigate = useNavigate();

  const supportedLanguage: 'it' | 'pl' | null = language === 'it' || language === 'pl' ? language : null;
  const copy = supportedLanguage ? COPY[supportedLanguage] : COPY.it;
  const stayCopy = getLongStayCopy(language);

  useEffect(() => {
    document.getElementById('prerender-faq-schema')?.remove();
  }, []);

  useEffect(() => {
    if (!supportedLanguage) {
      navigate(`/${language}/`, { replace: true });
      return;
    }

    const expectedPath = copy.canonicalPath;
    if (window.location.pathname !== expectedPath) {
      navigate(expectedPath, { replace: true });
      return;
    }

    const canonicalUrl = `https://scaleastay.com${expectedPath}`;
    document.title = copy.seoTitle;
    setDescription(copy.seoDescription);
    setCanonical(canonicalUrl);

    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    const ogDescription = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    const ogUrl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    const twitterTitle = document.querySelector<HTMLMetaElement>('meta[property="twitter:title"]');
    const twitterDescription = document.querySelector<HTMLMetaElement>('meta[property="twitter:description"]');
    const twitterUrl = document.querySelector<HTMLMetaElement>('meta[property="twitter:url"]');

    if (ogTitle) ogTitle.setAttribute('content', copy.seoTitle);
    if (ogDescription) ogDescription.setAttribute('content', copy.seoDescription);
    if (ogUrl) ogUrl.setAttribute('content', canonicalUrl);
    if (twitterTitle) twitterTitle.setAttribute('content', copy.seoTitle);
    if (twitterDescription) twitterDescription.setAttribute('content', copy.seoDescription);
    if (twitterUrl) twitterUrl.setAttribute('content', canonicalUrl);
  }, [copy, language, navigate, supportedLanguage]);

  if (!supportedLanguage) return null;

  const apartment = data.apartments[0];
  const apartmentPageCopy = APARTMENT_PAGE_COPY[supportedLanguage];
  const whatsappUrl = CONTACT_INFO.whatsappLink(getLongStayCopy(language).inquiry);
  const faqItems = getCommercialFaqItems(supportedLanguage);
  const faqSchema = {
    '@context': 'https://schema.org', '@type': 'FAQPage',
    '@id': `https://scaleastay.com${copy.canonicalPath}#faq`,
    url: `https://scaleastay.com${copy.canonicalPath}#faq`, inLanguage: supportedLanguage,
    mainEntity: faqItems.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  };

  return (
    <div className="min-h-[100dvh] bg-white pb-24 text-slate-900 md:pb-0">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replaceAll('<', '\\u003c') }} />
      <header className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <a href={`/${language}/`} className="font-black text-xl tracking-tight text-slate-950" aria-label="ScaleaStay">
            Scalea<span className="text-indigo-600">Stay</span>
          </a>
          <div className="flex items-center gap-3">
            <LanguageSwitcher scrolled />
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-source="commercial_landing_header"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-black uppercase tracking-wider text-white"
            >
              WhatsApp <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </header>

      <main>
        <nav aria-label="Breadcrumb" className="px-4 py-3 border-b border-slate-100 bg-white">
          <div className="max-w-6xl mx-auto flex items-center gap-2 text-xs font-bold text-slate-500">
            <a href={`/${language}/`} className="hover:text-indigo-600">{copy.homeLabel}</a>
            <span aria-hidden="true">/</span>
            <span className="text-slate-700">{copy.title}</span>
          </div>
        </nav>

        <section className="bg-slate-950 text-white px-4 py-16 sm:py-20">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_0.95fr] gap-10 items-center">
            <div>
              <p className="text-indigo-300 text-xs font-black uppercase tracking-[0.28em] mb-5">{copy.eyebrow}</p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.98] mb-6 hyphens-none">{copy.title}</h1>
              <p className="text-slate-300 text-lg leading-relaxed max-w-2xl mb-8">{copy.subtitle}</p>
              {supportedLanguage === 'it' && <p className="text-slate-300 text-lg leading-relaxed max-w-2xl mb-6">{IT_SEASIDE_INTRO.walking}</p>}
              <a
                href="#apartment-stay-inquiry"
                data-analytics-source="commercial_landing_hero"
                className="inline-flex items-center gap-3 rounded-2xl bg-indigo-600 px-6 py-4 font-black text-white shadow-xl active:scale-95"
              >
                <MessageCircle className="w-5 h-5" /> {copy.cta}
              </a>
              {supportedLanguage === 'it' && <ApartmentWalkingLinks />}
            </div>

            <ApartmentGallery key={supportedLanguage} images={apartment?.images || []} language={supportedLanguage} />
              <div className="mt-6 rounded-2xl bg-slate-50 p-5" data-sleeping-arrangement>
                <h2 className="sleeping-title mb-3 text-lg text-slate-950">{apartmentPageCopy.sleepingTitle}</h2>
                <p className="text-sm leading-relaxed text-slate-700">{apartmentPageCopy.bedroom}</p>
                <p className="mt-2 text-sm leading-relaxed text-slate-700">{apartmentPageCopy.livingRoom}</p>
              </div>
          </div>
        </section>

        <section className="px-4 py-10 border-b border-slate-100">
          <div className="max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3">
            {copy.facts.map((fact, index) => {
              const Icon = FACT_ICONS[index];
              return (
                <div key={fact.label} className="rounded-2xl border border-slate-100 bg-slate-50 p-4 sm:p-5">
                  <Icon className="w-5 h-5 text-indigo-600 mb-3" />
                  <p className="text-xs font-black uppercase tracking-wider text-slate-500">{fact.label}</p>
                  <p className="mt-1 text-sm sm:text-base font-black text-slate-950">{fact.value}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="apartments" className="px-4 py-16">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tighter mb-5 hyphens-none">{copy.apartmentTitle}</h2>
              <p className="font-bold text-indigo-600 mb-3">{APARTMENT_COPY[supportedLanguage].facts[0]}</p>



              <p className="text-sm text-slate-500 leading-relaxed mt-4">Via Giuseppe Saragat 11 · 87029 Scalea (CS), Italia · CIN: IT078138C2VN4E3MCD</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[...copy.amenities, stayCopy.wifi, stayCopy.heating].map((item, index) => {
                const Icon = AMENITY_ICONS[index] || CheckCircle2;
                return (
                  <div key={item} className="rounded-2xl border border-slate-100 p-5 flex items-center gap-3">
                    <Icon className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span className="text-sm font-bold text-slate-700">{item}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <SeasonalRates language={supportedLanguage} />

        <StayInquiry key={supportedLanguage} language={supportedLanguage} whatsappUrl={whatsappUrl} />

        <section className="px-4 py-16 bg-sky-50/70">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 items-start">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tighter mb-5">{copy.locationTitle}</h2>
              <p className="text-slate-600 leading-relaxed text-base sm:text-lg">{copy.locationText}</p>
            </div>
            <div className="rounded-3xl bg-white p-6 border border-sky-100 shadow-sm space-y-5">
              {copy.facts.slice(0, 3).map((fact, index) => {
                const Icon = FACT_ICONS[index];
                return (
                  <div key={fact.label} className="flex gap-4 items-center">
                    <Icon className="w-6 h-6 text-indigo-600 shrink-0" />
                    <span className="font-black">{fact.label} · {fact.value}</span>
                  </div>
                );
              })}
              <div className="flex gap-4 items-center">
                <Car className="w-6 h-6 text-slate-600 shrink-0" />
                <span className="font-black">{copy.amenities[3]}</span>
              </div>
            </div>
          </div>
        </section>

        <LongStay showLocation={supportedLanguage !== 'it'} />

        <section className="px-4 py-16 bg-slate-950 text-white">
          <div className="max-w-5xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tighter mb-5">{t('directBookTitle')}</h2>
              <p className="text-slate-300 leading-relaxed text-base sm:text-lg">{stayCopy.terms}</p>
            </div>
            <div>
              <div className="space-y-3 mb-6">
                {[t('directBookItem1'), t('directBookItem2'), t('directBookItem3')].map((point) => (
                  <div key={point} className="flex items-center gap-3 rounded-2xl bg-white/5 border border-white/10 px-4 py-4">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span className="font-bold">{point}</span>
                  </div>
                ))}
              </div>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-analytics-source="commercial_landing_direct"
                className="inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-emerald-500 px-6 py-4 font-black text-white"
              >
                <MessageCircle className="w-5 h-5" /> {stayCopy.availabilityCta}
              </a>
            </div>
          </div>
        </section>

        <section id="faq" className="px-4 py-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl sm:text-4xl font-black tracking-tighter text-center mb-8">{copy.faqTitle}</h2>
            <div className="space-y-3">
              {faqItems.map((item) => (
                <div key={item.q} id={item.id} className="rounded-2xl border border-slate-100 p-5 sm:p-6">
                  <h3 className={`font-black text-slate-950 mb-2${item.link ? ' hyphens-none text-balance' : ''}`}>{item.q}</h3>
                  <p className="text-slate-600 leading-relaxed">{item.a}</p>
                  {item.link && (
                    <a
                      href={item.link.href}
                      className="mt-2 inline-flex min-h-11 items-center gap-2 font-bold text-indigo-700 hover:text-indigo-900 focus-visible:outline-offset-4"
                    >
                      <span className="underline underline-offset-4">{item.link.label}</span>
                      <span aria-hidden="true">→</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="px-4 py-8 border-t border-slate-100 text-center text-xs font-bold text-slate-500">
        <a href={`/${language}/`} className="hover:text-indigo-600">ScaleaStay</a> · Via Giuseppe Saragat 11 · 87029 Scalea (CS), Italia
      </footer>
      <MobileStayInquiry key={supportedLanguage} language={supportedLanguage} />
    </div>
  );
};

export default CommercialLanding;
