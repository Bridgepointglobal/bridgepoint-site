(function () {
  'use strict';
  var d = document.documentElement, saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) {}
  var t = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  d.setAttribute('data-theme', t);
  document.addEventListener('DOMContentLoaded', function () {
    var btns = [].slice.call(document.querySelectorAll('.theme-btn'));
    function sync() {
      var light = d.getAttribute('data-theme') === 'light';
      btns.forEach(function (b) {
        b.setAttribute('aria-pressed', light ? 'true' : 'false');
        b.setAttribute('aria-label', light ? 'Switch to dark mode' : 'Switch to light mode');
      });
    }
    sync();
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var next = d.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        d.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (e) {}
        sync();
      });
    });
  });
})();
