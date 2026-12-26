import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');
const SITE_ORIGIN = 'https://scaleastay.com';

const stayRoutes = {
  ru: '/ru/zimnee-prozhivanie-scalea/', en: '/en/winter-long-stays-scalea/',
  it: '/it/soggiorni-lunghi-scalea/', de: '/de/ueberwintern-scalea/',
  cs: '/cs/zimni-dlouhodobe-pobyty-scalea/', pl: '/pl/zimowe-dluzsze-pobyty-scalea/',
};
const pages = [
  ...Object.entries(stayRoutes).filter(([lang]) => lang !== 'it').map(([lang, url]) => [url.slice(1)+'index.html', lang, url]),
  ['it/soggiorni-lunghi-scalea/index.html','it','/it/soggiorni-lunghi-scalea/'],
  ['ru/index.html','ru','/ru/'],['en/index.html','en','/en/'],['it/index.html','it','/it/'],['de/index.html','de','/de/'],['cs/index.html','cs','/cs/'],['pl/index.html','pl','/pl/'],
  ['it/appartamento-scalea-vicino-mare/index.html','it','/it/appartamento-scalea-vicino-mare/'],
  ['pl/apartament-scalea-blisko-morza/index.html','pl','/pl/apartament-scalea-blisko-morza/'],
  ['it/come-arrivare-da-lamezia-terme-a-scalea/index.html','it','/it/come-arrivare-da-lamezia-terme-a-scalea/'],
  ['pl/jak-dojechac-z-lamezia-terme-do-scalei/index.html','pl','/pl/jak-dojechac-z-lamezia-terme-do-scalei/'],
  ['it/scalea-senza-auto/index.html','it','/it/scalea-senza-auto/'],
  ['pl/scalea-bez-samochodu/index.html','pl','/pl/scalea-bez-samochodu/'],
  ['it/spiagge-scalea/index.html','it','/it/spiagge-scalea/'],
  ['pl/plaze-scalea/index.html','pl','/pl/plaze-scalea/'],
  ['it/centro-storico-scalea-sera/index.html','it','/it/centro-storico-scalea-sera/'],
  ['pl/stare-miasto-scalea-wieczorem/index.html','pl','/pl/stare-miasto-scalea-wieczorem/'],
  ['it/dove-mangiare-scalea/index.html','it','/it/dove-mangiare-scalea/'],
  ['pl/gdzie-zjesc-scalea/index.html','pl','/pl/gdzie-zjesc-scalea/'],
].map(([file,lang,url]) => ({file,lang,canonical:`${SITE_ORIGIN}${url}`}));

const stalePatterns = [/Casa Marittima/i,/400\s*(?:m|metri|meters?|meter|metrů|метр)/i,/(?:Beach|Strand|Spiaggia|Pláž|Пляж)\s*6\s*(?:min|мин)/i,/>faqQ(?:6|8)</i,/>faqA(?:6|8)</i];
// Match the old beach claim without applying it to other local landmarks.
stalePatterns.push(/(?:пляж[а-яё]*|beach|spiaggia|mare|strand|pláž[íe]?|plaż[ayę])[^<.\n]{0,50}?\b600\s*(?:[mм]\b|м(?=[^а-яё]|$)|metr|метр)/iu);
const fail = (m) => { console.error(`SEO BUILD VERIFY FAILED: ${m}`); process.exitCode = 1; };

