import { mkdirSync, writeFileSync } from 'node:fs';

const locales = {
  ru: {
    title: 'Политика конфиденциальности', settings: 'Настройки cookies', home: 'На главную',
    heading: 'Разрешить аналитику?', accept: 'Принять', reject: 'Отклонить',
    message: 'С вашего согласия Google Analytics использует cookies, чтобы показать нам, какие страницы гости читают и на что нажимают. Сайт работает и без аналитики.',
    error: 'Не удалось сохранить выбор. Аналитика выключена.',
    storage: 'В этом браузере мы сохраняем язык, данные для отображения сайта и ваш выбор по аналитике в localStorage. Вы можете удалить их в настройках браузера.',
    analytics: 'Только после согласия Google Analytics получает адреса посещённых страниц, сведения об устройстве и события, например нажатия на кнопки связи. Google может сохранять идентификаторы в cookies _ga и _ga_*.',
    change: 'Чтобы изменить выбор или отозвать согласие, откройте «Настройки cookies» внизу страницы и выберите «Отклонить». Это остановит сбор и удалит доступные сайту cookies аналитики. Ранее переданные данные при этом не удаляются.',
    external: 'При загрузке шрифтов, фотографий или карт их поставщики могут получить IP-адрес. При загрузке прогноза погоды и данных о температуре моря ваш IP-адрес также может получить сервис Open-Meteo. При переходе в WhatsApp или на сайт бронирования действуют правила соответствующего сервиса. Контакты для связи с ScaleaStay есть на главной странице.',
  },
  en: {
    title: 'Privacy policy', settings: 'Cookie settings', home: 'Home',
    heading: 'Allow analytics?', accept: 'Accept', reject: 'Decline',
    message: 'With your permission, Google Analytics uses cookies to show us which pages guests read and what they click. The site works without analytics.',
    error: 'Your choice could not be saved. Analytics is off.',
    storage: 'We use localStorage in this browser to remember your language, site display data and analytics choice. You can clear these in your browser settings.',
    analytics: 'Only after you agree does Google Analytics receive page addresses, device information and events such as clicks on contact buttons. Google may store identifiers in _ga and _ga_* cookies.',
    change: 'To change your choice or withdraw consent, open Cookie settings at the bottom of the page and choose Decline. This stops collection and removes analytics cookies accessible to this site. It does not erase previously sent data.',
    external: 'Providers of fonts, images or maps may receive your IP address when those resources load. Open-Meteo may also receive your IP address when the weather forecast and sea temperature data load. WhatsApp and booking platforms apply their own policies when you visit them. You can contact ScaleaStay from the home page.',
  },
  it: {
    title: 'Informativa sulla privacy', settings: 'Impostazioni cookie', home: 'Pagina iniziale',
    heading: 'Consenti le statistiche?', accept: 'Accetta', reject: 'Rifiuta',
    message: 'Con il tuo consenso, Google Analytics usa i cookie per mostrarci quali pagine leggono gli ospiti e dove fanno clic. Il sito funziona anche senza statistiche.',
    error: 'Impossibile salvare la scelta. Le statistiche sono disattivate.',
    storage: 'Usiamo localStorage in questo browser per salvare la lingua, i dati di visualizzazione del sito e la scelta sulle statistiche. Puoi cancellarli nelle impostazioni del browser.',
    analytics: 'Solo dopo il consenso Google Analytics riceve gli indirizzi delle pagine visitate, informazioni sul dispositivo ed eventi come i clic sui pulsanti di contatto. Google può salvare identificatori nei cookie _ga e _ga_*.',
    change: 'Per cambiare la scelta o revocare il consenso, apri Impostazioni cookie in fondo alla pagina e scegli Rifiuta. La raccolta si interrompe e i cookie analitici accessibili al sito vengono rimossi. I dati già inviati non vengono cancellati.',
    external: 'I fornitori di caratteri, immagini o mappe possono ricevere il tuo indirizzo IP al caricamento. Anche Open-Meteo può ricevere il tuo indirizzo IP quando si caricano le previsioni del tempo e i dati sulla temperatura del mare. Quando visiti WhatsApp o i portali di prenotazione si applicano le loro informative. Trovi i contatti di ScaleaStay nella pagina iniziale.',
  },
  de: {
    title: 'Datenschutzerklärung', settings: 'Cookie-Einstellungen', home: 'Startseite',
    heading: 'Analyse erlauben?', accept: 'Akzeptieren', reject: 'Ablehnen',
    message: 'Mit Ihrer Zustimmung zeigt uns Google Analytics mithilfe von Cookies, welche Seiten Gäste lesen und worauf sie klicken. Die Website funktioniert auch ohne Analyse.',
    error: 'Speichern nicht möglich. Die Analyse ist deaktiviert.',
    storage: 'Wir speichern Sprache, Daten zur Anzeige der Website und Ihre Analyseauswahl im localStorage dieses Browsers. Sie können diese Daten in den Browsereinstellungen löschen.',
    analytics: 'Erst mit Ihrer Zustimmung erhält Google Analytics die Adressen besuchter Seiten, Geräteinformationen und Ereignisse wie Klicks auf Kontaktbuttons. Google kann Kennungen in den Cookies _ga und _ga_* speichern.',
    change: 'Sie können Ihre Wahl unten unter Cookie-Einstellungen ändern. Mit Ablehnen widerrufen Sie Ihre Zustimmung. Die Erfassung endet und für die Website zugängliche Analyse-Cookies werden gelöscht. Bereits übermittelte Daten bleiben davon unberührt.',
    external: 'Beim Laden von Schriften, Bildern oder Karten können Anbieter Ihre IP-Adresse erhalten. Beim Laden der Wettervorhersage und der Daten zur Meerestemperatur kann auch Open-Meteo Ihre IP-Adresse erhalten. Auf WhatsApp und Buchungsportalen gelten deren Datenschutzregeln. Die Kontaktdaten von ScaleaStay finden Sie auf der Startseite.',
  },
  cs: {
    title: 'Ochrana osobních údajů', settings: 'Nastavení cookies', home: 'Domů',
    heading: 'Povolit analytiku?', accept: 'Přijmout', reject: 'Odmítnout',
    message: 'S vaším souhlasem nám Google Analytics pomocí cookies ukáže, které stránky hosté čtou a na co klikají. Web funguje i bez analytiky.',
    error: 'Volbu nelze uložit. Analytika je vypnutá.',
    storage: 'V úložišti localStorage tohoto prohlížeče uchováváme jazyk, údaje pro zobrazení webu a vaši volbu ohledně analytiky. Můžete je smazat v nastavení prohlížeče.',
    analytics: 'Teprve po udělení souhlasu získá Google Analytics adresy navštívených stránek, údaje o zařízení a události, například kliknutí na kontaktní tlačítka. Google může ukládat identifikátory do cookies _ga a _ga_*.',
    change: 'Volbu můžete změnit v části Nastavení cookies dole na stránce. Tlačítkem Odmítnout odvoláte souhlas. Sběr se zastaví a web odstraní dostupné analytické cookies. Dříve odeslané údaje tím nesmažete.',
    external: 'Při načtení písem, fotografií či map mohou poskytovatelé získat vaši IP adresu. Při načítání předpovědi počasí a údajů o teplotě moře může vaši IP adresu získat také služba Open-Meteo. Pro WhatsApp a rezervační portály platí jejich vlastní pravidla. Kontakty na ScaleaStay najdete na úvodní stránce.',
  },
  pl: {
    title: 'Polityka prywatności', settings: 'Ustawienia cookies', home: 'Strona główna',
    heading: 'Zezwolić na analitykę?', accept: 'Akceptuję', reject: 'Odrzucam',
    message: 'Za Twoją zgodą Google Analytics używa cookies, aby pokazać nam, które strony czytają goście i co klikają. Strona działa także bez analityki.',
    error: 'Nie udało się zapisać wyboru. Analityka jest wyłączona.',
    storage: 'W pamięci localStorage tej przeglądarki zapisujemy język, dane do wyświetlania strony i wybór dotyczący analityki. Możesz je usunąć w ustawieniach przeglądarki.',
    analytics: 'Dopiero po wyrażeniu zgody Google Analytics otrzymuje adresy odwiedzanych stron, informacje o urządzeniu i zdarzenia, takie jak kliknięcia przycisków kontaktowych. Google może zapisywać identyfikatory w cookies _ga i _ga_*.',
    change: 'Aby zmienić wybór lub wycofać zgodę, otwórz Ustawienia cookies na dole strony i wybierz Odrzucam. Zbieranie danych ustanie, a strona usunie dostępne cookies analityczne. Nie usuwa to wcześniej przesłanych danych.',
    external: 'Podczas ładowania czcionek, zdjęć lub map ich dostawcy mogą otrzymać Twój adres IP. Podczas ładowania prognozy pogody i danych o temperaturze morza serwis Open-Meteo również może otrzymać Twój adres IP. Po przejściu do WhatsApp lub serwisów rezerwacyjnych obowiązują ich własne zasady. Dane kontaktowe ScaleaStay znajdziesz na stronie głównej.',
  },
};

