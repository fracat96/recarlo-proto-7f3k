// Menu a livelli (frame "VERSIONE 1"): si apre dall'icona menu dell'header,
// scrim nero al 50%, pannello da 480 con livelli che scorrono in orizzontale.
// Testi e struttura sono quelli dei frame del design.
(function () {
  var root = document.getElementById('menu-root');
  var panel = document.getElementById('menu-panel');
  var titles = document.getElementById('menu-titles');
  var views = document.getElementById('menu-views');
  var back = document.getElementById('menu-back');

  // to: livello che la voce apre; chevron: freccia presente nel design
  var LEVELS = {
    root: { title: '', parent: null, items: [
      { label: 'Gioielleria', chevron: true, to: 'gioielleria' },
      { label: 'Alta Gioielleria', chevron: true },
      { label: 'Maison', chevron: true, to: 'maison' },
      { label: 'Boutique' }
    ] },
    gioielleria: { title: 'Gioelleria', parent: 'root', items: [
      { label: 'Collezioni', chevron: true, to: 'collezioni' },
      { label: 'Categorie', chevron: true, to: 'categorie' }
    ] },
    collezioni: { title: 'Collezioni', parent: 'gioielleria', groups: [
      { label: 'Gioelleria', thumbs: ['Link-e', 'Flover', 'Cotrariè', 'More'] },
      { label: 'Bridal', thumbs: ['Anniversary', 'Anniversary Halo', 'Anniversary Six', 'Anniversary Square', 'Anniversary Love'] }
    ] },
    categorie: { title: 'Categorie', parent: 'gioielleria', items: [
      { label: 'Solitari' }, { label: 'Anelli' }, { label: 'Collane e pendenti' },
      { label: 'Orecchini' }, { label: 'Bracciali' }, { label: 'Bilster' }
    ] },
    maison: { title: 'Maison', parent: 'root', items: [
      { label: 'Le radici' },
      { label: 'Savoir faire', chevron: true, to: 'savoir-faire' },
      { label: 'Sostenibilità', chevron: true },
      { label: 'Bridal', chevron: true },
      { label: 'Academy' },
      { label: 'Storie' }
    ] },
    'savoir-faire': { title: 'Savoir faire', parent: 'maison', items: [
      { label: 'Made in Valenza' }, { label: 'L’identità visiva | La firma Recarlo' },
      { label: 'Guida al Diamante' }, { label: 'Impegno e certificazioni' }
    ] }
  };

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var viewEls = {}, titleEls = {};
  Object.keys(LEVELS).forEach(function (id) {
    var level = LEVELS[id];
    var view = el('div', 'menu-view');
    if (level.items) {
      var list = el('div', 'nav-list');
      level.items.forEach(function (item) {
        var row = el('button', 'nav-item');
        row.type = 'button';
        row.appendChild(el('span', null, item.label));
        if (item.chevron) {
          var chev = el('span', 'nav-chevron');
          var img = el('img'); img.src = 'assets/menu-chevron.svg'; img.alt = '';
          chev.appendChild(img);
          row.appendChild(chev);
        }
        if (item.to) row.addEventListener('click', function () { show(item.to); });
        list.appendChild(row);
      });
      view.appendChild(list);
    }
    (level.groups || []).forEach(function (group) {
      var box = el('div', 'nav-thumbs');
      box.appendChild(el('p', 'nav-thumbs-label', group.label));
      for (var i = 0; i < group.thumbs.length; i += 2) {
        var rowEl = el('div', 'thumb-row');
        [group.thumbs[i], group.thumbs[i + 1]].forEach(function (name) {
          var thumb = el(name ? 'button' : 'div', 'thumb' + (name ? '' : ' is-empty'));
          if (name) thumb.type = 'button';
          var media = el('div', 'thumb-media');
          if (name) {
            var img = el('img'); img.src = 'assets/menu-thumb.png'; img.alt = '';
            media.appendChild(img);
          }
          thumb.appendChild(media);
          thumb.appendChild(el('span', 'thumb-name', name || ' '));
          rowEl.appendChild(thumb);
        });
        box.appendChild(rowEl);
      }
      view.appendChild(box);
    });
    views.appendChild(view);
    viewEls[id] = view;
    titleEls[id] = titles.appendChild(el('span', null, level.title));
  });

  var current = null;
  function show(id) {
    var left = {};
    for (var p = LEVELS[id].parent; p; p = LEVELS[p].parent) left[p] = true;
    if (LEVELS[id].parent === current) viewEls[id].scrollTop = 0; // entrando riparte dall'alto; tornando indietro resta dov'era
    Object.keys(LEVELS).forEach(function (key) {
      viewEls[key].classList.toggle('is-current', key === id);
      viewEls[key].classList.toggle('is-left', !!left[key]);
      titleEls[key].classList.toggle('is-current', key === id);
    });
    back.classList.toggle('is-visible', !!LEVELS[id].parent);
    current = id;
  }
  function reset() {
    root.classList.add('no-transition');
    show('root');
    root.offsetWidth;
    root.classList.remove('no-transition');
  }

  var isOpen = false;
  function open() {
    if (isOpen) return;
    isOpen = true;
    root.inert = false;
    root.classList.add('is-open');
  }
  function close() {
    if (!isOpen) return;
    isOpen = false;
    root.inert = true;
    root.classList.remove('is-open');
  }

  document.querySelectorAll('[data-menu-open]').forEach(function (trigger) {
    trigger.addEventListener('click', open);
    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
    });
  });
  document.getElementById('menu-close').addEventListener('click', close);
  document.getElementById('menu-scrim').addEventListener('click', close);
  back.addEventListener('click', function () {
    var parent = LEVELS[current].parent;
    if (parent) show(parent);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  // A pannello chiuso torna al primo livello: così l'apertura non fa altro lavoro.
  panel.addEventListener('transitionend', function (e) {
    if (e.target === panel && e.propertyName === 'transform' && !isOpen) reset();
  });

  reset();
  // Decodifica in anticipo l'immagine delle miniature: niente scatto al primo ingresso.
  window.addEventListener('load', function () {
    var img = new Image();
    img.src = 'assets/menu-thumb.png';
    if (img.decode) img.decode().catch(function () {});
  });
})();
