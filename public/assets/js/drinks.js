/* Bar menu. Prices and posters are plain HTML; this adds the language switch and the poster viewer. */
(() => {
  'use strict';
  const preference = 'amazing-sushi:menu-language';
  const viewer = document.getElementById('viewer');
  const scroller = viewer.querySelector('.viewer-scroll');
  const zoom = viewer.querySelector('.zoom');
  const image = document.getElementById('viewer-image');
  const copy = [...document.querySelectorAll('[data-es]')].map(node => [node, node.textContent]);
  const labels = [...document.querySelectorAll('[data-es-label]')].map(node => [node, node.getAttribute('aria-label')]);
  const alts = [...document.querySelectorAll('[data-es-alt]')].map(node => [node, node.alt]);
  let language = 'en';
  let sharp = null; // The full-size poster an open viewer is waiting for.

  // Shared with the dine-in menu, so the choice follows the guest between the two pages.
  function savedLanguage() {
    try {
      const saved = localStorage.getItem(preference);
      if (saved === 'en' || saved === 'es') return saved;
    } catch { /* Storage may be disabled in a QR scanner. */ }
    return null;
  }

  function renderLanguage(next) {
    const spanish = next === 'es';
    language = next;
    document.documentElement.lang = next;
    for (const [node, en] of copy) node.textContent = spanish ? node.dataset.es : en;
    for (const [node, en] of labels) node.setAttribute('aria-label', spanish ? node.dataset.esLabel : en);
    for (const [node, en] of alts) node.alt = spanish ? node.dataset.esAlt : en;
    for (const button of document.querySelectorAll('.languages button')) {
      button.setAttribute('aria-pressed', String(button.value === next));
    }
  }

  function cameFromMenu() {
    try {
      const from = new URL(document.referrer);
      return from.origin === location.origin && from.pathname.endsWith('/qr.html') && history.length > 1;
    } catch {
      return false;
    }
  }

  function setZoom(on, event) {
    // Keep the tapped spot under the finger. A keyboard press zooms on the middle.
    const before = image.getBoundingClientRect();
    const x = event?.detail ? event.clientX : innerWidth / 2;
    const y = event?.detail ? event.clientY : innerHeight / 2;
    viewer.classList.toggle('zoomed', on);
    zoom.setAttribute('aria-pressed', String(on));
    if (!on || !before.width) return;
    const after = image.getBoundingClientRect();
    scroller.scrollLeft = after.left + (x - before.left) / before.width * after.width - x;
    scroller.scrollTop = after.top + (y - before.top) / before.height * after.height - y;
  }

  renderLanguage(savedLanguage() || (/^es(-|$)/i.test(navigator.language) ? 'es' : 'en'));
  for (const bar of document.querySelectorAll('.languages')) {
    for (const button of bar.children) {
      button.addEventListener('click', () => {
        if (button.value === language) return;
        renderLanguage(button.value);
        try { localStorage.setItem(preference, language); } catch { /* Keep this visit usable. */ }
      });
    }
    bar.hidden = false;
  }
  // The browser can bring this page back exactly as it was left, with the old language.
  window.addEventListener('pageshow', event => {
    const saved = savedLanguage();
    if (event.persisted && saved && saved !== language) renderLanguage(saved);
  });

  // Jump without adding history entries, so one step back still leaves the page.
  for (const link of document.querySelectorAll('.jumps a')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      location.replace(link.hash);
      // Screen readers follow focus, not the scroll position: move it to the section's heading.
      const heading = document.querySelector(link.hash + ' h2, ' + link.hash + ' h3');
      if (!heading) return;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    });
  }
  // Coming from the dine-in menu, go back to it as it was: same meal, search and place on the page.
  for (const link of document.querySelectorAll('a.back')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !cameFromMenu()) return;
      event.preventDefault();
      history.back();
    });
  }

  for (const link of document.querySelectorAll('a.poster')) {
    link.addEventListener('click', event => {
      // With a modifier key, or without <dialog>, the link opens the image itself.
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !viewer.showModal) return;
      event.preventDefault();
      // Open at once with the picture already on the page, then swap in the full-size file.
      const shown = link.querySelector('img');
      const full = sharp = new Image();
      viewer.setAttribute('aria-label', shown.alt);
      image.src = shown.currentSrc || shown.src;
      full.onload = () => { if (sharp === full) image.src = full.src; };
      full.src = link.href;
      setZoom(false);
      viewer.showModal();
    });
  }
  zoom.addEventListener('click', event => setZoom(!viewer.classList.contains('zoomed'), event));
  viewer.querySelector('.close').addEventListener('click', () => viewer.close());
  scroller.addEventListener('click', event => {
    if (event.target === scroller) viewer.close();
  });
  // Drop the picture so the next poster never opens showing the previous one.
  viewer.addEventListener('close', () => {
    sharp = null;
    image.removeAttribute('src');
  });
})();
