(function () {
  'use strict';
  var CAL = 'https://calendly.com/bridgepointventures-info/30min';
  var cal = function (topic) { return CAL + '?a1=' + encodeURIComponent('Topic: ' + topic); };

  /* ---------- Tabs (journey, pillars and any [data-tabs]) ---------- */
  document.querySelectorAll('[data-tabs]').forEach(function (root) {
    var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
    var select = function (t, focus) {
      tabs.forEach(function (x) {
        var on = x === t;
        x.setAttribute('aria-selected', on ? 'true' : 'false');
        x.tabIndex = on ? 0 : -1;
        var p = document.getElementById(x.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) t.focus();
    };
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(t, false); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') n = tabs[0];
        else if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
  });

  /* ---------- Readiness assessment ---------- */
  var AREAS = {
    foundation: { name: 'Business infrastructure', step: 'Secure your foundations: move domains, email and key accounts into practice ownership, with recovery and multifactor sign-in set up.' },
    security: { name: 'Security and governance', step: 'Close the security gaps: switch on multifactor sign-in everywhere, put vendor agreements in place where required, and write a leaver checklist.' },
    clinical: { name: 'Clinical technology', step: 'Connect your clinical systems: make the EHR the single record and route website booking into its secure scheduler.' },
    patient: { name: 'Patient experience', step: 'Digitise the patient journey: online intake before the visit, automatic reminders, and secure follow-up through the portal.' },
    brand: { name: 'Branding and visibility', step: 'Align your professional identity: one name, photo and story across your website and profiles, plus a simple monthly content rhythm.' },
    ai: { name: 'AI readiness', step: 'Start with AI safely: list your biggest admin time sinks, write a staff AI-use rule, and train the team on approved tools.' }
  };
  var ORDER = ['foundation', 'security', 'clinical', 'patient', 'brand', 'ai'];
  var form = document.getElementById('as-form');
  if (form) {
    var out = document.getElementById('as-out'), msg = document.getElementById('as-msg');
    form.addEventListener('change', function (e) {
      var d = e.target.closest('details.as-area');
      if (!d) return;
      var qs = d.querySelectorAll('fieldset').length;
      var done = d.querySelectorAll('input:checked').length;
      d.classList.toggle('is-done', done === qs);
      if (done === qs) {
        var next = d.nextElementSibling;
        if (next && next.matches('details.as-area') && !next.classList.contains('is-done')) { d.open = false; next.open = true; }
      }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var scores = {}, total = 0, missing = 0;
      ORDER.forEach(function (k) {
        var area = form.querySelector('[data-area="' + k + '"]');
        var sets = area.querySelectorAll('fieldset'), sum = 0;
        sets.forEach(function (fs) {
          var c = fs.querySelector('input:checked');
          if (c) sum += +c.value; else missing++;
        });
        scores[k] = Math.round(sum / (sets.length * 2) * 100);
        total += scores[k];
      });
      if (missing) {
        msg.textContent = missing + (missing === 1 ? ' question is' : ' questions are') + ' still unanswered. Answer them all to see your results.';
        var first = form.querySelector('fieldset:not(:has(input:checked))');
        if (first) { var det = first.closest('details'); if (det) det.open = true; var r = first.querySelector('input'); if (r) r.focus(); }
        return;
      }
      msg.textContent = '';
      var overall = Math.round(total / ORDER.length);
      document.getElementById('as-total').textContent = overall;
      var ring = document.getElementById('as-ring');
      var c = 2 * Math.PI * 52;
      ring.style.strokeDasharray = c;
      ring.style.strokeDashoffset = c * (1 - overall / 100);
      var bars = document.getElementById('as-bars');
      bars.innerHTML = '';
      ORDER.forEach(function (k) {
        var row = document.createElement('div');
        row.className = 'as-bar';
        var lab = document.createElement('span'); lab.textContent = AREAS[k].name;
        var track = document.createElement('i'); var fill = document.createElement('b'); fill.style.width = scores[k] + '%'; track.appendChild(fill);
        var val = document.createElement('em'); val.textContent = scores[k];
        row.appendChild(lab); row.appendChild(track); row.appendChild(val);
        bars.appendChild(row);
      });
      var ranked = ORDER.slice().sort(function (a, b) { return scores[a] - scores[b] || ORDER.indexOf(a) - ORDER.indexOf(b); });
      var road = document.getElementById('as-road');
      road.innerHTML = '';
      var picks = ranked.filter(function (k) { return scores[k] < 85; }).slice(0, 3);
      if (!picks.length) picks = [ranked[0]];
      picks.forEach(function (k, i) {
        var li = document.createElement('li');
        var t = document.createElement('b'); t.textContent = (i === 0 ? 'First: ' : i === 1 ? 'Next: ' : 'Then: ') + AREAS[k].name;
        var p = document.createElement('span'); p.textContent = AREAS[k].step;
        li.appendChild(t); li.appendChild(p); road.appendChild(li);
      });
      document.getElementById('as-book').href = cal('Physician Digital Transformation (readiness ' + overall + '/100)');
      form.hidden = true; out.hidden = false; out.focus();
    });
    document.getElementById('as-reset').addEventListener('click', function () {
      form.reset();
      form.querySelectorAll('details.as-area').forEach(function (d, i) { d.classList.remove('is-done'); d.open = i === 0; });
      out.hidden = true; form.hidden = false;
      var f = form.querySelector('summary'); if (f) f.focus();
    });
  }

  /* ---------- Scope summary builder ---------- */
  var sc = document.getElementById('sc-form');
  if (sc) {
    var scOut = document.getElementById('sc-out'), scMsg = document.getElementById('sc-msg'), summary = '';
    var LABELS = {
      email: 'Business email, domains and account ownership', social: 'Social media profiles and usernames set up consistently',
      ehrint: 'Booking and intake connected to the EHR through supported, secure methods', tele: 'Telemedicine set-up and testing',
      ai: 'AI opportunity audit and admin automation', train: 'Training for the physician and team', support: 'Ongoing support and advisory after launch'
    };
    sc.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = sc.elements, items = [], weight = 0;
      var docs = f.docs.value, locs = f.locs.value, site = f.site.value, ehr = f.ehr.value;
      if (docs !== '1') weight += docs === '6+' ? 2 : 1;
      if (locs !== '1') weight += locs === '4+' ? 2 : 1;
      if (site === 'none') { items.push('A new physician or practice website, built to book from'); weight += 1; }
      else if (site === 'refresh') { items.push('A website review and rebuild where needed'); weight += 1; }
      else items.push('Your current website kept, with booking and intake links checked');
      if (ehr === 'none') { items.push('EHR selection support: shortlist, demos and fit for your jurisdiction'); weight += 1; }
      else if (ehr === 'switch') { items.push('EHR switch assessment and migration planning'); weight += 2; }
      else items.push('Work with your current EHR and its supported connections');
      Object.keys(LABELS).forEach(function (k) { if (f[k].checked) { items.push(LABELS[k]); weight += (k === 'ehrint' || k === 'ai') ? 2 : 1; } });
      var path = weight <= 3 ? 'Establish' : weight <= 7 ? 'Connect' : 'Transform';
      document.getElementById('sc-path').textContent = path;
      var ul = document.getElementById('sc-list'); ul.innerHTML = '';
      items.forEach(function (t) { var li = document.createElement('li'); li.textContent = t; ul.appendChild(li); });
      summary = 'Scope summary (BridgePoint, Physician Digital Transformation)\nSuggested pathway: ' + path +
        '\nPhysicians: ' + f.docs.options[f.docs.selectedIndex].text + '. Locations: ' + f.locs.options[f.locs.selectedIndex].text + '.\n- ' + items.join('\n- ');
      document.getElementById('sc-book').href = cal('Physician Digital Transformation (' + path + ' pathway)');
      scMsg.textContent = '';
      scOut.hidden = false; scOut.focus();
    });
    document.getElementById('sc-copy').addEventListener('click', function () {
      if (!summary) return;
      var done = function () { scMsg.textContent = 'Summary copied. Paste it into the booking form or an email.'; };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(summary).then(done, function () { scMsg.textContent = 'Copy was blocked by your browser. Select the list above and copy it instead.'; });
      else scMsg.textContent = 'Copy is not available here. Select the list above and copy it instead.';
    });
  }
})();
