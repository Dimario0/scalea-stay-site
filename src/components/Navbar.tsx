import { getLongStayCopy } from '../content/longStay';
import { getLongStayRoute } from '../content/longStayRoutes';
import { getRatesCopy } from '../content/seasonalRates';

import React, { useState, useEffect } from 'react';
import { CONTACT_INFO } from '../constants';
import { useLanguage } from '../context/LanguageContext';
import { LanguageSwitcher } from './LanguageSwitcher';
import { trackEvent } from '../analytics';

const ABOUT_LABELS: Record<string, string> = { ru: 'О Скалее', en: 'About Scalea', it: 'Su Scalea', de: 'Über Scalea', cs: 'O Scalee', pl: 'O Scalei' };

const Navbar: React.FC = () => {
  const { t, language } = useLanguage();
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);

    const sections = ['home', 'apartments', 'prices', 'long-stay', 'about', 'contact'];
    
    const handleActiveSection = () => {
      const scrollPosition = window.scrollY + 200;

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const { offsetTop, offsetHeight } = el;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleActiveSection);
    handleActiveSection();

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleActiveSection);
    };
  }, []);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === "Escape") setIsMobileMenuOpen(false); };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      setActiveSection(id);
      history.replaceState(null, "", `#${id}`);
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      if (id === 'routes') {
        trackEvent('route_section_open', { source: 'navigation' });
      }
    }
    setIsMobileMenuOpen(false);
  };

  const navLinks = [
    { name: t('navHome'), id: 'home' },
    { name: t('navApartments'), id: 'apartments' },
    { name: getRatesCopy(language).nav, id: 'prices' },
    { name: getLongStayRoute(language).nav, id: 'long-stay' },
    { name: ABOUT_LABELS[language] || ABOUT_LABELS.ru, id: 'about' },
    { name: t('navContact'), id: 'contact' },
  ];

  return (
    <nav className="site-navbar fixed top-0 left-0 right-0 z-50 pointer-events-none">
      <div className={`flex max-h-[calc(100dvh-1rem-env(safe-area-inset-bottom))] flex-col max-w-7xl mx-auto px-4 sm:px-6 pt-6 transition-transform duration-700 pointer-events-none ${scrolled ? 'translate-y-0' : 'translate-y-2'}`}>
        <div className={`site-nav-shell shrink-0 pointer-events-auto flex flex-nowrap xl:flex-wrap items-center justify-between gap-2 sm:gap-4 px-2 sm:px-6 md:px-10 py-3 sm:py-4 rounded-[32px] md:rounded-[40px] transition-colors duration-500 border ${
          scrolled 
          ? "bg-white border-white/20 shadow-[0_25px_60px_rgba(0,0,0,0.18)]" 
          : "bg-black/30 backdrop-blur-md border-white/10"
        }`}>
          <div 
            className="flex items-center space-x-2 sm:space-x-4 cursor-pointer group shrink-0" 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          >
            <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-xl md:rounded-2xl flex items-center justify-center text-white shadow-lg group-hover:rotate-12 transition-transform duration-500">
              <svg className="w-6 h-6 md:w-7 md:h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5"/>
              </svg>
            </div>
            <span className={`text-lg md:text-2xl font-black tracking-tight transition-colors duration-500 ${scrolled ? 'text-slate-900' : 'text-white'}`}>
              Scalea<span className="text-indigo-400 md:text-indigo-500">Stay</span>
            </span>
          </div>
          
          <div className={`hidden xl:flex order-3 w-full justify-center items-center p-1 rounded-2xl ${scrolled ? 'bg-slate-100/80' : 'bg-white/10'}`}>
            {navLinks.map((link, idx) => (
              <a 
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className={`px-3 xl:px-4 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 flex items-center justify-center leading-none ${
                  idx > 0 ? 'ml-0.5' : ''
                } ${
                  activeSection === link.id
                    ? scrolled 
                      ? 'bg-white text-indigo-600 shadow-sm' 
                      : 'bg-white text-slate-900 shadow-lg'
                    : scrolled
                      ? 'text-slate-500 hover:text-slate-900 hover:bg-white/50'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
              >
                {link.name}
              </a>
            ))}
          </div>

          <div className="site-nav-actions flex items-center gap-2 sm:gap-4">
            <LanguageSwitcher scrolled={scrolled} />
            
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className={`xl:hidden p-2.5 rounded-xl transition-all ${scrolled ? 'text-slate-900 bg-slate-100' : 'text-white bg-white/10'}`}
              aria-label={t('menuLabel')}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-primary-menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {isMobileMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16m-7 6h7" />
                )}
              </svg>
            </button>

            <a 
              href={CONTACT_INFO.whatsappLink(getLongStayCopy(language).inquiry)}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-source="navigation"
              className={`hidden xl:flex px-6 md:px-10 py-3 md:py-4 rounded-xl md:rounded-2xl text-[12px] md:text-xs font-bold uppercase tracking-widest transition-all shadow-2xl active:scale-95 items-center space-x-3 shrink-0 ${
                scrolled 
                ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-300/40' 
                : 'bg-white text-indigo-600 hover:bg-indigo-50 shadow-white/20'
              }`}
            >
              <span>{getLongStayCopy(language).shortCta}</span>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </a>
          </div>
        </div>

        <div id="mobile-primary-menu" inert={!isMobileMenuOpen} className={`site-mobile-menu flex min-h-0 flex-col xl:hidden mt-3 transition-[opacity,translate] duration-500 ${isMobileMenuOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-4 pointer-events-none'}`}>
          <div className="bg-white rounded-[24px] p-3 shadow-2xl border border-slate-200 space-y-1 overflow-y-auto overscroll-contain">
            {navLinks.map((link) => (
              <a 
                key={link.id}
                href={`#${link.id}`}
                onClick={(e) => scrollToSection(e, link.id)}
                className={`block px-4 py-3 rounded-xl text-base font-bold transition-all ${
                  activeSection === link.id
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                {link.name}
              </a>
            ))}
            <a 
              href={CONTACT_INFO.whatsappLink(getLongStayCopy(language).inquiry)}
              target="_blank"
              rel="noopener noreferrer"
              data-analytics-source="navigation"
              className="block w-full text-center px-4 py-3 bg-indigo-600 text-white rounded-2xl text-sm font-bold uppercase tracking-widest shadow-xl mt-2"
            >
              {getLongStayCopy(language).shortCta}
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
