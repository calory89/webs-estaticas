// LeadPool Club admin console (/ops/). 5-dec-2026. Only admin emails (lp_is_admin) get data; everything else errors.
import { sb, $, esc, nf, dt, rpc, needLogin, table, csv, links } from '/lp-sb.js?v=1';

const S = { tab: 'network' };
const TABS = [['network', 'Network'], ['companies', 'Companies & batches'], ['leads', 'Lead search'], ['money', 'Sales & commissions'], ['signals', 'Score & signals'], ['alerts', 'Alerts'], ['settings', 'Settings']];
const body = $('#body');

function tabs() {
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<span class="tab${S.tab === k ? ' on' : ''}" data-k="${k}">${l}</span>`).join('');
  $('#tabs').onclick = (e) => { const t = e.target.closest('.tab'); if (!t) return; S.tab = t.dataset.k; tabs(); show(); };
}
async function guard(fn) {
  body.innerHTML = '<p class="mut">Loading…</p>';
  try { await fn(); } catch (e) { body.innerHTML = `<div class="card"><p class="errmsg">${esc(e.message)}</p><p class="mut">This console is only for LeadPool admins.</p></div>`; }
}
const kpi = (label, v) => `<div class="kpi"><b>${v}</b><span>${esc(label)}</span></div>`;


// 7-dic-2026 tanda 3: horizontal bar charts (no library)
function bars(rows, title) {
  rows = (rows || []).filter((r) => r && Number(r[1]) > 0);
  if (!rows.length) return '';
  const mx = Math.max(...rows.map((r) => Number(r[1])));
  return `<div class="card"><h2>${title}</h2>` + rows.map(([k, v]) => `<div style="margin:6px 0"><div style="display:flex;justify-content:space-between;font-size:14px"><span>${String(k).replace(/[<>&]/g, '')}</span><b>${nf(v)}</b></div><div style="background:#eef3fa;border-radius:6px;height:8px"><div style="background:#2f6fd6;height:8px;border-radius:6px;width:${Math.max(1.5, (Number(v) / mx) * 100)}%"></div></div></div>`).join('') + '</div>';
}
async function network() {
  const [b, z, funnel, stats] = await Promise.all([rpc('lp_admin_batches'), rpc('lp_zone_stats'), rpc('lp_admin_funnel', { p_days: 30 }).catch(() => null), rpc('lp_admin_stats').catch(() => null)]);
  const pool = await sb.rpc('lp_pool_stats');
  const delivered = b.batches.reduce((s, x) => s + x.n, 0), used = b.batches.reduce((s, x) => s + x.used, 0);
  const zones = Object.entries((z && z.zones) || {}).sort((a, b) => b[1] - a[1]);
  const CN = { ES: 'Spain', GB: 'United Kingdom', IT: 'Italy', US: 'United States', AU: 'Australia', FR: 'France', DE: 'Germany', RO: 'Romania', PT: 'Portugal', NL: 'Netherlands', MX: 'Mexico', CA: 'Canada' };
  const fl = (c) => { try { return String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65, 0x1F1E6 + c.charCodeAt(1) - 65) + ' '; } catch (e) { return ''; } };
  const cap = (z) => String(z).charAt(0).toUpperCase() + String(z).slice(1);
  const fsteps = funnel && !Array.isArray(funnel) ? Object.entries(funnel).filter(([, v]) => typeof v === 'number') : [];
  const fmax = fsteps.length ? Math.max(...fsteps.map(([, v]) => v)) : 0;
  const funnelHtml = fsteps.length && fmax > 0 ? `<div class="card"><h2>Funnel, last 30 days</h2><div class="lpx-funnel">${fsteps.map(([k, v], i) => { const prev = i ? fsteps[i - 1][1] : 0; return `<div class="lpx-fs"><div class="lpx-fb" style="height:${Math.max(6, (v / fmax) * 120)}px"></div><b>${nf(v)}</b><span>${esc(cap(k.replace(/_/g, ' ')))}</span><em>${i && prev ? (Math.round((v / prev) * 1000) / 10) + ' % of previous' : '&nbsp;'}</em></div>`; }).join('')}</div></div>` : (funnel ? `<div class="card"><h2>Funnel, last 30 days</h2>${table(Array.isArray(funnel) ? funnel : Object.entries(funnel).map(([k, v]) => ({ step: k, value: v })))}</div>` : '');
  body.innerHTML = `<div class="kpis">${kpi('Buyers in the pool', nf(pool.data && pool.data.total))}${kpi('Companies', nf(b.orgs.length))}${kpi('Leads delivered', nf(delivered))}${kpi('Delivered and used', nf(used))}</div>
   <div class="lpx-two">${bars(((pool.data && pool.data.countries) || []).map((c) => [fl(c.country) + (CN[c.country] || c.country), c.n]), 'Buyers by country')}<div><div class="lp-map" data-lp-chart=""></div>${bars(zones.map(([z, n]) => [cap(z), n]), 'Buyers by zone, score 30 or more')}</div></div>
   ${funnelHtml}
   <div class="card"><h2>Network figures</h2>${stats ? table(Array.isArray(stats) ? stats : Object.entries(stats).map(([k, v]) => ({ metric: cap(String(k).replace(/_/g, ' ')), value: v }))) : '<p class="mut">-</p>'}</div>`;
  if (window.lpChartDraw) window.lpChartDraw((z && z.zones) || {});
}

async function companies() {
  const b = await rpc('lp_admin_batches');
  const hookBase = 'https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/lp-signal?hook=';
  body.innerHTML = `<div class="card"><h2>Release a batch</h2>
    <p class="mut">Never all at once: by default ${esc(b.settings.initial_batch || 1000)} leads, more for companies that perform. A lead goes to at most ${esc(b.settings.max_sends_per_lead_30d || 2)} companies in 30 days, never twice to the same zone in a week, and rests ${esc(b.settings.rest_days_no_response || 60)} days after two deliveries with no reaction. EBC investors are never in the pool.</p>
    <div class="row"><select id="org" style="max-width:320px">${b.orgs.map((o) => `<option value="${o.id}">${esc(o.name)} (${esc(o.status)})</option>`).join('')}</select>
    <input id="n" type="number" min="1" max="5000" placeholder="Auto size" style="max-width:140px">
    <label class="row mut" style="gap:6px"><input type="checkbox" id="force" style="width:auto"> Force (skip the "last batch used" rule)</label>
    <button class="btn acc" id="rel">Release</button></div><p id="relmsg" style="margin-top:10px"></p></div>
    <div class="card"><h2>Companies</h2>${table(b.orgs.map((o) => ({ name: o.name, status: o.status, zones: (o.zones || []).join(', '), delivered: o.perf.delivered, used: o.perf.used, positive: o.perf.positive, sales: o.perf.sales, reply_rate: o.perf.reply_rate, webhook: o.hook })), null,
      { webhook: (h) => h ? `<button class="btn sm" data-copy="${esc(hookBase + h)}">Copy webhook URL</button>` : '-' })}
      <p class="mut">Webhook: the company pastes it in Brevo (Transactional + Marketing webhooks: opened, click, unsubscribed, hard bounce, spam). Opens, clicks and unsubscribes then feed the score.</p></div>
    <div class="card"><h2>Batches</h2>${table(b.batches, ['org', 'at', 'n', 'used', 'batch_id'], { batch_id: (id) => `<button class="btn sm" data-exp="${id}">Download CSV</button>` })}</div>`;
  $('#rel').onclick = async () => {
    $('#rel').disabled = true; $('#relmsg').textContent = 'Releasing…';
    try {
      const n = Number($('#n').value) || null;
      const r = await rpc('lp_release_batch', { p_org: $('#org').value, p_n: n, p_force: $('#force').checked });
      $('#relmsg').innerHTML = r.released ? `<span class="okmsg">${nf(r.released)} leads released (zones ${esc((r.zones || []).join(', '))}).</span> <button class="btn sm" data-exp="${r.batch_id}">Download CSV</button>` : `<span class="errmsg">Nothing released: ${esc(r.reason || 'no matching leads')}</span>`;
    } catch (e) { $('#relmsg').innerHTML = `<span class="errmsg">${esc(e.message)}</span>`; }
    $('#rel').disabled = false;
  };
}
body.addEventListener('click', async (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) { navigator.clipboard.writeText(c.dataset.copy); c.textContent = 'Copied'; return; }
  const x = e.target.closest('[data-exp]');
  if (x) {
    x.disabled = true;
    try { const rows = await rpc('lp_admin_batch_export', { p_batch: x.dataset.exp }); csv(rows.map((r) => ({ ...r, interests: JSON.stringify(r.interests) })), 'leadpool-batch-' + x.dataset.exp.slice(0, 8) + '.csv'); }
    catch (err) { alert(err.message); }
    x.disabled = false;
  }
});

async function leads() {
  body.innerHTML = `<div class="card"><h2>Find a lead</h2><div class="row"><input id="q" placeholder="Email or name" style="max-width:420px"><button class="btn blue" id="go">Search</button></div><div id="res" style="margin-top:14px"></div></div>`;
  const go = async () => {
    const v = $('#q').value.trim(); if (v.length < 3) return;
    $('#res').innerHTML = '<p class="mut">Searching…</p>';
    try {
      const r = await rpc('lp_admin_lead_search', { p_q: v });
      $('#res').innerHTML = r.length ? r.map((p) => `<div class="card"><h2>${esc(p.full_name || p.email)}</h2>
        <p>${esc(p.email)} · ${esc(p.country || '-')} · ${esc(p.language || '-')} · source ${esc(p.source)} ${p.opted_out ? '<span class="pill r">opted out</span>' : ''} ${p.archived_reason ? '<span class="pill o">' + esc(p.archived_reason) + '</span>' : ''}</p>
        <p>Score <b>${p.intent_score}</b> · ready to buy <b>${p.ready_score}</b> · zones ${Object.entries(p.interests || {}).map(([z, s]) => `<span class="pill">${esc(z)} ${s}</span>`).join(' ')}</p>
        <h2 style="margin-top:12px">Delivered to</h2>${table(p.deliveries || [])}
        <h2 style="margin-top:12px">Signals</h2>${table(p.signals || [])}</div>`).join('') : '<p class="mut">No lead found.</p>';
    } catch (e) { $('#res').innerHTML = `<p class="errmsg">${esc(e.message)}</p>`; }
  };
  $('#go').onclick = go; $('#q').onkeydown = (e) => { if (e.key === 'Enter') go(); };
}

async function money() {
  const [sales, rev, q] = await Promise.all([rpc('lp_admin_sales').catch(() => []), rpc('lp_admin_revenue').catch(() => null), rpc('lp_billing_queue').catch(() => [])]);
  const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  body.innerHTML = `<div class="card"><h2>Revenue</h2>${rev ? table(Array.isArray(rev) ? rev : Object.entries(rev).map(([k, v]) => ({ item: k, value: v }))) : '<p class="mut">-</p>'}</div>
    <div class="card"><h2>Commissions to collect</h2>${table(arr(q))}<p class="mut">Reminders go out automatically (lp-billing, every hour).</p></div>
    <div class="card"><h2>Sales</h2>${table(arr(sales))}</div>`;
}

async function signals() {
  const r = await rpc('lp_admin_signal_report');
  body.innerHTML = `<div class="card"><h2>How the score learns</h2>
    <p class="mut">Each lead has a 0-100 score per zone. Every signal adds or subtracts points (weight below); old signals weigh less but never below 25 %. "Ready to buy" uses only activity of the last 30-60 days. Scores are recalculated every night and right after each signal.</p>
    ${table(r, ['kind', 'weight', 'n', 'leads', 'pct_replied_after', 'pct_bought_after'])}
    ${bars((r || []).map((x) => [x.kind, x.n]), 'Signals by kind')}
    <p class="mut">Monthly check (item 18): if a signal with a low weight is often followed by replies or purchases, raise its weight in Settings and tell Claude.</p></div>`;
}

async function alerts() {
  const r = await rpc('lp_admin_alerts');
  body.innerHTML = `<div class="card"><h2>Companies with unsubscribes, bounces or complaints (14 days)</h2>${table(r)}
   <p class="mut">If a company gets many complaints, pause its batches and review its emails. Complaints opt the lead out of the whole network automatically.</p></div>`;
}

async function settings() {
  const b = await rpc('lp_admin_batches');
  const keys = ['initial_batch', 'max_sends_per_lead_30d', 'rest_days_no_response', 'zone_week_cap', 'min_usage_before_next_batch', 'min_days_between_batches', 'top_reserved_score'];
  const LAB = { initial_batch: ['First batch size', 'Leads a company gets in its first batch.'], max_sends_per_lead_30d: ['Companies per lead every 30 days', 'How many companies may receive the same buyer in 30 days.'], rest_days_no_response: ['Rest days with no reaction', 'Days a buyer rests after two deliveries without any reaction.'], zone_week_cap: ['Projects of one zone per week', 'How many projects of the same zone may reach a buyer in a week.'], min_usage_before_next_batch: ['Share of the last batch to work first', 'From 0 to 1. With 0.3 the next batch opens after working 30 %.'], min_days_between_batches: ['Days between batches', 'Or the next batch opens after this many days.'], top_reserved_score: ['Score reserved for companies with results', 'Buyers with this score or more go only to companies that work their leads.'] };
  body.innerHTML = `<div class="card"><h2>Drip rules</h2><div class="lpx-set">${keys.map((k) => `<div><label class="f" for="set-${k}">${esc((LAB[k] || [k.replace(/_/g, ' ')])[0])}</label><p class="mut" style="margin:0 0 8px">${esc((LAB[k] || ['', ''])[1])}</p><div class="row"><input id="set-${k}" data-k="${k}" value="${esc(b.settings[k] ?? '')}" style="max-width:160px"><button class="btn sm" data-save="${k}">Save</button></div></div>`).join('')}</div><p id="sm" class="mut" style="margin-top:14px"></p></div>`;
  body.onclick = async (e) => {
    const s = e.target.closest('[data-save]'); if (!s) return;
    const k = s.dataset.save, v = body.querySelector(`input[data-k="${k}"]`).value.trim();
    try { await rpc('lp_admin_set_setting', { p_key: k, p_value: v }); $('#sm').innerHTML = `<span class="okmsg">Saved ${esc(k)} = ${esc(v)}</span>`; }
    catch (err) { $('#sm').innerHTML = `<span class="errmsg">${esc(err.message)}</span>`; }
  };
}

const VIEWS = { network, companies, leads, money, signals, alerts, settings };
function show() { body.onclick = null; guard(VIEWS[S.tab]); }

(async () => {
  const s = await needLogin('/ops/'); if (!s) return;
  $('#who').textContent = s.user.email;
  tabs(); show();
})();
