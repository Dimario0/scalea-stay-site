// One entry point for every generated page. Never queue events pending a decision.
(() => {
  const byId = id => document.getElementById('privacy-' + id);
  const settings = byId('settings');
  if (!settings || !settings.hidden) return;
  const dialog = byId('banner');
  const labels = JSON.parse(byId('labels').textContent);
  const key = 'scalea_analytics_v1';
  const measurement = 'G-6CLH40VT41';
  const disabled = 'ga-disable-' + measurement;
  const production = /^(www\.)?scaleastay\.com$/.test(location.hostname);
  let active = false;
  let loader;
  let failed = false;

  function read() {
    try {
      const value = localStorage.getItem(key);
      if (value === 'yes' || value === 'no') return value;
    } catch { /* Deny by default when site storage is blocked. */ }
    return null;
  }

  function clearCookies() {
    try {
      for (const pair of document.cookie.split(';')) {
        const name = pair.split('=')[0].trim();
        if (!/^(_ga(_[\w-]+)?|_gid|_gat(_[\w-]+)?)$/.test(name)) continue;
        const expire = name + '=; Path=/; Max-Age=0; SameSite=Lax';
        document.cookie = expire;
        document.cookie = expire + '; Domain=' + location.hostname;
        if (production) document.cookie = expire + '; Domain=scaleastay.com';
      }
    } catch { /* Browsers may also block access to cookies. */ }
  }

  function apply(choice) {
    if (choice !== 'yes') {
      window[disabled] = true;
      const reload = active;
      active = false;
      loader?.remove();
      if (window.dataLayer) window.dataLayer.length = 0;
      clearCookies();
      // Unload the third-party runtime and its listeners on withdrawal.
      if (reload) location.reload();
      return;
    }
    if (active || failed) return;
    active = true;
    window[disabled] = false;
    window.dataLayer = [];
    window.gtag = function () {
      if (active && read() === 'yes') window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', measurement);
    document.dispatchEvent(new CustomEvent('scaleastay:analytics-enabled'));
    if (production) {
      loader = document.createElement('script');
      loader.async = true;
      loader.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurement;
      document.head.appendChild(loader);
    }
  }

  function translate() {
    const lang = document.documentElement.lang;
    const t = labels[lang];
    if (!t) return;
    for (const link of document.querySelectorAll('a[data-privacy]')) {
      link.href = '/' + lang + '/privacy/';
      link.textContent = t.title;
    }
    settings.textContent = t.settings;
    byId('title').textContent = t.heading;
    byId('detail').textContent = t.message;
    byId('accept').textContent = t.accept;
    byId('reject').textContent = t.reject;
    byId('error').textContent = failed ? t.error : '';
  }

  function choose(choice) {
    try {
      localStorage.setItem(key, choice);
      failed = read() !== choice;
    } catch {
      failed = true;
      try { localStorage.removeItem(key); } catch { /* Storage denied. */ }
    }
    dialog.close();
    translate();
    apply(failed ? null : choice);
  }

  function sync() {
    const choice = read();
    if (choice) dialog.close();
    apply(choice);
    // Keep the policy readable without making a decision first.
    if (!choice && !dialog.open && !/^\/[a-z]{2}\/privacy\/?$/.test(location.pathname)) dialog.showModal();
  }

  settings.hidden = false;
  settings.onclick = () => dialog.showModal();
  byId('accept').onclick = () => choose('yes');
  byId('reject').onclick = () => choose('no');
  new MutationObserver(translate).observe(document.documentElement, { attributeFilter: ['lang'] });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) sync();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) sync(); });
  translate();
  sync();
})();
