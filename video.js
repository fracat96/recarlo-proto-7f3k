// Pulsante del video dell'hero: pausa/riprende il video e passa da pause a play (varianti del DS).
(function () {
  var video = document.querySelector('.hero-media video');
  var control = document.getElementById('video-control');
  if (!video || !control) return;

  function sync() {
    var paused = video.paused;
    control.classList.toggle('paused', paused);
    control.setAttribute('aria-pressed', paused ? 'true' : 'false');
    control.setAttribute('aria-label', paused ? 'Riproduci il video' : 'Metti in pausa il video');
  }
  control.addEventListener('click', function () {
    if (video.paused) video.play(); else video.pause();
  });
  video.addEventListener('play', sync);
  video.addEventListener('pause', sync);
  sync();
})();
