// LeadPool Club admin console (/ops/). 5-dec-2026. Only admin emails (lp_is_admin) get data; everything else errors.
// 7-dec-2026: English and Spanish (button in the top bar, saved in localStorage lp-lang, shared with /my-leads/).
import { sb, $, esc, nf, dt, rpc, needLogin, table, csv, links } from '/lp-sb.js?v=2';

const ES = (localStorage.getItem('lp-lang') || navigator.language || 'en').slice(0, 2) === 'es';
const t = (en, es) => (ES ? es : en);
window.LP_LABELS = ES
  ? { name: 'empresa', status: 'estado', zones: 'zonas', delivered: 'entregados', used: 'trabajados', positive: 'positivos', sales: 'ventas', reply_rate: 'tasa de respuesta', webhook: 'webhook', org: 'empresa', at: 'fecha', n: 'leads', batch_id: 'tanda', kind: 'señal', weight: 'peso', leads: 'leads', pct_replied_after: '% responde después', pct_bought_after: '% compra después', metric: 'dato', value: 'valor', item: 'concepto', step: 'paso', full_name: 'nombre', country: 'país', language: 'idioma', score: 'nota', ready: 'a punto de comprar', zone: 'zona', email: 'email', phone: 'teléfono' }
  : { org: 'company', at: 'date', n: 'leads', batch_id: 'batch', pct_replied_after: '% replied after', pct_bought_after: '% bought after', full_name: 'name', ready: 'ready to buy' };

const S = { tab: 'network' };
const TABS = [['network', t('Network', 'La red')], ['companies', t('Companies & batches', 'Empresas y tandas')], ['leads', t('Lead search', 'Buscar un lead')], ['money', t('Sales & commissions', 'Ventas y comisiones')], ['signals', t('Score & signals', 'Nota y señales')], ['alerts', t('Alerts', 'Avisos')], ['settings', t('Settings', 'Ajustes')]];
const body = $('#body');

