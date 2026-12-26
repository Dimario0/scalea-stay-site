// Apply the non-blocking font sheet even if it loaded before this deferred script.
for (const link of document.querySelectorAll('link[data-site-fonts]')) {
  const apply = () => { link.media = 'all'; };
  if (link.sheet) apply();
  else link.addEventListener('load', apply, { once: true });
}
