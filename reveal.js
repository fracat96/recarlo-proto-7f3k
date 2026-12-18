// Comparsa dei testi allo scroll: una sola animazione per tutta la pagina.
// Ogni testo entra in dissolvenza salendo dal basso, e parte solo quando LUI entra
// in vista (non quando entra il blocco che lo contiene). I testi che entrano
// insieme partono in sequenza, a breve distanza l'uno dall'altro.
(function () {
  var screen = document.getElementById('screen');
  if (!screen || !('IntersectionObserver' in window)) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var STAGGER = 120; // ms tra due testi che entrano nello stesso momento

  var selectors = [
    '.loop-carousel .title-container .heading-lg',
    '.editorial-texts .heading-lg', '.editorial-body', '.editorial-stack > .text-link',
    '.text-column-texts .heading-lg', '.text-column-texts .body-lg', '.text-column-inner > .text-link',
    '.product-info',
    '.store-texts .heading-md', '.store-texts .body-lg', '.store-content > .text-link',
    // PDP: comparsa a blocchi. Testata in due tempi (colonna prodotto, poi colonna acquisto
    // tutta insieme); fascia servizi: intestazione, poi le tre colonne.
    '.pdp-product-section', '.pdp-action-section',
    '.pdp-band-header', '.pdp-band-item'
  ];

  // Comparsa più leggera (meno salita, dissolvenza più lunga): la usa il footer, vedi sotto.
  var softSelectors = [];

  var items = [];
  selectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { items.push(el); });
  });
  var softItems = [];
  softSelectors.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el) { el.classList.add('soft'); softItems.push(el); });
  });

  // Card del carosello collezioni: si osserva solo la card al centro; i testi delle
  // altre card (in parte fuori dal frame) compaiono insieme ai suoi.
  var track = document.getElementById('loop-track');
  if (track) {
    var active = track.querySelector('.carousel-card.is-active');
    ['.card-titles', '.text-link'].forEach(function (sel) {
      var anchor = active && active.querySelector(sel);
      if (!anchor) return;
      var followers = [];
      track.querySelectorAll('.carousel-card ' + sel).forEach(function (el) {
        if (el === anchor) return;
        el.classList.add('reveal');
        followers.push(el);
      });
      anchor.__revealWith = followers;
      anchor.__stage = true;
      items.push(anchor);
    });
  }

  // Segnaposto. Un testo nascosto parte più in basso del suo posto: se sta dentro un contenitore
  // che ritaglia (la cornice delle card, un banner) può finire tutto fuori dal ritaglio, e lì
  // l'observer non lo vedrebbe mai entrare. Per questo non si osserva il testo ma un segnaposto
  // invisibile, con lo stesso ingombro e lo stesso spostamento, appoggiato dove niente lo ritaglia:
  // sulla pagina, oppure sul palco del carosello per le card (che scorrono sotto di lui).
  var sentinels = [];
  function sentinel(el, host, shift) {
    if (!host) return null;
    var s = document.createElement('span');
    s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;transform:translateY(calc(' + shift + 'px * var(--m-amp)))';
    s.__for = el;
    host.appendChild(s);
    // ricalca il testo a riposo (senza lo spostamento della comparsa)
    s.__place = function () {
      var k = host.getBoundingClientRect().width / host.offsetWidth || 1; // scala del frame
      var a = el.getBoundingClientRect(), b = host.getBoundingClientRect();
      var m = getComputedStyle(el).transform;
      var dy = m && m !== 'none' ? new DOMMatrixReadOnly(m).m42 : 0;
      var w = a.width / k, left = (a.left - b.left) / k;
      // un testo fuori schermo di lato (card di una fila che scorre) conta per la sua altezza:
      // il segnaposto resta dentro la pagina, così il testo compare con il resto della fila
      left = Math.max(0, Math.min(left, host.offsetWidth - w));
      s.style.left = left + 'px'; s.style.top = ((a.top - b.top) / k - dy) + 'px';
      s.style.width = w + 'px'; s.style.height = a.height / k + 'px';
    };
    sentinels.push(s);
    return s;
  }
  // i segnaposto seguono il layout: al caricamento (font e foto), e a ogni cambio di larghezza
  function placeAll() { sentinels.forEach(function (s) { if (!s.__for.classList.contains('is-in')) s.__place(); }); }
  window.addEventListener('resize', placeAll);
  window.addEventListener('load', placeAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeAll);

  // Footer a blocchi: tre fasce (newsletter, colonne di link, copyright). Il fondo e il filo
  // di ogni fascia restano fermi; il contenuto di una fascia entra tutto insieme, quando
  // entra in vista il suo primo elemento.
  [
    ['.newsletter-band .nl-text', '.newsletter-band .nl-form'],
    ['.links-row .col-logo', '.links-row .footer-content'],
    ['.copyright > p', '.copyright-links']
  ].forEach(function (group) {
    var els = [];
    group.forEach(function (sel) { document.querySelectorAll(sel).forEach(function (el) { els.push(el); }); });
    if (!els.length) return;
    els.forEach(function (el) { el.classList.add('soft', 'reveal'); });
    els[0].__revealWith = els.slice(1);
    softItems.push(els[0]);
  });

  items.forEach(function (el) { el.classList.add('reveal'); });
  softItems.forEach(function (el) { el.classList.add('reveal'); });

  var pageEl = screen.querySelector('.page');
  var stageEl = document.getElementById('loop-stage');
  items.forEach(function (el) { el.__watch = sentinel(el, el.__stage ? stageEl : pageEl, 32); });
  softItems.forEach(function (el) { el.__watch = sentinel(el, pageEl, 14); });
  placeAll();

  function show(el, delay) {
    [el].concat(el.__revealWith || []).forEach(function (t) {
      t.style.transitionDelay = delay + 'ms';
      t.classList.add('is-in');
    });
  }

  function observer(options) {
   var io = new IntersectionObserver(function (entries) {
    var batch = 0;
    // dall'alto verso il basso, così la sequenza segue l'ordine di lettura
    entries.sort(function (a, b) { return a.boundingClientRect.top - b.boundingClientRect.top; });
    entries.forEach(function (entry) {
      // già superato (pagina riaperta più in basso): si mostra subito
      var passed = entry.rootBounds && entry.boundingClientRect.bottom < entry.rootBounds.top;
      if (!entry.isIntersecting && !passed) return;
      show(entry.target.__for || entry.target, passed ? 0 : batch++ * STAGGER * (window.protoMotion ? window.protoMotion.time : 1));
      io.unobserve(entry.target);
    });
   }, options);
   return io;
  }
  var ioText = observer({ root: screen, rootMargin: '0px 0px -8% 0px', threshold: 0 });
  // Il footer chiude la pagina: le ultime righe non salgono mai oltre una soglia dal fondo,
  // quindi partono quando sono visibili per più di metà.
  var ioSoft = observer({ root: screen, rootMargin: '0px', threshold: 0.6 });
  items.forEach(function (el) { el.__io = ioText; });
  softItems.forEach(function (el) { el.__io = ioSoft; });
  // L'entrata parte a pagina pronta (foto e font caricati), così si vede per intero
  // anche su quello che è già in vista all'atterraggio.
  function start() {
    requestAnimationFrame(function () {
      items.forEach(function (el) { ioText.observe(el.__watch || el); });
      softItems.forEach(function (el) { ioSoft.observe(el.__watch || el); });
    });
  }
  if (document.readyState === 'complete') start();
  else window.addEventListener('load', start);

  // Rete di sicurezza: con uno scroll molto veloce (o riaprendo la pagina più in basso)
  // un testo può essere scavalcato senza mai risultare "in vista". Quelli rimasti
  // sopra la viewport vengono mostrati subito, senza animazione fuori campo.
  var pending = items.concat(softItems);
  var ticking = false;
  function sweep() {
    ticking = false;
    var top = screen.getBoundingClientRect().top;
    pending = pending.filter(function (el) {
      if (el.classList.contains('is-in')) return false;
      if (el.getBoundingClientRect().bottom < top) { show(el, 0); el.__io.unobserve(el.__watch || el); return false; }
      return true;
    });
    if (!pending.length) screen.removeEventListener('scroll', onScroll);
  }
  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(sweep); } }
  screen.addEventListener('scroll', onScroll, { passive: true });

  // Refresh del prototipo: tutto torna nascosto e le comparse ripartono da dove si è.
  window.addEventListener('protoreplay', function () {
    var all = items.concat(softItems);
    all.forEach(function (el) {
      el.__io.unobserve(el.__watch || el);
      [el].concat(el.__revealWith || []).forEach(function (t) { t.classList.remove('is-in'); t.style.transitionDelay = ''; });
    });
    pending = all;
    screen.addEventListener('scroll', onScroll, { passive: true });
    // due fotogrammi: prima si vede lo stato nascosto, poi parte l'entrata
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      all.forEach(function (el) { el.__io.observe(el.__watch || el); });
    }); });
  });
})();
