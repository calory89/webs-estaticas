/* Kolaboro admin: "Requests" tab (n34r, 21 Nov 2026). Service requests from the request form on /book/ and /<lang>/pricing/,
   and field-agent sign-ups from /agents/apply/. Data: rpc kolaboro_admin_requests (same admin key and 2FA check as kolaboro_admin).
   Pipeline: new > contacted > payment sent > paid (manual) > agent assigned > in progress > delivered, or cancelled.
   p63 (14 Dec 2026): a clock against the 24-hour promise, "needs action" first, filter chips, one next step per request with a reply
   draft in the buyer's language (/k/reqtpl.js), the same person elsewhere in the CRM, agent suggestions, follow-up reminders kept as
   notes ("[follow-up 2026-12-17]"), board view, links to one request (#requests/<ref>), phone layout, and window.KBREQ for the Today
   tab and the command palette. Uses only the actions the RPC already has: list, set, note. */
(function () {
  var A = window.KBADM; if (!A) return;
  var nav = document.querySelector('nav.tabs'), main = document.querySelector('main'); if (!nav || !main) return;
  var ST = [['new', 'New'], ['contacted', 'Contacted'], ['payment_sent', 'Payment sent'], ['paid', 'Paid (manual)'], ['agent_assigned', 'Agent assigned'], ['in_progress', 'In progress'], ['delivered', 'Delivered'], ['cancelled', 'Cancelled']];
  var SV = { check: 'Pre-purchase check €490', visit: 'Site visit', monitoring: 'Monitoring €99/mo', handover: 'Handover inspection', add: 'Add and check a project (free)' };
  var PRICE = { check: 490, monitoring: 99 };   // list prices in EUR, as on the request form
  var PAY = 'https://www.paypal.com/ncp/payment/32ENX4QK833GE';   // the €490 payment page the buyer portal already uses
  var NEXT = {
    'new': { h: 'Reply to the buyer', p: 'The form promises an email within 24 hours to confirm an agent. Send the first reply, then mark the request as contacted.', tpl: 'first', to: 'contacted', lab: 'Mark contacted' },
    contacted: { h: 'Confirm a local agent, then send the payment details', p: 'Pick or type the agent below. Once the agent says yes, send the payment details.', tpl: 'pay', to: 'payment_sent', lab: 'Mark payment link sent' },
    payment_sent: { h: 'Waiting for the payment', p: 'When the money arrives, record it under "Mark payment received". If a few days have passed, send the reminder.', tpl: 'remind' },
    paid: { h: 'Assign the agent and tell the buyer', p: 'Confirm the payment to the buyer, then mark the agent as assigned.', tpl: 'paid', to: 'agent_assigned', lab: 'Mark agent assigned' },
    agent_assigned: { h: 'Get a visit date from the agent', p: 'Tell the buyer the work is under way, then mark the request as in progress.', tpl: 'visit', to: 'in_progress', lab: 'Mark in progress' },
    in_progress: { h: 'Deliver the report', p: 'Attach the report to the email, send it, then mark the request as delivered.', tpl: 'done', to: 'delivered', lab: 'Mark delivered' },
    delivered: { h: 'Delivered', p: 'Nothing left to do on this request.' },
    cancelled: { h: 'Cancelled', p: 'To reopen it, choose another status below.' }
  };
  var CHIPS = [['open', 'Open'], ['act', 'Needs action'], ['new', 'New'], ['pay', 'Waiting for payment'], ['work', 'In delivery'], ['done', 'Delivered'], ['all', 'All']];
  var SL = {}; ST.forEach(function (s) { SL[s[0]] = s[1]; });
  var T = window.KBRQT || null;
  var R = [], AG = [], SEL = null, loaded = false, busy = false, VIEW = 'list', CHIP = 'open', SEEN = null, DRAFT = {}, SENT = {};
  var DEEP = /^#requests(?:\/(.+))?$/.exec(location.hash);   // a link to #requests or #requests/<ref>, read before other modules open their own tab
  var T0 = Date.now();
  function $(i) { return document.getElementById(i); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function when(t) { if (!t) return ''; var d = new Date(t); return isNaN(d) ? '' : d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) + ' ' + d.toTimeString().slice(0, 5); }
  function toast(m, bad, o) { if (window.KBUI && KBUI.toast) KBUI.toast(m, bad ? 'bad' : 'ok', o); else if (bad) alert(m); }
  function ls(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function ts(t) { var d = new Date(t); return isNaN(d) ? 0 : +d; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function plus(n) { var d = new Date(); d.setDate(d.getDate() + n); return ymd(d); }
  function dur(h) { h = Math.abs(h); return h < 1 ? Math.max(1, Math.round(h * 60)) + ' min' : h < 48 ? Math.round(h) + ' h' : Math.round(h / 24) + ' d'; }
  function low(s) { return String(s == null ? '' : s).toLowerCase(); }
  function wide() { return window.innerWidth >= 900; }

  // ---------- what each request needs: computed here from dates the RPC already returns
  function stageAt(r) { var m = 0; (r.history || []).forEach(function (h) { if (h.status === r.status) m = Math.max(m, ts(h.at)); }); return m || ts(r.updated_at) || ts(r.created_at) || Date.now(); }
  function lastAct(r) { var m = stageAt(r); (r.notes || []).forEach(function (n) { m = Math.max(m, ts(n.at)); }); if (r.paid_at) m = Math.max(m, ts(r.paid_at)); return m; }
  // follow-up reminders are notes: "[follow-up 2026-12-17] …" sets one, "[follow-up done]" or a later status change clears it
  function follow(r) { var f = null, at = 0; (r.notes || []).slice().sort(function (a, b) { return ts(a.at) - ts(b.at); }).forEach(function (n) { var m = /^\[follow-up (\d{4}-\d{2}-\d{2})\]/.exec(n.text || ''); if (m) { f = m[1]; at = ts(n.at); } else if (/^\[follow-up done\]/.test(n.text || '')) f = null; }); return f && at >= stageAt(r) - 1000 ? f : null; }
  function urg(r) {
    var o = { lvl: 0, text: '', due: 0, kind: '' };
    if (!r || r.is_test || r.status === 'delivered' || r.status === 'cancelled') return o;
    var t = ymd(new Date()), f = follow(r), s0 = stageAt(r), d = (Date.now() - s0) / 864e5, a = (Date.now() - lastAct(r)) / 864e5;
    if (f) { o.kind = 'follow'; if (f > t) { o.text = 'Follow-up on ' + f; return o; } o.lvl = f < t ? 2 : 1; o.text = f < t ? 'Follow-up overdue since ' + f : 'Follow-up due today'; o.due = ts(f + 'T00:00:00'); return o; }
    if (r.status === 'new') { var c = ts(r.created_at) || s0, h = (Date.now() - c) / 36e5; o.kind = 'new';
      if (r.service === 'add') { o.lvl = h > 120 ? 2 : 1; o.text = 'Free add-and-check request, waiting ' + dur(h); o.due = c + 120 * 36e5; }
      else { o.lvl = h > 24 ? 2 : 1; o.text = h > 24 ? 'First reply late by ' + dur(h - 24) : 'First reply due in ' + dur(24 - h); o.due = c + 24 * 36e5; }
      return o; }
    var mon = r.service === 'monitoring';
    // [days until it shows, days until it is late, text, days counted for the trigger, days shown in the text]
    // a = days since the last movement (a status change, a note or a payment), d = days in the current status: adding a note
    // (for example "Email sent: payment reminder") starts the wait again, except for a paid request, which waits for its agent
    var rule = { contacted: [3, 7, 'No movement for {d} since the first contact', a, a], payment_sent: [3, 10, 'Payment link sent {d} ago, not paid yet', a, d], paid: [0, 3, r.agent ? 'Paid {d} ago: mark the agent as assigned' : 'Paid {d} ago: assign an agent', d, d], agent_assigned: [5, 10, 'Agent assigned {d} ago: confirm the visit date', a, d], in_progress: [mon ? 30 : 10, mon ? 45 : 21, mon ? 'Monitoring: {d} since the last update' : 'In progress for {d}: check with the agent', a, a] }[r.status];
    if (!rule) return o;
    if (rule[3] >= rule[0]) { o.lvl = rule[3] >= rule[1] ? 2 : 1; o.text = rule[2].replace('{d}', dur(rule[4] * 24)); o.due = Date.now() - (rule[3] - rule[0]) * 864e5; o.kind = r.status; }
    return o;
  }
  function order(L) { return L.map(function (r) { return { r: r, u: urg(r) }; }).sort(function (x, y) { return (y.u.lvl - x.u.lvl) || (x.u.lvl && y.u.lvl ? x.u.due - y.u.due : 0) || (ts(y.r.created_at) - ts(x.r.created_at)); }).map(function (x) { return x.r; }); }
  function inChip(r, c) { var s = r.status; return c === 'all' ? true : c === 'open' ? s !== 'delivered' && s !== 'cancelled' : c === 'act' ? urg(r).lvl > 0 : c === 'new' ? s === 'new' : c === 'pay' ? s === 'payment_sent' : c === 'work' ? s === 'paid' || s === 'agent_assigned' || s === 'in_progress' : c === 'done' ? s === 'delivered' : true; }

  // ---------- reply drafts
  function cfg() { var c = {}; try { c = JSON.parse(ls('kb-rq-set') || '{}') || {}; } catch (e) { c = {}; } return { sig: typeof c.sig === 'string' && c.sig.trim() ? c.sig : 'Carlos\nKolaboro', pay: { check: c.pay_check || PAY, monitoring: c.pay_monitoring || '' } }; }
  function tlang(r) { var l = low(r.lang).slice(0, 2); return T && T.t[l] ? l : 'en'; }
  function tpl(r, k, l) {
    if (!T || !T.t[l] || !T.t[l][k]) return null;
    var c = cfg(), first = String(r.name || '').trim().split(/\s+/)[0] || '';
    var v = { name: first, ref: r.ref || '', project: r.project || r.project_slug || r.country || '', place: r.country || r.project || '', service: (T.service[l] || {})[r.service] || SV[r.service] || r.service || '',
      price: r.service === 'check' ? '€' + PRICE.check : r.service === 'monitoring' ? '€' + PRICE.monitoring + ' ' + (T.month[l] || '') : '', paylink: c.pay[r.service] || '', sig: c.sig };
    var raw = T.t[l][k], f = function (s) { return s.replace(/\{(\w+)\}/g, function (_, x) { return v[x] != null ? v[x] : ''; }); };
    return { s: f(raw[0]), b: f(raw[1]), miss: [!v.price && /\{price\}/.test(raw[1]) ? 'the price' : '', !v.paylink && /\{paylink\}/.test(raw[1]) ? 'the payment link' : ''].filter(Boolean) };
  }
  function copy(text) { if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return old(); }); return Promise.resolve(old());
    function old() { try { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;left:-9999px;top:0'; document.body.appendChild(ta); ta.select(); var ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; } } }
  function mailto(r, s, b) { var head = 'mailto:' + encodeURIComponent(r.email || '') + '?subject=' + encodeURIComponent(s), full = head + '&body=' + encodeURIComponent(b);
    if (full.length <= 1900) return { href: full, cut: false }; return { href: head, cut: true }; }

  // ---------- styles
  var css = document.createElement('style');
  css.textContent = '.rq-f{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.rq-f input[type=search]{flex:1;min-width:200px}.rq-f label{display:flex;gap:6px;align-items:center;font-size:.9rem}' +
    '.rq-wrap{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:14px;align-items:start}@media(max-width:899px){.rq-wrap{grid-template-columns:minmax(0,1fr)}.rq-wrap.sel>.rq-lc{display:none}}' +
    '.rq-i{display:block;width:100%;text-align:left;border:1px solid var(--kc-line,var(--line));background:var(--kc-surface,#fff);border-radius:12px;padding:10px 12px;margin-top:8px;cursor:pointer;font:inherit;color:inherit}.rq-i.on{border-color:var(--kc-ink,var(--ink));box-shadow:inset 0 0 0 1px var(--kc-ink,var(--ink))}.rq-i small{color:var(--kc-muted,var(--muted))}.rq-i.l2{border-left:4px solid var(--kc-bad,#A8261B)}.rq-i.l1{border-left:4px solid var(--kc-warn,#B7791F)}' +
    '.rq-s{display:inline-block;border-radius:999px;padding:2px 8px;font-size:.72rem;font-weight:800;text-transform:uppercase;background:var(--kc-sunk,#EEE);color:var(--kc-ink,inherit)}.rq-s.new{background:#FF5B14;color:#111}.rq-s.paid,.rq-s.delivered{background:#1E9E6A;color:#fff}.rq-s.cancelled{background:var(--kc-bad-soft,#FDE2D6);color:var(--kc-bad,inherit)}.rq-s.payment_sent{background:var(--kc-warn-soft,#FFF0C7);color:var(--kc-warn,inherit)}.rq-s.agent_assigned,.rq-s.in_progress{background:var(--kc-info-soft,#E3E8FF);color:var(--kc-info,inherit)}.rq-t{background:var(--kc-warn-soft,#FFF0C7);color:var(--kc-warn,inherit);border-radius:999px;padding:2px 8px;font-size:.72rem;font-weight:800}' +
    '.rq-u{display:inline-block;border-radius:999px;padding:2px 8px;font-size:.76rem;font-weight:700;background:var(--kc-sunk,#EEE);color:var(--kc-ink,inherit)}.rq-u.l1{background:var(--kc-warn-soft,#FFF0C7);color:var(--kc-warn,#7A4B00)}.rq-u.l2{background:var(--kc-bad-soft,#FBE6E3);color:var(--kc-bad,#A8261B)}' +
    '.rq-pipe{display:flex;gap:3px;margin-top:6px}.rq-pipe i{flex:1;height:4px;border-radius:3px;background:var(--kc-line,#E6E4DD)}.rq-pipe i.d{background:#1E9E6A}.rq-pipe i.n{background:#FF5B14}.rq-pipe.x i{background:#E9B9A9}' +
    '.rq-kv{display:grid;grid-template-columns:150px minmax(0,1fr);gap:4px 10px;font-size:.92rem;margin:10px 0}.rq-kv b{color:var(--kc-muted,var(--muted));font-weight:700}.rq-kv span{overflow-wrap:anywhere}' +
    '.rq-g{display:grid;grid-template-columns:1fr 1fr;gap:10px}.rq-g label,.rq-re label{font-size:.8rem;font-weight:700;display:block}.rq-g input,.rq-g select,.rq-g textarea,.rq-re input,.rq-re textarea{width:100%;margin-top:3px}@media(max-width:640px){.rq-g,.rq-kv{grid-template-columns:minmax(0,1fr)}}' +
    '.rq-msg{background:var(--kc-sunk,#F2F1EC);border-radius:10px;padding:10px;white-space:pre-wrap;overflow-wrap:anywhere}.rq-h{font-size:.85rem;padding-left:18px}.rq-h li{margin:2px 0}' +
    '.rq-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.rq-chip{border:1px solid var(--kc-line,var(--line));background:var(--kc-surface,#fff);color:inherit;border-radius:999px;padding:6px 12px;font:inherit;font-size:.88rem;font-weight:600;cursor:pointer;min-height:36px}.rq-chip b{font-weight:800;margin-left:4px}.rq-chip[aria-pressed=true]{background:var(--kc-ink,#13222E);color:var(--kc-surface,#fff);border-color:var(--kc-ink,#13222E)}.rq-chip.hot b{color:var(--kc-bad,#A8261B)}.rq-chip.hot[aria-pressed=true] b{color:inherit}' +
    '.rq-next{border:1px solid var(--kc-line,var(--line));border-left:4px solid var(--kc-accent,#FF5B14);border-radius:12px;padding:12px 14px;margin:12px 0;background:var(--kc-raise,#F7F9F8)}.rq-next h3{margin:0 0 2px;font-size:1rem}.rq-next p{margin:0 0 8px;font-size:.9rem}.rq-next .row{gap:8px;flex-wrap:wrap}' +
    '.rq-re{border:1px solid var(--kc-line,var(--line));border-radius:12px;padding:12px 14px;margin:12px 0}.rq-re h3{margin:0 0 8px;font-size:1rem}.rq-re textarea{min-height:190px;font:inherit;line-height:1.45}.rq-re pre{white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.86rem;background:var(--kc-sunk,#F2F1EC);border-radius:10px;padding:10px;margin:6px 0 0}.rq-warn{color:var(--kc-bad,#A8261B);font-size:.85rem;margin:6px 0 0}.rq-sent{background:var(--kc-ok-soft,#E1F1E9);border-radius:10px;padding:8px 10px;margin-top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;font-size:.9rem}.rq-sent[hidden]{display:none}#rqtb{min-height:250px}' +
    '.rq-sm{font-size:.88rem;margin:10px 0 0}.rq-sm ul{margin:4px 0 0;padding-left:18px}.rq-sm li{margin:3px 0}.rq-lnk{background:none;border:0;padding:0;font:inherit;color:var(--kc-accent-ink,#A93604);text-decoration:underline;cursor:pointer}' +
    '.rq-back{display:none;margin-bottom:8px}@media(max-width:899px){.rq-wrap.sel .rq-back{display:inline-flex}}' +
    '.rq-vw{display:inline-flex;border:1px solid var(--kc-line,var(--line));border-radius:8px;overflow:hidden}.rq-vw button{border:0;background:var(--kc-surface,#fff);color:inherit;font:inherit;font-size:.85rem;font-weight:700;padding:6px 12px;cursor:pointer;min-height:36px}.rq-vw button[aria-pressed=true]{background:var(--kc-ink,#13222E);color:var(--kc-surface,#fff)}' +
    '.rq-board{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(210px,1fr);gap:10px;overflow-x:auto;padding-bottom:6px;scroll-snap-type:x proximity}.rq-col{scroll-snap-align:start;background:var(--kc-sunk,#F2F1EC);border-radius:12px;padding:8px;min-height:120px}.rq-col h3{margin:2px 4px 4px;font-size:.8rem;text-transform:uppercase;letter-spacing:.03em;display:flex;justify-content:space-between}.rq-col .rq-i{margin-top:6px;padding:8px 10px;font-size:.9rem}.rq-col p{margin:8px 4px;font-size:.82rem;color:var(--kc-muted,var(--muted))}' +
    '.rq-set{margin-top:10px;font-size:.88rem}.rq-set label{display:block;font-size:.8rem;font-weight:700;margin-top:8px}.rq-set input,.rq-set textarea{width:100%;margin-top:3px}';
  document.head.appendChild(css);

  // ---------- tab + section
  var b = document.createElement('button'); b.type = 'button'; b.dataset.t = 'requests'; b.innerHTML = 'Requests <span id="rqn" class="pill" style="background:#FF5B14;color:#111;display:none"></span>';
  nav.insertBefore(b, nav.children[1] || null);
  var s = document.createElement('section'); s.id = 't-requests'; s.className = 'hide'; s.setAttribute('aria-label', 'Requests');
  s.innerHTML = '<div class="kpis" id="rqk"></div>' +
    '<div class="card"><div class="rq-f"><input type="search" id="rqq" placeholder="Search name, email, project, reference…" aria-label="Search requests">' +
    '<select id="rqs" aria-label="Status"><option value="">Any status</option>' + ST.map(function (x) { return '<option value="' + x[0] + '">' + x[1] + '</option>'; }).join('') + '</select>' +
    '<select id="rqv" aria-label="Service"><option value="">All services</option>' + Object.keys(SV).map(function (k) { return '<option value="' + k + '">' + SV[k] + '</option>'; }).join('') + '</select>' +
    '<label><input type="checkbox" id="rqt"> Show tests</label><span class="rq-vw" role="group" aria-label="View"><button type="button" data-vw="list" aria-pressed="true">List</button><button type="button" data-vw="board" aria-pressed="false">Board</button></span><button class="btn2" id="rqcsv" type="button">Export CSV</button><button class="btn2" id="rqr" type="button">Refresh</button></div>' +
    '<div class="rq-chips" id="rqc" role="group" aria-label="Quick filters"></div>' +
    '<p class="muted" style="margin:10px 0 0;font-size:.85rem">Every request also arrives by email at <b id="rqto">carlos@kolaboro.com</b>. Payment is manual: send the payment link by email once an agent is confirmed, then record it under "Mark payment received".</p>' +
    '<details class="rq-set"><summary>What "Needs action" means</summary><p class="muted" style="margin:6px 0 0">A new request (the form promises a first email within 24 hours), a follow-up that is due, 3 days with no movement after the first contact or after the payment link, a paid request with no agent marked, 5 days with no movement after an agent was assigned, or 10 days in progress (30 for monitoring). A note counts as movement. Late means: the first reply is past 24 hours, or the wait has reached 7 days after contact, 10 after the payment link, 3 after payment, 10 after assigning, 21 in progress (45 for monitoring).</p></details>' +
    '<details class="rq-set"><summary>Reply draft settings (kept on this device)</summary><form id="rqset"><label>Signature<textarea name="sig" rows="2" maxlength="200"></textarea></label><label>Payment link for the pre-purchase check<input name="pay_check" type="url" maxlength="300"></label><label>Payment link for monitoring (optional)<input name="pay_monitoring" type="url" maxlength="300"></label><div class="row" style="margin-top:8px"><button class="btn2">Save settings</button></div></form></details></div>' +
    '<div class="rq-wrap" id="rqw"><div class="card rq-lc" style="margin-top:14px"><h2 id="rqlh">Service requests</h2><div id="rql"><p class="muted">Loading…</p></div></div>' +
    '<div class="card" style="margin-top:14px" id="rqd"><div class="kc-empty"><b>No request selected</b><span>Pick a request on the left.</span></div></div></div>' +
    '<div class="card"><h2>Where requests come from</h2><p class="muted" style="margin-top:0;font-size:.85rem">Requests of the last 90 days by the page that sent them, without tests. "A project page" is the "Request a check" button on project and register pages.</p><div class="tw"><table id="rqsrc"></table></div><p class="muted" id="rqsrc2" style="margin:8px 0 0;font-size:.85rem"></p></div>' +
    '<div class="card"><h2>Field agent sign-ups (/agents/apply/)</h2><p class="muted" style="margin-top:0;font-size:.85rem">Each new sign-up also sends an email. Review photos, exam and test visit in the Agents tab.</p><div class="tw"><table id="rqa"></table></div></div>';
  main.insertBefore(s, main.children[1] || null);
  function visible() { return !s.classList.contains('hide'); }
  function hash(ref) { var h = '#requests' + (ref ? '/' + encodeURIComponent(ref) : ''); if (location.hash !== h) try { history.replaceState(null, '', h); } catch (e) {} }
  nav.addEventListener('click', function (e) {
    var t = e.target.closest('button[data-t]'); if (!t) return;
    if (t.dataset.t === 'requests') {
      document.querySelectorAll('nav.tabs button').forEach(function (x) { x.classList.toggle('on', x === t); });
      document.querySelectorAll('main > section').forEach(function (x) { x.classList.toggle('hide', x.id !== 't-requests'); });
      if (!/^#requests(\/|$)/.test(location.hash)) hash('');
      load();
    } else { s.classList.add('hide'); if (/^#requests(\/|$)/.test(location.hash)) try { history.replaceState(null, '', location.pathname + location.search); } catch (x) {} }   // leaving the tab drops its hash: it used to stay, and every refresh threw the admin back here
  });
  function call(action, payload) { return A.rpc('kolaboro_admin_requests', { p_key: A.pw(), p_action: action || 'list', p_payload: payload || {} }); }
  function load(force) {
    if (!A.pw() || busy || (loaded && !force && Date.now() - loaded < 20000)) { render(); return Promise.resolve(); }
    busy = true;
    return call('list').then(function (d) { busy = false; if (!d || d.error) { if ($('rql')) $('rql').innerHTML = '<p class="muted">' + esc(A.err(d) || 'Could not load requests.') + '</p>'; return; } take(d); }, function () { busy = false; });
  }
  function note(t, body) { try { if (window.Notification && Notification.permission === 'granted' && document.hidden) new Notification(t, { body: body, icon: '/k/favicon.svg', tag: 'kb-rq' }); } catch (e) {} }
  function take(d) {
    R = Array.isArray(d.requests) ? d.requests : []; AG = Array.isArray(d.agents) ? d.agents : []; loaded = Date.now(); if (d.notify_to && $('rqto')) $('rqto').textContent = d.notify_to;
    var fresh = R.filter(function (r) { return !r.is_test && r.status === 'new'; }).map(function (r) { return r.id; });
    if (SEEN) { var nw = R.filter(function (r) { return fresh.indexOf(r.id) >= 0 && SEEN.indexOf(r.id) < 0; }); if (nw.length) { var m = nw.length > 1 ? nw.length + ' new service requests' : 'New service request: ' + (nw[0].project || nw[0].country || nw[0].ref); note(m, nw[0].name || ''); toast(m, false, { action: 'Open', onAction: function () { open(nw[0].id); } }); } }
    SEEN = (SEEN || []).concat(fresh.filter(function (i) { return !SEEN || SEEN.indexOf(i) < 0; }));
    if (DEEP && DEEP[1] && !SEL) { var ref = ''; try { ref = decodeURIComponent(DEEP[1]); } catch (e) {} var hit = R.filter(function (r) { return r.ref === ref; })[0]; if (hit) { SEL = hit.id; CHIP = 'all'; } }
    render(); try { document.dispatchEvent(new CustomEvent('kbreq')); } catch (e) {}
  }
  function act(action, payload, okMsg, o) {
    return call(action, payload).then(function (d) { if (!d || d.error) { toast('Not saved. ' + (A.err(d) || ''), true); return false; } take(d); if (okMsg !== null) toast(okMsg || 'Saved', false, o); return true; });
  }
  function byId(id) { return R.filter(function (x) { return x.id === id; })[0]; }
  // the same fields the status form sends, so a quick action changes nothing else
  function setStatus(r, to, msg) { var from = r.status; return act('set', { id: r.id, status: to, agent: r.agent || '', is_test: !!r.is_test }, msg || ('Marked: ' + (SL[to] || to)), { action: 'Undo', onAction: function () { var x = byId(r.id); if (x) act('set', { id: x.id, status: from, agent: x.agent || '', is_test: !!x.is_test }, 'Back to: ' + (SL[from] || from)); } }); }
  function open(id) { SEL = id; if (!visible()) b.click(); else render(); var r = byId(id); if (r) hash(r.ref); var d = $('rqd'); if (d && !wide()) d.scrollIntoView({ block: 'start' }); }
  function base() {
    var q = low($('rqq').value), sv = $('rqv').value, tests = $('rqt').checked;
    return R.filter(function (r) { return (tests || !r.is_test) && (!sv || r.service === sv) && (!q || low([r.ref, r.name, r.email, r.phone, r.project, r.project_slug, r.country, r.message, r.agent].join(' ')).indexOf(q) >= 0); });
  }
  function rows() { var st = $('rqs').value; return order(base().filter(function (r) { return st ? r.status === st : inChip(r, CHIP); })); }
  function pipe(st) { var i = ST.map(function (x) { return x[0]; }).indexOf(st), x = st === 'cancelled'; return '<div class="rq-pipe' + (x ? ' x' : '') + '">' + ST.slice(0, 7).map(function (_, k) { return '<i class="' + (x ? '' : k < i ? 'd' : k === i ? 'n' : '') + '"></i>'; }).join('') + '</div>'; }
  function badge(u) { return u.text ? '<span class="rq-u l' + u.lvl + '">' + esc(u.text) + '</span>' : ''; }
  function item(r, small) { var u = urg(r);
    return '<button type="button" class="rq-i l' + u.lvl + (SEL === r.id ? ' on' : '') + '" data-rq="' + esc(r.id) + '">' + (small ? '' : '<span class="rq-s ' + esc(r.status) + '">' + esc(SL[r.status] || r.status) + '</span> ') + (r.is_test ? '<span class="rq-t">TEST</span> ' : '') + '<b>' + esc(r.project || r.project_slug || r.country || r.ref) + '</b><br><small>' + (small ? esc(r.name) + ' · ' + esc(SV[r.service] || r.service) : esc(r.ref) + ' · ' + esc(SV[r.service] || r.service) + ' · ' + esc(r.name) + ' · received ' + esc(dur((Date.now() - ts(r.created_at)) / 36e5)) + ' ago' + (r.agent ? ' · agent: ' + esc(r.agent) : '')) + '</small>' + (u.text ? '<br>' + badge(u) : '') + (small ? '' : pipe(r.status)) + '</button>'; }
  function money(list) { var m = {}; list.forEach(function (r) { var c = r.paid_currency || 'EUR'; m[c] = (m[c] || 0) + (+r.paid_amount || 0); }); var k = Object.keys(m).filter(function (c) { return m[c]; }); return k.length ? k.map(function (c) { return (c === 'EUR' ? '€' : c === 'USD' ? '$' : c + ' ') + Math.round(m[c]).toLocaleString('en-US'); }).join(' + ') : '0'; }
  function median(a) { if (!a.length) return null; a = a.slice().sort(function (x, y) { return x - y; }); var m = Math.floor(a.length / 2); return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; }
  function render() {
    if (!$('rql')) return;
    var real = R.filter(function (r) { return !r.is_test; }), n = function (f) { return real.filter(f).length; };
    var nw = n(function (r) { return r.status === 'new'; }), need = real.filter(function (r) { return urg(r).lvl > 0; }), late = need.filter(function (r) { return urg(r).lvl > 1; }).length;
    $('rqn').style.display = nw ? 'inline-block' : 'none'; $('rqn').textContent = nw;
    var mo = ymd(new Date()).slice(0, 7), paidMo = real.filter(function (r) { return r.paid && r.paid_at && ymd(new Date(r.paid_at)).slice(0, 7) === mo; });
    var openVal = real.filter(function (r) { return !r.paid && r.status !== 'delivered' && r.status !== 'cancelled' && PRICE[r.service]; }).reduce(function (a, r) { return a + PRICE[r.service]; }, 0);
    var fr = []; real.forEach(function (r) { if (r.service === 'add' || Date.now() - ts(r.created_at) > 60 * 864e5) return; var f = 0; (r.history || []).forEach(function (h) { if (h.status !== 'new') { var t = ts(h.at); if (t && (!f || t < f)) f = t; } }); if (f && ts(r.created_at)) fr.push((f - ts(r.created_at)) / 36e5); });
    var med = median(fr);
    $('rqk').innerHTML = [['New', nw], ['Needs action', need.length + (late ? ' <small style="color:var(--kc-bad,#A8261B);font-size:.8rem">' + late + ' late</small>' : '')], ['Waiting for payment', n(function (r) { return r.status === 'payment_sent'; })], ['Paid this month', money(paidMo)], ['Open at list price', '€' + openVal.toLocaleString('en-US')], ['First reply, median', med == null ? 'n/a' : dur(med)]]
      .map(function (k) { return '<div class="kpi"><span>' + k[0] + '</span><b>' + k[1] + '</b></div>'; }).join('');
    var B = base(), st = $('rqs').value;
    $('rqc').innerHTML = CHIPS.map(function (c) { var k = B.filter(function (r) { return inChip(r, c[0]); }).length; return '<button type="button" class="rq-chip' + (c[0] === 'act' && k ? ' hot' : '') + '" data-chip="' + c[0] + '" aria-pressed="' + (!st && CHIP === c[0]) + '">' + c[1] + '<b>' + k + '</b></button>'; }).join('');
    var L = rows();
    if (SEL && !byId(SEL)) SEL = null;
    if (!SEL && wide() && VIEW === 'list' && L.length && visible()) SEL = L[0].id;
    $('rqw').classList.toggle('sel', !!SEL);
    $('rqlh').textContent = VIEW === 'board' ? 'Board' : 'Service requests';
    if (VIEW === 'board') { var all = order(B);
      $('rql').innerHTML = '<div class="rq-board">' + ST.slice(0, 7).map(function (x) { var c = all.filter(function (r) { return r.status === x[0]; }); return '<div class="rq-col"><h3>' + x[1] + ' <span>' + c.length + '</span></h3>' + (c.map(function (r) { return item(r, true); }).join('') || '<p>None</p>') + '</div>'; }).join('') + '</div>';
    } else $('rql').innerHTML = L.map(function (r) { return item(r); }).join('') || '<p class="muted">' + (R.length ? 'No request matches the filters.' : 'No requests yet. They arrive from the request form on kolaboro.com/book/ and the pricing pages.') + '</p>';
    $('rqw').style.gridTemplateColumns = VIEW === 'board' && wide() ? 'minmax(0,1fr)' : '';
    $('rqa').innerHTML = '<tr><th>Joined</th><th>Name / email</th><th>City</th><th>Status</th><th>Languages</th><th>Phone</th></tr>' + (AG.map(function (a) {
      var wa = String(a.phone || '').replace(/[^\d]/g, '');
      return '<tr><td>' + esc(when(a.since)) + '</td><td><b>' + esc(a.name) + '</b><br><a href="mailto:' + esc(a.email) + '">' + esc(a.email) + '</a></td><td>' + esc([a.city, a.area].filter(Boolean).join(' · ')) + '</td><td>' + esc(a.status) + '</td><td>' + esc(a.languages) + '</td><td>' + (wa ? '<a target="_blank" rel="noopener" href="https://wa.me/' + wa + '">' + esc(a.phone) + '</a>' : '') + '</td></tr>';
    }).join('') || '<tr><td colspan="6" class="muted">No agent sign-ups yet. They arrive from kolaboro.com/agents/apply/.</td></tr>');
    sources(real);
    detail();
  }
  function srcOf(r) { var p = String(r.page || '');
    if (/[?&]p=[a-z0-9-]/.test(p)) return 'A project page';
    if (/^\/(?:[a-z]{2}\/)?pricing/.test(p)) return 'Pricing page';
    if (/^\/(?:[a-z]{2}\/)?book/.test(p)) return 'Book page';
    if (/^\/(?:[a-z]{2}\/)?check/.test(p)) return 'Check page';
    return p ? p.split('?')[0].slice(0, 60) : 'Not recorded'; }
  function sources(real) {
    var t = $('rqsrc'); if (!t) return; var L = real.filter(function (r) { return Date.now() - ts(r.created_at) < 90 * 864e5; }), m = {}, lang = {}, svc = {};
    L.forEach(function (r) { var k = srcOf(r); m[k] = m[k] || { n: 0, paid: 0, done: 0, free: 0 }; m[k].n++; if (r.paid) m[k].paid++; if (r.status === 'delivered') m[k].done++; if (r.service === 'add') m[k].free++; var l = low(r.lang).slice(0, 2) || '?'; lang[l] = (lang[l] || 0) + 1; svc[r.service] = (svc[r.service] || 0) + 1; });
    var keys = Object.keys(m).sort(function (x, y) { return m[y].n - m[x].n; });
    t.innerHTML = '<tr><th>Source</th><th>Requests</th><th>Free add-and-check</th><th>Paid</th><th>Delivered</th></tr>' + (keys.map(function (k) { return '<tr><td>' + esc(k) + '</td><td>' + m[k].n + '</td><td>' + m[k].free + '</td><td>' + m[k].paid + '</td><td>' + m[k].done + '</td></tr>'; }).join('') || '<tr><td colspan="5" class="muted">No requests in the last 90 days.</td></tr>');
    var line = function (o, name) { return Object.keys(o).sort(function (x, y) { return o[y] - o[x]; }).map(function (k) { return esc(name ? name(k) : k) + ' ' + o[k]; }).join(' · '); };
    $('rqsrc2').innerHTML = L.length ? 'By language: ' + line(lang, function (k) { return (T && T.names[k]) || k; }) + '<br>By service: ' + line(svc, function (k) { return SV[k] || k; }) : '';
  }
  s.addEventListener('click', function (e) {
    var x = e.target.closest('[data-rq]'); if (x && s.contains(x)) { SEL = x.dataset.rq; if (VIEW === 'board') VIEW = 'list', vwSync(); var r = byId(SEL); hash(r && r.ref); render(); var d = $('rqd'); if (d && !wide()) d.scrollIntoView({ block: 'start' }); return; }
    var c = e.target.closest('[data-chip]'); if (c) { CHIP = c.dataset.chip; $('rqs').value = ''; SEL = null; render(); return; }
    var v = e.target.closest('[data-vw]'); if (v) { VIEW = v.dataset.vw; if (VIEW === 'board') SEL = null; vwSync(); render(); return; }
  });
  function vwSync() { s.querySelectorAll('[data-vw]').forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.vw === VIEW); }); }

  // ---------- one request
  function sameHtml(r) {
    var e = low(r.email), D = A.D || {}, li = []; if (!e) return '';
    R.filter(function (x) { return x.id !== r.id && low(x.email) === e; }).forEach(function (x) { li.push('Another request: <button type="button" class="rq-lnk" data-go="rq" data-id="' + esc(x.id) + '">' + esc(x.ref) + '</button> · ' + esc(x.project || x.country || '') + ' · ' + esc(SL[x.status] || x.status)); });
    (D.leads || []).filter(function (l) { return low(l.email) === e; }).slice(0, 3).forEach(function (l) { li.push('Lead' + (l.plan ? ' (' + esc(l.plan) + ')' : '') + ' · ' + esc(l.status || 'new') + ' · ' + esc(when(l.created_at)) + (window.KBCRM ? ' · <button type="button" class="rq-lnk" data-go="lead" data-id="' + esc(l.id) + '">open lead</button>' : '')); });
    (D.users || []).filter(function (u) { return low(u.email) === e; }).slice(0, 2).forEach(function (u) { var cs = u.cases || []; li.push('Portal account' + (cs.length ? ' · ' + cs.length + ' case' + (cs.length > 1 ? 's' : '') + ' (' + cs.map(function (c) { return esc(c.code) + (c.paid ? ', paid' : ''); }).join('; ') + ')' : ' · no case') + ' · <button type="button" class="rq-lnk" data-go="cust" data-id="' + esc(u.id) + '">open customer</button>'); });
    var P = (D.payments || []).filter(function (p) { return low(p.email) === e; }); if (P.length) li.push(P.length + ' payment' + (P.length > 1 ? 's' : '') + ' recorded under this email in the Payments tab');
    return li.length ? '<div class="rq-sm"><b>Same person elsewhere in the CRM</b><ul>' + li.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' : '';
  }
  function words(t) { return low(t).split(/[^a-zÀ-ɏЀ-ӿ]+/).filter(function (w) { return w.length >= 4; }); }
  function agentsFor(r) {
    var hay = low([r.country, r.project].join(' ')), w = words(hay); if (!w.length) return [];
    return AG.filter(function (a) { if (low(a.status) === 'rejected') return false; var t = low([a.city, a.area].join(' ')); return w.some(function (x) { return t.indexOf(x) >= 0; }) || words(t).some(function (x) { return hay.indexOf(x) >= 0; }); })
      .sort(function (x, y) { return (low(y.status) === 'active') - (low(x.status) === 'active'); }).slice(0, 4);
  }
  function agentHtml(r) {
    if (r.agent || ['new', 'contacted', 'payment_sent', 'paid'].indexOf(r.status) < 0 || r.service === 'add') return '';
    var m = agentsFor(r); if (!m.length) return '<div class="rq-sm"><b>Agents for this place</b><ul><li class="muted">No signed-up agent matches "' + esc(r.country || r.project || '') + '" by city or area. Type one in the Agent field once you have found them.</li></ul></div>';
    return '<div class="rq-sm"><b>Agents for this place</b><ul>' + m.map(function (a) { var wa = String(a.phone || '').replace(/[^\d]/g, ''), nm = a.name + (a.city ? ' (' + a.city + ')' : '');
      return '<li><b>' + esc(a.name) + '</b> · ' + esc([a.city, a.area].filter(Boolean).join(', ')) + ' · ' + esc(a.status || '') + (a.languages ? ' · ' + esc(a.languages) : '') + ' · <a href="mailto:' + esc(a.email) + '">email</a>' + (wa ? ' · <a target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp</a>' : '') + ' · <button type="button" class="rq-lnk" data-go="agent" data-v="' + esc(nm) + '">use this agent</button></li>'; }).join('') + '</ul></div>';
  }
  function noteText(t) { var m = /^\[follow-up (\d{4}-\d{2}-\d{2})\]\s*(.*)$/.exec(t || ''); if (m) return 'Follow-up set for ' + m[1] + (m[2] ? ': ' + m[2] : ''); if (/^\[follow-up done\]/.test(t || '')) return 'Follow-up done'; return t; }
  function histHtml(r) { var h = (r.history || []).slice().sort(function (a, b) { return ts(a.at) - ts(b.at); });
    return h.map(function (x, i) { var p = i ? ts(x.at) - ts(h[i - 1].at) : 0; return '<li>' + esc(when(x.at)) + ' · ' + esc(SL[x.status] || x.status) + ' · ' + esc(x.by) + (p > 0 ? ' <span class="muted">(after ' + dur(p / 36e5) + ')</span>' : '') + '</li>'; }).join(''); }
  function detail() {
    var r = byId(SEL), D = $('rqd'); if (!D) return;
    if (!r) { D.innerHTML = '<div class="kc-empty"><b>No request selected</b><span>' + (VIEW === 'board' ? 'Pick a card on the board.' : 'Pick a request on the left.') + '</span></div>'; return; }
    var u = urg(r), nx = NEXT[r.status] || NEXT.delivered, fu = follow(r), isAdd = r.service === 'add';
    if (isAdd && r.status === 'new') nx = { h: 'Look the project up and add its page', p: 'A free request. When the page is live, or the sources do not allow one, email the buyer and mark the request as contacted.', to: 'contacted', lab: 'Mark contacted' };
    var wa = String(r.phone || '').replace(/[^\d]/g, ''); wa = wa.length > 6 ? wa : '';
    var agl = '<datalist id="rqagl">' + AG.map(function (a) { return '<option value="' + esc(a.name + ' (' + (a.city || '') + ')') + '">'; }).join('') + '</datalist>';
    var canDraft = T && !isAdd && r.status !== 'cancelled';
    var dr = DRAFT[r.id]; if (dr && dr.st !== r.status && !dr.edited) { delete DRAFT[r.id]; dr = null; }   // a draft nobody edited follows the stage
    var keys = T ? T.keys : [], lang = (dr && dr.l) || tlang(r), key = (dr && dr.k) || nx.tpl || 'first';
    D.innerHTML = '<button type="button" class="btn2 rq-back" id="rqback">← All requests</button>' +
      '<div class="row"><div style="flex:1;min-width:0"><span class="muted">' + esc(r.ref) + ' · received ' + esc(when(r.created_at)) + '</span><h2 style="margin:2px 0;overflow-wrap:anywhere">' + esc(r.project || r.project_slug || r.ref) + '</h2>' +
      '<span class="rq-s ' + esc(r.status) + '">' + esc(SL[r.status] || r.status) + '</span> ' + (r.is_test ? '<span class="rq-t">TEST</span> ' : '') + (r.paid ? '<span class="rq-s paid">paid</span> ' : '') + badge(u) + '</div>' +
      '<button type="button" class="btn2" id="rqcp" title="Copy the reference">Copy ref</button></div>' +
      '<div class="rq-next"><h3>Next: ' + esc(nx.h) + '</h3><p>' + esc(nx.p) + '</p><div class="row">' +
      (canDraft && nx.tpl ? '<button type="button" class="btn" id="rqgo">Write the email</button>' : (r.status !== 'delivered' && r.status !== 'cancelled' ? '<a class="btn" href="mailto:' + encodeURIComponent(r.email || '') + '?subject=' + encodeURIComponent('Your Kolaboro request ' + r.ref) + '">Email the buyer</a>' : '')) +
      (wa ? '<a class="btn2" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp</a>' : '') +
      (nx.to ? '<button type="button" class="btn2" id="rqadv">' + esc(nx.lab) + '</button>' : '') +
      (r.status === 'payment_sent' ? '<button type="button" class="btn2" id="rqpayj">Record the payment</button>' : '') + '</div>' +
      (r.status === 'delivered' || r.status === 'cancelled' ? '' : '<p style="margin:10px 0 0;font-size:.85rem">' + (fu ? 'Follow-up set for <b>' + esc(fu) + '</b>. <button type="button" class="rq-lnk" data-fu="done">Done</button> · move to ' : 'Remind me ') + '<button type="button" class="rq-lnk" data-fu="1">tomorrow</button> · <button type="button" class="rq-lnk" data-fu="3">in 3 days</button> · <button type="button" class="rq-lnk" data-fu="7">in a week</button></p>') + '</div>' +
      '<div class="rq-kv"><b>Service</b><span>' + esc(SV[r.service] || r.service) + '</span><b>Project</b><span>' + esc(r.project || '-') + (r.project_slug ? ' · <a target="_blank" rel="noopener" href="/projects/' + encodeURIComponent(r.project_slug) + '/">project page</a>' : '') + '</span>' +
      '<b>Country / market</b><span>' + esc(r.country || '-') + '</span><b>Buyer</b><span>' + esc(r.name) + ' · <a href="mailto:' + esc(r.email) + '">' + esc(r.email) + '</a>' + (r.phone ? ' · ' + esc(r.phone) + (wa ? ' (<a target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp</a>)' : '') : '') + '</span>' +
      '<b>Language</b><span>' + esc((T && T.names[low(r.lang).slice(0, 2)]) || r.lang || '-') + '</span><b>From page</b><span>' + esc(r.page || '-') + '</span><b>Consent</b><span>' + esc(when(r.consent_at)) + '</span>' +
      (r.agent ? '<b>Agent</b><span>' + esc(r.agent) + '</span>' : '') +
      (r.paid ? '<b>Payment</b><span>' + esc([r.paid_currency, r.paid_amount].filter(Boolean).join(' ') || 'received') + (r.paid_ref ? ' · ' + esc(r.paid_ref) : '') + ' · ' + esc(when(r.paid_at)) + '</span>' : '') + '</div>' +
      (r.message ? '<div class="rq-msg">' + esc(r.message) + '</div>' : '') + sameHtml(r) + agentHtml(r) +
      (canDraft ? '<div class="rq-re" id="rqre"><h3>Reply draft</h3><div class="rq-g"><label>Situation<select id="rqtk">' + keys.map(function (k) { return '<option value="' + k + '"' + (k === key ? ' selected' : '') + '>' + esc(T.label[k]) + '</option>'; }).join('') + '</select></label>' +
        '<label>Language (the buyer chose ' + esc((T.names[low(r.lang).slice(0, 2)]) || r.lang || 'none') + ')<select id="rqtl">' + T.langs.map(function (l) { return '<option value="' + l + '"' + (l === lang ? ' selected' : '') + '>' + esc(T.names[l]) + '</option>'; }).join('') + '</select></label></div>' +
        '<label style="margin-top:8px">Subject<input id="rqts" maxlength="200"></label><label style="margin-top:8px">Message (edit before you send)<textarea id="rqtb" dir="auto" maxlength="4000"></textarea></label><p class="rq-warn" id="rqtw" hidden></p>' +
        '<div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap"><button type="button" class="btn" id="rqtm">Open in my email</button><button type="button" class="btn2" id="rqtc">Copy the text</button>' + (wa ? '<button type="button" class="btn2" id="rqtwa">Send by WhatsApp</button>' : '') + '<button type="button" class="btn2" id="rqtr">Reset the draft</button></div>' +
        '<details id="rqted" style="margin-top:8px"><summary>The same message in English</summary><pre id="rqte"></pre></details>' +
        '<div class="rq-sent" id="rqtn" hidden><span>Sent it?</span><button type="button" class="btn2" id="rqty"></button><button type="button" class="btn2" id="rqtx">Not yet</button></div></div>' : '') +
      '<form id="rqfs" class="rq-g" style="margin-top:12px"><label>Status<select name="status">' + ST.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === r.status ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>' +
      '<label>Agent (free text or pick a signed-up agent)<input name="agent" list="rqagl" value="' + esc(r.agent || '') + '" maxlength="200"></label>' + agl +
      '<label><span style="display:flex;gap:6px;align-items:center"><input type="checkbox" name="is_test" style="width:auto"' + (r.is_test ? ' checked' : '') + '> Test request (hidden from counts)</span></label><div style="align-self:end"><button class="btn">Save</button></div></form>' +
      '<details style="margin-top:12px" id="rqpd"' + (r.paid || r.status !== 'payment_sent' ? '' : ' open') + '><summary><b>' + (r.paid ? 'Payment received (manual)' : 'Mark payment received (manual)') + '</b></summary><form id="rqfp" class="rq-g" style="margin-top:8px">' +
      '<label>Amount<input name="paid_amount" type="number" step="0.01" min="0" value="' + esc(r.paid_amount != null ? r.paid_amount : (PRICE[r.service] || '')) + '"></label>' +
      '<label>Currency<select name="paid_currency">' + ['EUR', 'USD'].map(function (c) { return '<option' + (c === (r.paid_currency || 'EUR') ? ' selected' : '') + '>' + c + '</option>'; }).join('') + '</select></label>' +
      '<label style="grid-column:1/-1">PayPal transaction ID or note<input name="paid_ref" maxlength="120" value="' + esc(r.paid_ref || '') + '"></label>' +
      '<div style="grid-column:1/-1" class="row"><button class="btn">' + (r.paid ? 'Update payment' : 'Payment received') + '</button>' + (r.paid ? '<button class="btn2" type="button" id="rqunpay">Undo: not paid</button>' : '') + '</div></form></details>' +
      '<h3 style="margin:16px 0 4px">Notes</h3>' + ((r.notes || []).length ? '<ul class="rq-h">' + r.notes.map(function (n) { return '<li><small class="muted">' + esc(when(n.at)) + '</small> ' + esc(noteText(n.text)) + '</li>'; }).join('') + '</ul>' : '<p class="muted" style="margin:0">No notes yet.</p>') +
      '<form id="rqfn" class="row" style="margin-top:6px"><textarea name="text" rows="2" style="flex:1;min-width:200px" placeholder="e.g. Agent in Canggu confirmed by WhatsApp; PayPal link sent" maxlength="2000"></textarea><button class="btn">Add note</button></form>' +
      '<details style="margin-top:12px"><summary>History (' + (r.history || []).length + ')</summary><ul class="rq-h">' + histHtml(r) + '</ul></details>';
    $('rqback').onclick = function () { SEL = null; hash(''); render(); var l = $('rqlh'); if (l) l.scrollIntoView({ block: 'start' }); };
    $('rqcp').onclick = function () { copy(r.ref || '').then(function (ok) { toast(ok ? 'Reference copied: ' + r.ref : 'Could not copy. The reference is ' + r.ref, !ok); }); };
    $('rqfs').onsubmit = function (e) { e.preventDefault(); var f = e.target.elements; act('set', { id: r.id, status: f.status.value, agent: f.agent.value, is_test: f.is_test.checked }); };
    $('rqfp').onsubmit = function (e) { e.preventDefault(); var f = e.target.elements; act('set', { id: r.id, paid: true, status: ['new', 'contacted', 'payment_sent'].indexOf(r.status) >= 0 ? 'paid' : r.status, paid_amount: f.paid_amount.value, paid_currency: f.paid_currency.value, paid_ref: f.paid_ref.value }, 'Payment recorded'); };
    if ($('rqunpay')) $('rqunpay').onclick = function () { if (confirm('Mark this request as not paid?')) act('set', { id: r.id, paid: false, status: r.status === 'paid' ? 'payment_sent' : r.status }); };
    $('rqfn').onsubmit = function (e) { e.preventDefault(); var t = e.target.elements.text.value.trim(); if (t) act('note', { id: r.id, text: t }, 'Note added'); };
    if ($('rqadv')) $('rqadv').onclick = function () { if (nx.to === 'agent_assigned' && !(r.agent || $('rqfs').elements.agent.value.trim())) { toast('Type or pick the agent first.', true); $('rqfs').elements.agent.focus(); return; }
      if (nx.to === 'agent_assigned' && !r.agent) { act('set', { id: r.id, status: nx.to, agent: $('rqfs').elements.agent.value.trim(), is_test: !!r.is_test }, 'Marked: ' + SL[nx.to]); return; } setStatus(r, nx.to); };
    if ($('rqpayj')) $('rqpayj').onclick = function () { var p = $('rqpd'); p.open = true; p.scrollIntoView({ block: 'center' }); var i = p.querySelector('input'); if (i) i.focus(); };
    D.querySelectorAll('[data-fu]').forEach(function (x) { x.onclick = function () { var v = x.dataset.fu; if (v === 'done') act('note', { id: r.id, text: '[follow-up done]' }, 'Follow-up done'); else act('note', { id: r.id, text: '[follow-up ' + plus(+v) + ']' }, 'I will show it again on ' + plus(+v)); }; });
    D.querySelectorAll('[data-go]').forEach(function (x) { x.onclick = function () { var g = x.dataset.go, id = x.dataset.id;
      if (g === 'rq') open(id); else if (g === 'lead' && window.KBCRM) KBCRM.open(id);
      else if (g === 'cust') { var t = document.querySelector('nav.tabs button[data-t="cust"]'); if (t) { t.click(); location.hash = 'c=' + encodeURIComponent(id); } }
      else if (g === 'agent') { var f = $('rqfs').elements; f.agent.value = x.dataset.v; act('set', { id: r.id, status: r.status, agent: x.dataset.v, is_test: !!r.is_test }, 'Agent saved: ' + x.dataset.v); } }; });
    if (canDraft) draftBind(r, nx);
  }
  function draftBind(r, nx) {
    var K = $('rqtk'), Lg = $('rqtl'), S = $('rqts'), B = $('rqtb'), W = $('rqtw');
    function fill(force) { var k = K.value, l = Lg.value, d = DRAFT[r.id], t = tpl(r, k, l) || { s: '', b: '', miss: [] };
      if (!force && d && d.k === k && d.l === l && d.edited) { S.value = d.s; B.value = d.b; } else { S.value = t.s; B.value = t.b; DRAFT[r.id] = { k: k, l: l, s: t.s, b: t.b, edited: false, st: r.status }; }
      B.dir = l === 'ar' ? 'rtl' : 'ltr'; S.dir = B.dir;
      var w = t.miss.length ? 'Add ' + t.miss.join(' and ') + ' before you send.' : ''; if (k === 'done') w = (w ? w + ' ' : '') + 'Attach the report to the email before you send.';
      W.hidden = !w; W.textContent = w;
      var en = l === 'en' ? null : tpl(r, k, 'en'); $('rqted').hidden = !en; if (en) $('rqte').textContent = en.s + '\n\n' + en.b; }
    function keep() { DRAFT[r.id] = { k: K.value, l: Lg.value, s: S.value, b: B.value, edited: true, st: r.status }; }
    K.onchange = function () { fill(true); }; Lg.onchange = function () { fill(true); }; S.oninput = keep; B.oninput = keep;
    $('rqtr').onclick = function () { fill(true); };
    fill(false);
    function sent(how) { SENT[r.id] = { k: K.value, l: Lg.value, how: how }; ask(); }
    function ask() { var x = SENT[r.id], box = $('rqtn'); if (!x || !box) return; var to = nx.to && nx.tpl === x.k && nx.to !== 'agent_assigned' ? nx.to : null; box.hidden = false; $('rqty').textContent = to ? 'Yes: ' + nx.lab.toLowerCase() + ' and add a note' : 'Yes: add a note';
      $('rqty').onclick = function () { var text = (x.how === 'wa' ? 'WhatsApp' : 'Email') + ' sent: ' + T.label[x.k] + ' (' + T.names[x.l] + ')'; delete SENT[r.id]; delete DRAFT[r.id];
        act('note', { id: r.id, text: text }, to ? null : 'Note added').then(function (ok) { if (ok && to) { var cur = byId(r.id); if (cur) setStatus(cur, to); } }); };
      $('rqtx').onclick = function () { delete SENT[r.id]; box.hidden = true; }; }
    $('rqtm').onclick = function () { var m = mailto(r, S.value, B.value);
      if (m.cut) copy(B.value).then(function (ok) { toast(ok ? 'The message is too long for an email link, so it was copied: paste it into the email that opens.' : 'The message is too long for an email link. Use "Copy the text" and paste it.', !ok); });
      location.href = m.href; sent('mail'); };
    $('rqtc').onclick = function () { copy(S.value + '\n\n' + B.value).then(function (ok) { toast(ok ? 'Subject and message copied.' : 'Could not copy. Select the text and copy it by hand.', !ok); if (ok) sent('mail'); }); };
    if ($('rqtwa')) $('rqtwa').onclick = function () { var wa = String(r.phone || '').replace(/[^\d]/g, ''); window.open('https://wa.me/' + wa + '?text=' + encodeURIComponent(B.value), '_blank', 'noopener'); sent('wa'); };
    if ($('rqgo')) $('rqgo').onclick = function () { var box = $('rqre'); if (K.value !== nx.tpl) { K.value = nx.tpl; fill(true); } box.scrollIntoView({ block: 'center' }); B.focus(); };
    ask();
  }
  ['rqq', 'rqv', 'rqt'].forEach(function (i) { $(i).addEventListener('input', render); $(i).addEventListener('change', render); });
  $('rqs').addEventListener('change', function () { SEL = null; render(); });
  $('rqr').onclick = function () { load(true); };
  $('rqcsv').onclick = function () {
    var c = ['ref', 'created_at', 'status', 'service', 'project', 'project_slug', 'country', 'name', 'email', 'phone', 'lang', 'message', 'agent', 'paid', 'paid_at', 'paid_amount', 'paid_currency', 'paid_ref', 'is_test', 'page', 'consent_at', 'updated_at'];
    var cell = A.csvCell || function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; };
    var t = c.concat(['needs_action']).join(',') + '\r\n' + rows().map(function (r) { return c.map(function (k) { return cell(r[k]); }).concat([cell(urg(r).text)]).join(','); }).join('\r\n');
    if (A.csvSave) A.csvSave('kolaboro-requests', t);
  };
  (function () { var f = $('rqset'); if (!f) return; var c = cfg(), raw = {}; try { raw = JSON.parse(ls('kb-rq-set') || '{}') || {}; } catch (e) {}
    f.elements.sig.value = c.sig; f.elements.pay_check.value = c.pay.check; f.elements.pay_monitoring.value = raw.pay_monitoring || '';
    f.onsubmit = function (e) { e.preventDefault(); var ok = function (u) { return !u || /^https:\/\//i.test(u); }, pc = f.elements.pay_check.value.trim(), pm = f.elements.pay_monitoring.value.trim();
      if (!ok(pc) || !ok(pm)) { toast('A payment link must start with https://', true); return; }
      ls('kb-rq-set', JSON.stringify({ sig: f.elements.sig.value.trim(), pay_check: pc, pay_monitoring: pm })); DRAFT = {}; toast('Draft settings saved on this device.'); render(); }; })();
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || !visible() || e.metaKey || e.ctrlKey || e.altKey || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable="true"]')) || document.querySelector('.kc-modal,.cmdk:not([hidden])')) return;
    if (e.key === 'j' || e.key === 'k') { var L = rows(); if (!L.length || VIEW !== 'list') return; var i = L.map(function (r) { return r.id; }).indexOf(SEL), n = e.key === 'j' ? Math.min(L.length - 1, i + 1) : Math.max(0, i < 0 ? 0 : i - 1); e.preventDefault(); SEL = L[n].id; hash(L[n].ref); render(); var el = s.querySelector('.rq-i.on'); if (el) el.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'n' && SEL) { var ta = s.querySelector('#rqfn textarea'); if (ta) { e.preventDefault(); ta.focus(); } }
    else if (e.key === 'e' && SEL && $('rqgo')) { e.preventDefault(); $('rqgo').click(); }
  });
  window.addEventListener('resize', function () { if (visible()) $('rqw').style.gridTemplateColumns = VIEW === 'board' && wide() ? 'minmax(0,1fr)' : ''; });

  // ---------- for the Today tab and the command palette
  window.KBREQ = {
    list: function () { return R; }, loaded: function () { return !!loaded; }, urg: urg, open: open, label: function (k) { return SL[k] || k; }, service: function (k) { return SV[k] || k; },
    needs: function () { return order(R.filter(function (r) { return !r.is_test && urg(r).lvl > 0; })); },
    contacted: function (id) { var r = byId(id); return r && r.status === 'new' ? setStatus(r, 'contacted') : Promise.resolve(false); },
    write: function (id) { open(id); setTimeout(function () { var g = $('rqgo'); if (g) g.click(); }, 60); }
  };
  if (window.KBPAL) KBPAL.add(function (q) { if (!q) return []; return R.filter(function (r) { return !r.is_test; }).slice(0, 200).map(function (r) { return { t: (r.project || r.country || r.ref) + ' · ' + (r.name || ''), s: 'Request ' + r.ref + ' · ' + (SL[r.status] || r.status) + ' · ' + (SV[r.service] || r.service), k: 'request ' + [r.ref, r.email, r.country, r.agent].join(' '), go: function () { open(r.id); } }; }); });
  // a link to #requests or #requests/<ref> opens the tab once, on the first load only
  // (other modules open Today or the remembered tab up to 30 ms after they load, so the link waits until that has happened)
  document.addEventListener('kbadm', function () { load(true).then(function () { if (!DEEP) return; DEEP = null; setTimeout(function () { var r = SEL && byId(SEL); if (!visible()) b.click(); if (r) hash(r.ref); }, Math.max(0, 150 - (Date.now() - T0))); }); });
  if (A.D && A.pw()) load(true);
})();
