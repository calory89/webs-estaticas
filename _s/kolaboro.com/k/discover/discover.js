/* kolaboro.com /discover/ — Discovery Map client v1 (1 Dec 2026).
   Data: /api/v1/map (same dataset as /map/). Comments: /k/discover/comments.json (moderated).
   Questions and comments go to Supabase RPC kolaboro_apply with p_plan 'yc-discover' (email required). */
(function () {
  var root = document.querySelector('.dv'); if (!root) return;
  var $ = function (s, c) { return (c || root).querySelector(s); };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var nf = function (n) { try { return Number(n).toLocaleString('en'); } catch (e) { return String(n); } };
  var ev = function (n, p) { try { if (window.kbEvent) kbEvent(n, p || {}); else if (window.gtag) gtag('event', n, p || {}); } catch (e) {} };
  var API = '/api/v1/map', CM = '/k/discover/comments.json';
  var RPC = 'https://oykcsmextclpdnugixqz.supabase.co/rest/v1/rpc/kolaboro_apply', KEY = 'sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X';
  var SAT = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}';
  var OSM = 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
  var P = [], MK = {}, COMMENTS = {}, map, layer, satOn = false, tiles = {}, cur = null, filt = { score: 0, yr: '', q: '' }, shown = 30, visible = [];

  // Projects shown on the map that are not in the scored dataset yet. Eco Beach City: Kolaboro's founder is behind it,
  // so it is listed with the same facts-only rules and an explicit disclosure, never with a score Kolaboro gave itself.
  var EXTRA = [{ slug: 'eco-beach-city', name: 'Eco Beach City', market: 'Sumba', country: 'Indonesia', lat: null, lng: null, area: [-9.3844, 119.5402],
    ho: null, permit: null, score: null, delay: null, reg: null,
    ext: { url: 'https://ecobeachcity.com/', label: "Developer's website" },
    rating: { label: 'Booking.com guest rating, operating villas', value: '9.4', url: 'https://www.booking.com/hotel/id/pool-villa-in-beachfront-residence.html' },
    disclose: 'Disclosure: Kolaboro\u2019s founder is also the developer of Eco Beach City. It is listed with the same rules as every other project, and Kolaboro does not score it.' }];
  var tier = function (s) { return s == null ? 'n' : s >= 70 ? 'g' : s >= 45 ? 'a' : 'r'; };
  var tileXY = function (lat, lng, z) {
    var n = Math.pow(2, z), x = Math.floor((lng + 180) / 360 * n), r = lat * Math.PI / 180;
    var y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n); return [x, y];
  };
  var thumb = function (p, z) {
    var lat = p.exact ? p.lat : p.y, lng = p.exact ? p.lng : p.x; if (lat == null) return '';
    var zz = z || (p.exact ? 17 : 12), t = tileXY(lat, lng, zz);
    return SAT.replace('{z}', zz).replace('{y}', t[1]).replace('{x}', t[0]);
  };

  function load() {
    Promise.all([fetch(API).then(function (r) { return r.json(); }), fetch(CM).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; })])
      .then(function (a) {
        var d = a[0]; COMMENTS = a[1] || {}; MK = d.mk || {};
        P = d.p.map(function (r) {
          var m = MK[r[2]] || [null, null], ex = r[4] != null && r[5] != null;
          return { slug: r[0], name: r[1], market: r[2], country: r[3], lat: r[4], lng: r[5], ho: r[6], permit: r[7], score: r[8], delay: r[9], reg: r[10],
            exact: ex, y: ex ? r[4] : m[0], x: ex ? r[5] : m[1], k: (r[1] + ' ' + r[2] + ' ' + r[3]).toLowerCase() };
        }).filter(function (p) { return p.y != null; });
        EXTRA.forEach(function (e) { e.exact = false; e.y = e.area[0]; e.x = e.area[1]; e.extra = true; e.k = (e.name + ' ' + e.market + ' ' + e.country).toLowerCase(); P.push(e); });
        $('.dv-total').textContent = nf(P.length);
        var c = $('#dv-country'); var cs = {}; P.forEach(function (p) { cs[p.country] = (cs[p.country] || 0) + 1; });
        Object.keys(cs).sort(function (a, b) { return cs[b] - cs[a]; }).forEach(function (k) { var o = el('option', null, k + ' (' + cs[k] + ')'); o.value = k; c.appendChild(o); });
        var mc = {}; P.forEach(function (p) { mc[p.market] = (mc[p.market] || 0) + 1; });
        var hot = $('.dv-hot'); ['Bali', 'Dubai', 'Phuket', 'Riviera Maya', 'Costa del Sol', 'Lombok', 'Istanbul', 'Algarve', 'Miami', 'Zanzibar', 'Tokyo', 'Northern Cyprus'].forEach(function (m) {
          if (!mc[m] || !MK[m]) return; var b = el('button', 'dv-chip dv-mk', m + ' ' + mc[m]); b.type = 'button';
          b.onclick = function () { ev('discover_market', { market: m }); var pts = P.filter(function (p) { return p.market === m; }).map(function (p) { return [p.y, p.x]; });
            map.flyToBounds(L.latLngBounds(pts).pad(.25), { maxZoom: 12, duration: .8 }); expand(); };
          hot.appendChild(b); });
        init();
      }).catch(function () { $('.dv-list').innerHTML = '<p class="dv-empty">The map could not load. Refresh the page to try again.</p>'; });
  }

  function pass(p) {
    if (filt.score && !(p.score >= filt.score)) return false;
    if (filt.yr === 'soon' && !(p.ho && p.ho <= 2027)) return false;
    if (filt.yr === 'late' && !(p.ho && p.ho >= 2028)) return false;
    if (filt.yr === 'delay' && !(p.delay > 0)) return false;
    if (filt.country && p.country !== filt.country) return false;
    if (filt.q && p.k.indexOf(filt.q) < 0) return false;
    return true;
  }

  function init() {
    var mob = matchMedia('(max-width:860px)').matches;
    map = L.map($('.dv-m'), { zoomControl: !mob, worldCopyJump: true, minZoom: 2, maxZoom: 18, zoomSnap: .5, attributionControl: true }).setView([18, 30], mob ? 2 : 2.5);
    tiles.osm = L.tileLayer(OSM, { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(map);
    tiles.sat = L.tileLayer(SAT, { maxZoom: 18, attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' });
    layer = L.layerGroup().addTo(map);
    map.on('moveend zoomend', draw);
    var h = location.hash.match(/p=([\w-]+)/); if (h) { var p = bySlug(h[1]); if (p) { open(p, true); } }
    var m0 = new URLSearchParams(location.search).get('market'); if (m0 && MK[m0]) map.setView(MK[m0], 10);
    draw();
  }
  function bySlug(s) { for (var i = 0; i < P.length; i++) if (P[i].slug === s) return P[i]; return null; }

  function draw() {
    layer.clearLayers();
    var z = map.getZoom(), b = map.getBounds().pad(.15), cell = z >= 15 ? 40 : 84, g = {};
    visible = [];
    P.forEach(function (p) {
      if (!pass(p)) return;
      var ll = L.latLng(p.y, p.x); if (!b.contains(ll)) return;
      visible.push(p);
      var pt = map.project(ll, z), key = Math.floor(pt.x / cell) + ':' + Math.floor(pt.y / cell);
      (g[key] = g[key] || []).push(p);
    });
    // merge neighbouring cells so bubbles never overlap
    var cells = Object.keys(g).map(function (k) { var a = g[k], sx = 0, sy = 0; a.forEach(function (p) { var q = map.project(L.latLng(p.y, p.x), z); sx += q.x; sy += q.y; }); return { a: a, x: sx / a.length, y: sy / a.length }; });
    cells.sort(function (m, n) { return n.a.length - m.a.length; });
    var out = [];
    cells.forEach(function (c) {
      var r = function (n) { return n === 1 ? 17 : Math.min(33, 16 + Math.sqrt(n) * 1.2); };
      for (var i = 0; i < out.length; i++) { var o = out[i], dx = o.x - c.x, dy = o.y - c.y;
        if (Math.sqrt(dx * dx + dy * dy) < r(o.a.length) + r(c.a.length) + 4 && !(z >= 15 && o.a.length === 1 && c.a.length === 1)) { o.a = o.a.concat(c.a); return; } }
      out.push(c);
    });
    g = {}; out.forEach(function (c, i) { g[i] = c.a; });
    Object.keys(g).forEach(function (k) {
      var a = g[k];
      if (a.length === 1 && (a[0].exact || z >= 9)) return pin(a[0]);
      var la = 0, lo = 0, mk = {}; a.forEach(function (p) { la += p.y; lo += p.x; mk[p.market] = (mk[p.market] || 0) + 1; });
      var top = Object.keys(mk).sort(function (x, y) { return mk[y] - mk[x]; })[0];
      var sz = Math.min(66, 32 + Math.sqrt(a.length) * 2.4);
      var ic = L.divIcon({ className: 'dv-ic', iconSize: [sz, sz], html: '<div class="dv-cl" style="width:' + sz + 'px;height:' + sz + 'px"><div style="text-align:center;line-height:1.1">' + nf(a.length) + (sz > 46 ? '<em>' + top.replace(/</g, '') + '</em>' : '') + '</div></div>' });
      var m = L.marker([la / a.length, lo / a.length], { icon: ic, keyboard: true, title: a.length + ' projects, ' + top }).addTo(layer);
      m.on('click', function () {
        var bb = L.latLngBounds(a.map(function (p) { return [p.y, p.x]; }));
        if (z >= 13 || bb.getNorthEast().equals(bb.getSouthWest())) { list(a, top); expand(); }
        else map.flyToBounds(bb.pad(.3), { maxZoom: Math.min(z + 4, 15), duration: .6 });
      });
    });
    list(visible);
  }

  function pin(p) {
    var t = tier(p.score), ic = L.divIcon({ className: 'dv-ic', iconSize: [34, 34], html: '<div class="dv-pin ' + t + (cur === p ? ' on' : '') + '">' + (p.score == null ? '?' : p.score) + '</div>' });
    L.marker([p.y, p.x], { icon: ic, title: p.name, riseOnHover: true }).addTo(layer).on('click', function () { open(p); });
  }

  function list(arr, label) {
    var L2 = $('.dv-list'); L2.innerHTML = ''; shown = label ? 200 : shown;
    var a = arr.slice().sort(function (x, y) { return (y.score || 0) - (x.score || 0); });
    $('.dv-n').textContent = nf(a.length);
    $('.dv-lab').textContent = label ? 'in ' + label : 'in this view';
    if (!a.length) { L2.appendChild(el('p', 'dv-empty', 'No projects here with these filters. Zoom out or clear a filter.')); return; }
    a.slice(0, shown).forEach(function (p) { L2.appendChild(card(p)); });
    if (a.length > shown) { var mo = el('button', 'dv-more', 'Show more (' + nf(a.length - shown) + ')'); mo.type = 'button'; mo.onclick = function () { shown += 40; list(arr, label); }; L2.appendChild(mo); }
  }

  function card(p) {
    var b = el('button', 'dv-card' + (cur === p ? ' on' : '')); b.type = 'button';
    var th = el('div', 'dv-th'); var u = thumb(p); if (u) th.style.backgroundImage = 'url("' + u + '")';
    if (!p.exact) th.appendChild(el('i', null, 'Area'));
    var mid = el('div'); mid.appendChild(el('p', 'dv-nm', p.name));
    mid.appendChild(el('div', 'dv-mt', p.market + (p.market !== p.country ? ', ' + p.country : '')));
    var cc = (COMMENTS[p.slug] || []).length;
    mid.appendChild(el('div', 'dv-mt', (p.ho ? 'Handover ' + p.ho : 'No handover date') + (p.delay > 0 ? ' · ' + p.delay + ' mo late' : '') + (cc ? ' · ' + cc + ' Q&A' : '')));
    var sc = el('div', 'dv-sc ' + tier(p.score), p.score == null ? '?' : p.score); sc.title = 'Transparency score';
    b.appendChild(th); b.appendChild(mid); b.appendChild(sc);
    b.onclick = function () { open(p); };
    return b;
  }

  function ring(s) {
    var c = 2 * Math.PI * 27, col = { g: '#1F8A5B', a: '#C98A00', r: '#C2410C', n: '#8C98A0' }[tier(s)];
    return '<div class="dv-ring"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" fill="none" stroke="#E6EBEB" stroke-width="7"/><circle cx="32" cy="32" r="27" fill="none" stroke="' + col + '" stroke-width="7" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - (s || 0) / 100)) + '"/></svg><b>' + (s == null ? '?' : s) + '</b></div>';
  }
  var esc = function (s) { var x = document.createElement('i'); x.textContent = s == null ? '' : String(s); return x.innerHTML; };

  function open(p, fly) {
    cur = p; var D = $('.dv-det');
    var H = $('.dv-hero', D), old = $('.dv-mos', H); if (old) old.remove();
    var mos = el('div', 'dv-mos'), zz = p.exact ? 17 : 12, t0 = tileXY(p.y, p.x, zz);
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var im = el('img'); im.alt = ''; im.loading = 'eager'; im.src = SAT.replace('{z}', zz).replace('{y}', t0[1] + dy).replace('{x}', t0[0] + dx); mos.appendChild(im); }
    H.insertBefore(mos, H.firstChild);
    $('.dv-cap', D).innerHTML = '<small>' + (p.exact ? 'Satellite view of the published address' : 'Satellite view of the ' + esc(p.market) + ' area (exact plot not published)') + '</small>';
    var cms = COMMENTS[p.slug] || [];
    $('.dv-body', D).innerHTML =
      '<div class="dv-row">' + ring(p.score) + '<div><h2 class="dv-title">' + esc(p.name) + '</h2><p class="dv-loc">' + esc(p.market) + (p.market !== p.country ? ', ' + esc(p.country) : '') + '</p></div></div>' +
      '<div class="dv-facts">' +
        '<div class="dv-f"><span>Handover</span><b>' + (p.ho || (p.extra ? 'Not checked yet' : 'Not published')) + '</b></div>' +
        '<div class="dv-f"><span>Delay on record</span><b class="' + (p.delay > 0 ? 'r' : '') + '">' + (p.delay > 0 ? p.delay + ' months' : (p.extra ? 'Not checked yet' : 'None recorded')) + '</b></div>' +
        '<div class="dv-f"><span>Permit number</span><b class="' + (p.permit == null ? '' : p.permit ? 'g' : 'r') + '">' + (p.permit == null ? 'Not checked yet' : p.permit ? 'Published' : 'Not published') + '</b></div>' +
        '<div class="dv-f"><span>Official register</span><b>' + (p.reg ? p.reg + ' fact' + (p.reg > 1 ? 's' : '') : (p.extra ? 'Not checked yet' : 'No match yet')) + '</b></div>' +
      '</div>' +
      (p.rating ? '<a class="dv-rate" href="' + p.rating.url + '" target="_blank" rel="noopener"><b>' + esc(p.rating.value) + '</b><span>' + esc(p.rating.label) + '</span></a>' : '') +
      (p.disclose ? '<p class="dv-disc">' + esc(p.disclose) + '</p>' : '') +
      '<div class="dv-cta">' + (p.ext ? '<a class="dv-p" href="' + p.ext.url + '" target="_blank" rel="noopener" data-ev="discover_open_dev">' + esc(p.ext.label) + '</a>' : '<a class="dv-p" href="/projects/' + p.slug + '/" data-ev="discover_open_record">See the full record</a>') +
      '<div class="dv-2"><button class="dv-s" type="button" data-k="question">Ask a question</button><button class="dv-s" type="button" data-k="comment">Comment</button></div></div>' +
      '<button class="dv-share-b" type="button">Share this project</button>' +
      '<h3 class="dv-h2">Questions and comments (' + cms.length + ')</h3>' +
      (cms.length ? cms.map(function (c) { return '<div class="dv-cm"><header><span class="' + (c.dev ? 'dev' : '') + '">' + esc(c.name) + (c.dev ? ' · Verified developer' : '') + '</span><span>' + esc(c.date) + '</span></header>' + esc(c.text) + '</div>'; }).join('')
        : '<p class="dv-mt">No questions yet. Ask the first one: if the developer is verified on Kolaboro, they can answer here.</p>') +
      (p.extra ? '<p class="dv-note">Not in the scored dataset yet. ' : '<p class="dv-note">') + 'Score: Kolaboro transparency score, 0 to 100, from what is published and what official registers confirm. Facts, not a verdict. Comments are written by users and reviewed before they appear. Developers can verify themselves and ask us to remove anything false, with proof.</p>';
    var sb = D.querySelector('.dv-share-b'); sb.onclick = function () {
      var url = location.origin + '/discover/#p=' + p.slug, t = p.name + ' on Kolaboro: score ' + (p.score == null ? 'n/a' : p.score + '/100');
      ev('discover_share', { slug: p.slug });
      if (navigator.share) { navigator.share({ title: t, url: url }).catch(function () {}); return; }
      try { navigator.clipboard.writeText(url).then(function () { sb.textContent = 'Link copied'; setTimeout(function () { sb.textContent = 'Share this project'; }, 1800); }); } catch (e) { prompt('Copy this link', url); }
    };
    D.querySelectorAll('[data-k]').forEach(function (b) { b.onclick = function () { modal(p, b.getAttribute('data-k')); }; });
    D.classList.add('open'); D.setAttribute('aria-hidden', 'false'); root.scrollTop = 0; $('.dv-body', D).scrollTop = 0;
    history.replaceState(null, '', '#p=' + p.slug);
    ev('discover_open_project', { slug: p.slug, market: p.market });
    if (fly || map.getZoom() < 9) map.flyTo([p.y, p.x], p.exact ? 15 : 10, { duration: .7 }); else draw();
    setTimeout(function () { var x = $('.dv-x', D); if (x) x.focus({ preventScroll: true }); root.scrollTop = 0; }, 260);
  }
  function close() { var D = $('.dv-det'); D.classList.remove('open'); D.setAttribute('aria-hidden', 'true'); cur = null; history.replaceState(null, '', location.pathname + location.search); draw(); }

  function modal(p, kind) {
    var M = document.getElementById('dv-mod'), F = M.querySelector('form'), started = Date.now();
    M.querySelector('.dv-pj').textContent = p.name;
    var setK = function (k) { kind = k; M.querySelectorAll('.dv-seg button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k); });
      F.msg.placeholder = k === 'question' ? 'e.g. Is the land certificate (SHM/HGB) in the developer’s name?' : 'What did you see or experience with this project?'; };
    M.querySelectorAll('.dv-seg button').forEach(function (b) { b.onclick = function () { setK(b.getAttribute('data-k')); }; });
    setK(kind); F.hidden = false; M.querySelector('.dv-ok').hidden = true; M.querySelector('.dv-err').textContent = '';
    try { var sv = JSON.parse(localStorage.getItem('kb-dv-me') || '{}'); if (sv.n) F.nm.value = sv.n; if (sv.e) F.em.value = sv.e; } catch (e) {}
    M.classList.add('open'); setTimeout(function () { F.msg.focus(); }, 50);
    ev('discover_' + kind + '_start', { slug: p.slug });
    F.onsubmit = function (e) {
      e.preventDefault(); var er = M.querySelector('.dv-err'), btn = F.querySelector('[type=submit]');
      var msg = F.msg.value.trim(), nm = F.nm.value.trim(), em = F.em.value.trim();
      if (F.web.value) return;
      if (msg.length < 8) { er.textContent = 'Write a little more so it is useful.'; F.msg.focus(); return; }
      if (!nm) { er.textContent = 'Add your name.'; F.nm.focus(); return; }
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)) { er.textContent = 'Add a valid email address.'; F.em.focus(); return; }
      if (!F.ok.checked) { er.textContent = 'Tick the box so we can email you when someone answers.'; return; }
      if (Date.now() - started < 2500) { er.textContent = 'One second, then send again.'; return; }
      btn.disabled = true; btn.textContent = 'Sending…'; er.textContent = '';
      fetch(RPC, { method: 'POST', headers: { apikey: KEY, Authorization: 'Bearer ' + KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_name: nm.slice(0, 80), p_email: em.slice(0, 120), p_country: '', p_phone: '', p_who: 'discover-' + kind + ' | ' + p.slug + ' | ' + p.market,
          p_bring: (kind === 'question' ? 'QUESTION on ' : 'COMMENT on ') + p.name + ' (' + p.market + ', kolaboro.com/projects/' + p.slug + '/): ' + msg.slice(0, 1500),
          p_learn: 'discover', p_week: '', p_lang: (navigator.language || 'en').slice(0, 5), p_source: 'yc-discover', p_plan: 'yc-discover' }) })
        .then(function (r) { return r.json(); }).then(function (d) {
          if (d !== 'ok' && d !== 'too_many') throw 0;
          try { localStorage.setItem('kb-dv-me', JSON.stringify({ n: nm, e: em })); } catch (x) {}
          F.hidden = true; var ok = M.querySelector('.dv-ok'); ok.hidden = false;
          ok.querySelector('p').textContent = d === 'ok' ? 'Thanks. Your ' + kind + ' is in review and will appear on the project once checked. We will email you when there is an answer.'
            : 'Thanks. We already have a recent message from this email, so we will review them together.';
          F.msg.value = ''; ev('discover_' + kind + '_sent', { slug: p.slug, market: p.market });
          if (window.gtag) gtag('event', 'generate_lead', { method: 'discover_' + kind });
        }).catch(function () { er.textContent = 'It could not be sent. Check your connection and try again.'; })
        .then(function () { btn.disabled = false; btn.textContent = 'Send'; });
    };
  }

  function expand() { var s = $('.dv-side'); if (matchMedia('(max-width:860px)').matches) { s.classList.remove('min'); s.classList.add('max'); } }

  // fill the screen below the site header
  function fit() { var t = root.getBoundingClientRect().top + window.scrollY; root.style.height = Math.max(520, window.innerHeight - t) + 'px'; if (map) map.invalidateSize(); }
  fit(); addEventListener('resize', fit); addEventListener('load', fit);

  // UI wiring
  $('.dv-x').onclick = close;
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var M = document.getElementById('dv-mod'); if (M.classList.contains('open')) M.classList.remove('open'); else if (cur) close(); });
  var MOD = document.getElementById('dv-mod');
  MOD.addEventListener('click', function (e) { if (e.target === MOD || e.target.closest('[data-close]')) MOD.classList.remove('open'); });
  root.querySelectorAll('[data-score]').forEach(function (b) { b.onclick = function () {
    var v = +b.getAttribute('data-score'); filt.score = filt.score === v ? 0 : v;
    root.querySelectorAll('[data-score]').forEach(function (x) { x.setAttribute('aria-pressed', +x.getAttribute('data-score') === filt.score); }); shown = 30; draw(); ev('discover_filter', { score: filt.score }); }; });
  root.querySelectorAll('[data-yr]').forEach(function (b) { b.onclick = function () {
    var v = b.getAttribute('data-yr'); filt.yr = filt.yr === v ? '' : v;
    root.querySelectorAll('[data-yr]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-yr') === filt.yr); }); shown = 30; draw(); }; });
  $('#dv-country').onchange = function () {
    filt.country = this.value; shown = 30;
    if (this.value) { var pts = P.filter(function (p) { return p.country === filt.country; }).map(function (p) { return [p.y, p.x]; }); if (pts.length) map.flyToBounds(L.latLngBounds(pts).pad(.2), { maxZoom: 11, duration: .7 }); }
    else draw();
  };
  var qi = $('#dv-q'), qt;
  qi.oninput = function () { clearTimeout(qt); qt = setTimeout(function () { filt.q = qi.value.trim().toLowerCase(); shown = 30; draw(); }, 200); };
  qi.form.onsubmit = function (e) {
    e.preventDefault(); var q = qi.value.trim().toLowerCase(); if (!q) return;
    var hit = P.filter(function (p) { return p.k.indexOf(q) >= 0; });
    ev('discover_search', { q: q.slice(0, 60), n: hit.length });
    if (hit.length === 1) return open(hit[0], true);
    if (hit.length) map.flyToBounds(L.latLngBounds(hit.map(function (p) { return [p.y, p.x]; })).pad(.2), { maxZoom: 12, duration: .7 });
    qi.blur();
  };
  $('[data-sat]').onclick = function () {
    satOn = !satOn; this.setAttribute('aria-pressed', satOn);
    if (satOn) { map.removeLayer(tiles.osm); tiles.sat.addTo(map); } else { map.removeLayer(tiles.sat); tiles.osm.addTo(map); }
    ev('discover_satellite', { on: satOn });
  };
  $('[data-rnd]').onclick = function () {
    var pool = P.filter(function (p) { return p.score >= 70 && p.exact; }); if (!pool.length) return;
    var p = pool[Math.floor(Math.random() * pool.length)]; ev('discover_surprise', { slug: p.slug }); open(p, true);
  };
  $('[data-loc]').onclick = function () {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(function (g) { map.flyTo([g.coords.latitude, g.coords.longitude], 9, { duration: .8 }); }, function () {}, { timeout: 8000 });
  };
  $('.dv-sheet-h').onclick = function () { var s = $('.dv-side'); if (s.classList.contains('max')) { s.classList.remove('max'); s.classList.add('min'); } else if (s.classList.contains('min')) s.classList.remove('min'); else s.classList.add('max'); };
  qi.addEventListener('focus', expand);

  (function wait() { if (window.L) load(); else setTimeout(wait, 60); })();
})();
