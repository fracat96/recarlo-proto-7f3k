// PDP: selettore colore e contatore della dedica.
(function () {
  var options = document.getElementById('pdp-colors');
  var name = document.getElementById('pdp-color-name');
  if (options && name) {
    options.addEventListener('click', function (e) {
      var swatch = e.target.closest('.swatch');
      if (!swatch || swatch.classList.contains('is-selected')) return;
      options.querySelectorAll('.swatch').forEach(function (s) {
        var on = s === swatch;
        s.classList.toggle('is-selected', on);
        s.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      // il nome del colore cambia in dissolvenza
      name.classList.add('is-changing');
      setTimeout(function () {
        name.textContent = swatch.getAttribute('data-name');
        name.classList.remove('is-changing');
      }, 200 * (window.protoMotion ? window.protoMotion.time : 1));
    });
  }

  var field = document.getElementById('pdp-dedica');
  var count = document.getElementById('pdp-dedica-count');
  if (field && count) {
    field.addEventListener('input', function () { count.textContent = field.value.length + '/150'; });
  }
})();
