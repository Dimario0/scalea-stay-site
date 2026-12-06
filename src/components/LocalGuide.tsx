import React from 'react';
import { renderNearby } from '../content/nearbyMarkup';
import { useLanguage } from '../context/LanguageContext';
import { ArrowRight, Footprints, Home, Landmark, Plane, Utensils, Waves } from 'lucide-react';
import { trackEvent } from '../analytics';

export const LocalGuideContent: React.FC<{language:string}> = ({language}) => {
  const content = language === 'it' ? {
    eyebrow:'Organizza il soggiorno',title:'Guide utili per vivere Scalea con semplicità',subtitle:'Appartamento, arrivo, spostamenti a piedi, mare, centro storico e idee per la sera.',cards:[
      {href:'/it/appartamento-scalea-vicino-mare/',icon:<Home className="w-5 h-5" />,title:'Appartamento vicino al mare',event:'commercial_landing_open'},
      {href:'/it/come-arrivare-da-lamezia-terme-a-scalea/',icon:<Plane className="w-5 h-5" />,title:'Da Lamezia Terme a Scalea',event:'seo_guide_open'},
      {href:'/it/scalea-senza-auto/',icon:<Footprints className="w-5 h-5" />,title:'Scalea senza auto',event:'seo_guide_open'},
      {href:'/it/spiagge-scalea/',icon:<Waves className="w-5 h-5" />,title:'Spiagge di Scalea',event:'seo_guide_open'},
      {href:'/it/centro-storico-scalea-sera/',icon:<Landmark className="w-5 h-5" />,title:'Centro storico e sera',event:'seo_guide_open'},
      {href:'/it/dove-mangiare-scalea/',icon:<Utensils className="w-5 h-5" />,title:'Dove mangiare a Scalea',event:'seo_guide_open'}
    ]
  } : language === 'pl' ? {
    eyebrow:'Zaplanuj pobyt',title:'Praktyczne przewodniki po Scalei',subtitle:'Apartament, dojazd, poruszanie się pieszo, plaże, stare miasto i pomysły na wieczór.',cards:[
      {href:'/pl/apartament-scalea-blisko-morza/',icon:<Home className="w-5 h-5" />,title:'Apartament blisko morza',event:'commercial_landing_open'},
      {href:'/pl/jak-dojechac-z-lamezia-terme-do-scalei/',icon:<Plane className="w-5 h-5" />,title:'Z Lamezia Terme do Scalei',event:'seo_guide_open'},
      {href:'/pl/scalea-bez-samochodu/',icon:<Footprints className="w-5 h-5" />,title:'Scalea bez samochodu',event:'seo_guide_open'},
      {href:'/pl/plaze-scalea/',icon:<Waves className="w-5 h-5" />,title:'Plaże w Scalei',event:'seo_guide_open'},
      {href:'/pl/stare-miasto-scalea-wieczorem/',icon:<Landmark className="w-5 h-5" />,title:'Stare miasto wieczorem',event:'seo_guide_open'},
      {href:'/pl/gdzie-zjesc-scalea/',icon:<Utensils className="w-5 h-5" />,title:'Gdzie zjeść w Scalei',event:'seo_guide_open'}
    ]
  } : null;
  return <><div dangerouslySetInnerHTML={{ __html: renderNearby(language) }} />{content && <section className="pb-6 px-4 bg-slate-50"><div className="max-w-6xl mx-auto rounded-3xl bg-slate-950 text-white px-5 py-6"><h3 className="text-2xl mb-3">{content.title}</h3><div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2">{content.cards.map(card => <a key={card.href} href={card.href} onClick={()=>trackEvent(card.event,{source:'guide_cards',language,href:card.href})} className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-3 min-h-12 text-sm font-semibold hover:bg-white/20">{card.icon}<span className="flex-1">{card.title}</span><ArrowRight className="w-4 h-4 shrink-0" /></a>)}</div></div></section>}</>;
};
const LocalGuide: React.FC = () => { const {language} = useLanguage(); return <LocalGuideContent language={language} />; };
export default LocalGuide;
