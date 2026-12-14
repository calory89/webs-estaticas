/* Kolaboro buyer portal, p63 (14 Dec 2026). Called by the portal after every render: KBP63(case, data).
   - "Your next step" under the case header: unread messages, what we still need from the buyer (each jumps to its field), and
     what we are working on now.
   - A section bar on wide screens (phones already have the bottom bar).
   - Checklist items that are still open jump to the field that answers them.
   - Messages: the text being written is kept on this device until it is sent, and four common questions fill the box in one tap.
   - Evidence locker: the five newest items first, the rest behind one button.
   It reads the page the portal already rendered and saves nothing on the server. Spanish: /portal/es.js (block E4). */
(function () {
  'use strict';
  if (window.KBP63) return;
  var D = document, EXP = {}, SENT = {};
  var STAGES = ['Case opened', 'Documents', 'Land & title', 'Building permit', 'Site visit', 'Report'];
  var HELP = ['We confirm your payment and the project details.', 'We collect the contract, brochure and what you were promised.', 'Your agent checks the land certificate at the land office.', 'We confirm the building permit (PBG) in the official system.', 'Your agent visits the site: GPS-stamped photos and video.', 'Your written report with a clear verdict.'];
  var QUICK = ['When is the site visit?', 'Is it OK to pay my next instalment?', 'When will my report be ready?', 'I have a new document to share.'];
  function el(tag, cls, text) { var e = D.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
  function calm() { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
  function show(node) { if (!node) return; node.scrollIntoView({ block: 'start', behavior: calm() ? 'auto' : 'smooth' }); if (!node.hasAttribute('tabindex')) node.setAttribute('tabindex', '-1'); setTimeout(function () { try { node.focus({ preventScroll: true }); } catch (e) {} }, 300); }
  function field(name) { var f = D.querySelector('#details [name="' + name + '"]'); if (!f) { show(D.getElementById('details')); return; } f.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, 300); }
  // a section by its heading, in English or as the Spanish layer rewrote it
  function card(title) { var alt = window.KBT ? KBT(title) : title; var h = [].slice.call(D.querySelectorAll('#app section h2')).filter(function (x) { var t = x.textContent.trim(); return t.indexOf(title) === 0 || t.indexOf(alt) === 0; })[0]; return h ? h.closest('section') : null; }
  function needs(c) { return [['Project website', !!c.project_url, 'project_url'], ['Developer and location', !!(c.developer && c.location), c.developer ? 'location' : 'developer'], ['Your next payment date', !!c.next_payment_date, 'next_payment_date'], ['Contract shared', !!c.contract_url, 'contract_url']].filter(function (x) { return !x[1]; }); }

  var css = el('style');
  css.textContent = 'section.ap-card.p63-next{border-left:4px solid var(--hi,#FF5B14)}.p63-next h2{margin:0 0 4px}.p63-next ul{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:8px}.p63-next li{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;border:1px solid var(--line,#E3E2DD);border-radius:12px;padding:8px 12px}.p63-next li span{flex:1;min-width:160px}.p63-next li .ap-att{margin-right:6px}' +
    '.p63-btn{border:1px solid var(--ink,#17212B);background:var(--ink,#17212B);color:#fff;border-radius:10px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;min-height:40px}.p63-now{margin:8px 0 0}' +
    '.p63-bar{position:sticky;top:var(--p63-top,56px);z-index:15;display:none;gap:6px;flex-wrap:wrap;padding:8px 10px;margin:0 0 14px;background:var(--kc-surface,var(--card,#fff));border:1px solid var(--line,#E3E2DD);border-radius:12px}.p63-bar button{border:1px solid var(--line,#E3E2DD);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font:inherit;font-size:.9rem;font-weight:600;cursor:pointer;min-height:36px}.p63-bar button:hover{border-color:var(--ink,#17212B)}.p63-bar i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--hi,#FF5B14);margin-left:6px}@media(min-width:900px){.p63-bar{display:flex}}' +
    '.ap-chk li.p63-go{cursor:pointer}.ap-chk li.p63-go:hover,.ap-chk li.p63-go:focus-visible{text-decoration:underline}.ap-chk li.p63-go::after{content:"›";margin-left:auto;font-weight:800}' +
    '.p63-q{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}.p63-q button{border:1px solid var(--line,#E3E2DD);background:transparent;color:inherit;border-radius:999px;padding:6px 12px;font:inherit;font-size:.85rem;cursor:pointer;min-height:36px}.p63-q button:hover{border-color:var(--ink,#17212B)}.p63-kept{font-size:.8rem;margin:6px 0 0;color:var(--muted,#5E6872)}' +
    '.x-ev.p63-short>li:nth-child(n+6){display:none}.p63-more{margin-top:10px;border:1px solid var(--line,#E3E2DD);background:transparent;color:inherit;border-radius:10px;padding:8px 14px;font:inherit;font-weight:700;cursor:pointer;min-height:40px}@media print{.p63-bar,.p63-q,.p63-more{display:none!important}.x-ev.p63-short>li:nth-child(n+6){display:list-item}}';
  D.head.appendChild(css);

  function next(c, data) {
    var hero = D.querySelector('#app .ap-hero'); if (!hero || D.getElementById('p63-next')) return;
    var unread = (c.messages || []).filter(function (m) { return m.admin && !m.read; }).length, items = [], report = card('Your report');
    if (unread && !(data.user || {}).admin_view) items.push({ n: unread, t: unread === 1 ? 'New message from Kolaboro' : 'New messages from Kolaboro', b: 'Read', f: function () { show(D.getElementById('msgs')); } });
    if (!c.paid && D.getElementById('paycta')) items.push({ t: 'This case starts when you pay', b: 'See how to start', f: function () { show(D.getElementById('paycta')); } });
    if (c.paid && c.report_url && report) items.push({ t: 'Your report is ready', b: 'Open the report', f: function () { show(report); } });
    needs(c).forEach(function (x) { items.push({ t: x[0], pre: 'We still need:', b: 'Add it', f: function () { field(x[2]); } }); });
    var s = el('section', 'ap-card p63-next'); s.id = 'p63-next';
    s.appendChild(el('h2', '', items.length ? 'Your next step' : 'Nothing needed from you right now'));
    if (c.paid && !c.report_url && STAGES[c.stage]) { var p = el('p', 'ap-small p63-now'); p.appendChild(D.createTextNode('We are working on:')); p.appendChild(D.createTextNode(' ')); p.appendChild(el('b', '', STAGES[c.stage])); p.appendChild(D.createTextNode('. ')); p.appendChild(el('span', '', HELP[c.stage] || '')); s.appendChild(p); }
    if (items.length) { var ul = el('ul'); items.forEach(function (it) { var li = el('li'), sp = el('span'); if (it.n) sp.appendChild(el('span', 'ap-att high', String(it.n))); if (it.pre) { sp.appendChild(el('small', 'ap-muted', it.pre)); sp.appendChild(D.createTextNode(' ')); } sp.appendChild(el('strong', '', it.t)); var bt = el('button', 'p63-btn', it.b); bt.type = 'button'; bt.onclick = it.f; li.appendChild(sp); li.appendChild(bt); ul.appendChild(li); }); s.appendChild(ul); }
    hero.parentNode.insertBefore(s, hero.nextSibling);
  }
  function bar(c) {
    var grid = D.querySelector('#app .ap-grid'); if (!grid) return; var old = D.getElementById('p63-bar');
    var top = D.querySelector('.ap-top'); if (top) D.documentElement.style.setProperty('--p63-top', (top.offsetHeight + 8) + 'px');
    var unread = (c.messages || []).filter(function (m) { return m.admin && !m.read; }).length;
    var tabs = [['Case', function () { return D.querySelector('#app .ap-hero'); }], ['Report', function () { return card('Your report'); }], ['Evidence', function () { return D.getElementById('evidence'); }], ['Messages', function () { return D.getElementById('msgs'); }, unread], ['Payments', function () { return D.getElementById('sched'); }], ['Project details', function () { return D.getElementById('details'); }], ['Share', function () { return D.getElementById('share') || D.getElementById('xshare'); }], ['Your data', function () { return D.getElementById('mydata'); }]];
    var n = el('nav', 'p63-bar'); n.id = 'p63-bar'; n.setAttribute('aria-label', 'Sections of this case');
    // the sections are found now, while their headings are still in English (the Spanish layer rewrites the text a moment later)
    tabs.forEach(function (t) { var x = t[1](); if (!x) return; var b = el('button', '', t[0]); b.type = 'button'; if (t[2]) { var dot = el('i'); dot.setAttribute('aria-hidden', 'true'); b.appendChild(dot); } b.onclick = function () { x.style.scrollMarginTop = '120px'; show(x); }; n.appendChild(b); });
    // the evidence locker and the plot arrive a moment after the first render: the bar is rebuilt only when the set of sections changed
    var sig = [].map.call(n.children, function (x) { return x.firstChild.nodeValue; }).join('|'); n.setAttribute('data-sig', sig);
    if (old) { if (old.getAttribute('data-sig') === sig) return; old.remove(); }
    if (n.children.length > 2) grid.parentNode.insertBefore(n, grid);
  }
  function chk(c) {
    var box = card('What we need from you'); if (!box) return; var map = { 'Project website': 'project_url', 'Developer and location': c.developer ? 'location' : 'developer', 'Your next payment date': 'next_payment_date', 'Contract shared': 'contract_url' };
    [].forEach.call(box.querySelectorAll('.ap-chk li:not(.y)'), function (li) { var label = '', k; [].forEach.call(li.childNodes, function (x) { if (x.nodeType === 3) label += x.nodeValue; }); label = label.trim();
      for (k in map) if (label === k || (window.KBT && KBT(k) === label)) { (function (name) { li.classList.add('p63-go'); li.setAttribute('role', 'button'); li.setAttribute('tabindex', '0'); li.onclick = function () { field(name); }; li.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); field(name); } }; })(map[k]); return; }
      if ((label === 'Payment confirmed' || (window.KBT && KBT('Payment confirmed') === label)) && D.getElementById('paycta')) { li.classList.add('p63-go'); li.setAttribute('role', 'button'); li.setAttribute('tabindex', '0'); li.onclick = function () { show(D.getElementById('paycta')); }; li.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); show(D.getElementById('paycta')); } }; } });
  }
  function msgs(c, data) {
    var f = D.getElementById('mf'); if (!f || !f.body || (data.user || {}).admin_view) return; var ta = f.body, key = 'kb-msg-draft-' + c.id;
    // a message that was sent is in the list now: its draft can go
    if (SENT[c.id]) { var last = (c.messages || []).filter(function (m) { return !m.admin; }).slice(-1)[0]; if (last && String(last.body || '').trim() === SENT[c.id]) ls(key, null); delete SENT[c.id]; }
    var kept = ls(key);
    if (kept && !ta.value) { ta.value = kept; var note = el('p', 'p63-kept', 'We kept the message you were writing on this device.'); f.parentNode.insertBefore(note, f.nextSibling); }
    ta.addEventListener('input', function () { if (ta.value.trim()) ls(key, ta.value); else ls(key, null); });
    f.addEventListener('submit', function () { var t = ta.value.trim(); if (t) SENT[c.id] = t; });
    if (!D.getElementById('p63-q')) { var q = el('div', 'p63-q'); q.id = 'p63-q'; q.setAttribute('role', 'group'); q.setAttribute('aria-label', 'Common questions');
      QUICK.forEach(function (t) { var b = el('button', '', t); b.type = 'button'; b.onclick = function () { var text = b.textContent; ta.value = ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n' + text : text; ls(key, ta.value); ta.focus(); }; q.appendChild(b); });
      f.parentNode.insertBefore(q, f); }
  }
  function locker(c) {
    var box = D.getElementById('evidence'); if (!box) return;
    function apply() { var ul = box.querySelector('ul.x-ev'); if (!ul || ul.children.length < 7 || box.querySelector('.p63-more')) return; var n = ul.children.length, open = !!EXP[c.id];
      var b = el('button', 'p63-more'); b.type = 'button'; b.setAttribute('aria-expanded', open ? 'true' : 'false');
      function draw() { ul.classList.toggle('p63-short', !EXP[c.id]); b.textContent = ''; b.appendChild(D.createTextNode(EXP[c.id] ? 'Show the newest five' : 'Show all items')); if (!EXP[c.id]) { b.appendChild(D.createTextNode(' ')); b.appendChild(el('span', '', '(' + n + ')')); } b.setAttribute('aria-expanded', EXP[c.id] ? 'true' : 'false'); }
      b.onclick = function () { EXP[c.id] = !EXP[c.id]; draw(); if (!EXP[c.id]) show(box); }; draw(); ul.parentNode.insertBefore(b, ul.nextSibling); }
    apply();
  }
  var MO = null, MT = 0;
  window.KBP63 = function (c, data) {
    if (!c || !data) return;
    [next, bar, chk, msgs, locker].forEach(function (fn) { try { fn(c, data); } catch (e) {} });
    // sections drawn after the first render (evidence locker, plot): look again for a few seconds, then stop
    if (MO) MO.disconnect(); clearTimeout(MT);
    var app = D.getElementById('app'); if (!app || !window.MutationObserver) return;
    var wait = 0; MO = new MutationObserver(function () { if (wait) return; wait = setTimeout(function () { wait = 0; try { locker(c); } catch (e) {} try { bar(c); } catch (e) {} }, 60); });
    MO.observe(app, { childList: true, subtree: true }); MT = setTimeout(function () { if (MO) MO.disconnect(); MO = null; }, 10000);
  };
})();
