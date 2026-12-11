// The "Site search (Google)" purpose in the dev site's Zaraz consent
// settings.
const SITE_SEARCH_PURPOSE_ID = 'pGJb';

// The consent modal and the site search widget both need Zaraz. Content
// blockers can stop Zaraz from loading, so their buttons stay hidden until
// the Zaraz Consent API is ready.
document.addEventListener('zarazConsentAPIReady', showZarazButtons);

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

function isSiteSearchAllowed() {
  if (typeof zaraz === 'undefined' || !zaraz.consent) {
    console.error('Zaraz consent is not available; cannot check site search');
    return false;
  }

  const allowed = zaraz.consent.get(SITE_SEARCH_PURPOSE_ID);
  if (allowed === undefined) {
    console.error(
      `Zaraz has no consent purpose ${SITE_SEARCH_PURPOSE_ID} for site search`
    );
    return false;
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
