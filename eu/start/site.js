const filterValues = new Set([
  'all',
  'woman-18-29',
  'woman-30-44',
  'woman-45',
  'man-18-44',
  'man-45',
  'no-fish'
]);

const trackedEvents = new Set([
  'find_my_set',
  'message_me',
  'open_store',
  'copy_code',
  'pdf_download'
]);

let analyticsModule;

function trackEvent(name) {
  if (window.location.hostname !== 'slow-shine.vercel.app' || !trackedEvents.has(name)) return;

  analyticsModule ||= import('/assets/vercel-analytics.js').catch(() => null);
  void analyticsModule.then(module => {
    try {
      module?.track?.(name);
    } catch {
      // Analytics is optional; the visitor's action must still work.
    }
  });
}

function setupSetSelector() {
  const selector = document.querySelector('.set-selector');
  if (!selector) return;

  const buttons = [...document.querySelectorAll('button[data-set-filter]')];
  const rows = [...selector.querySelectorAll('[data-set-row]')];
  const status = document.getElementById('set-status');
  const rowCount = new Set(rows.map(row => row.dataset.setRow)).size;

  function applyFilter(value) {
    const activeFilter = filterValues.has(value) ? value : 'all';
    selector.dataset.activeFilter = activeFilter;

    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button.dataset.setFilter === activeFilter));
    }
    for (const row of rows) {
      row.classList.toggle('is-selected', activeFilter !== 'all' && row.dataset.setRow === activeFilter);
    }

    if (status) {
      const activeButton = buttons.find(button => button.dataset.setFilter === activeFilter);
      status.textContent = activeFilter === 'all'
        ? `All ${rowCount} starting points are shown.`
        : `Selected group: ${activeButton?.textContent.trim() || activeFilter}.`;
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', event => {
      event.preventDefault();
      applyFilter(button.dataset.setFilter);
    });
  }

  applyFilter(selector.dataset.activeFilter || 'all');
}

function selectCode(element) {
  try {
    const selection = window.getSelection();
    if (!selection) return false;
    const range = document.createRange();
    range.selectNodeContents(element);
    selection.removeAllRanges();
    selection.addRange(range);
    return true;
  } catch {
    return false;
  }
}

function setupCopyCode() {
  const codeElement = document.getElementById('referral-code');
  const status = document.getElementById('copy-status');
  if (!codeElement) return;

  for (const button of document.querySelectorAll('button[data-copy-code]')) {
    const label = button.querySelector('[data-copy-label]');
    const originalLabel = label?.textContent;
    const originalContent = [...button.childNodes];
    let resetTimer;

    function restoreLabel() {
      if (label) label.textContent = originalLabel;
      else button.replaceChildren(...originalContent);
    }

    button.addEventListener('click', async event => {
      event.preventDefault();
      const code = codeElement.textContent.trim();
      if (!code) return;

      clearTimeout(resetTimer);
      restoreLabel();
      if (status) status.textContent = '';
      button.disabled = true;
      trackEvent('copy_code');

      try {
        await navigator.clipboard.writeText(code);
        if (label) label.textContent = 'Copied';
        else button.replaceChildren(document.createTextNode('Copied'));
        if (status) status.textContent = 'Referral code copied.';
        resetTimer = setTimeout(restoreLabel, 2000);
      } catch {
        const selected = selectCode(codeElement);
        if (status) status.textContent = selected
          ? 'Code selected. Press Ctrl+C or Command+C to copy.'
          : 'Copy the referral code above manually.';
      } finally {
        button.disabled = false;
      }
    });
  }
}

function setupTracking() {
  for (const link of document.querySelectorAll('a[data-track]')) {
    if (!trackedEvents.has(link.dataset.track)) continue;
    link.addEventListener('click', () => trackEvent(link.dataset.track));
  }
}

function start() {
  setupSetSelector();
  setupCopyCode();
  setupTracking();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', start, { once: true });
} else {
  start();
}