// Check both the published discovery guide and its source, including stale builds.
const llmsFiles = ['public/llms.txt', 'dist/llms.txt'];
const llmsStalePatterns = [
  ...stalePatterns,
  /do not state a fixed walking (?:distance|time)/i,
  /do not (?:invent|claim|state)[^.\n]*wi[-\u2010-\u2015 ]?fi (?:availability|is available)/i,
  /(?:no|without) wi[-\u2010-\u2015 ]?fi/i,
  /wi[-\u2010-\u2015 ]?fi[^.\n]*(?:not (?:available|installed)|unavailable|unconfirmed|coming soon|planned)/i,
];
const llmsRequiredFacts = [
  ['current brand', /^# ScaleaStay$/m],
  ['confirmed beach distance and approximate walking time', /beach is about 500 m away, a 5[–-]8 minute walk/i],
  ['installed Wi-Fi', /Wi[-\u2010-\u2015 ]?Fi is installed and available\./i],
];
const llmsContents = [];
for (const file of llmsFiles) {
  const filePath = path.join(ROOT, file);
  if (!existsSync(filePath)) { fail(`missing ${file}`); continue; }
  const content = readFileSync(filePath, 'utf8');
  llmsContents.push(content);
  for (const pattern of llmsStalePatterns) {
    if (pattern.test(content)) fail(`${file}: stale public copy matched ${pattern}`);
  }
  for (const [fact, pattern] of llmsRequiredFacts) {
    if (!pattern.test(content)) fail(`${file}: missing ${fact}`);
  }
}
if (llmsContents.length === 2 && llmsContents[0] !== llmsContents[1]) {
  fail('dist/llms.txt differs from public/llms.txt; rebuild before publishing');
}

if (!existsSync(DIST)) fail('dist directory is missing');
for (const p of pages) {
  const filePath = path.join(DIST,p.file);
  if (!existsSync(filePath)) { fail(`missing ${p.file}`); continue; }
  const html = readFileSync(filePath,'utf8');
  if (!new RegExp(`<html lang=["']${p.lang}["']`,'i').test(html)) fail(`${p.file}: wrong html lang`);
  if (!html.includes(`rel="canonical" href="${p.canonical}"`)) fail(`${p.file}: missing self canonical`);
  if (!/meta name="robots" content="index,follow,max-image-preview:large"/i.test(html)) fail(`${p.file}: not explicitly indexable`);
  const h1 = html.match(/<h1(?:\s|>)/gi)?.length ?? 0;
  if (h1 !== 1) fail(`${p.file}: expected one H1, found ${h1}`);
  const commercial = /\/(?:appartamento-scalea-vicino-mare|apartament-scalea-blisko-morza)\//.test(p.canonical);
  const home = /^[a-z]{2}\/index\.html$/.test(p.file);
  if (home) {
    for (const key of ['name="description"', 'property="og:description"', 'property="twitter:description"']) {
      const content = html.match(new RegExp(`<meta ${key} content="([^"]*)"`, 'i'))?.[1] || '';
      if (!/500\s*[mм]/u.test(content) || !content.includes('5–8')) {
        fail(`${p.file}: ${key} must include the beach distance and walking time`);
      }
    }
  }
  if (commercial) {
    const description = html.match(/<meta name="description" content="([^"]*)"/i)?.[1] || '';
    if (!description.includes('4 ') || !description.includes('500 m') || !description.includes('5–8') || !description.includes('Wi-Fi') || !description.includes('WhatsApp') || /fuori stagione|soggiorni lunghi|dłuższe pobyty/i.test(description)) {
      fail(`${p.file}: commercial description must describe the apartment, capacity and direct date enquiry`);
    }
    for (const name of ['og:description', 'twitter:description']) {
      if (!html.includes(`property="${name}" content="${description}"`)) fail(`${p.file}: ${name} differs from commercial description`);
    }
  }
  if (home || commercial) {
    const body = html.split('<body')[1] || '';
    if (!body.includes('id="apartments"')) fail(`${p.file}: apartment content missing from initial HTML`);
    if (!body.includes('id="faq"')) fail(`${p.file}: FAQ content missing from initial HTML`);
    const schemaSource = html.match(/<script id="prerender-faq-schema" type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
    try {
      const faq = JSON.parse(schemaSource || 'null');
      const italianApartment = commercial && p.lang === 'it';
      const expectedCount = italianApartment ? 13 : commercial ? 12 : 11;
      if (!faq || faq.inLanguage !== p.lang || faq.mainEntity?.length !== expectedCount || faq.url !== `${p.canonical}#faq`) {
        fail(`${p.file}: missing or incomplete localized FAQ schema`);
      } else {
        const escape = (value) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
        for (const item of faq.mainEntity) {
          if (!body.includes(`<summary data-faq-question style="cursor:pointer;font-weight:700">${escape(item.name)}</summary>`) || !body.includes(`<p>${escape(item.acceptedAnswer.text)}</p>`)) {
            fail(`${p.file}: FAQ schema and initial visible content disagree: ${item.name}`);
          }
        }
        const question = 'Si può soggiornare in quattro a Scalea senza auto?';
        const answers = faq.mainEntity.filter(item => item.name === question);
        if (answers.length !== (italianApartment ? 1 : 0)) {
          fail(`${p.file}: the Italian car-free FAQ must appear only on the Italian apartment page`);
        }
        if (italianApartment) {
          const card = body.match(/<details\b[^>]*>[\s\S]*?<\/details>/g)?.find(block => block.includes(question));
          if (!card?.includes('id="faq-senza-auto"') || !card.includes('<a href="/it/scalea-senza-auto/">Scopri Scalea senza auto')) {
            fail(`${p.file}: missing walking guide link in the car-free FAQ`);
          }
        }
      }
    } catch { fail(`${p.file}: invalid FAQ JSON`); }
    try {
      const graphs = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m => { const j = JSON.parse(m[1]); return j['@graph'] || [j]; });
      const apartment = graphs.find(j => j['@id'] === `${SITE_ORIGIN}/#scaleastay-apartment`);
      const stationWalk = /550 [mм].{0,16}7[- ]/;
      const station = apartment?.additionalProperty?.find(item => item.name === 'Scalea–Santa Domenica Talao');
      if (!stationWalk.test(station?.value)) fail(`${p.file}: missing station walk in accommodation schema`);
      for (const tag of ['name="description"', 'property="og:description"', 'property="twitter:description"']) {
        const description = html.match(new RegExp(`<meta ${tag} content="([^"]*)"`, 'i'))?.[1];
        if (!stationWalk.test(description)) fail(`${p.file}: missing station walk in ${tag}`);
      }
      if (home && !stationWalk.test(html.match(/<section id="routes"[^>]*>(.*?)<\/section>/s)?.[1])) {
        fail(`${p.file}: station walk missing from routes`);
      }
      if (commercial && !stationWalk.test(graphs.find(g => g['@type'] === 'FAQPage')?.mainEntity
        ?.find(item => item.acceptedAnswer.text.includes('Scalea–Santa Domenica Talao'))?.acceptedAnswer.text)) {
        fail(`${p.file}: station walk missing from train FAQ`);
      }
      if (apartment?.numberOfBedrooms !== 1 || apartment?.occupancy?.value !== 4 || apartment?.identifier !== 'IT078138C2VN4E3MCD' || apartment?.address?.streetAddress !== 'Via Giuseppe Saragat 11') {
        fail(`${p.file}: incomplete confirmed accommodation schema`);
      }
      if (!body.includes('CIN: IT078138C2VN4E3MCD') || !body.includes('Via Giuseppe Saragat 11') || !/500\s*[mм]/.test(body) || !body.includes('5–8')) {
        fail(`${p.file}: confirmed location/identifier missing from initial visible HTML`);
      }
      if (commercial && !graphs.some(j => j['@type'] === 'WebPage' && j.about?.['@id'] === apartment?.['@id'])) {
        fail(`${p.file}: commercial WebPage must refer to the declared accommodation`);
      }
      if (commercial && !graphs.some(j => j['@type'] === 'WebPage' && j.url === p.canonical && j.description === html.match(/<meta name="description" content="([^"]*)"/i)?.[1])) {
        fail(`${p.file}: commercial WebPage description differs from the search description`);
      }
    } catch { fail(`${p.file}: invalid accommodation JSON`); }
  }
  if (p.canonical === SITE_ORIGIN + stayRoutes[p.lang]) {
    const winterForm = html.match(/<form\s[^>]*data-analytics-source="winter_stay_inquiry"[^>]*>([\s\S]*?)<\/form>/g) || [];
    if (winterForm.length !== 1 || !winterForm[0].includes('data-minimum-stay="month"') || !winterForm[0].includes(`data-language="${p.lang}"`) || !winterForm[0].includes('data-inquiry-message=') || !winterForm[0].includes('data-invalid-minimum=') || !winterForm[0].includes('data-invalid-season=')) fail(`${p.file}: missing localized monthly winter inquiry`);
    for (const field of ['arrival', 'departure', 'guests']) {
      if (!winterForm[0]?.includes(`name="${field}"`)) fail(`${p.file}: missing winter form field ${field}`);
    }
    const excursions = html.indexOf('id="nearby');
    if (excursions < 0 || !['id="daily-essentials"', 'id="faq"', 'id="winter-stay-inquiry"'].every(marker => html.indexOf(marker) >= 0 && html.indexOf(marker) < excursions)) fail(`${p.file}: practical information and form must precede excursions`);
    if ((html.match(/href="#winter-stay-inquiry"/g) || []).length !== 2) fail(`${p.file}: primary winter CTAs must reach the form`);
    if (/<script[^>]*type="module"/i.test(html)) fail('long-stay page must not be replaced by the home SPA');
    if ((html.match(/<details>/g) || []).length !== 5) fail('long-stay page must expose all five FAQ answers');
    for (const [lang, url] of Object.entries(stayRoutes)) {
      if (!html.includes(`<link rel="alternate" hreflang="${lang}" href="${SITE_ORIGIN}${url}"`)) fail(`${p.file}: missing reciprocal alternate ${lang}`);
      if (!html.includes(`<a href="${url}" lang="${lang}" hreflang="${lang}"`)) fail(`${p.file}: missing language switch ${lang}`);
    }
    const graphs = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m => { const j = JSON.parse(m[1]); return j['@graph'] || [j]; });
    const faq = graphs.find(j => j['@type'] === 'FAQPage');
    if (faq?.inLanguage !== p.lang || faq.mainEntity.length !== 5) fail(`${p.file}: wrong localized FAQ schema`);
    if (!readFileSync(path.join(DIST, p.lang, 'index.html'), 'utf8').includes(`href="${stayRoutes[p.lang]}"`)) fail(`${p.lang}: missing home link`);
    if (!html.includes('CIN: IT078138C2VN4E3MCD')) fail('long-stay page missing property identifier');
    for (const source of ['it/index.html', 'it/appartamento-scalea-vicino-mare/index.html']) {
      if (!readFileSync(path.join(DIST, source), 'utf8').includes('href="/it/soggiorni-lunghi-scalea/"')) fail(`${source}: missing link to long-stay page`);
    }
  }
  for (const pattern of stalePatterns) if (pattern.test(html)) fail(`${p.file}: stale public copy matched ${pattern}`);
}

