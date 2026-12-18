// Link testuali: all'hover il sottolineato esce verso destra e si ricrea da sinistra;
// al mouse leave la stessa animazione va al contrario.
(function () {
  var M = window.protoMotion || { time: 1, ease: {} }; // parametri del prototipo
  var DURATION, EASE, frames, drawFrames;
  function build() {
  DURATION = 720 * M.time;
  EASE = M.ease.link || 'cubic-bezier(0.65, 0, 0.35, 1)';
  frames = [
    { transform: 'scaleX(1)', transformOrigin: '100% 50%', easing: EASE, offset: 0 },
    { transform: 'scaleX(0)', transformOrigin: '100% 50%', easing: 'step-end', offset: 0.5 },
    { transform: 'scaleX(0)', transformOrigin: '0% 50%', easing: EASE, offset: 0.5 },
    { transform: 'scaleX(1)', transformOrigin: '0% 50%', offset: 1 }
  ];

  // Link del footer senza sottolineato a riposo: la linea si disegna da sinistra all'hover
  // (la seconda metà della stessa animazione) e al mouse leave torna indietro.
  drawFrames = [
    { transform: 'scaleX(0)', transformOrigin: '0% 50%', easing: EASE },
    { transform: 'scaleX(1)', transformOrigin: '0% 50%' }
  ];
  }
  build();
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var anims = [];
  // cambio dei parametri: stesse animazioni, nuovi tempi e nuova curva
  window.addEventListener('protomotion', function () {
    build();
    anims.forEach(function (a) {
      a.anim.effect.setKeyframes(a.plain ? drawFrames : frames);
      a.anim.effect.updateTiming({ duration: a.plain ? DURATION / 2 : DURATION });
    });
  });

  document.querySelectorAll('.text-link, .list-page-link p, .copyright-links p').forEach(function (link) {
    var plain = !link.classList.contains('text-link');
    var label = document.createElement('span');
    label.className = plain ? 'link-label plain' : 'link-label';
    while (link.firstChild) label.appendChild(link.firstChild);
    var line = document.createElement('i');
    line.className = 'link-line';
    label.appendChild(line);
    link.appendChild(label);
    if (reduce) return;

    var anim = line.animate(plain ? drawFrames : frames, { duration: plain ? DURATION / 2 : DURATION, fill: 'both' });
    anim.pause();
    anims.push({ anim: anim, plain: plain });
    link.addEventListener('mouseenter', function () { anim.playbackRate = 1; anim.play(); });
    link.addEventListener('mouseleave', function () { anim.playbackRate = -1; anim.play(); });
  });
})();
