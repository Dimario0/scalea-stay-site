// Static language links are native navigation. React has its own switcher.
// A direct link, a translated article recommendation or an automatic redirect
// must not overwrite the language the visitor explicitly selected.
(() => {
  function remember(event) {
    if (event.defaultPrevented || event.altKey) return;
    const link = event.target.closest?.('a[lang][hreflang][href]');
    if (!link || link.hasAttribute('download')) return;
    const language = link.hreflang;
    if (!['ru', 'en', 'it', 'de', 'cs', 'pl'].includes(language) || language !== link.lang) return;
    if (link.origin !== location.origin || link.pathname.split('/')[1] !== language) return;
    try {
      localStorage.setItem('scalea_preferred_language', language);
    } catch { /* The link still works when storage is disabled. */ }
  }
  document.addEventListener('click', remember);
  document.addEventListener('auxclick', event => { if (event.button === 1) remember(event); });
})();
