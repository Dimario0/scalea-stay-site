// A click is an outbound action, not a confirmed inquiry or booking.
(function () {
  if (window.scaleaConversionTracking) return;
  window.scaleaConversionTracking = { bookingDestination: bookingDestination };

  // Standalone guides do not inherit the application's Google tag.
  if (typeof window.gtag !== 'function') {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', 'G-6CLH40VT41');
    // Test collection on previews and local builds: keep events in dataLayer only.
    var host = window.location.hostname || new URL(window.location.href).hostname;
    if (/^(www\.)?scaleastay\.com$/.test(host)) {
      var tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=G-6CLH40VT41';
      document.head.appendChild(tag);
    }
  }

  function parameters(source, destination) {
    return {
      source: source,
      page_path: window.location.pathname.replace(/\/+$/, '') + '/',
      language: document.documentElement.lang,
      destination: destination,
      tracking_version: '3',
      transport_type: 'beacon'
    };
  }

  // Only the owner's property pages lead to booking. Keep dates, guest counts
  // and other query parameters out of the analytics payload.
  function bookingDestination(href) {
    if (!href) return '';
    var url;
    try { url = new URL(href, window.location.href); } catch (_) { return ''; }
    if (url.protocol !== 'https:' || url.username || url.password || url.port || url.searchParams.has('modal')) return '';
    if (url.hash && !['#availability', '#availability_target', '#availability-calendar'].includes(url.hash)) return '';
    var host = url.hostname.replace(/^www\./, '');
    if (host === 'booking.com' && /^\/hotel\/it\/scalea-stay-near-the-sea-apartments(?:\.[a-z]{2}(?:-[a-z]{2,4})?)?\.html\/?$/.test(url.pathname)) {
      return 'https://www.booking.com/hotel/it/scalea-stay-near-the-sea-apartments.html';
    }
    var airbnbHosts = ['airbnb.com', 'airbnb.it', 'airbnb.de', 'airbnb.cz', 'airbnb.pl', 'airbnb.ru', 'airbnb.co.uk', 'airbnb.co.in'];
    if (airbnbHosts.includes(host) && /^\/rooms\/1693246998427623240\/?$/.test(url.pathname)) {
      return 'https://www.airbnb.com/rooms/1693246998427623240';
    }
    return '';
  }

  function trackBookingOrFaq(event) {
    if (event.defaultPrevented) return;
    var selector = 'a[href], button[data-faq-question], summary[data-faq-question]';
    // React can replace the chevron while the click bubbles. The original
    // event path still contains the FAQ button the guest actually pressed.
    var control = event.composedPath
      ? event.composedPath().find(function (node) { return node.matches && node.matches(selector); })
      : event.target.closest && event.target.closest(selector);
    if (!control || control.getAttribute('aria-disabled') === 'true') return;
    if (control.hasAttribute('data-faq-question')) {
      if (event.type === 'click') {
        var faq = parameters('faq', 'faq_answer');
        faq.link_text = control.textContent.trim().slice(0, 100);
        window.gtag('event', 'faq_question_click', faq);
      }
      return;
    }
    if (event.altKey || control.hasAttribute('download')) return;
    var destination = bookingDestination(control.href);
    if (destination) {
      var booking = parameters(control.getAttribute('data-analytics-source') || 'booking_link', destination);
      booking.link_url = destination;
      window.gtag('event', 'booking_link_click', booking);
    }
  }
  // Bubbling lets navigation handlers cancel a click before it is measured.
  document.addEventListener('click', trackBookingOrFaq);
  document.addEventListener('auxclick', function (event) {
    if (event.button === 1) trackBookingOrFaq(event);
  });

  var formReadyPages = new Set();
  function reportFormReady() {
    var page = window.location.pathname.replace(/\/+$/, '') + '/';
    var form = document.querySelector('form[data-stay-inquiry][data-stay-inquiry-tracking="1"]');
    if (formReadyPages.has(page) || !form) return;
    formReadyPages.add(page);
    window.gtag('event', 'guide_stay_inquiry_ready', parameters(form.getAttribute('data-analytics-source') || 'guide_stay_inquiry', 'form'));
  }
  document.addEventListener('scaleastay:stay-inquiry-ready', reportFormReady);
  reportFormReady();

  // Only the validated submit handler emits this event. No message, dates,
  // guest count or WhatsApp URL is attached to it or passed to Google.
  document.addEventListener('scaleastay:stay-inquiry-whatsapp', function (event) {
    var form = event.target;
    if (!form || !form.matches || !form.matches('form[data-stay-inquiry][data-stay-inquiry-tracking="1"]')) return;
    var source = form.getAttribute('data-analytics-source') || 'guide_stay_inquiry';
    if (!['guide_stay_inquiry', 'apartment_stay_inquiry', 'winter_stay_inquiry'].includes(source)) return;
    var params = parameters(source, 'whatsapp');
    window.gtag('event', 'whatsapp_click', params);
    window.gtag('event', 'guide_stay_inquiry_whatsapp_click', params);
  });

  document.addEventListener('click', function (event) {
    var link = event.target.closest && event.target.closest('a[href]');
    if (!link) return;
    var url;
    try { url = new URL(link.href, window.location.href); } catch (_) { return; }
    var whatsapp = ['wa.me', 'api.whatsapp.com', 'web.whatsapp.com'].includes(url.hostname);
    var apartment = url.origin === window.location.origin && (
      (/^\/(it\/appartamento-scalea-vicino-mare|pl\/apartament-scalea-blisko-morza)\/?$/.test(url.pathname) &&
        url.pathname.replace(/\/+$/, '') !== window.location.pathname.replace(/\/+$/, '')) ||
      (/^\/(ru|en|it|de|cs|pl)\/?$/.test(url.pathname) && url.hash === '#apartments')
    );
    if (!whatsapp && !apartment) return;
    var section = link.closest('section[id], header, nav, footer');
    var source = link.getAttribute('data-analytics-source') || link.getAttribute('data-source') ||
      (section && (section.id || section.tagName.toLowerCase())) || 'page';
    var params = parameters(source, whatsapp ? 'whatsapp' : url.pathname + url.hash);
    window.gtag('event', whatsapp ? 'whatsapp_click' : 'apartment_link_click', params);
  }, true);
})();
