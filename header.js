// Header: resta sull'hero (transparent), scompare dopo l'hero scendendo,
// rientra in variante filled risalendo e torna transparent sull'hero.
(function () {
  var screen = document.getElementById('screen');
  var header = document.getElementById('header');
  var hero = document.querySelector('.hero-banner');
  var DELTA = 6; // px di scroll prima di cambiare direzione, evita tremolii

  var lastY = screen.scrollTop;
  var anchorY = lastY;
  var hidden = false;
  var solid = header.classList.contains('is-solid'); // pagina senza hero (PDP): header sempre pieno
  var filled = header.classList.contains('filled');
  var ticking = false;

  function setFilled(on, instant) {
    if (filled === on) return;
    filled = on;
    if (instant) {
      header.classList.add('no-fade');
      header.classList.toggle('filled', on);
      header.offsetWidth; // applica subito, senza dissolvenza
      header.classList.remove('no-fade');
    } else {
      header.classList.toggle('filled', on);
    }
  }
  function setHidden(on) {
    if (hidden === on) return;
    hidden = on;
    header.classList.toggle('hidden', on);
  }

  function update() {
    ticking = false;
    var y = screen.scrollTop;
    var limit = hero ? hero.offsetHeight - header.offsetHeight : 0; // finché l'header sta tutto sull'hero
    var down = y > lastY;
    if ((down && anchorY > y) || (!down && anchorY < y)) anchorY = lastY;

    if (y <= limit) {
      setHidden(false);
      if (!solid) setFilled(false, false);
      anchorY = y;
    } else if (down && y - anchorY > DELTA) {
      setHidden(true);
      anchorY = y;
    } else if (!down && anchorY - y > DELTA) {
      if (hidden && !solid) setFilled(true, true); // cambia veste mentre è fuori vista
      setHidden(false);
      anchorY = y;
    }
    lastY = y;
  }

  screen.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  update();
})();
