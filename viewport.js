// Cornice del prototipo: scala il design a 1440 dentro la viewport arrotondata.
// Il design resta sempre largo 1440px; cambia solo il fattore di scala.
// Su telefono (sotto i 768px) la cornice sparisce e vale il layout mobile, senza scala.
(function () {
  var DESIGN_W = 1440;
  var RATIO = 16 / 10; // proporzione della viewport (schermo laptop)
  var viewport = document.getElementById('viewport');
  var screen = document.getElementById('screen');
  var menu = document.getElementById('menu-root'); // livello del menu, stessa scala della pagina

  var mobile = window.matchMedia('(max-width: 767px)'); // sotto i 768 vale il layout mobile, a misura reale

  function fit() {
    if (mobile.matches) {
      // niente scala: la pagina riempie lo schermo del telefono (misure dal CSS)
      var bar = document.querySelector('.proto-tabs');
      viewport.style.width = ''; viewport.style.height = '';
      if (bar) bar.style.width = '';
      screen.style.height = ''; screen.style.transform = '';
      if (menu) { menu.style.height = ''; menu.style.transform = ''; }
      screen.style.setProperty('--screen-h', screen.clientHeight + 'px'); // l'hero occupa tutto lo schermo
      return;
    }
    var pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--stage-pad')) || 32;
    var availW = window.innerWidth - pad * 2;
    var tabs = document.querySelector('.proto-tabs'); // tab del prototipo sopra il frame
    var availH = window.innerHeight - pad * 2 - (tabs ? tabs.offsetHeight + 16 : 0);
    var w = Math.min(availW, availH * RATIO, DESIGN_W);
    var h = Math.min(availH, w / RATIO);
    var scale = w / DESIGN_W;
    viewport.style.width = w + 'px';
    if (tabs) tabs.style.width = w + 'px'; // tab a sinistra, parametri a destra, a filo del frame
    viewport.style.height = h + 'px';
    screen.style.height = h / scale + 'px';
    screen.style.setProperty('--screen-h', h / scale + 'px'); // l'hero occupa tutta la viewport
    screen.style.transform = 'scale(' + scale + ')';
    if (menu) {
      menu.style.height = h / scale + 'px';
      menu.style.transform = 'scale(' + scale + ')';
    }
  }

  window.addEventListener('resize', fit);
  fit();

  // Decodifica in anticipo tutte le immagini della pagina: evita lo scatto
  // quando una foto grande entra in vista durante lo scroll.
  window.addEventListener('load', function () {
    document.querySelectorAll('.page img').forEach(function (img) {
      if (img.decode) img.decode().catch(function () {});
    });
  });
})();
