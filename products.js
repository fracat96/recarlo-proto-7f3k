// Fila di card prodotto su telefono: scorre col dito (scroll nativo con aggancio alla card);
// i pallozzi sotto seguono la card in vista. Su desktop la fila è ferma e qui non succede nulla.
(function () {
  document.querySelectorAll('.carousel-container').forEach(function (box) {
    var row = box.querySelector('.card-container');
    var dots = Array.prototype.slice.call(box.querySelectorAll('.dots .dot'));
    if (!row || !dots.length) return;
    var cards = row.querySelectorAll('.product-card');
    var ticking = false;
    function update() {
      ticking = false;
      if (cards.length < 2) return;
      var step = cards[1].offsetLeft - cards[0].offsetLeft;
      if (!step) return;
      var end = row.scrollLeft >= row.scrollWidth - row.clientWidth - 1; // in fondo vale l'ultima card
      var i = end && row.scrollLeft > 0 ? cards.length - 1 : Math.round(row.scrollLeft / step);
      i = Math.max(0, Math.min(dots.length - 1, i));
      dots.forEach(function (d, n) { d.classList.toggle('selected', n === i); });
    }
    row.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
  });
})();