export function writePolicies() {
  for (const lang of Object.keys(locales)) {
    const dir = `dist/${lang}/privacy`;
    mkdirSync(dir, { recursive: true });
    writeFileSync(dir + '/index.html', renderPolicy(lang));
  }
}

export function renderPolicy(lang) {
  const t = locales[lang];
  const links = Object.keys(locales).map(lang =>
    `<a href="/${lang}/privacy/" lang="${lang}" hreflang="${lang}">${lang.toUpperCase()}</a>`).join(' ');
  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${t.title} | ScaleaStay</title>
<meta name="robots" content="noindex,follow">
<meta name="description" content="${t.message}">
<style>
body{margin:0;background:#f8fafc;color:#17233b;font:1rem/1.65 system-ui}
main{max-width:42rem;margin:auto;padding:2rem 1.25rem;overflow-wrap:anywhere}
main a{color:#3730a3}nav a{display:inline-block;padding:.65rem}
h1{font:700 clamp(1.65rem,6vw,2.4rem)/1.15 Georgia}
</style></head>
<body><main><a href="/${lang}/">ScaleaStay · ${t.home}</a><nav>${links}</nav>
<h1>${t.title}</h1>
<p>${t.storage}</p><p>${t.analytics}</p><p>${t.change}</p><p>${t.external}</p>
</main></body></html>`;
}

// Include the static policy link even without JS. SPA language switches use the same labels.
const labels = Object.fromEntries(Object.entries(locales).map(([lang, t]) => {
  const { title, settings, heading, accept, reject, message, error } = t;
  return [lang, { title, settings, heading, accept, reject, message, error }];
}));

export function withConsent(html) {
  const lang = html.match(/<html[^>]+lang="([a-z]+)"/i)?.[1];
  if (!Object.hasOwn(labels, lang)) throw new Error('Missing consent language: ' + lang);
  const t = labels[lang];
  const link = `<a data-privacy href="/${lang}/privacy/">${t.title}</a>`;
  return html.replace(/<meta charset=[^>]+>/i, '$&<link rel="stylesheet" href="/consent.css"><script defer src="/consent.js"></script>')
    .replace('</body>', `<footer id="privacy-footer">${link}
<button type="button" id="privacy-settings" hidden aria-haspopup="dialog">${t.settings}</button>
<span role="status" id="privacy-error"></span></footer>
<dialog id="privacy-banner" aria-labelledby="privacy-title" aria-describedby="privacy-detail">
<h2 id="privacy-title">${t.heading}</h2>
<p id="privacy-detail">${t.message}</p>${link}
<div><button type="button" id="privacy-accept">${t.accept}</button><button type="button" id="privacy-reject">${t.reject}</button></div>
</dialog><script type="application/json" id="privacy-labels">${JSON.stringify(labels)}</script></body>`);
}
