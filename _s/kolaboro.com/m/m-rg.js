/* p50 (3 Dec 2026): on a market page, a link to the same market's projects from official registers (/projects/registry-<market>/), counted from /data/rg/index.json */
(function () {
  var done = false;
  function slug(s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function run() {
    if (done) return; var h = document.getElementById('mk-h1'), b = document.getElementById('mk-body'); if (!h || !b || !b.firstChild) return;
    var m = /^Off-plan in (.+)$/.exec((h.textContent || '').trim()); if (!m) return; done = true;
    // p64: /data/rg/markets.json holds the counts by market and the source (a few bytes); the whole index (0.9 MB) only if it is missing
    fetch('/data/rg/markets.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; }).then(function (I) { return I && I.by_market ? I : fetch('/data/rg/index.json').then(function (r) { return r.ok ? r.json() : null; }); }).then(function (I) {
      if (!I || !I.by_market) return; var mk = null;
      Object.keys(I.by_market).forEach(function (k) { if (slug(k) === slug(m[1])) mk = k; }); if (!mk) return;
      var s = document.createElement('section'); s.className = 'mk-sec';
      s.innerHTML = '<div class="wrap"><h2>From the official register</h2><p class="sub">' + Number(I.by_market[mk]).toLocaleString('en-US') + ' completed and abandoned housing projects in ' + mk.replace(/[<&]/g, '') + ', each with its permit, promised possession date and completion certificate date. Source: ' + String(I.source || '').replace(/[<&]/g, '') + '.</p><p><a class="btn" href="/projects/registry-' + slug(mk) + '/">See the register list</a></p></div>';
      b.appendChild(s);
    }).catch(function () {});
  }
  var o = new MutationObserver(run); o.observe(document.documentElement, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', run); setTimeout(function () { run(); o.disconnect(); }, 15000);
})();
