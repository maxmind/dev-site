// The consent modal needs Zaraz. Content blockers can stop Zaraz from
// loading, so its button stays hidden until the Zaraz Consent API is ready.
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
});

function showZarazButtons() {
  document
    .querySelectorAll<HTMLElement>('.js-requires-zaraz-consent')
    .forEach(($button) => {
      $button.hidden = false;
    });
}

function showConsentModal() {
  if (typeof zaraz === 'undefined' || !zaraz.showConsentModal) {
    console.error('Zaraz consent is not available; cannot open consent modal');
    return;
  }

  zaraz.showConsentModal();
}
