import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { loadEnv } from 'vite';

// Reviewed executable blocks only. Never grant trust by hashing arbitrary generated HTML.
const approved = new Map([
  ['GGCE08LGfxrpkgVDFFduQYHI6UCjxtv9QGjcRqwFlAQ=', 'language entry'],
  ['OKoq8H1Z0FTQx0MLiyhaXwfO1xHUJZWDKzbeWXd1WXs=', 'local analytics events'],
  ['kDiu1Q8Uu+KZiyT2m4bfCn8ee+lKak5sf1caIfw9jBI=', 'winter language menu'],
  ['VEJNO61/98guolACLmjEyeP3aA1Ez902J5wsatNFkPg=', 'events calendar'],
]);

export function checkPage(html, file) {
  const { window } = new JSDOM(html);
  const hashes = new Set();
  try {
    for (const el of window.document.querySelectorAll('*')) {
      for (const attr of el.attributes) {
        if (/^on/i.test(attr.name) || /^(?:href|src|action|formaction|xlink:href)$/i.test(attr.name) &&
            /^javascript:/i.test(attr.value.replace(/[\t\r\n]/g, '').trimStart())) {
          throw new Error(file + ': inline handler or script URL in ' + attr.name);
        }
      }
    }
    for (const tag of window.document.scripts) {
      if (tag.hasAttribute('src')) {
        // Analytics is loaded dynamically by consent.js only after opt-in, never in the markup.
        const src = tag.getAttribute('src');
        const local = /^\/(?:site-fonts|consent|conversion-tracking|language-preference|stay-inquiry|assets\/index-[\w-]+)\.js$/;
        if (!local.test(src) || !existsSync('dist' + src)) {
          throw new Error(file + ': unexpected script source ' + src);
        }
        continue;
      }
      if (['application/json', 'application/ld+json'].includes(tag.type)) continue;
      const hash = createHash('sha256').update(tag.textContent).digest('base64');
      if (!approved.has(hash)) throw new Error(file + ': review unapproved inline script (sha256-' + hash + ')');
      hashes.add(hash);
    }
    return hashes;
  } finally {
    window.close();
  }
}

export function securityHeaders(hashes, context, manualPreview = false) {
  const scripts = ["'self'"];
  // A plain production build can run outside Netlify, without CONTEXT.
  // consent.js still requires the live hostname and explicit consent before loading GA4.
  if (context === 'production' || (!context && !manualPreview)) {
    scripts.push('https://www.googletagmanager.com/gtag/js');
  }
  for (const hash of approved.keys()) {
    if (hashes.has(hash)) scripts.push("'sha256-" + hash + "'");
  }
  const policy = [
    // Inquiries use a direct WhatsApp link or a JS handler. Never submit fields as a URL.
    "frame-ancestors 'none'", "base-uri 'none'", "object-src 'none'", "form-action 'none'",
    "script-src-attr 'none'", "worker-src 'self'", 'script-src ' + scripts.join(' '),
  ].join('; ');
  return [
    '/*',
    '  Content-Security-Policy: ' + policy,
    '  X-Frame-Options: DENY',
    '  X-Content-Type-Options: nosniff',
    '  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()',
    '  Referrer-Policy: strict-origin-when-cross-origin',
    '',
  ].join('\n');
}

function writeHeaders() {
  const pages = readdirSync('dist', { recursive: true }).filter(file => file.endsWith('.html'));
  const hashes = new Set();
  for (const file of pages) {
    for (const hash of checkPage(readFileSync('dist/' + file, 'utf8'), file)) hashes.add(hash);
  }
  for (const [hash, name] of approved) {
    if (name !== 'events calendar' && !hashes.has(hash)) throw new Error('Missing reviewed block: ' + name);
  }
  // A local preview can be selected explicitly in Vite's environment. Page content,
  // including a future public events calendar, must never determine the GA policy.
  const manualPreview = loadEnv('production', '.', 'VITE_EVENTS_PREVIEW').VITE_EVENTS_PREVIEW === 'true';
  writeFileSync('dist/_headers', securityHeaders(hashes, process.env.CONTEXT, manualPreview));
  console.log('CSP VERIFY PASS: ' + pages.length + ' HTML pages, ' + hashes.size + ' approved inline scripts');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) writeHeaders();
