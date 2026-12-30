/* El Pulento Huevo - Google Consent Mode v2 */
(() => {
  'use strict';
  const measurementId = 'G-S3J4Z0D8Z0';
  const preferenceKey = 'elpulentohuevo_consent_v2';
  const legacyKey = 'elpulentohuevo_analytics_v1';
  const banner = document.getElementById('analytics-consent');
  const settings = document.getElementById('analytics-settings');
  const accept = document.getElementById('analytics-accept');
  const acceptAll = document.getElementById('analytics-accept-all');
  const reject = document.getElementById('analytics-reject');
  let allowed = false;
  let started = false;

  function readPreference(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function savePreference(value) {
    try {
      localStorage.setItem(preferenceKey, value);
      // Keep the former statistics-only preference compatible with cached pages.
      localStorage.setItem(legacyKey, value === 'rejected' ? 'rejected' : 'accepted');
    } catch (_) {}
  }

  function clearCookies(pattern) {
    try {
      const names = document.cookie.split(';').map(c => c.split('=')[0].trim())
        .filter(name => pattern.test(name));
      const paths = new Set(['/']);
      let path = '';
      for (const segment of location.pathname.split('/').filter(Boolean)) {
        path += '/' + segment;
        paths.add(path);
        paths.add(path + '/');
      }
      for (const name of names) {
        for (const cookiePath of paths) {
          const expired = name + '=; Max-Age=0; path=' + cookiePath;
          document.cookie = expired;
          for (const domain of new Set([location.hostname, 'elpulentohuevo.cl'])) {
            document.cookie = expired + '; domain=' + domain;
          }
        }
      }
    } catch (_) {}
  }

  function startTags() {
    if (started) return;
    started = true;
    window.gtag('js', new Date());
    // Preserve the existing Google Analytics configuration.
    window.gtag('config', measurementId, {
      allow_google_signals: false, allow_ad_personalization_signals: false
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.appendChild(script);

    window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const container = document.createElement('script');
    container.async = true;
    container.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-WR3Z5L5Z';
    document.head.appendChild(container);
  }

  function applyConsent(value) {
    const wasAllowed = allowed;
    allowed = value === 'statistics' || value === 'all';
    const advertising = value === 'all';
    const analyticsState = allowed ? 'granted' : 'denied';
    const adsState = advertising ? 'granted' : 'denied';

    window['ga-disable-' + measurementId] = !allowed;
    // Always update all four states, and do so before loading any Google tags.
    window.gtag('consent', 'update', {
      analytics_storage: analyticsState,
      ad_storage: adsState,
      ad_user_data: adsState,
      ad_personalization: adsState
    });
    if (!advertising) clearCookies(/^(_gcl_|_gac_|_gads$|_gpi$)/);
    if (allowed) {
      if (!started) startTags();
      else if (!wasAllowed) window.gtag('event', 'page_view', { send_to: measurementId });
    } else {
      clearCookies(/^_ga(?:_|$)/);
    }
  }

  function setPreference(value) {
    savePreference(value);
    applyConsent(value);
    banner.hidden = true;
  }
  accept.addEventListener('click', () => setPreference('statistics'));
  acceptAll.addEventListener('click', () => setPreference('all'));
  reject.addEventListener('click', () => setPreference('rejected'));
  settings.addEventListener('click', () => { banner.hidden = false; reject.focus(); });

  window['ga-disable-' + measurementId] = true;
  const preference = readPreference(preferenceKey);
  if (['statistics', 'all', 'rejected'].includes(preference)) {
    applyConsent(preference);
  } else {
    const legacy = readPreference(legacyKey);
    if (legacy === 'accepted') {
      // Previous consent covered statistics only, not advertising.
      applyConsent('statistics');
      banner.hidden = false;
    } else if (legacy === 'rejected') {
      applyConsent('rejected');
    } else {
      clearCookies(/^_ga(?:_|$)|^(_gcl_|_gac_|_gads$|_gpi$)/);
      banner.hidden = false;
    }
  }

  // Preserve the existing calculator and WhatsApp tracking events.
  document.getElementById('calculadora')?.addEventListener('egg-calculation', () => {
    if (allowed) window.gtag('event', 'calcular_huevos', { send_to: measurementId });
  });
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[data-whatsapp-button]');
    if (!allowed || !link) return;
    window.gtag('event', 'whatsapp_click', {
      send_to: measurementId,
      button_id: link.dataset.whatsappButton
    });
  });
})();