function tabs() {
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<span class="tab${S.tab === k ? ' on' : ''}" data-k="${k}" role="button" tabindex="0">${l}</span>`).join('');
  const pick = (e) => { const x = e.target.closest('.tab'); if (!x) return; S.tab = x.dataset.k; tabs(); show(); };
  $('#tabs').onclick = pick;
  $('#tabs').onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(e); } };
}
async function guard(fn) {
  body.innerHTML = `<p class="mut">${t('Loading…', 'Cargando…')}</p>`;
  try { await fn(); } catch (e) { body.innerHTML = `<div class="card"><p class="errmsg">${esc(e.message)}</p><p class="mut">${t('This console is only for LeadPool admins.', 'Esta consola es solo para administradores de LeadPool.')}</p></div>`; }
}
const kpi = (label, v) => `<div class="kpi"><b>${v}</b><span>${esc(label)}</span></div>`;
const cap = (z) => String(z).charAt(0).toUpperCase() + String(z).slice(1);

// horizontal bar charts (no library)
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
  const CN = ES
    ? { ES: 'España', GB: 'Reino Unido', IT: 'Italia', US: 'Estados Unidos', AU: 'Australia', FR: 'Francia', DE: 'Alemania', RO: 'Rumanía', PT: 'Portugal', NL: 'Países Bajos', MX: 'México', CA: 'Canadá' }
    : { ES: 'Spain', GB: 'United Kingdom', IT: 'Italy', US: 'United States', AU: 'Australia', FR: 'France', DE: 'Germany', RO: 'Romania', PT: 'Portugal', NL: 'Netherlands', MX: 'Mexico', CA: 'Canada' };
  const FN_ES = { delivered: 'Entregados', opened: 'Abrieron', clicked: 'Pulsaron', replied: 'Respondieron', calls: 'Llamadas', visits: 'Visitas', sales: 'Ventas', used: 'Trabajados', positive: 'Positivos' };
  const fl = (c) => { try { return String.fromCodePoint(0x1F1E6 + c.charCodeAt(0) - 65, 0x1F1E6 + c.charCodeAt(1) - 65) + ' '; } catch (e) { return ''; } };
  const fsteps = funnel && !Array.isArray(funnel) ? Object.entries(funnel).filter(([, v]) => typeof v === 'number') : [];
  const fmax = fsteps.length ? Math.max(...fsteps.map(([, v]) => v)) : 0;
  const fTitle = t('Funnel, last 30 days', 'Embudo, últimos 30 días');
  const funnelHtml = fsteps.length && fmax > 0 ? `<div class="card"><h2>${fTitle}</h2><div class="lpx-funnel">${fsteps.map(([k, v], i) => { const prev = i ? fsteps[i - 1][1] : 0; return `<div class="lpx-fs"><div class="lpx-fb" style="height:${Math.max(6, (v / fmax) * 120)}px"></div><b>${nf(v)}</b><span>${esc((ES && FN_ES[k]) || cap(k.replace(/_/g, ' ')))}</span><em>${i && prev ? (Math.round((v / prev) * 1000) / 10) + t(' % of previous', ' % del anterior') : '&nbsp;'}</em></div>`; }).join('')}</div></div>` : (funnel ? `<div class="card"><h2>${fTitle}</h2>${table(Array.isArray(funnel) ? funnel : Object.entries(funnel).map(([k, v]) => ({ step: k, value: v })))}</div>` : '');
  body.innerHTML = `<div class="kpis">${kpi(t('Buyers in the pool', 'Compradores en la red'), nf(pool.data && pool.data.total))}${kpi(t('Companies', 'Empresas'), nf(b.orgs.length))}${kpi(t('Leads delivered', 'Leads entregados'), nf(delivered))}${kpi(t('Delivered and used', 'Entregados y trabajados'), nf(used))}</div>
   <div class="lpx-two">${bars(((pool.data && pool.data.countries) || []).map((c) => [fl(c.country) + (CN[c.country] || c.country), c.n]), t('Buyers by country', 'Compradores por país'))}<div><div class="lp-map" data-lp-chart=""></div>${bars(zones.map(([zn, n]) => [cap(zn), n]), t('Buyers by zone, score 30 or more', 'Compradores por zona, nota 30 o más'))}</div></div>
   ${funnelHtml}
   <div class="card"><h2>${t('Network figures', 'Cifras de la red')}</h2>${stats ? table(Array.isArray(stats) ? stats : Object.entries(stats).map(([k, v]) => ({ metric: cap(String(k).replace(/_/g, ' ')), value: v }))) : '<p class="mut">-</p>'}</div>`;
  if (window.lpChartDraw) window.lpChartDraw((z && z.zones) || {});
}

async function companies() {
  const b = await rpc('lp_admin_batches');
  const hookBase = 'https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/lp-signal?hook=';
  const st = b.settings || {};
  body.innerHTML = `<div class="card"><h2>${t('Release a batch', 'Soltar una tanda')}</h2>
    <p class="mut">${t(`Never all at once: by default ${esc(st.initial_batch || 1000)} leads, more for companies that perform. A lead goes to at most ${esc(st.max_sends_per_lead_30d || 2)} companies in 30 days, never twice to the same zone in a week, and rests ${esc(st.rest_days_no_response || 60)} days after two deliveries with no reaction. EBC investors are never in the pool.`,
      `Nunca todos a la vez: por defecto ${esc(st.initial_batch || 1000)} leads, más para las empresas que rinden. Un lead va como mucho a ${esc(st.max_sends_per_lead_30d || 2)} empresas en 30 días, nunca dos veces a la misma zona en una semana, y descansa ${esc(st.rest_days_no_response || 60)} días tras dos entregas sin reacción. Los inversores de EBC nunca están en la red.`)}</p>
    <div class="row"><select id="org" style="max-width:320px" aria-label="${t('Company', 'Empresa')}">${b.orgs.map((o) => `<option value="${o.id}">${esc(o.name)} (${esc(o.status)})</option>`).join('')}</select>
    <input id="n" type="number" min="1" max="5000" placeholder="${t('Auto size', 'Tamaño automático')}" style="max-width:170px" aria-label="${t('Batch size', 'Tamaño de la tanda')}">
    <label class="row mut" style="gap:6px"><input type="checkbox" id="force" style="width:auto"> ${t('Force (skip the "last batch used" rule)', 'Forzar (saltar la regla de "última tanda trabajada")')}</label>
    <button class="btn acc" id="rel">${t('Release', 'Soltar tanda')}</button></div><p id="relmsg" style="margin-top:10px"></p></div>
    <div class="card"><h2>${t('Companies', 'Empresas')}</h2>${table(b.orgs.map((o) => ({ name: o.name, status: o.status, zones: (o.zones || []).join(', '), delivered: o.perf.delivered, used: o.perf.used, positive: o.perf.positive, sales: o.perf.sales, reply_rate: o.perf.reply_rate, webhook: o.hook })), null,
      { webhook: (h) => h ? `<button class="btn sm" data-copy="${esc(hookBase + h)}">${t('Copy webhook URL', 'Copiar URL del webhook')}</button>` : '-' })}
      <p class="mut">${t('Webhook: the company pastes it in Brevo (Transactional + Marketing webhooks: opened, click, unsubscribed, hard bounce, spam). Opens, clicks and unsubscribes then feed the score.', 'Webhook: la empresa lo pega en Brevo (webhooks de transaccional y marketing: abierto, clic, baja, rebote duro, spam). Así las aperturas, clics y bajas alimentan la nota.')}</p></div>
    <div class="card"><h2>${t('Batches', 'Tandas')}</h2>${table(b.batches, ['org', 'at', 'n', 'used', 'batch_id'], { batch_id: (id) => `<button class="btn sm" data-exp="${id}">${t('Download CSV', 'Descargar CSV')}</button>` })}</div>`;
  $('#rel').onclick = async () => {
    $('#rel').disabled = true; $('#relmsg').textContent = t('Releasing…', 'Soltando…');
    try {
      const n = Number($('#n').value) || null;
      const r = await rpc('lp_release_batch', { p_org: $('#org').value, p_n: n, p_force: $('#force').checked });
      $('#relmsg').innerHTML = r.released ? `<span class="okmsg">${nf(r.released)} ${t('leads released (zones', 'leads soltados (zonas')} ${esc((r.zones || []).join(', '))}).</span> <button class="btn sm" data-exp="${r.batch_id}">${t('Download CSV', 'Descargar CSV')}</button>` : `<span class="errmsg">${t('Nothing released', 'No se soltó nada')}: ${esc(r.reason || t('no matching leads', 'no hay leads que encajen'))}</span>`;
    } catch (e) { $('#relmsg').innerHTML = `<span class="errmsg">${esc(e.message)}</span>`; }
    $('#rel').disabled = false;
  };
}
body.addEventListener('click', async (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) { navigator.clipboard.writeText(c.dataset.copy); c.textContent = t('Copied', 'Copiado'); return; }
  const x = e.target.closest('[data-exp]');
  if (x) {
    x.disabled = true;
    try { const rows = await rpc('lp_admin_batch_export', { p_batch: x.dataset.exp }); csv(rows.map((r) => ({ ...r, interests: JSON.stringify(r.interests) })), 'leadpool-batch-' + x.dataset.exp.slice(0, 8) + '.csv'); }
    catch (err) { alert(err.message); }
    x.disabled = false;
  }
});

async function leads() {
  body.innerHTML = `<div class="card"><h2>${t('Find a lead', 'Buscar un lead')}</h2><div class="row"><input id="q" placeholder="${t('Email or name', 'Email o nombre')}" aria-label="${t('Email or name', 'Email o nombre')}" style="max-width:420px"><button class="btn blue" id="go">${t('Search', 'Buscar')}</button></div><div id="res" style="margin-top:14px"></div></div>`;
  const go = async () => {
    const v = $('#q').value.trim(); if (v.length < 3) return;
    $('#res').innerHTML = `<p class="mut">${t('Searching…', 'Buscando…')}</p>`;
    try {
      const r = await rpc('lp_admin_lead_search', { p_q: v });
      $('#res').innerHTML = r.length ? r.map((p) => `<div class="card"><h2>${esc(p.full_name || p.email)}</h2>
        <p>${esc(p.email)} · ${esc(p.country || '-')} · ${esc(p.language || '-')} · ${t('source', 'origen')} ${esc(p.source)} ${p.opted_out ? `<span class="pill r">${t('opted out', 'baja')}</span>` : ''} ${p.archived_reason ? '<span class="pill o">' + esc(p.archived_reason) + '</span>' : ''}</p>
        <p>${t('Score', 'Nota')} <b>${p.intent_score}</b> · ${t('ready to buy', 'a punto de comprar')} <b>${p.ready_score}</b> · ${t('zones', 'zonas')} ${Object.entries(p.interests || {}).map(([zn, s]) => `<span class="pill">${esc(zn)} ${s}</span>`).join(' ')}</p>
        <h2 style="margin-top:12px">${t('Delivered to', 'Entregado a')}</h2>${table(p.deliveries || [])}
        <h2 style="margin-top:12px">${t('Signals', 'Señales')}</h2>${table(p.signals || [])}</div>`).join('') : `<p class="mut">${t('No lead found.', 'No se encontró ningún lead.')}</p>`;
    } catch (e) { $('#res').innerHTML = `<p class="errmsg">${esc(e.message)}</p>`; }
  };
  $('#go').onclick = go; $('#q').onkeydown = (e) => { if (e.key === 'Enter') go(); };
}

async function money() {
  const [sales, rev, q] = await Promise.all([rpc('lp_admin_sales').catch(() => []), rpc('lp_admin_revenue').catch(() => null), rpc('lp_billing_queue').catch(() => [])]);
  const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  body.innerHTML = `<div class="card"><h2>${t('Revenue', 'Ingresos')}</h2>${rev ? table(Array.isArray(rev) ? rev : Object.entries(rev).map(([k, v]) => ({ item: cap(String(k).replace(/_/g, ' ')), value: v }))) : '<p class="mut">-</p>'}</div>
    <div class="card"><h2>${t('Commissions to collect', 'Comisiones por cobrar')}</h2>${table(arr(q))}<p class="mut">${t('Reminders go out automatically (lp-billing, every hour).', 'Los recordatorios salen solos (lp-billing, cada hora).')}</p></div>
    <div class="card"><h2>${t('Sales', 'Ventas')}</h2>${table(arr(sales))}</div>`;
}

async function signals() {
  const r = await rpc('lp_admin_signal_report');
  body.innerHTML = `<div class="card"><h2>${t('How the score learns', 'Cómo aprende la nota')}</h2>
    <p class="mut">${t('Each lead has a 0-100 score per zone. Every signal adds or subtracts points (weight below); old signals weigh less but never below 25 %. "Ready to buy" uses only activity of the last 30-60 days. Scores are recalculated every night and right after each signal.', 'Cada lead tiene una nota de 0 a 100 por zona. Cada señal suma o resta puntos (peso abajo); las señales viejas pesan menos, pero nunca por debajo del 25 %. "A punto de comprar" usa solo la actividad de los últimos 30 a 60 días. Las notas se recalculan cada noche y justo después de cada señal.')}</p>
    ${table(r, ['kind', 'weight', 'n', 'leads', 'pct_replied_after', 'pct_bought_after'])}
    ${bars((r || []).map((x) => [x.kind, x.n]), t('Signals by kind', 'Señales por tipo'))}
    <p class="mut">${t('Monthly check: if a signal with a low weight is often followed by replies or purchases, raise its weight and tell Claude.', 'Revisión mensual: si a una señal con poco peso le siguen a menudo respuestas o compras, sube su peso y díselo a Claude.')}</p></div>`;
}

async function alerts() {
  const r = await rpc('lp_admin_alerts');
  body.innerHTML = `<div class="card"><h2>${t('Companies with unsubscribes, bounces or complaints (14 days)', 'Empresas con bajas, rebotes o quejas (14 días)')}</h2>${table(r)}
   <p class="mut">${t('If a company gets many complaints, pause its batches and review its emails. Complaints opt the lead out of the whole network automatically.', 'Si una empresa recibe muchas quejas, pausa sus tandas y revisa sus emails. Una queja saca al lead de toda la red automáticamente.')}</p></div>`;
}

async function settings() {
  const b = await rpc('lp_admin_batches');
  const keys = ['initial_batch', 'max_sends_per_lead_30d', 'rest_days_no_response', 'zone_week_cap', 'min_usage_before_next_batch', 'min_days_between_batches', 'top_reserved_score'];
  const LAB = ES ? {
    initial_batch: ['Tamaño de la primera tanda', 'Leads que recibe una empresa en su primera tanda.'], max_sends_per_lead_30d: ['Empresas por lead cada 30 días', 'Cuántas empresas pueden recibir al mismo comprador en 30 días.'], rest_days_no_response: ['Días de descanso sin reacción', 'Días que descansa un comprador tras dos entregas sin ninguna reacción.'], zone_week_cap: ['Proyectos de una zona por semana', 'Cuántos proyectos de la misma zona pueden llegar a un comprador en una semana.'], min_usage_before_next_batch: ['Parte de la última tanda que hay que trabajar', 'De 0 a 1. Con 0.3 la siguiente tanda se abre al trabajar el 30 %.'], min_days_between_batches: ['Días entre tandas', 'O la siguiente tanda se abre pasados estos días.'], top_reserved_score: ['Nota reservada a empresas con resultados', 'Los compradores con esta nota o más van solo a empresas que trabajan sus leads.'],
  } : {
    initial_batch: ['First batch size', 'Leads a company gets in its first batch.'], max_sends_per_lead_30d: ['Companies per lead every 30 days', 'How many companies may receive the same buyer in 30 days.'], rest_days_no_response: ['Rest days with no reaction', 'Days a buyer rests after two deliveries without any reaction.'], zone_week_cap: ['Projects of one zone per week', 'How many projects of the same zone may reach a buyer in a week.'], min_usage_before_next_batch: ['Share of the last batch to work first', 'From 0 to 1. With 0.3 the next batch opens after working 30 %.'], min_days_between_batches: ['Days between batches', 'Or the next batch opens after this many days.'], top_reserved_score: ['Score reserved for companies with results', 'Buyers with this score or more go only to companies that work their leads.'],
  };
  body.innerHTML = `<div class="card"><h2>${t('Drip rules', 'Reglas de reparto')}</h2><div class="lpx-set">${keys.map((k) => `<div><label class="f" for="set-${k}">${esc((LAB[k] || [k.replace(/_/g, ' ')])[0])}</label><p class="mut" style="margin:0 0 8px">${esc((LAB[k] || ['', ''])[1])}</p><div class="row"><input id="set-${k}" data-k="${k}" value="${esc(b.settings[k] ?? '')}" style="max-width:160px"><button class="btn sm" data-save="${k}">${t('Save', 'Guardar')}</button></div></div>`).join('')}</div><p id="sm" class="mut" style="margin-top:14px"></p></div>`;
  body.onclick = async (e) => {
    const s = e.target.closest('[data-save]'); if (!s) return;
    const k = s.dataset.save, v = body.querySelector(`input[data-k="${k}"]`).value.trim();
    try { await rpc('lp_admin_set_setting', { p_key: k, p_value: v }); $('#sm').innerHTML = `<span class="okmsg">${t('Saved', 'Guardado')}: ${esc((LAB[k] || [k])[0])} = ${esc(v)}</span>`; }
    catch (err) { $('#sm').innerHTML = `<span class="errmsg">${esc(err.message)}</span>`; }
  };
}

const VIEWS = { network, companies, leads, money, signals, alerts, settings };
function show() { body.onclick = null; guard(VIEWS[S.tab]); }

(async () => {
  document.documentElement.lang = ES ? 'es' : 'en';
  const lg = $('#lang'); if (lg) { lg.textContent = ES ? 'English' : 'Español'; lg.onclick = () => { localStorage.setItem('lp-lang', ES ? 'en' : 'es'); location.reload(); }; }
  const ttl = $('#ttl'); if (ttl) ttl.textContent = t('Admin console', 'Consola de admin');
  const oa = $('#oldadm'); if (oa) oa.textContent = t('Old admin', 'Admin antiguo');
  const cv = $('#cview'); if (cv) cv.textContent = t('Company view', 'Vista de empresa');
  document.title = t('Admin console', 'Consola de admin') + ' · LeadPool Club';
  const s = await needLogin('/ops/'); if (!s) return;
  $('#who').textContent = s.user.email;
  tabs(); show();
})();
