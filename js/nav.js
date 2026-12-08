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

// Sections fold under their headings: a button opens or closes the rest of the section
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function setPanel(mb, mp, open) {
    mb.setAttribute('aria-expanded', open ? 'true' : 'false');
    mp.classList.toggle('open', open);
    clearTimeout(mp._t);
    if (open) { mp._t = setTimeout(function () { mp.classList.add('shown'); }, reduce ? 0 : 800); }
    else { mp.classList.remove('shown'); }
    var l = mb.querySelector('.more-label');
    if (l) l.textContent = open ? mb.dataset.open : mb.dataset.closed;
  }
  var btns = [].slice.call(document.querySelectorAll('.sec-btn'));
  btns.forEach(function (mb) {
    var mp = document.getElementById(mb.getAttribute('aria-controls'));
    if (!mp || mb.dataset.bound) return;
    mb.dataset.bound = '1';
    mb.addEventListener('click', function () { setPanel(mb, mp, mb.getAttribute('aria-expanded') !== 'true'); });
  });
  // A link to a folded section, or to something inside one, opens it
  function openFor(hash) {
    if (!hash || hash.length < 2) return;
    var t; try { t = document.querySelector(hash); } catch (e) { return; }
    if (!t) return;
    var sec = t.closest('section') || t;
    var mp = t.closest('.more') || sec.querySelector(':scope > .more');
    if (!mp) return;
    var mb = document.querySelector('.sec-btn[aria-controls="' + mp.id + '"]');
    if (mb && mb.getAttribute('aria-expanded') !== 'true') setPanel(mb, mp, true);
  }
  openFor(location.hash);
  window.addEventListener('hashchange', function () { openFor(location.hash); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFor(a.getAttribute('href'));
  });
})();
