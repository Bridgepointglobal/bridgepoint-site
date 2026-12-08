(function () {
  'use strict';
  var body = document.body;
  var mbtn = document.querySelector('.menu-btn'), mnav = document.getElementById('mnav');
  if (!mbtn || !mnav || mbtn.dataset.bound) return;
  mbtn.dataset.bound = '1';
  var setMenu = function (open) {
    body.classList.toggle('menu-open', open);
    mbtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    mbtn.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    mnav.setAttribute('aria-hidden', open ? 'false' : 'true');
    if (open) { var f = mnav.querySelector('summary, a'); if (f) f.focus(); } else { mbtn.focus(); }
  };
  mbtn.addEventListener('click', function () { setMenu(!body.classList.contains('menu-open')); });
  mnav.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false); });
})();
