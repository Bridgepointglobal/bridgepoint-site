(function () {
  'use strict';
  document.body.classList.add('js');
  var grid = document.getElementById('sysgrid');
  if (!grid) return;
  var cards = [].slice.call(grid.querySelectorAll('.sys'));
  var chips = [].slice.call(document.querySelectorAll('.chip'));
  var q = document.getElementById('sysq');
  var count = document.getElementById('syscount');
  var dept = 'all';
  function apply() {
    var term = (q.value || '').trim().toLowerCase();
    var n = 0;
    cards.forEach(function (c) {
      var ok = (dept === 'all' || c.dataset.dept === dept) && (!term || c.textContent.toLowerCase().indexOf(term) !== -1);
      c.hidden = !ok; if (ok) n++;
    });
    count.textContent = n + (n === 1 ? ' system' : ' systems');
  }
  chips.forEach(function (b) {
    b.addEventListener('click', function () {
      dept = b.dataset.dept;
      chips.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      apply();
    });
  });
  q.addEventListener('input', apply);
  var dlg = document.getElementById('drawer');
  var body = document.getElementById('drawerbody');
  var last = null;
  if (!dlg || typeof dlg.showModal !== 'function') return;
  grid.addEventListener('click', function (ev) {
    var s = ev.target.closest('.sys-more > summary');
    if (!s) return;
    ev.preventDefault();
    openFrom(s);
  });
  function openFrom(summary) {
    last = summary;
    body.replaceChildren(summary.parentNode.querySelector('.sys-body').cloneNode(true));
    dlg.showModal();
    dlg.scrollTop = 0;
  }
  var one = document.getElementById('showone');
  if (one) one.addEventListener('click', function () {
    var vis = cards.filter(function (c) { return !c.hidden; });
    if (!vis.length) vis = cards;
    openFrom(vis[Math.floor(Math.random() * vis.length)].querySelector('.sys-more > summary'));
  });
  document.getElementById('drawerx').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (ev) { if (ev.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { if (last) last.focus(); });
})();
