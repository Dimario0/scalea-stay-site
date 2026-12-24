import { excursionGuide } from '../src/content/excursionGuide';
import { renderNearby } from '../src/content/nearbyMarkup';
import { NEARBY_PHOTOS } from '../src/content/nearbyPhotos';
import { LANGUAGES } from '../src/languages';
import { getApartmentPageLink } from '../src/content/apartment';

export function renderExcursionGuide(language: string) {
  const guide = excursionGuide(language);
  const links = LANGUAGES.map(item => `<a href="${excursionGuide(item.code).path}" lang="${item.code}" hreflang="${item.code}">${item.flag} ${item.name}</a>`).join('');
  const current = LANGUAGES.find(item => item.code === language)!;
  const apartment = getApartmentPageLink(language);
  return `<!doctype html><html lang="${language}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${guide.title} | ScaleaStay</title>
<meta name="description" content="${guide.description}">
<meta property="og:type" content="article">
<meta property="og:title" content="${guide.title} | ScaleaStay">
<meta property="og:description" content="${guide.description}">
<meta property="og:url" content="https://scaleastay.com${guide.path}">
<meta property="og:image" content="https://scaleastay.com${NEARBY_PHOTOS.scalea.src}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="https://scaleastay.com${NEARBY_PHOTOS.scalea.src}">
<link rel="canonical" href="https://scaleastay.com${guide.path}"><style>
*{box-sizing:border-box}body{margin:0;background:#f8fafc;color:#0f172a;font:16px/1.5 system-ui,sans-serif}.bar,.intro,footer{padding:18px max(20px,calc((100vw - 1100px)/2))}.bar{display:flex;align-items:center;justify-content:space-between;background:#0f172a;color:white}.brand{font-size:23px;font-weight:800}.brand span{color:#a5b4fc}a{color:inherit}.bar a{text-decoration:none}summary{cursor:pointer}header details{position:relative}header nav{position:absolute;z-index:1;right:0;min-width:170px;padding:8px;background:#fff;color:#0f172a;border-radius:12px;box-shadow:0 6px 24px #0002}header nav a{display:block;padding:7px}.intro a,footer a{color:#4338ca}.intro h1{max-width:900px;margin:12px 0 0;font:700 clamp(32px,5vw,56px)/1.1 Georgia,serif}footer{display:flex;gap:18px;flex-wrap:wrap}
</style></head><body><header class="bar"><a class="brand" href="/${language}/">Scalea<span>Stay</span></a><details><summary>${current.flag} ${current.displayCode.toUpperCase()}</summary><nav>${links}</nav></details></header><main><div class="intro"><a href="/${language}/#about">← ${guide.back}</a><h1>${guide.title}</h1></div>${renderNearby(language, { guide: true })}</main><footer><a href="/${language}/#about">← ${guide.back}</a>${apartment ? `<a href="${apartment.path}">${apartment.label} →</a>` : ''}</footer></body></html>`;
}