const routing = JSON.parse(readFileSync('wrangler.jsonc', 'utf8')).assets;
if (routing.not_found_handling !== '404-page' || !existsSync('dist/404.html')) fail('missing Cloudflare 404 page');
const entry = readFileSync(path.join(DIST, 'index.html'), 'utf8');
if (!entry.includes('content="noindex,follow"')) fail('language entry must stay out of the index');
const redirects = path.join(DIST, '_redirects');
if (existsSync(redirects) && /^\s*\/\s+\S+/m.test(readFileSync(redirects, 'utf8'))) fail('root must allow language selection');
const descriptions = new Set();
for (const route of ['ru/marshruty-i-pompei', 'en/day-trips-and-pompeii', 'it/escursioni-e-pompei',
  'de/ausfluege-und-pompeji', 'cs/vylety-a-pompeje', 'pl/wycieczki-i-pompeje']) {
  const html = readFileSync(`dist/${route}/index.html`, 'utf8');
  const tags = html.match(/<meta\s+name="description"[^>]*>/gi) || [];
  const content = tags[0]?.match(/content="([^"]+)"/)?.[1]?.trim();
  if (tags.length !== 1 || !content || descriptions.has(content)) fail(`${route}: expected one unique description`);
  descriptions.add(content);
}
const sitemapPath = path.join(DIST,'sitemap.xml');
if (!existsSync(sitemapPath)) fail('missing sitemap.xml');
else {
  const sitemap = readFileSync(sitemapPath,'utf8');
  for (const p of pages) if (!sitemap.includes(`<loc>${p.canonical}</loc>`)) fail(`sitemap missing ${p.canonical}`);
  if (!sitemap.includes('hreflang="cs"') || sitemap.includes('hreflang="cz"')) fail('sitemap must use cs, not cz');
}
const robotsPath = path.join(DIST,'robots.txt');
if (!existsSync(robotsPath)) fail('missing robots.txt');
else {
  const robots = readFileSync(robotsPath,'utf8');
  if (!robots.includes('User-agent: OAI-SearchBot') || !robots.includes(`Sitemap: ${SITE_ORIGIN}/sitemap.xml`)) fail('robots.txt missing OAI-SearchBot or sitemap');
}
const agenda = path.join(DIST, 'it/eventi-scalea/index.html');
if (existsSync(agenda)) {
  const html = readFileSync(agenda, 'utf8');
  if (!html.includes('content="noindex,follow"')) fail('events prototype must remain noindex');
  if (readFileSync(sitemapPath, 'utf8').includes('/it/eventi-scalea/')) fail('events prototype must not be in sitemap');
  if (!readFileSync(path.join(DIST, 'it/index.html'), 'utf8').includes('id="events-preview"')) fail('missing home events teaser');
  if ((html.match(/<h1(?:\s|>)/gi) || []).length !== 1) fail('events page needs one H1');
}
if (!process.exitCode) console.log(`SEO BUILD VERIFY PASS: ${pages.length} indexable pages; public/dist llms.txt verified`);
