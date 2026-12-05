// Zoom every artboard to the window width, like the original Zero blocks:
// the factor is window width / artboard grid (321px on phones, 1200px on desktop).
(function () {
  var boards = Array.prototype.slice.call(document.querySelectorAll('.ab'));

  function scale() {
    var width = document.documentElement.clientWidth;
    boards.forEach(function (board) {
      var screens = board.dataset.screens.split(',').map(Number);
      var grid = screens[0];
      screens.forEach(function (s) { if (width >= s) grid = s; });
      var k = parseFloat((width / grid).toFixed(3));
      var height = Number(board.dataset.h);
      board.style.zoom = k;
      board.style.height = Math.floor(height * k) / k + 'px';
    });
  }

  scale();
  window.addEventListener('resize', scale);
})();

// Countdown to the ceremony.
(function () {
  var box = document.querySelector('.countdown');
  if (!box) return;
  var target = new Date(box.dataset.target).getTime();
  var out = {};
  box.querySelectorAll('[data-unit]').forEach(function (el) { out[el.dataset.unit] = el; });

  function tick() {
    var diff = Math.max(0, target - Date.now());
    out.days.textContent = Math.floor(diff / 864e5);
    out.hours.textContent = Math.floor(diff % 864e5 / 36e5);
    out.minutes.textContent = Math.floor(diff % 36e5 / 6e4);
    if (diff === 0) clearInterval(timer);
  }

  var timer = setInterval(tick, 1000);
  tick();
})();

// RSVP form.
(function () {
  // Where the answers go: a URL that accepts a POST with form fields
  // (for example a Google Apps Script web app or a Formspree form).
  var ENDPOINT = '';

  var form = document.querySelector('.rsvp');
  if (!form) return;
  var status = form.querySelector('.rsvp__status');
  var button = form.querySelector('.rsvp__submit');

  function check(group) {
    var fields = group.querySelectorAll('input');
    var ok = fields[0].type === 'radio'
      ? Array.prototype.some.call(fields, function (f) { return f.checked; })
      : fields[0].value.trim() !== '';
    group.classList.toggle('is-invalid', !ok);
    group.querySelector('.rsvp__error').textContent = ok ? '' : 'Обязательное поле';
    return ok;
  }

  function recheck(e) {
    var group = e.target.closest('.rsvp__group');
    if (group && group.classList.contains('is-invalid')) check(group);
  }
  form.addEventListener('input', recheck);
  form.addEventListener('change', recheck);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var groups = Array.prototype.slice.call(form.querySelectorAll('.rsvp__group'));
    var valid = groups.map(check).every(Boolean);
    if (!valid) return;

    function done(text) {
      status.textContent = text;
      status.hidden = false;
      button.disabled = false;
    }

    if (!ENDPOINT) {
      done('Приём анкет закрыт.');
      return;
    }

    button.disabled = true;
    fetch(ENDPOINT, { method: 'POST', body: new FormData(form), mode: 'no-cors' })
      .then(function () {
        form.reset();
        done('Спасибо! Ваша анкета отправлена.');
      })
      .catch(function () {
        done('Не удалось отправить анкету. Попробуйте ещё раз.');
      });
  });
})();
