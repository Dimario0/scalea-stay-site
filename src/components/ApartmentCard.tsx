import React, { useState } from 'react';
import { Apartment } from '../types';
import { APARTMENT_COPY, getApartmentPageLink } from '../content/apartment';
import { CONTACT_INFO } from '../constants';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../analytics';
import { getLongStayCopy } from '../content/longStay';
import { getLongStayRoute } from '../content/longStayRoutes';
import { ITALIAN_HOME } from '../content/italianHome';

interface Props {
  apartment: Apartment;
  onSelectBeach: () => void;
}

const ApartmentCard: React.FC<Props> = ({ apartment, onSelectBeach }) => {
  const { t, language } = useLanguage();
  const copy = APARTMENT_COPY[language] || APARTMENT_COPY.ru;
  const apartmentPageLink = getApartmentPageLink(language);
  const [currentImg, setCurrentImg] = useState(0);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);

  const validImages = apartment.images.filter(img => typeof img === 'string' && img.trim() !== "");
  const displayImages = validImages.length > 0 ? validImages : ["https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1200&q=85"];

  const nextImg = () => setCurrentImg(p => (p < displayImages.length - 1 ? p + 1 : 0));
  const prevImg = () => setCurrentImg(p => (p > 0 ? p - 1 : displayImages.length - 1));

  const minSwipeDistance = 50;

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > minSwipeDistance;
    const isRightSwipe = distance < -minSwipeDistance;
    if (isLeftSwipe) nextImg();
    if (isRightSwipe) prevImg();
  };

  const openBeachRoute = () => {
    onSelectBeach();
    trackEvent('route_section_open', {
      source: 'apartment_card',
      route: 'beach',
    });
    document.getElementById('routes')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="group bg-white rounded-[40px] overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.03)] hover:shadow-[0_40px_80px_rgba(0,0,0,0.12)] transition-all duration-700 flex flex-col lg:flex-row border border-slate-100 mb-12">
      <div className="relative lg:w-3/5 aspect-video lg:aspect-auto overflow-hidden bg-slate-100 max-w-full" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
        <div className="flex h-full transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)]" style={{ transform: `translateX(-${currentImg * 100}%)` }}>
          {displayImages.map((img, idx) => (
            <img
              key={idx}
              src={img}
              className="w-full h-full object-cover flex-shrink-0"
              alt={`ScaleaStay - Scalea, Italy - ${t('navApartments')} photo ${idx + 1}`}
              loading={idx === currentImg || idx === (currentImg + 1) % displayImages.length || idx === (currentImg + displayImages.length - 1) % displayImages.length ? 'eager' : 'lazy'}
              decoding="async"
              referrerPolicy="no-referrer"
            />
          ))}
        </div>

        <div className="absolute top-6 left-6 right-6 flex justify-between items-start gap-2 pointer-events-none">
          <button type="button" onClick={openBeachRoute} className="pointer-events-auto bg-indigo-600/90 backdrop-blur-md px-4 py-2 rounded-2xl text-[10px] font-black uppercase tracking-widest text-white shadow-lg hover:bg-indigo-500 transition-colors active:scale-95">
            {t('beachRouteLabel')} <span aria-hidden="true">→</span>
          </button>
          <output aria-live="polite" className="shrink-0 rounded-xl bg-slate-950/75 px-3 py-2 text-xs font-bold text-white backdrop-blur-md">{currentImg + 1} / {displayImages.length}</output>
        </div>

        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-1.5 pointer-events-none">
          {displayImages.map((_, idx) => (
            <div key={idx} className={`h-1 rounded-full transition-all duration-500 ${currentImg === idx ? 'w-8 bg-white' : 'w-2 bg-white/40'}`} />
          ))}
        </div>

        <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 flex justify-between items-center opacity-100 lg:opacity-0 lg:group-hover:opacity-100 lg:focus-within:opacity-100 transition-opacity duration-500">
          <button type="button" onClick={prevImg} className="w-10 h-10 rounded-full bg-white/80 backdrop-blur shadow-lg flex items-center justify-center text-slate-900 hover:bg-white transition-all active:scale-90" aria-label={t('previousPhoto')}>←</button>
          <button type="button" onClick={nextImg} className="w-10 h-10 rounded-full bg-white/80 backdrop-blur shadow-lg flex items-center justify-center text-slate-900 hover:bg-white transition-all active:scale-90" aria-label={t('nextPhoto')}>→</button>
        </div>
      </div>

      <div className="p-5 sm:p-8 lg:p-12 lg:w-2/5 flex flex-col justify-center">
        <span className="text-[10px] sm:text-xs font-black uppercase tracking-[0.3em] text-indigo-600 mb-3">{copy.eyebrow}</span>
        <h3 className="text-3xl sm:text-4xl font-black tracking-tighter text-slate-900 mb-5 break-words hyphens-none">ScaleaStay</h3>
        <p className="text-slate-500 text-sm lg:text-base leading-relaxed mb-6 sm:mb-8 break-words hyphens-none">{getLongStayCopy(language).apartmentSummary}</p>
        <p className="text-slate-500 text-xs leading-relaxed mb-6 break-words">Via Giuseppe Saragat 11 · 87029 Scalea (CS), Italia · CIN: IT078138C2VN4E3MCD</p>

        <div className="flex flex-wrap gap-2 mb-10">
          {[...copy.facts, getLongStayCopy(language).wifi, getLongStayCopy(language).heating].map(fact => (
            <span key={fact} className="text-[10px] font-black uppercase tracking-widest px-3 py-1.5 bg-slate-50 text-slate-500 rounded-lg border border-slate-100 group-hover:border-indigo-100 group-hover:text-indigo-600 transition-colors break-words hyphens-none max-w-full">{fact}</span>
          ))}
        </div>

        {apartmentPageLink && (
          <a
            href={apartmentPageLink.path}
            data-analytics-source="apartment_card_details"
            className="mb-3 flex min-h-14 w-full items-center justify-center gap-3 rounded-[24px] bg-indigo-600 px-5 py-4 text-center font-bold leading-relaxed text-white transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            {apartmentPageLink.label} <span aria-hidden="true">→</span>
          </a>
        )}
        <a
          href={CONTACT_INFO.whatsappLink(getLongStayCopy(language).inquiry)}
          target="_blank"
          rel="noopener noreferrer"
          data-analytics-source="apartment_card"
          className="w-full py-5 bg-slate-900 text-white rounded-[24px] font-black text-center transition-all hover:bg-indigo-600 shadow-xl hover:-translate-y-1 active:scale-95"
        >
          {getLongStayCopy(language).availabilityCta}
        </a>
        <a href={getLongStayRoute(language).path}
          className="mt-4 rounded-xl bg-indigo-50 px-4 py-3 text-sm font-bold leading-relaxed text-indigo-700 underline underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4">
          {language === 'it' ? ITALIAN_HOME.winterLink : getLongStayRoute(language).rentalLink} →
        </a>
      </div>
    </div>
  );
};

export default ApartmentCard;
