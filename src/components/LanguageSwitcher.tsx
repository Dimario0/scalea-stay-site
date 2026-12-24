
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Globe, ChevronDown } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { LANGUAGES } from '../languages';
import { trackEvent } from '../analytics';
import { siteStorage } from '../context/storage';

export const LanguageSwitcher: React.FC<{ scrolled?: boolean }> = ({ scrolled }) => {
  const { language, setLanguage, currentLanguage } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  // AnimatePresence keeps the closing menu mounted. Ignore clicks until it reopens.
  const closing = useRef(false);

  const closeMenu = () => {
    closing.current = true;
    setIsOpen(false);
  };

  const chooseLanguage = (code: string) => {
    if (closing.current) return;
    closeMenu();
    // Only an explicit choice should override the browser on future visits to /.
    siteStorage.setItem('scalea_preferred_language', code);
    if (code === language) return;
    trackEvent('language_switch', {
      from_language: language,
      to_language: code,
      page_path: window.location.pathname
    });
    setLanguage(code);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        closeMenu();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => {
          closing.current = isOpen;
          setIsOpen(!isOpen);
        }}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl transition-colors text-[11px] font-bold uppercase tracking-wider border ${
          scrolled 
          ? 'bg-slate-100/80 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-white' 
          : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
        }`}
      >
        <Globe className="w-4 h-4" />
        <span className="hidden sm:inline">
          {currentLanguage.flag} {currentLanguage.name} · {currentLanguage.displayCode.toUpperCase()}
        </span>
        <span className="sm:hidden">
          {currentLanguage.flag} {currentLanguage.displayCode.toUpperCase()}
        </span>
        <ChevronDown className={`w-3 h-3 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-52 max-w-[calc(100vw-2rem)] rounded-2xl bg-white shadow-xl border border-slate-100 overflow-hidden z-50 origin-top-right"
          >
            <div className="py-1">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => chooseLanguage(lang.code)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-slate-50 transition-colors ${
                    language === lang.code ? 'text-indigo-600 font-semibold bg-indigo-50/50' : 'text-slate-700'
                  }`}
                >
                  <span className="text-lg">{lang.flag}</span>
                  <span className="text-sm">{lang.name}</span>
                  <span className="ml-auto text-[10px] font-black tracking-widest text-slate-400">
                    {lang.displayCode.toUpperCase()}
                  </span>
                  {language === lang.code && (
                    <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  )}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
