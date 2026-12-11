// The "Site search (Google)" purpose in the dev site's Zaraz consent
// settings.
const SITE_SEARCH_PURPOSE_ID = 'pGJb';

// The zaraz.track() event of the Zaraz trigger that runs only the site search
// tool.
const SITE_SEARCH_EVENT = 'site_search_allowed';

// The purposes the visitor allowed on this page. Zaraz may have loaded their
// tools.
const allowedPurposes = new Set<string>();

// Whether this page asked Zaraz to load site search.
let siteSearchRequested = false;

// The consent modal and the site search widget both need Zaraz. Content
// blockers can stop Zaraz from loading, so their buttons stay hidden until
// the Zaraz Consent API is ready.
document.addEventListener('zarazConsentAPIReady', onConsentAPIReady);

document.addEventListener('zarazConsentChoicesUpdated', updateTools);

window.addEventListener('DOMContentLoaded', () => {
  if (typeof zaraz !== 'undefined' && zaraz.consent?.APIReady) {
    onConsentAPIReady();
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

function onConsentAPIReady() {
  showZarazButtons();
  if (typeof zaraz !== 'undefined' && zaraz.consent) {
    recordAllowedPurposes(zaraz.consent.getAll());
  }
}

function updateTools() {
  if (typeof zaraz === 'undefined' || !zaraz.consent) {
    console.error('Zaraz consent is not available; cannot update tools');
    return;
  }

  // Zaraz does not unload a tool when the visitor withdraws consent, so the
  // page reloads without it.
  const choices = zaraz.consent.getAll();
  for (const purposeId of allowedPurposes) {
    if (choices[purposeId] === false) {
      location.reload();
      return;
    }
  }
  recordAllowedPurposes(choices);

  // Zaraz loads newly allowed tools after the visitor confirms the consent
  // modal only if the page loaded without a consent cookie. This loads site
  // search in the other case too, for example for a visitor who declined it
  // on an earlier visit. The trigger runs only the site search tool, which
  // adds the widget only once.
  if (
    !siteSearchRequested &&
    !document.querySelector('gen-search-widget') &&
    isSiteSearchAllowed()
  ) {
    siteSearchRequested = true;
    zaraz.track(SITE_SEARCH_EVENT).catch((error) => {
      console.error('Zaraz could not load site search:', error);
    });
  }
}

function showZarazButtons() {
  document
    .querySelectorAll<HTMLElement>('.js-requires-zaraz-consent')
    .forEach(($button) => {
      $button.hidden = false;
    });
}

function recordAllowedPurposes(choices: Record<string, boolean>) {
  for (const [purposeId, allowed] of Object.entries(choices)) {
    if (allowed) {
      allowedPurposes.add(purposeId);
    }
  }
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
