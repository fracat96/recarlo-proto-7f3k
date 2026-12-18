// Parametri del prototipo (fuori dal frame): tre regolazioni, tre posizioni ciascuna.
// La posizione 2 è l'animazione di progetto. Le scelte valgono su tutte le pagine.
(function () {
  var root = document.documentElement;
  var PARAMS = [
    { id: 'speed', label: 'Velocità' },   // 1 lenta · 2 media · 3 rapida
    { id: 'soft', label: 'Morbidezza' },  // 1 netta · 2 morbida · 3 molto morbida
    { id: 'amp', label: 'Ampiezza' }      // 1 minima · 2 media · 3 ampia
  ];
  // La posizione 2 è quella di progetto e non si tocca. La 1 e la 3 sono volutamente estreme,
  // così la differenza si legge a colpo d'occhio.
  var TIME = { 1: 2.4, 2: 1, 3: 0.35 };   // moltiplicatore di tutte le durate
  var AMP = { 1: 0.15, 2: 1, 3: 3 };      // moltiplicatore delle distanze
  var EASE = {                             // curve per famiglia di movimento
    // 1 netta: parte di scatto e si ferma subito · 3 molto morbida: parte e arriva piano, quasi a velocità costante
    out:     { 1: 'cubic-bezier(0, 1, 0.08, 1)',      2: 'cubic-bezier(0.22, 0.61, 0.36, 1)', 3: 'cubic-bezier(0.6, 0, 0.4, 1)' },
    inout:   { 1: 'cubic-bezier(0.95, 0, 0.05, 1)',   2: 'cubic-bezier(0.65, 0, 0.25, 1)',    3: 'cubic-bezier(0.3, 0.1, 0.7, 0.9)' },
    link:    { 1: 'cubic-bezier(0.95, 0, 0.05, 1)',   2: 'cubic-bezier(0.65, 0, 0.35, 1)',    3: 'cubic-bezier(0.3, 0.1, 0.7, 0.9)' },
    menu:    { 1: 'cubic-bezier(0, 1, 0.06, 1)',      2: 'cubic-bezier(0.16, 1, 0.3, 1)',     3: 'cubic-bezier(0.55, 0, 0.35, 1)' },
    menuOut: { 1: 'cubic-bezier(0.9, 0, 0.05, 1)',    2: 'cubic-bezier(0.5, 0, 0.2, 1)',      3: 'cubic-bezier(0.35, 0.05, 0.65, 0.95)' }
  };

  var state = { speed: 2, soft: 2, amp: 2 };
  try {
    var saved = JSON.parse(localStorage.getItem('proto-motion') || '{}');
    PARAMS.forEach(function (p) { if (saved[p.id] >= 1 && saved[p.id] <= 3) state[p.id] = saved[p.id]; });
  } catch (e) {}

  var motion = window.protoMotion = { time: 1, amp: 1, ease: {} };

  function apply() {
    motion.time = TIME[state.speed];
    motion.amp = AMP[state.amp];
    Object.keys(EASE).forEach(function (k) { motion.ease[k] = EASE[k][state.soft]; });
    root.style.setProperty('--m-time', motion.time);
    root.style.setProperty('--m-amp', motion.amp);
    root.style.setProperty('--m-ease-out', motion.ease.out);
    root.style.setProperty('--m-ease-inout', motion.ease.inout);
    root.style.setProperty('--m-ease-menu', motion.ease.menu);
    root.style.setProperty('--m-ease-menu-out', motion.ease.menuOut);
  }
  apply();

  // Controlli: nella riga dei tab, a destra
  var bar = document.querySelector('.proto-tabs');
  if (!bar) return;
  var box = document.createElement('div');
  box.className = 'proto-controls';
  PARAMS.forEach(function (p) {
    var group = document.createElement('div');
    group.className = 'proto-param';
    group.setAttribute('role', 'group');
    group.setAttribute('aria-label', p.label);
    var label = document.createElement('span');
    label.className = 'proto-param-label';
    label.textContent = p.label;
    group.appendChild(label);
    [1, 2, 3].forEach(function (v) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'proto-step';
      b.textContent = v;
      b.setAttribute('aria-pressed', state[p.id] === v ? 'true' : 'false');
      b.addEventListener('click', function () {
        state[p.id] = v;
        group.querySelectorAll('.proto-step').forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        try { localStorage.setItem('proto-motion', JSON.stringify(state)); } catch (e) {}
        apply();
        window.dispatchEvent(new Event('protomotion'));
      });
      group.appendChild(b);
    });
    box.appendChild(group);
  });

  // Refresh: fa ripartire le comparse da dove si è, senza ricaricare la pagina
  var replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'proto-replay';
  replay.setAttribute('aria-label', 'Fai ripartire le animazioni');
  replay.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/></svg>';
  replay.addEventListener('click', function () {
    window.dispatchEvent(new Event('protoreplay'));
    var icon = replay.querySelector('svg');
    if (icon.animate) icon.animate([{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }], { duration: 700, easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)' });
  });
  var replayLabel = document.createElement('span');
  replayLabel.className = 'proto-replay-label';
  replayLabel.textContent = 'Riavvia le animazioni';
  replay.insertBefore(replayLabel, replay.firstChild);
  box.appendChild(replay);

  // Su telefono i parametri stanno in un pannello che si apre dalla barra
  var toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'proto-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.innerHTML = '<span>Animazioni</span><svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg>';
  function setOpen(on) {
    box.classList.toggle('is-open', on);
    toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  toggle.addEventListener('click', function () { setOpen(!box.classList.contains('is-open')); });
  document.addEventListener('pointerdown', function (e) {
    if (box.classList.contains('is-open') && !bar.contains(e.target)) setOpen(false);
  });
  bar.appendChild(toggle);
  bar.appendChild(box);
})();
