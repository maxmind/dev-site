// The "Site search (Google)" purpose in the dev site's Zaraz consent
// settings.
const SITE_SEARCH_PURPOSE_ID = 'pGJb';

// The zaraz.track() event of the Zaraz trigger that runs only the site search
// tool.
const SITE_SEARCH_EVENT = 'site_search_allowed';

// The purposes the visitor allowed on this page. Zaraz may have loaded their
// tools.
const allowedPurposes = new Set<string>();

// Whether this page asked Zaraz to load site search, and the request did not
// fail.
let siteSearchRequested = false;

// Whether the visitor clicked the search button before the widget loaded.
let openSearchWhenLoaded = false;

// The consent modal and the site search widget both need Zaraz. Content
// blockers can stop Zaraz from loading, so their buttons stay hidden until
// the Zaraz Consent API is ready.
document.addEventListener('zarazConsentAPIReady', onConsentAPIReady);

document.addEventListener('zarazConsentChoicesUpdated', () =>
  updateTools(true)
);

// The visitor can change their choices in another tab, or on another page
// before the browser restores this one from the back/forward cache.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    updateToolsIfConsentReady();
  }
});
window.addEventListener('pageshow', (event) => {
  if (event.persisted) {
    updateToolsIfConsentReady();
  }
});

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
  // the consent modal instead of doing nothing. If site search is allowed
  // but the widget is missing, for example because the request to load it
  // failed, the click asks Zaraz to load it.
  const $searchButton = document.querySelector<HTMLElement>(
    '#searchWidgetTrigger'
  );
  $searchButton?.addEventListener('click', () => {
    // The loaded widget opens search on its own.
    if (customElements.get('gen-search-widget')) {
      return;
    }
    openSearchWhenLoaded = true;
    if (isSiteSearchAllowed()) {
      loadSiteSearch();
    } else {
      showConsentModal();
    }
  });

  // The widget listens for clicks only after it loads, so it did not get the
  // click that loaded it.
  void customElements.whenDefined('gen-search-widget').then(() => {
    if (openSearchWhenLoaded) {
      openSearchWhenLoaded = false;
      $searchButton?.click();
    }
  });
});

function onConsentAPIReady() {
  showZarazButtons();
  if (typeof zaraz !== 'undefined' && zaraz.consent) {
    recordAllowedPurposes(zaraz.consent.getAll());
  }
}

function updateTools(modalConfirmed: boolean) {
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
  // on an earlier visit. In that case, other newly allowed tools, such as GTM
  // and chat, start on the next page.
  if (isSiteSearchAllowed()) {
    loadSiteSearch();
  } else if (modalConfirmed) {
    // The visitor declined site search after a search click. Do not open
    // search if they allow it later.
    openSearchWhenLoaded = false;
  }
}

function updateToolsIfConsentReady() {
  if (typeof zaraz !== 'undefined' && zaraz.consent?.APIReady) {
    updateTools(false);
  }
}

// Sends the event of the Zaraz trigger that runs only the site search tool.
// The tool adds the widget only once.
function loadSiteSearch() {
  if (
    typeof zaraz === 'undefined' ||
    siteSearchRequested ||
    document.querySelector('gen-search-widget')
  ) {
    return;
  }

  siteSearchRequested = true;
  zaraz.track(SITE_SEARCH_EVENT).catch((error) => {
    // The next search click or consent change tries again.
    siteSearchRequested = false;
    console.error('Zaraz could not load site search:', error);
  });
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
