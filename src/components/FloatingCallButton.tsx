
import React from 'react';
import { Phone } from 'lucide-react';
import { CONTACT_INFO } from '../constants';
import { useLanguage } from '../context/LanguageContext';
import { trackEvent } from '../analytics';

const FloatingCallButton: React.FC = () => {
  const { t } = useLanguage();

  return (
    <a 
      href={`tel:+${CONTACT_INFO.phone}`}
      data-analytics-manual="true"
      onClick={() => {
        const hrefStr = `tel:+${CONTACT_INFO.phone}`;
        trackEvent('contact_click', {
          contact_type: hrefStr.includes('wa.me') || hrefStr.includes('whatsapp') ? 'floating_whatsapp_button' : 'floating_phone_button',
          page_path: window.location.pathname
        });
      }}
      className="inline-flex min-h-11 items-center gap-2 rounded-2xl border border-white/30 px-4 py-2 text-white hover:bg-white/10"
    >
      <Phone className="w-5 h-5" />
      <span className="text-sm font-bold">{t('callUs')} · +{CONTACT_INFO.phone}</span>
    </a>
  );
};

export default FloatingCallButton;
