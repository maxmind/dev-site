// The "Site search (Google)" purpose in the dev site's Zaraz consent
// settings.
const SITE_SEARCH_PURPOSE_ID = 'pGJb';

// Whether this page asked Zaraz to load site search.
let siteSearchRequested = false;

// The consent modal and the site search widget both need Zaraz. Content
// blockers can stop Zaraz from loading, so their buttons stay hidden until
// the Zaraz Consent API is ready.
document.addEventListener('zarazConsentAPIReady', showZarazButtons);

// Zaraz loads newly allowed tools after the visitor confirms the consent
// modal only if the page loaded without a consent cookie. This loads site
// search in the other case too, for example for a visitor who declined it on
// an earlier visit. Zaraz also does not unload a tool when the visitor
// withdraws consent, so the page reloads without site search.
document.addEventListener('zarazConsentChoicesUpdated', updateSiteSearch);

window.addEventListener('DOMContentLoaded', () => {
  if (typeof zaraz !== 'undefined' && zaraz.consent?.APIReady) {
    showZarazButtons();
  }

  // Reopens the Zaraz consent modal so visitors can change their cookie
  // choices.
  document
    .querySelector('.js-cookie-consent')
    ?.addEventListener('click', showConsentModal);

  // Zaraz adds the Google site search widget only after the visitor allows
  // the "Site search (Google)" purpose. Until then, the search button opens
  // the consent modal instead of doing nothing. Zaraz adds the widget a
  // moment after the visitor allows site search, so a click in that time
  // does nothing.
  document
    .querySelector('#searchWidgetTrigger')
    ?.addEventListener('click', () => {
      if (
        !document.querySelector('gen-search-widget') &&
        !isSiteSearchAllowed()
      ) {
        showConsentModal();
      }
    });
});

function showZarazButtons() {
  document
    .querySelectorAll<HTMLElement>('.js-requires-zaraz-consent')
    .forEach(($button) => {
      $button.hidden = false;
    });
}

function updateSiteSearch() {
  const siteSearchLoaded =
    siteSearchRequested || document.querySelector('gen-search-widget') !== null;
  const allowed = isSiteSearchAllowed();

  // An unknown state is not a withdrawal. Reloading here could loop.
  if (allowed === undefined) {
    return;
  }

  if (siteSearchLoaded && !allowed) {
    location.reload();
    return;
  }

  if (siteSearchLoaded || !allowed) {
    return;
  }

  // This sends the consented pageview, which runs every allowed tool. A tool
  // that already runs on this page runs again.
  siteSearchRequested = true;
  zaraz?.consent?.sendQueuedEvents();
}

// Returns undefined if the consent state is unknown.
function isSiteSearchAllowed(): boolean | undefined {
  if (typeof zaraz === 'undefined' || !zaraz.consent) {
    console.error('Zaraz consent is not available; cannot check site search');
    return undefined;
  }

  const allowed = zaraz.consent.get(SITE_SEARCH_PURPOSE_ID);
  if (allowed === undefined) {
    console.error(
      `Zaraz has no consent purpose ${SITE_SEARCH_PURPOSE_ID} for site search`
    );
  }

  return allowed;
}

function showConsentModal() {
  if (typeof zaraz === 'undefined' || !zaraz.showConsentModal) {
    console.error('Zaraz consent is not available; cannot open consent modal');
    return;
  }

  zaraz.showConsentModal();
}
