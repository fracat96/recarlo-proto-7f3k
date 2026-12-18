// Carosello "Le nostre collezioni": loop infinito con card centrale più grande, come nel concept.
// Il set di card viene clonato prima e dopo ([A,B,C, A,B,C, A,B,C]) così ogni card ha sempre un vicino.
(function () {
  var track = document.getElementById('loop-track');
  var dotsBox = document.getElementById('loop-dots');
  var prev = document.getElementById('loop-prev');
  var next = document.getElementById('loop-next');
  if (!track) return;

  function M() { return window.protoMotion || { time: 1, amp: 1, ease: {} }; } // parametri del prototipo
  var SLOT = 1112;      // passo tra i centri di due card vicine
  var ACTIVE_LEFT = 164; // posto della card attiva: la sua cornice (1116) parte a 162, come nel design
  var THRESHOLD = 120;  // px di design oltre i quali il trascinamento cambia card
  var stage = document.getElementById('loop-stage');
  // Su telefono le card sono tutte uguali e larghe quanto lo schermo meno i margini (16 + 16),
  // con 16 di distanza: il passo e il posto della card attiva dipendono dalla larghezza.
  var mobile = window.matchMedia('(max-width: 767px)');
  function measure() {
    if (mobile.matches) {
      var w = stage.clientWidth;
      SLOT = w - 16; ACTIVE_LEFT = 16; THRESHOLD = Math.min(120, SLOT * 0.2);
    } else { SLOT = 1112; ACTIVE_LEFT = 164; THRESHOLD = 120; }
  }
  measure();
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var real = Array.prototype.slice.call(track.children);
  var count = real.length;

  var before = document.createDocumentFragment();
  var after = document.createDocumentFragment();
  real.forEach(function (c) { var k = c.cloneNode(true); k.classList.remove('is-active'); before.appendChild(k); });
  real.forEach(function (c) { var k = c.cloneNode(true); k.classList.remove('is-active'); after.appendChild(k); });
  track.insertBefore(before, real[0]);
  track.appendChild(after);

  var cards = Array.prototype.slice.call(track.children);
  var dots = Array.prototype.slice.call(dotsBox.children);
  var index = count + 1; // parte dalla seconda card, come nel design
  var animating = false;

  function spinDots() {
    dotsBox.classList.remove('is-spinning');
    void dotsBox.offsetWidth; // fa ripartire l'animazione
    dotsBox.classList.add('is-spinning');
  }

  // Loop senza salti: l'indice cresce o cala all'infinito e la fila non viene mai
  // riportata indietro. Sono le card lontane, fuori vista, a spostarsi di un giro
  // intero dall'altra parte: quelle visibili non vengono mai scambiate con delle copie.
  var total = cards.length;
  function place() {
    cards.forEach(function (c, i) {
      var turns = Math.round((index - i) / total);
      var x = turns * total * SLOT;
      if (c.__x !== x) { c.__x = x; c.style.transform = x ? 'translateX(' + x + 'px)' : ''; }
    });
  }

  function center(animate) {
    track.classList.toggle('no-transition', !animate);
    place();
    var activeCard = ((index % total) + total) % total;
    cards.forEach(function (c, i) { c.classList.toggle('is-active', i === activeCard); });
    // posizione calcolata, mai misurata: la card attiva sta al centro del frame
    var x = ACTIVE_LEFT - index * SLOT;
    track.style.transform = 'translateX(' + x + 'px)';
    var r = ((index % count) + count) % count;
    dots.forEach(function (d, i) { d.classList.toggle('selected', i === r); });
    if (animate) {
      spinDots();
      // leggero arretramento di tutto il carosello a metà corsa: dà profondità al passaggio
      if (stage && !reduce) stage.animate(
        [{ transform: 'scale(1)', easing: 'cubic-bezier(0.45, 0, 0.55, 1)' },
         { transform: 'scale(' + (1 - 0.035 * M().amp) + ')', easing: 'cubic-bezier(0.45, 0, 0.55, 1)', offset: 0.45 },
         { transform: 'scale(1)' }],
        { duration: 1000 * M().time });
    }
    else { void track.offsetWidth; track.classList.remove('no-transition'); }
  }

  track.addEventListener('transitionend', function (e) {
    if (e.target !== track || e.propertyName !== 'transform') return;
    animating = false;
    track.style.removeProperty('--loop-time');
    track.style.removeProperty('--loop-ease');
  });

  function go(to) {
    if (animating || to === index) return;
    animating = true;
    index = to;
    center(true);
  }
  next.addEventListener('click', function () { go(index + 1); });
  prev.addEventListener('click', function () { go(index - 1); });
  dots.forEach(function (d, i) {
    d.addEventListener('click', function () {
      var r = ((index % count) + count) % count;
      go(index + ((i - r + count + 1) % count) - 1); // la card vicina che corrisponde al pallozzo
    });
  });

  center(false);
  // cambio di larghezza (rotazione, finestra): si ricalcolano le misure e la fila torna al suo posto, senza animazione
  window.addEventListener('resize', function () {
    if (animating || drag) return;
    measure();
    center(false);
  });

  // Drag: la fila segue il puntatore; al rilascio va alla card vicina se il gesto
  // supera la soglia o è abbastanza veloce, altrimenti torna al suo posto.
  var FLICK = 0.45;     // px di design per ms
  var drag = null;
  var moveQueued = false;
  var suppressClick = false;

  function designScale() {
    var screen = document.getElementById('screen');
    return screen.getBoundingClientRect().width / screen.offsetWidth;
  }
  function baseX() { return ACTIVE_LEFT - index * SLOT; }

  stage.addEventListener('pointerdown', function (e) {
    if (animating || (e.pointerType === 'mouse' && e.button !== 0)) return;
    drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, active: false, scale: designScale(), samples: [] };
  });
  stage.addEventListener('pointermove', function (e) {
    if (!drag || e.pointerId !== drag.id) return;
    var dx = (e.clientX - drag.x0) / drag.scale;
    var dy = (e.clientY - drag.y0) / drag.scale;
    if (!drag.active) {
      if (Math.abs(dx) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; } // gesto verticale: è scroll
      drag.active = true;
      stage.setPointerCapture(drag.id);
      stage.classList.add('is-dragging');
      track.classList.add('no-transition');
    }
    drag.dx = Math.max(-SLOT, Math.min(SLOT, dx));
    drag.samples.push({ t: e.timeStamp, x: drag.dx });
    if (drag.samples.length > 6) drag.samples.shift();
    if (!moveQueued) {
      moveQueued = true;
      requestAnimationFrame(function () {
        moveQueued = false;
        if (drag && drag.active) track.style.transform = 'translateX(' + (baseX() + drag.dx) + 'px)';
      });
    }
  });
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    var d = drag;
    drag = null;
    if (!d.active) return;
    stage.classList.remove('is-dragging');
    suppressClick = true;
    setTimeout(function () { suppressClick = false; }, 0);

    var first = d.samples[0], last = d.samples[d.samples.length - 1];
    var v = last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;
    var step = 0;
    if (e.type !== 'pointercancel') {
      if (d.dx <= -THRESHOLD || (v < -FLICK && d.dx < 0)) step = 1;
      else if (d.dx >= THRESHOLD || (v > FLICK && d.dx > 0)) step = -1;
    }
    track.style.transform = 'translateX(' + (baseX() + d.dx) + 'px)';
    void track.offsetWidth;
    animating = true;
    index += step;
    if (step) center(true); // stesso identico movimento delle frecce: tempi, curva, arretramento, pallozzi
    else {
      // sotto soglia torna al suo posto, più in breve
      track.style.setProperty('--loop-time', 520 * M().time + 'ms');
      track.style.setProperty('--loop-ease', M().ease.out || 'cubic-bezier(0.22, 0.61, 0.36, 1)');
      track.classList.remove('no-transition');
      track.style.transform = 'translateX(' + baseX() + 'px)';
    }
  }
  stage.addEventListener('pointerup', release);
  stage.addEventListener('pointercancel', release);
  // dopo un trascinamento il click sulla card non deve partire
  stage.addEventListener('click', function (e) {
    if (suppressClick) { e.preventDefault(); e.stopPropagation(); }
  }, true);
  stage.addEventListener('dragstart', function (e) { e.preventDefault(); });

  // Decodifica subito le immagini di tutte le card (anche i cloni fuori vista):
  // così il primo passaggio non perde fotogrammi.
  cards.forEach(function (c) {
    var img = c.querySelector('img');
    if (img && img.decode) img.decode().catch(function () {});
  });
})();
