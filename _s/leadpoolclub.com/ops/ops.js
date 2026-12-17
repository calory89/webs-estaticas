// LeadPool Club admin console (/ops/). 5-dec-2026. Only admin emails (lp_is_admin) get data; everything else errors.
// 7-dec-2026: English and Spanish (button in the top bar, saved in localStorage lp-lang, shared with /my-leads/).
import { sb, $, esc, nf, dt, rpc, needLogin, table, csv, links } from '/lp-sb.js?v=2';

const ES = (localStorage.getItem('lp-lang') || navigator.language || 'en').slice(0, 2) === 'es';
const t = (en, es) => (ES ? es : en);
window.LP_LABELS = ES
  ? { wanted: 'pedidos', signals_14d: 'señales 14 días', last_signal: 'última señal', sent_30d: 'enviado 30 días', since: 'desde', missing: 'le falta', fmt: 'formato', rows: 'filas', vs_prev_month: 'frente al mes anterior', sold: 'vendida', days: 'días', age: 'antigüedad', company: 'empresa', suggested: 'sugerida', why: 'por qué', bounces: 'rebotes', complaints: 'quejas', unsubs: 'bajas', state: 'situación', comment: 'comentario', by: 'quién', action: 'acción', target: 'sobre', detail: 'detalle', month: 'mes', currency: 'moneda', network_sales: 'ventas de la red', volume: 'volumen', commission: 'comisión', shared_2pct: '2 % a quien compartió', health: 'salud', tags: 'etiquetas', card: 'ficha', companies: 'empresas', sends: 'envíos', lead: 'lead', name: 'empresa', status: 'estado', zones: 'zonas', delivered: 'entregados', used: 'trabajados', positive: 'positivos', sales: 'ventas', reply_rate: 'tasa de respuesta', webhook: 'webhook', org: 'empresa', at: 'fecha', n: 'leads', batch_id: 'tanda', kind: 'señal', weight: 'peso', leads: 'leads', pct_replied_after: '% responde después', pct_bought_after: '% compra después', metric: 'dato', value: 'valor', item: 'concepto', step: 'paso', full_name: 'nombre', country: 'país', language: 'idioma', score: 'nota', ready: 'a punto de comprar', zone: 'zona', email: 'email', phone: 'teléfono' }
  : { card: 'card', companies: 'companies', sends: 'sends', org: 'company', at: 'date', n: 'leads', batch_id: 'batch', pct_replied_after: '% replied after', pct_bought_after: '% bought after', full_name: 'name', ready: 'ready to buy' };

const S = { tab: 'today' };
const TABS = [['today', t('Today', 'Hoy')], ['network', t('Network', 'La red')], ['companies', t('Companies & batches', 'Empresas y tandas')], ['leads', t('Lead search', 'Buscar un lead')], ['money', t('Sales & commissions', 'Ventas y comisiones')], ['signals', t('Score & signals', 'Nota y señales')], ['alerts', t('Alerts', 'Avisos')], ['settings', t('Settings', 'Ajustes')], ['tasks', t('Team tasks', 'Tareas del equipo')], ['support', t('Support replies', 'Respuestas de soporte')], ['audit', t('Activity log', 'Registro')]];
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
const audit = (action, target, detail) => rpc('lp_admin_log', { p_action: action, p_target: String(target || ''), p_detail: detail || null }).catch(() => null);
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
  const [b, z, funnel, stats, sgc, sgd, sgz] = await Promise.all([rpc('lp_admin_batches'), rpc('lp_zone_stats'), rpc('lp_admin_funnel', { p_days: 30 }).catch(() => null), rpc('lp_admin_stats').catch(() => null), rpc('lp_admin_signal_counts').catch(() => null), rpc('lp_admin_signal_daily', { p_days: 14 }).catch(() => null), rpc('lp_admin_signal_zones', { p_days: 7 }).catch(() => null)]);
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
  body.innerHTML = `${sgc ? `<div class="card"><h2>${t('Buyers with signals in the network', 'Compradores con señales en la red')}</h2><div class="kpis">${kpi(t('Buyers with a signal today', 'Compradores con señal hoy'), nf(sgc.leads_today))}${kpi(t('Signals today', 'Señales hoy'), nf(sgc.signals_today))}${kpi(t('Buyers with a signal, 7 days', 'Compradores con señal, 7 días'), nf(sgc.leads_7d))}${kpi(t('Previous 7 days', '7 días anteriores'), nf(sgc.leads_prev7d))}</div>${sgd && sgd.length ? (() => { const mx = Math.max(1, ...sgd.map((x) => x.buyers)); return `<p style="margin:12px 0 4px"><b>${t('Buyers with a signal per day, 14 days', 'Compradores con señal por día, 14 días')}</b></p><div class="ops-mb" role="img" aria-label="${t('Buyers with a signal per day', 'Compradores con señal por día')}" style="max-width:520px;height:60px">${sgd.map((x) => `<span title="${esc(x.day)}: ${x.buyers} / ${x.signals}" style="height:${Math.max(2, Math.round(x.buyers / mx * 58))}px;background:${x.buyers ? '#0b6bd3' : '#dde6f1'}"></span>`).join('')}</div><p class="mut" style="font-size:12.5px;margin:4px 0 0">${esc(String(sgd[0].day).slice(5))} → ${esc(String(sgd[sgd.length - 1].day).slice(5))}</p>`; })() : ''}${sgz && sgz.length ? (() => { const mx = Math.max(1, ...sgz.map((x) => x.buyers)); return `<p style="margin:14px 0 6px"><b>${t('Buyers with a signal by zone, 7 days', 'Compradores con señal por zona, 7 días')}</b></p>${sgz.slice(0, 12).map((x) => `<div class="lpi-r" style="grid-template-columns:140px 1fr 70px"><span>${esc(cap(x.zone))}</span><span class="lpi-b"><i style="width:${Math.round(x.buyers / mx * 100)}%"></i></span><span>${nf(x.buyers)}</span></div>`).join('')}`; })() : ''}<p class="mut">${t('Counts only, no personal data. A signal is an open, click, search, reply, booked call or visit.', 'Solo recuentos, sin datos personales. Una señal es una apertura, clic, búsqueda, respuesta, llamada reservada o visita.')}</p></div>` : ''}<div class="kpis">${kpi(t('Buyers in the pool', 'Compradores en la red'), nf(pool.data && pool.data.total))}${kpi(t('Companies', 'Empresas'), nf(b.orgs.length))}${kpi(t('Leads delivered', 'Leads entregados'), nf(delivered))}${kpi(t('Delivered and used', 'Entregados y trabajados'), nf(used))}</div>
   <div class="lpx-two">${bars(((pool.data && pool.data.countries) || []).map((c) => [fl(c.country) + (CN[c.country] || c.country), c.n]), t('Buyers by country', 'Compradores por país'))}<div><div class="lp-map" data-lp-chart=""></div>${bars(zones.map(([zn, n]) => [cap(zn), n]), t('Buyers by zone, score 30 or more', 'Compradores por zona, nota 30 o más'))}</div></div>
   ${funnelHtml}
   <div class="card"><h2>${t('Network figures', 'Cifras de la red')}</h2>${stats ? table(Array.isArray(stats) ? stats : Object.entries(stats).map(([k, v]) => ({ metric: cap(String(k).replace(/_/g, ' ')), value: v }))) : '<p class="mut">-</p>'}</div>`;
  if (window.lpChartDraw) window.lpChartDraw((z && z.zones) || {});
}

async function companies() {
  const [b, NOTES, AL, ACTV, PEND, ZR] = await Promise.all([rpc('lp_admin_batches'), rpc('lp_admin_org_notes').catch(() => ({})), rpc('lp_admin_alerts').catch(() => []), rpc('lp_admin_org_activity', { p_days: 30 }).catch(() => ({})), rpc('lp_admin_pending_orgs').catch(() => []), rpc('lp_admin_zone_requests').catch(() => [])]);
  rpc('lp_admin_avoid_counts').then((x) => { S.avoid = x || {}; }).catch(() => { S.avoid = {}; });
  rpc('lp_admin_stale_by_org', { p_days: 14 }).then((x) => { S.stale = {}; (x || []).forEach((r) => { S.stale[r.org_id] = r; }); }).catch(() => { S.stale = {}; });
  S.b = b; S.notes = NOTES || {}; S.al = AL || []; S.act = ACTV || {};
  const hookBase = 'https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/lp-signal?hook=';
  const st = b.settings || {};
  const pend = (PEND || []).map((o2) => { const miss = []; if (!o2.website) miss.push(t('website', 'web')); if (!o2.project_url) miss.push(t('project page', 'página del proyecto')); if (!o2.project_location) miss.push(t('project location', 'ubicación')); if (!o2.has_phone) miss.push(t('phone', 'teléfono')); if (!o2.has_profile) miss.push(t('buyer profile', 'perfil de comprador')); if (!o2.agreements) miss.push(t('signed agreement', 'acuerdo firmado')); return { name: o2.name, status: o2.status, since: o2.created_at, missing: miss.length ? miss.join(', ') : t('nothing: ready to approve', 'nada: lista para aprobar') }; });
  const ZST = [['new', t('New', 'Nueva')], ['seen', t('Seen', 'Vista')], ['planned', t('Planned', 'Prevista')], ['done', t('Done', 'Hecha')]];
  const zrq = (ZR || []).length ? `<div class="card"><h2>${t('Zone requests from companies', 'Peticiones de zonas de las empresas')}</h2>${table(ZR.map((r) => ({ at: r.created_at, org: r.org, zone: r.zone, wanted: r.wanted, note: r.note || '', status: r.id + '|' + r.status })), ['at', 'org', 'zone', 'wanted', 'note', 'status'], { at: (v) => dt(v), status: (v) => { const [id, st] = String(v).split('|'); return `<select data-zr="${id}" aria-label="${t('Status', 'Estado')}">${ZST.map(([k, l]) => `<option value="${k}"${k === st ? ' selected' : ''}>${l}</option>`).join('')}</select>`; } })}</div>` : '';
  body.innerHTML = `${zrq}${pend.length ? `<div class="card"><h2>${t('Companies waiting', 'Empresas en espera')} (${pend.length})</h2>${table(pend, ['name', 'status', 'since', 'missing'], { since: (v) => dt(v) })}<p class="mut">${t('Approve them in the old admin when nothing is missing.', 'Apruébalas en el admin antiguo cuando no les falte nada.')}</p></div>` : ''}<div class="card"><h2>${t('Release a batch', 'Soltar una tanda')}</h2>
    <p class="mut">${t(`Never all at once: by default ${esc(st.initial_batch || 1000)} leads, more for companies that perform. A lead goes to at most ${esc(st.max_sends_per_lead_30d || 2)} companies in 30 days, never twice to the same zone in a week, and rests ${esc(st.rest_days_no_response || 60)} days after two deliveries with no reaction. EBC investors are never in the pool.`,
      `Nunca todos a la vez: por defecto ${esc(st.initial_batch || 1000)} leads, más para las empresas que rinden. Un lead va como mucho a ${esc(st.max_sends_per_lead_30d || 2)} empresas en 30 días, nunca dos veces a la misma zona en una semana, y descansa ${esc(st.rest_days_no_response || 60)} días tras dos entregas sin reacción. Los inversores de EBC nunca están en la red.`)}</p>
    <div class="row"><select id="org" style="max-width:320px" aria-label="${t('Company', 'Empresa')}">${b.orgs.map((o) => `<option value="${o.id}">${esc(o.name)} (${esc(o.status)})</option>`).join('')}</select>
    <input id="n" type="number" min="1" max="5000" placeholder="${t('Auto size', 'Tamaño automático')}" style="max-width:170px" aria-label="${t('Batch size', 'Tamaño de la tanda')}">
    <label class="row mut" style="gap:6px"><input type="checkbox" id="force" style="width:auto"> ${t('Force (skip the "last batch used" rule)', 'Forzar (saltar la regla de "última tanda trabajada")')}</label>
    <button class="btn acc" id="rel">${t('Release', 'Soltar tanda')}</button></div><p id="relmsg" style="margin-top:10px"></p></div>
    <div class="card"><h2 style="display:flex;justify-content:space-between;gap:10px;align-items:center">${t('Companies', 'Empresas')}${b.orgs.length > 1 ? `<button class="btn sm" type="button" id="cmpo">${t('Compare two', 'Comparar dos')}</button>` : ''}</h2>${table(b.orgs.map((o, i) => ({ name: o.name, status: o.status, zones: (o.zones || []).join(', '), delivered: o.perf.delivered, used: o.perf.used, positive: o.perf.positive, sales: o.perf.sales, reply_rate: o.perf.reply_rate, health: i, tags: ((S.notes[o.id] || {}).tags || []).join(', '), webhook: o.hook, card: i })), null,
      { health: (i) => { const h = health(b.orgs[i]); return `<span class="pill ${h.k}" title="${esc(h.why.join('. '))}">${esc(h.l)}</span>`; }, tags: (v) => v ? esc(v) : '<span class="mut">-</span>', card: (i) => `<button class="btn sm blue" data-card="${i}">${t('Open', 'Abrir')}</button>`, webhook: (h) => h ? `<button class="btn sm" data-copy="${esc(hookBase + h)}">${t('Copy webhook URL', 'Copiar URL del webhook')}</button>` : '-' })}
      <p class="mut">${t('Webhook: the company pastes it in Brevo (Transactional + Marketing webhooks: opened, click, unsubscribed, hard bounce, spam). Opens, clicks and unsubscribes then feed the score.', 'Webhook: la empresa lo pega en Brevo (webhooks de transaccional y marketing: abierto, clic, baja, rebote duro, spam). Así las aperturas, clics y bajas alimentan la nota.')}</p></div>
    <div class="card"><h2>${t('Suggested next batch for every company', 'Próxima tanda sugerida para cada empresa')}</h2>${table(b.orgs.map((o2) => { const [n2, w2] = suggest(o2, st); return { name: o2.name, status: o2.status, health: health(o2).l, suggested: n2 ? n2 : t('wait', 'esperar'), why: w2 }; }), ['name', 'status', 'health', 'suggested', 'why'])}<p class="mut">${t('Only suggestions. You release each batch above.', 'Solo sugerencias. Cada tanda se suelta arriba.')}</p></div>
    <div class="card"><h2>${t('Batches', 'Tandas')}</h2>${table(b.batches, ['org', 'at', 'n', 'used', 'batch_id'], { batch_id: (id) => `<button class="btn sm" data-exp="${id}">${t('Download CSV', 'Descargar CSV')}</button>` })}</div>`;
  $('#rel').onclick = async () => {
    $('#rel').disabled = true; $('#relmsg').textContent = t('Releasing…', 'Soltando…');
    try {
      const n = Number($('#n').value) || null;
      const r = await rpc('lp_release_batch', { p_org: $('#org').value, p_n: n, p_force: $('#force').checked });
      audit('release_batch', $('#org').selectedOptions[0] ? $('#org').selectedOptions[0].textContent : $('#org').value, { asked: n, force: $('#force').checked, released: r.released || 0, reason: r.reason || null });
      $('#relmsg').innerHTML = r.released ? `<span class="okmsg">${nf(r.released)} ${t('leads released (zones', 'leads soltados (zonas')} ${esc((r.zones || []).join(', '))}).</span> <button class="btn sm" data-exp="${r.batch_id}">${t('Download CSV', 'Descargar CSV')}</button>` : `<span class="errmsg">${t('Nothing released', 'No se soltó nada')}: ${esc(r.reason || t('no matching leads', 'no hay leads que encajen'))}</span>`;
    } catch (e) { $('#relmsg').innerHTML = `<span class="errmsg">${esc(e.message)}</span>`; }
    $('#rel').disabled = false;
  };
}
// tanda 21 (14-dic-2026): company card with health, suggested next batch, funnel, batches, internal notes and tags (lp_org_notes, admins only)
function health(o) {
  const p = o.perf || {}, why = []; let r = 0;
  const wr = p.delivered ? p.used / p.delivered : null;
  if (wr !== null && wr < 0.1) { r += 40; why.push(t('Worked less than 10 % of its leads', 'Trabajó menos del 10 % de sus leads')); }
  if (p.used > 50 && Number(p.reply_rate || 0) < 1) { r += 25; why.push(t('Under 1 % replies', 'Menos de un 1 % de respuestas')); }
  if (!o.hook) { r += 15; why.push(t('Brevo webhook not connected', 'Webhook de Brevo sin conectar')); }
  if ((S.al || []).some((a) => (a.org || a.name) === o.name)) { r += 20; why.push(t('Unsubscribes, bounces or complaints in 14 days', 'Bajas, rebotes o quejas en 14 días')); }
  if (!p.delivered) why.push(t('No leads delivered yet', 'Aún sin leads entregados'));
  if (p.sales > 0) why.push(t('Has sales from the network', 'Tiene ventas de la red'));
  const k = r >= 50 ? 'r' : r >= 20 ? 'o' : 'g';
  return { r, k, why, l: r >= 50 ? t('At risk', 'En riesgo') : r >= 20 ? t('Watch', 'Vigilar') : t('Healthy', 'Bien') };
}
function suggest(o, st) {
  const p = o.perf || {}, base = Number(st.initial_batch) || 1000, last = (S.b.batches || []).find((x) => x.org === o.name);
  if (!p.delivered) return [base, t('First batch: the default size.', 'Primera tanda: el tamaño por defecto.')];
  const wr = p.used / p.delivered;
  if (wr < 0.1) return [0, t('Wait: it has worked less than 10 % of its leads.', 'Esperar: ha trabajado menos del 10 % de sus leads.')];
  if (wr >= 0.3 && Number(p.reply_rate || 0) >= 2) return [Math.round(((last && last.n) || base) * 1.2 / 50) * 50, t('20 % more than the last batch: it works its leads and gets replies.', 'Un 20 % más que la última tanda: trabaja sus leads y recibe respuestas.')];
  return [(last && last.n) || base, t('Same size as the last batch.', 'El mismo tamaño que la última tanda.')];
}
function orgCard(i) {
  const o = S.b.orgs[i], p = o.perf || {}, h = health(o), [sz, szw] = suggest(o, S.b.settings || {}), n = S.notes[o.id] || {};
  const steps = [[t('Delivered', 'Entregados'), p.delivered], [t('Worked', 'Trabajados'), p.used], [t('Positive', 'Positivos'), p.positive], [t('Sales', 'Ventas'), p.sales]];
  const bt = (S.b.batches || []).filter((x) => x.org === o.name);
  const d = document.createElement('dialog'); d.className = 'lpx-dlg ops-card';
  d.innerHTML = `<form method="dialog"><h3>${esc(o.name)}</h3><p class="mut" style="margin:0 0 10px">${esc(o.status)} · ${esc((o.zones || []).join(', ') || '-')}</p>
    <p><span class="pill ${h.k}">${esc(h.l)}</span> ${h.why.length ? esc(h.why.join('. ')) + '.' : ''}</p>${(S.avoid || {})[o.id] ? `<p class="mut">${t('Leads marked "do not send to this company": ', 'Leads con marca "no enviar a esta empresa": ')}<b>${nf(S.avoid[o.id])}</b> (${t('suggestion only', 'solo sugerencia')})</p>` : ''}<div id="oad" class="ops-oad"></div><p id="oco" class="mut"></p><p id="omc" class="mut"></p><p id="orx" class="mut"></p><div id="otl"></div>${(() => { const st = (S.stale || {})[o.id]; return st ? `<p class="ops-stl">${t('Leads untouched for more than 14 days', 'Leads sin tocar más de 14 días')}: <b>${nf(st.stale)}</b> ${t('of', 'de')} ${nf(st.total)} <button type="button" class="btn sm" data-cs>${t('Copy a friendly reminder', 'Copiar aviso amable')}</button></p>` : ''; })()}
    <div class="ops-fn">${steps.map(([l, v], j) => `<div><b>${nf(v || 0)}</b><span>${l}</span>${j && steps[j - 1][1] ? `<em>${Math.round((v || 0) / steps[j - 1][1] * 1000) / 10} %</em>` : ''}</div>`).join('')}</div>
    ${(() => { const a = (S.act || {})[o.id]; return `<p>${t('Logged by the company in 30 days', 'Registrado por la empresa en 30 días')}: <b>${nf((a && a.call) || 0)}</b> ${t('calls', 'llamadas')}, <b>${nf((a && a.visit) || 0)}</b> ${t('visits', 'visitas')}, <b>${nf((a && a.meeting) || 0)}</b> ${t('video calls', 'videollamadas')}${a && a.last ? ' · ' + t('last', 'última') + ' ' + dt(a.last) + ' (' + (() => { const n = Math.floor((Date.now() - Date.parse(a.last)) / 864e5); return n < 1 ? t('today', 'hoy') : n === 1 ? t('1 day ago', 'hace 1 día') : t(n + ' days ago', 'hace ' + n + ' días'); })() + ')' : ' · ' + t('nothing logged in 30 days', 'nada registrado en 30 días')}</p>`; })()}
    <p><b>${t('Suggested next batch', 'Próxima tanda sugerida')}: ${sz ? nf(sz) + ' leads' : t('none for now', 'ninguna por ahora')}</b><br><span class="mut">${esc(szw)} ${t('Only a suggestion: you release batches in Companies & batches.', 'Solo es una sugerencia: las tandas se sueltan en Empresas y tandas.')}</span></p>
    ${(() => { const a = (S.al || []).find((x) => x.org === o.name); return a ? `<p>${t('Last 14 days', 'Últimos 14 días')}: <b>${nf(a.complaints)}</b> ${t('complaints', 'quejas')}, <b>${nf(a.bounces)}</b> ${t('bounces', 'rebotes')}, <b>${nf(a.unsubs)}</b> ${t('unsubscribes', 'bajas')} ${t('of', 'de')} ${nf(a.delivered_14d)} ${t('delivered', 'entregados')}.</p>` : ''; })()}
    ${bt.length ? `<p class="mut" style="margin:0">${t('Batches', 'Tandas')}: ${bt.slice(0, 6).map((x) => `${dt(x.at)} (${nf(x.n)}, ${nf(x.used)} ${t('worked', 'trabajados')})`).join(' · ')}</p>` : ''}
    <p><button type="button" class="btn sm" id="ofull">${t('Full page to print', 'Página completa para imprimir')}</button> <button type="button" class="btn sm" id="acl">${t('Copy access link for the company', 'Copiar enlace de acceso para la empresa')}</button> <span class="mut">${t('To paste in your own email or WhatsApp. Nothing is sent from here.', 'Para pegarlo en tu propio email o WhatsApp. Desde aquí no se envía nada.')}</span></p>
    <label class="f">${t('Internal note (only admins see it)', 'Nota interna (solo la ven los admins)')}<textarea name="n" rows="4" maxlength="4000"></textarea></label>
    <label class="f">${t('Tags, separated by commas (pilot, large, at risk...)', 'Etiquetas separadas por comas (piloto, grande, en riesgo...)')}<input name="g" maxlength="200"></label>
    ${n.at ? `<p class="mut" style="margin:6px 0 0">${t('Last edit', 'Última edición')}: ${dt(n.at)} ${esc(n.by || '')}</p>` : ''}
    <div class="lpx-df"><button type="button" class="btn" data-x="1">${t('Close', 'Cerrar')}</button><button type="submit" class="btn blue">${t('Save note', 'Guardar nota')}</button></div></form>`;
  document.body.appendChild(d); d.querySelector('[name=n]').value = n.note || ''; d.querySelector('#ofull').onclick = () => orgPage(o, h, sz, szw, n, steps, bt); d.querySelector('#acl').onclick = (e) => { navigator.clipboard && navigator.clipboard.writeText('https://leadpoolclub.com/auth?mode=login&next=%2Fmy-leads%2F'); e.target.textContent = t('Copied', 'Copiado'); }; d.querySelector('[name=g]').value = (n.tags || []).join(', ');
  const cs = d.querySelector('[data-cs]'); if (cs) cs.onclick = () => { const st = S.stale[o.id]; const tx = ES
    ? `Hola, equipo de ${o.name}:\n\nOs escribimos de LeadPool Club. En vuestro panel hay ${st.stale} leads que recibisteis hace más de 14 días y que siguen en "Nuevo", sin llamada ni visita registrada.\n\nSi ya los habéis contactado, basta con cambiar su estado en Mis leads: así la red sabe qué compradores siguen libres y vuestra próxima tanda llega antes. Si no habéis podido, el botón "Siguiente lead sin tocar" os lleva de uno en uno.\n\nCualquier duda, aquí estamos.\n\nUn saludo,\nLeadPool Club`
    : `Hi ${o.name} team,\n\nThis is LeadPool Club. Your panel has ${st.stale} leads you got more than 14 days ago that are still "New", with no call or visit logged.\n\nIf you already contacted them, just change their status in My leads: the network then knows which buyers are still free and your next batch comes sooner. If you have not had the time, the "Next untouched lead" button takes you through them one by one.\n\nAny question, we are here.\n\nBest,\nLeadPool Club`;
    navigator.clipboard.writeText(tx).then(() => { cs.textContent = t('Copied. Send it yourself if you want.', 'Copiado. Envíalo tú si quieres.'); audit('copy_stale_reminder', o.name, { stale: st.stale }); }, () => { cs.textContent = t('Could not copy', 'No se pudo copiar'); }); };
  rpc('lp_admin_org_reaction', { p_org: o.id, p_days: 7 }).then((x) => { const el = d.querySelector('#orx'); if (!el || !x) return; el.innerHTML = x.hot ? `${t('Hot leads (signal in 7 days) with activity logged after the signal', 'Leads calientes (señal en 7 días) con actividad registrada después de la señal')}: <b>${nf(x.reacted)} ${t('of', 'de')} ${nf(x.hot)}</b>${x.median_hours != null ? ` · ${t('median time to react', 'tiempo de reacción (mediana)')}: <b>${x.median_hours} h</b>` : ''}${x.hot - x.reacted > 0 ? ` <button type="button" class="btn sm" data-hr>${t('Copy a friendly reminder', 'Copiar aviso amable')}</button>` : ''}` : t('No hot leads in 7 days.', 'Ningún lead caliente en 7 días.');
    const hb = el.querySelector('[data-hr]'); if (hb) hb.onclick = () => { const n = x.hot - x.reacted; const tx = ES
      ? `Hola, equipo de ${o.name}:\n\nOs escribimos de LeadPool Club. En los últimos 7 días, ${n} de vuestros leads han mostrado interés (abrieron, hicieron clic o respondieron) y todavía no tienen llamada ni mensaje registrado después.\n\nLos tenéis en Mis leads, pestaña Calientes ahora, con el botón "Abrir y llamar". El interés se enfría en pocos días, así que una llamada corta hoy suele ser lo que más ayuda.\n\nCualquier duda, aquí estamos.\n\nUn saludo,\nLeadPool Club`
      : `Hi ${o.name} team,\n\nThis is LeadPool Club. In the last 7 days, ${n} of your leads showed interest (opened, clicked or replied) and still have no call or message logged after that.\n\nYou will find them in My leads, Hot now tab, with the "Open and call" button. Interest fades within days, so a short call today usually helps most.\n\nAny question, we are here.\n\nBest,\nLeadPool Club`;
      navigator.clipboard.writeText(tx).then(() => { hb.textContent = t('Copied. Send it yourself if you want.', 'Copiado. Envíalo tú si quieres.'); audit('copy_hot_reminder', o.name, { waiting: n }); }, () => { hb.textContent = t('Could not copy', 'No se pudo copiar'); }); }; }).catch(() => {});
  rpc('lp_admin_org_top_leads', { p_org: o.id, p_days: 14 }).then((L) => { const el = d.querySelector('#otl'); if (!el || !L || !L.length) return; el.innerHTML = `<p style="margin:10px 0 4px"><b>${t('Leads with most activity, 14 days', 'Leads con más actividad, 14 días')}</b></p>` + table(L.map((x) => ({ [t('Lead', 'Lead')]: x.full_name || '-', country: x.country || '-', [t('Activities', 'Actividades')]: x.n, [t('Calls', 'Llamadas')]: x.calls, [t('Visits', 'Visitas')]: x.visits, at: x.last }))); }).catch(() => {});
  rpc('lp_admin_msg_counts_org', { p_org: o.id, p_days: 14 }).then((m) => { const el = d.querySelector('#omc'); if (!el || !m) return; const s = m.email_sent + m.wa_sent; el.innerHTML = s ? `${t('Messages logged, 14 days', 'Mensajes registrados, 14 días')}: <b>${nf(m.email_sent)}</b> ${t('emails', 'emails')} (${nf(m.email_replied)} ${t('replied', 'respondidos')}), <b>${nf(m.wa_sent)}</b> WhatsApp (${nf(m.wa_replied)} ${t('replied', 'respondidos')})` : t('No emails or WhatsApps logged in 14 days.', 'Ningún email ni WhatsApp registrado en 14 días.'); }).catch(() => {});
  rpc('lp_admin_call_outcomes_org', { p_org: o.id, p_days: 14 }).then((c) => { const el = d.querySelector('#oco'); if (!el || !c) return; const tot = Object.values(c).reduce((a, b) => a + b, 0), un = (c.no_answer || 0) + (c.voicemail || 0); el.innerHTML = tot ? `${t('Call answer rate, 14 days', 'Tasa de contestación de sus llamadas, 14 días')}: <b>${Math.round((tot - un) / tot * 100)} %</b> (${nf(tot - un)} ${t('of', 'de')} ${nf(tot)})` : t('No calls logged in 14 days.', 'Ninguna llamada registrada en 14 días.'); }).catch(() => {});
  rpc('lp_admin_org_activity_daily', { p_org: o.id, p_days: 14 }).then((a) => { const el = d.querySelector('#oad'); if (!el || !a || !a.length) return; const mx = Math.max(1, ...a.map((r) => r.call + r.visit)), c = a.reduce((x, r) => x + r.call, 0), v = a.reduce((x, r) => x + r.visit, 0);
    el.innerHTML = `<p style="margin:0 0 4px"><b>${t('Calls and visits, 14 days', 'Llamadas y visitas, 14 días')}</b>: ${nf(c)} ${t('calls', 'llamadas')}, ${nf(v)} ${t('visits', 'visitas')}</p><div class="ops-mb" role="img" aria-label="${t('Daily calls and visits', 'Llamadas y visitas por día')}">${a.map((r) => `<span title="${esc(r.day)}: ${r.call} / ${r.visit}" style="height:${Math.max(2, Math.round((r.call + r.visit) / mx * 40))}px;background:${r.visit ? 'linear-gradient(#c2521a ' + Math.round(r.visit / Math.max(r.call + r.visit, 1) * 100) + '%,#0b6bd3 0)' : r.call ? '#0b6bd3' : '#dde6f1'}"></span>`).join('')}</div>${c + v ? '' : `<p class="mut" style="margin:4px 0 0">${t('Nothing logged in 14 days.', 'Nada registrado en 14 días.')}</p>`}`; }).catch(() => {});
  d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('close', () => d.remove()); d.addEventListener('click', (e) => { if (e.target === d) d.close(); });
  d.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault(); const note = d.querySelector('[name=n]').value.trim(), tags = d.querySelector('[name=g]').value.split(',').map((x) => x.trim()).filter(Boolean).slice(0, 10);
    try { await rpc('lp_admin_set_org_note', { p_org: o.id, p_note: note, p_tags: tags.length ? tags : null }); audit('company_note', o.name, { tags }); S.notes[o.id] = { note, tags, at: new Date().toISOString() }; d.close(); show(); }
    catch (err) { alert(err.message); }
  });
  d.showModal ? d.showModal() : d.setAttribute('open', '');
}
body.addEventListener('change', async (e) => { const z = e.target.closest('[data-zr]'); if (!z) return; try { await rpc('lp_admin_zone_request_status', { p_id: Number(z.dataset.zr), p_status: z.value }); audit('zone_request_status', z.dataset.zr, { status: z.value }); z.style.outline = '2px solid #13805a'; } catch (err) { alert(err.message); } });
body.addEventListener('click', (e) => { const c = e.target.closest('[data-card]'); if (c && S.b) orgCard(+c.dataset.card); if (e.target.closest('#cmpo')) compareOrgs(); });
body.addEventListener('click', async (e) => {
  const c = e.target.closest('[data-copy]');
  if (c) { navigator.clipboard.writeText(c.dataset.copy); c.textContent = t('Copied', 'Copiado'); return; }
  const x = e.target.closest('[data-exp]');
  if (x) {
    x.disabled = true;
    try { const rows = await rpc('lp_admin_batch_export', { p_batch: x.dataset.exp }); audit('export_batch', x.dataset.exp, { rows: rows.length }); csv(rows.map((r) => ({ ...r, interests: JSON.stringify(r.interests) })), 'leadpool-batch-' + x.dataset.exp.slice(0, 8) + '.csv'); }
    catch (err) { alert(err.message); }
    x.disabled = false;
  }
});

async function leads() {
  body.innerHTML = `<div class="card"><h2>${t('Find a lead', 'Buscar un lead')}</h2><div class="row"><input id="q" placeholder="${t('Email or name', 'Email o nombre')}" aria-label="${t('Email or name', 'Email o nombre')}" style="max-width:420px"><button class="btn blue" id="go">${t('Search', 'Buscar')}</button></div><div id="res" style="margin-top:14px"></div></div><div class="card" id="lnl"><h2>${t('Leads with an internal note or a do-not-send mark', 'Leads con nota interna o marca de no enviar')}</h2><p class="mut">${t('Loading…', 'Cargando…')}</p></div>`;
  rpc('lp_admin_lead_notes_list', { p_limit: 200 }).then((L) => { const el = $('#lnl'); if (!el) return; L = L || []; el.innerHTML = `<h2>${t('Leads with an internal note or a do-not-send mark', 'Leads con nota interna o marca de no enviar')} (${nf(L.length)})</h2>` + (L.length ? table(L.map((x) => ({ [t('Lead', 'Lead')]: x.full_name || '-', email: x.email || '-', country: x.country || '-', [t('Internal note', 'Nota interna')]: x.note || '', [t('Do not send to', 'No enviar a')]: (x.avoid || []).join(', '), [t('Updated', 'Actualizada')]: x.updated_at ? new Date(x.updated_at).toLocaleString() : '-', [t('By', 'Por')]: x.updated_by || '' }))) + `<p class="mut">${t('Only admins see this list. The marks are suggestions and do not change the delivery.', 'Solo los admins ven esta lista. Las marcas son sugerencias y no cambian el reparto.')}</p>` : `<p class="mut">${t('No notes yet. Search a lead above to add one.', 'Aún no hay notas. Busca un lead arriba para añadir una.')}</p>`); }).catch(() => { const el = $('#lnl'); if (el) el.remove(); });
  const go = async () => {
    const v = $('#q').value.trim(); if (v.length < 3) return;
    $('#res').innerHTML = `<p class="mut">${t('Searching…', 'Buscando…')}</p>`;
    try {
      const r = await rpc('lp_admin_lead_search', { p_q: v }); audit('lead_search', v.includes('@') ? v.replace(/^(.).*(@.*)$/, '$1***$2') : v.slice(0, 2) + '***', { results: r.length });
      $('#res').innerHTML = r.length ? r.map((p) => `<div class="card"><h2>${esc(p.full_name || p.email)}</h2>
        <p>${esc(p.email)} · ${esc(p.country || '-')} · ${esc(p.language || '-')} · ${t('source', 'origen')} ${esc(p.source)} ${p.opted_out ? `<span class="pill r">${t('opted out', 'baja')}</span>` : ''} ${p.archived_reason ? '<span class="pill o">' + esc(p.archived_reason) + '</span>' : ''}</p>
        <p>${t('Score', 'Nota')} <b>${p.intent_score}</b> · ${t('ready to buy', 'a punto de comprar')} <b>${p.ready_score}</b> · ${t('zones', 'zonas')} ${Object.entries(p.interests || {}).map(([zn, s]) => `<span class="pill">${esc(zn)} ${s}</span>`).join(' ')}</p>
        <div class="ops-ln" data-id="${esc(p.id)}"></div><div class="ops-la" data-id="${esc(p.id)}"></div>${(() => { const os = [...new Set((p.deliveries || []).map((d) => d.org).filter(Boolean))]; return os.length ? `<p class="row" style="margin-top:10px"><span class="mut">${t('Delivered to', 'Entregado a')}:</span> ${os.map((n) => `<button type="button" class="btn sm" data-goorg="${esc(n)}">${t('Open', 'Abrir')} ${esc(n)}</button>`).join(' ')}</p>` : ''; })()}${hist(p)}        <details><summary>${t('Tables', 'Tablas')}</summary><h2 style="margin-top:12px">${t('Delivered to', 'Entregado a')}</h2>${table(p.deliveries || [])}
        <h2 style="margin-top:12px">${t('Signals', 'Señales')}</h2>${table(p.signals || [])}</details></div>`).join('') : `<p class="mut">${t('No lead found.', 'No se encontró ningún lead.')}</p>`;
      if (r.length) { leadNotes(r); rpc('lp_admin_lead_activity', { p_ids: r.map((p) => p.id) }).then((A) => { document.querySelectorAll('.ops-la').forEach((el) => { const L = (A || {})[el.dataset.id] || []; el.innerHTML = `<h2 style="margin-top:12px">${t('Activity logged by companies', 'Actividad registrada por las empresas')}</h2>` + (L.length ? table(L.slice(0, 50).map((a) => ({ org: a.org || '-', [t('What', 'Qué')]: ({ call: t('Call', 'Llamada'), visit: t('Visit', 'Visita'), meeting: t('Video call', 'Videollamada'), whatsapp: 'WhatsApp', email: 'Email' })[a.kind] || a.kind, [t('Result', 'Resultado')]: ({ answered: t('Answered', 'Contestó'), no_answer: t('No answer', 'No contestó'), voicemail: t('Voicemail', 'Buzón de voz'), call_back: t('Call back later', 'Volver a llamar'), interested: t('Interested', 'Interesado'), not_interested: t('Not interested', 'No le interesa'), booked: t('Booked', 'Reservada'), done: t('Done', 'Hecha'), no_show: t('Did not come', 'No vino'), offer: t('Offer sent', 'Oferta enviada'), next_step: t('Next step agreed', 'Siguiente paso acordado'), sent: t('Sent', 'Enviado'), replied: t('Replied', 'Respondió') })[a.outcome] || a.outcome || '-', at: a.at }))) : `<p class="mut">${t('No calls, visits or messages logged for this lead.', 'Ninguna llamada, visita ni mensaje registrado para este lead.')}</p>`); }); }).catch(() => {}); }
    } catch (e) { $('#res').innerHTML = `<p class="errmsg">${esc(e.message)}</p>`; }
  };
  $('#res').addEventListener('click', (e) => { const b = e.target.closest('[data-goorg]'); if (b) openOrgByName(b.dataset.goorg); });
  $('#go').onclick = go; $('#q').onkeydown = (e) => { if (e.key === 'Enter') go(); };
}

async function money() {
  const [sales, rev, q] = await Promise.all([rpc('lp_admin_sales').catch(() => []), rpc('lp_admin_revenue').catch(() => null), rpc('lp_billing_queue').catch(() => [])]);
  const arr = (x) => (Array.isArray(x) ? x : x ? [x] : []);
  body.innerHTML = `<div class="card"><h2>${t('Revenue', 'Ingresos')}</h2>${rev ? table(Array.isArray(rev) ? rev : Object.entries(rev).map(([k, v]) => ({ item: cap(String(k).replace(/_/g, ' ')), value: v }))) : '<p class="mut">-</p>'}</div>
    <div class="card"><h2>${t('Commissions to collect', 'Comisiones por cobrar')}</h2>${table(arr(q))}<p class="mut">${t('Reminders go out automatically (lp-billing, every hour).', 'Los recordatorios salen solos (lp-billing, cada hora).')}</p></div>
    <div class="card"><h2>${t('Commissions by month', 'Comisiones por mes')}</h2>${table(withDelta(byMonth(arr(sales))))}<p class="row"><button class="btn" id="mcsv" type="button">${t('Download for the accountant (CSV)', 'Descargar para el contable (CSV)')}</button></p><p class="mut">${t('Network sales only pay commission. Rate from each sale, 5 % if empty. Cancelled sales are left out.', 'Solo las ventas de la red pagan comisión. Tasa de cada venta, 5 % si está vacía. Las ventas canceladas quedan fuera.')}</p></div>
    <div class="card"><h2>${t('Commissions waiting to be paid, by age', 'Comisiones pendientes de cobro, por antigüedad')}</h2>${(() => { const now = Date.now(), A = arr(sales).filter((x) => x.from_network && !/paid|cancel/i.test(x.status || '')).map((x) => { const rate = x.commission_rate == null ? 0.05 : Number(x.commission_rate) > 1 ? Number(x.commission_rate) / 100 : Number(x.commission_rate); const days = Math.floor((now - Date.parse(x.sold_at || x.created_at)) / 864e5); return { company: x.company, sold: x.sold_at || String(x.created_at).slice(0, 10), commission: Math.round(Number(x.price || 0) * rate) + ' ' + (x.currency || 'EUR'), days, age: days > 60 ? t('over 60 days', 'más de 60 días') : days > 30 ? t('31 to 60 days', '31 a 60 días') : t('up to 30 days', 'hasta 30 días') }; }).sort((a, b2) => b2.days - a.days); return A.length ? table(A, ['company', 'sold', 'commission', 'days', 'age']) : `<p class="mut">${t('Nothing pending.', 'Nada pendiente.')}</p>`; })()}</div>
    <div class="card"><h2>${t('Sales', 'Ventas')}</h2>${table(arr(sales))}</div>`;
  $('#mcsv').onclick = () => { const m = byMonth(arr(sales)); if (!m.length) return; csv(m, 'leadpool-commissions-by-month-' + new Date().toISOString().slice(0, 10) + '.csv'); audit('export_commissions', 'by_month', { months: m.length }); };
}
async function leadNotes(r) {
  const [N, b] = await Promise.all([rpc('lp_admin_lead_notes_get', { p_ids: r.map((p) => p.id) }).catch(() => null), S.b ? Promise.resolve(S.b) : rpc('lp_admin_batches').catch(() => null)]);
  if (b) S.b = b; const orgs = (b && b.orgs) || [];
  document.querySelectorAll('.ops-ln').forEach((el) => {
    const id = el.dataset.id, n = (N || {})[id] || {}, av = n.avoid || [];
    el.innerHTML = `<div class="ops-lnb"><h3>${t('Internal note (admins only)', 'Nota interna (solo admins)')}</h3>
      <textarea rows="2" maxlength="2000" aria-label="${t('Internal note', 'Nota interna')}" placeholder="${t('Only admins see this. The company never sees it.', 'Solo la ven los admins. La empresa nunca la ve.')}">${esc(n.note || '')}</textarea>
      ${orgs.length ? `<fieldset><legend>${t('Suggest not sending to these companies', 'Sugerir no enviar a estas empresas')}</legend>${orgs.map((o) => `<label><input type="checkbox" value="${esc(o.id)}"${av.includes(o.id) ? ' checked' : ''}> ${esc(o.name)}</label>`).join('')}</fieldset>` : ''}
      <p class="row"><button class="btn sm blue" type="button">${t('Save note', 'Guardar nota')}</button><span class="mut">${n.at ? t('Saved ', 'Guardada ') + esc(new Date(n.at).toLocaleString()) + (n.by ? ' · ' + esc(n.by) : '') : ''}</span></p>
      <p class="mut" style="font-size:12.5px">${t('The mark is a suggestion: it is saved but does not change the delivery yet.', 'La marca es una sugerencia: se guarda pero todavía no cambia el reparto.')}</p></div>`;
    el.querySelector('button').onclick = async () => {
      const note = el.querySelector('textarea').value.trim(), avoid = [...el.querySelectorAll('input:checked')].map((x) => x.value);
      try { await rpc('lp_admin_lead_note_set', { p_pool: id, p_note: note || null, p_avoid: avoid.length ? avoid : null }); audit('lead_note', id.slice(0, 8), { avoid: avoid.length }); el.querySelector('.mut').textContent = t('Saved now', 'Guardada ahora'); }
      catch (e) { el.querySelector('.mut').textContent = e.message; }
    };
  });
}
function openOrgByName(name) {
  S.tab = 'companies'; tabs(); show(); let n = 0;
  const w = setInterval(() => { n++; const i = S.b && S.b.orgs ? S.b.orgs.findIndex((o) => o.name === name) : -1; if (i >= 0 && body.querySelector('[data-card]')) { clearInterval(w); orgCard(i); } else if (n > 40) { clearInterval(w); } }, 200);
}
function withDelta(m) { return m.map((r, i) => { const prev = m.find((x, j) => j > i && x.currency === r.currency); return { ...r, vs_prev_month: prev ? (r.commission - prev.commission >= 0 ? '+' : '') + nf(r.commission - prev.commission) : '-' }; }); }
function byMonth(sales) {
  const g = {};
  sales.filter((x) => !/cancel/i.test(x.status || '')).forEach((x) => { const mo = String(x.sold_at || x.created_at || '').slice(0, 7) || '-', cur = x.currency || 'EUR', k = mo + ' ' + cur;
    const r = g[k] || (g[k] = { month: mo, currency: cur, sales: 0, network_sales: 0, volume: 0, commission: 0, shared_2pct: 0 });
    const price = Number(x.price || 0), rate = x.commission_rate == null ? 0.05 : Number(x.commission_rate) > 1 ? Number(x.commission_rate) / 100 : Number(x.commission_rate);
    r.sales++; r.volume += price; if (x.from_network) { r.network_sales++; r.commission += Math.round(price * rate); if (x.shared_by_org) r.shared_2pct += Math.round(price * 0.02); } });
  return Object.values(g).sort((a, b) => b.month.localeCompare(a.month));
}
function hist(p) {
  const ev = [];
  (p.deliveries || []).forEach((d) => ev.push([d.at, t('Delivered to ', 'Entregado a ') + (d.org || '-'), d.status ? t('status: ', 'estado: ') + d.status : '', 0]));
  (p.signals || []).forEach((x) => ev.push([x.at, x.kind, (x.zone || '') + (x.w != null ? ' · ' + t('weight ', 'peso ') + x.w : ''), 1]));
  if (!ev.length) return `<p class="mut">${t('No history yet.', 'Aún sin historial.')}</p>`;
  ev.sort((a, b) => String(b[0]).localeCompare(String(a[0])));
  return `<h2 style="margin-top:12px">${t('History', 'Historial')}</h2><ul class="lpx-tln">${ev.slice(0, 40).map((e) => `<li class="${e[3] ? '' : 'h'}">${esc(e[1])}${e[2] ? ' <span class="mut">' + esc(e[2]) + '</span>' : ''}<small>${e[0] ? esc(new Date(e[0]).toLocaleString()) : '-'}</small></li>`).join('')}</ul>`;
}

async function signals() {
  const [r, rec, hot] = await Promise.all([rpc('lp_admin_signal_report'), rpc('lp_admin_recent_signals', { p_limit: 150 }).catch(() => []), rpc('lp_admin_hot_leads', { p_limit: 50 }).catch(() => [])]);
  body.innerHTML = `<div class="card"><h2>${t('How the score learns', 'Cómo aprende la nota')}</h2>
    <p class="mut">${t('Each lead has a 0-100 score per zone. Every signal adds or subtracts points (weight below); old signals weigh less but never below 25 %. "Ready to buy" uses only activity of the last 30-60 days. Scores are recalculated every night and right after each signal.', 'Cada lead tiene una nota de 0 a 100 por zona. Cada señal suma o resta puntos (peso abajo); las señales viejas pesan menos, pero nunca por debajo del 25 %. "A punto de comprar" usa solo la actividad de los últimos 30 a 60 días. Las notas se recalculan cada noche y justo después de cada señal.')}</p>
    ${table(r, ['kind', 'weight', 'n', 'leads', 'pct_replied_after', 'pct_bought_after'])}
    ${bars((r || []).map((x) => [x.kind, x.n]), t('Signals by kind', 'Señales por tipo'))}
    <p class="mut">${t('Monthly check: if a signal with a low weight is often followed by replies or purchases, raise its weight and tell Claude.', 'Revisión mensual: si a una señal con poco peso le siguen a menudo respuestas o compras, sube su peso y díselo a Claude.')}</p></div>
    <div class="card"><h2>${t('Hottest leads in the network', 'Leads más calientes de la red')}</h2><p class="mut">${t('The 50 with the highest ready-to-buy score, with their signals of the last 14 days and how many companies got them in 30 days. No personal data: use it to decide which company should get them next.', 'Los 50 con más nota de a punto de comprar, con sus señales de los últimos 14 días y cuántas empresas los recibieron en 30 días. Sin datos personales: sirve para decidir a qué empresa deben ir.')}</p>${(hot || []).length ? `<p class="row"><label class="mut" for="hotz">${t('Zone', 'Zona')}</label><select id="hotz" style="max-width:200px"><option value="">${t('All zones', 'Todas las zonas')}</option>${[...new Set(hot.map((x) => x.zone).filter(Boolean))].sort().map((z) => `<option>${esc(z)}</option>`).join('')}</select><button type="button" class="btn sm" id="hotcsv">${t('Download CSV', 'Descargar CSV')}</button></p>` : ''}<div id="hott">${(hot || []).length ? table(hot.map((x) => ({ lead: x.id + '…', country: x.country, zone: x.zone, score: x.score, ready: x.ready, signals_14d: x.signals_14d, last_signal: x.last_signal, sent_30d: x.sent_30d })), ['lead', 'country', 'zone', 'score', 'ready', 'signals_14d', 'last_signal', 'sent_30d'], { last_signal: (v) => (v ? dt(v) : '-') }) : `<p class="mut">-</p>`}</div></div>
    <div class="card"><h2>${t('Latest signals', 'Últimas señales')}</h2><p class="mut">${t('The last 150, newest first. The lead shows only the start of its internal id: no personal data.', 'Las últimas 150, la más reciente primero. Del lead solo se ve el inicio de su id interno: sin datos personales.')}</p>${(rec || []).length ? table(rec.map((x) => ({ at: x.at, kind: x.kind, zone: x.zone, weight: x.weight, org: x.org || '-', lead: x.lead + '…' })), ['at', 'kind', 'zone', 'weight', 'org', 'lead'], { at: (v) => new Date(v).toLocaleString() }) : `<p class="mut">${t('No signals yet.', 'Aún no hay señales.')}</p>`}</div>`;
  const hz = $('#hotz'), hrow = (x) => ({ lead: x.id + '…', country: x.country, zone: x.zone, score: x.score, ready: x.ready, signals_14d: x.signals_14d, last_signal: x.last_signal, sent_30d: x.sent_30d }), hsel = () => (hot || []).filter((x) => !hz.value || x.zone === hz.value);
  if (hz) { hz.onchange = () => { $('#hott').innerHTML = table(hsel().map(hrow), ['lead', 'country', 'zone', 'score', 'ready', 'signals_14d', 'last_signal', 'sent_30d'], { last_signal: (v) => (v ? dt(v) : '-') }); };
    $('#hotcsv').onclick = () => { const L = hsel().map(hrow); if (!L.length) return; csv(L, 'leadpool-hottest-' + (hz.value || 'all') + '-' + new Date().toISOString().slice(0, 10) + '.csv'); audit('export_hottest', hz.value || 'all', { rows: L.length }); }; }
}

async function alerts() {
  const [r, bb, EX, RX] = await Promise.all([rpc('lp_admin_alerts'), rpc('lp_admin_batches').catch(() => ({ settings: {} })), rpc('lp_admin_exports', { p_days: 14 }).catch(() => null), rpc('lp_admin_reaction_all', { p_days: 2 }).catch(() => null)]);
  const slow = (RX || []).filter((x) => x.hot - x.reacted >= 5);
  const th = thresholds(bb.settings || {});
  const rows = (r || []).map((x) => { const d = Number(x.delivered_14d || 0), pct = (v) => (d ? Math.round((Number(v || 0) / d) * 1000) / 10 : null);
    const bp = pct(x.bounces), cp = pct(x.complaints), up = pct(x.unsubs), over = (bp != null && bp > th.b) || (cp != null && cp > th.c) || (up != null && up > th.u);
    return { org: x.org, delivered: d, bounces: x.bounces + (bp != null ? ` (${bp} %)` : ''), complaints: x.complaints + (cp != null ? ` (${cp} %)` : ''), unsubs: x.unsubs + (up != null ? ` (${up} %)` : ''), state: over ? 'over' : 'ok' }; });
  body.innerHTML = `${slow.length ? `<div class="card"><h2>${t('Hot leads waiting for a reaction (48 h)', 'Leads calientes esperando reacción (48 h)')}</h2><p class="errmsg">${t('These companies have 5 or more leads with a signal in the last 48 h and no call or message logged after it.', 'Estas empresas tienen 5 o más leads con señal en las últimas 48 h y sin llamada ni mensaje registrado después.')}</p>${table(slow.map((x) => ({ org: x.org, [t('Waiting', 'Esperando')]: x.hot - x.reacted, [t('Hot leads', 'Leads calientes')]: x.hot })))}<p class="mut">${t('Open the company card to copy a friendly reminder. Nothing is sent from here.', 'Abre la ficha de la empresa para copiar un aviso amable. Desde aquí no se envía nada.')}</p></div>` : ''}<div class="card"><h2>${t('Companies with unsubscribes, bounces or complaints (14 days)', 'Empresas con bajas, rebotes o quejas (14 días)')}</h2>${table(rows, ['org', 'delivered', 'bounces', 'complaints', 'unsubs', 'state'], { state: (v) => v === 'over' ? `<span class="pill r">${t('Over the limit', 'Por encima del límite')}</span>` : `<span class="pill g">${t('Within limits', 'Dentro del límite')}</span>` })}
   <p class="mut">${t('If a company goes over a limit, pause its batches and review its emails. Complaints opt the lead out of the whole network automatically.', 'Si una empresa supera un límite, pausa sus tandas y revisa sus emails. Una queja saca al lead de toda la red automáticamente.')}</p></div>
   <div class="card"><h2>${t('Downloads by companies (14 days)', 'Descargas de las empresas (14 días)')}</h2>${EX && EX.heavy && EX.heavy.length ? `<p class="errmsg">${t('More than 3 downloads in one day', 'Más de 3 descargas en un día')}: ${EX.heavy.map((h) => esc(h.org) + ' (' + dt(h.day) + ', ' + h.n + ')').join(', ')}</p>` : ''}${EX && EX.rows && EX.rows.length ? table(EX.rows, ['at', 'org', 'by', 'what', 'rows', 'fmt'], { at: (v) => new Date(v).toLocaleString() }) : `<p class="mut">${t('No downloads yet.', 'Aún no hay descargas.')}</p>`}</div>
   <div class="card"><h2>${t('Limits for alerts', 'Límites de los avisos')}</h2><p class="mut">${t('Percent of the leads delivered in 14 days.', 'Porcentaje de los leads entregados en 14 días.')}</p><div class="row" style="flex-wrap:wrap;align-items:flex-end">
     <label class="f">${t('Bounces above', 'Rebotes por encima de')} (%)<input id="thb" type="number" step="0.1" min="0" value="${th.b}"></label><label class="f">${t('Complaints above', 'Quejas por encima de')} (%)<input id="thc" type="number" step="0.01" min="0" value="${th.c}"></label><label class="f">${t('Unsubscribes above', 'Bajas por encima de')} (%)<input id="thu" type="number" step="0.1" min="0" value="${th.u}"></label><button class="btn blue" id="ths" type="button">${t('Save limits', 'Guardar límites')}</button></div><p id="thm"></p></div>`;
  $('#ths').onclick = async () => { const v = { b: Number($('#thb').value), c: Number($('#thc').value), u: Number($('#thu').value) };
    try { await rpc('lp_admin_set_setting', { p_key: 'alert_limits', p_value: JSON.stringify(v) }); audit('set_setting', 'alert_limits', v); $('#thm').innerHTML = `<span class="okmsg">${t('Saved', 'Guardado')}</span>`; show(); } catch (e) { $('#thm').innerHTML = `<span class="errmsg">${esc(e.message)}</span>`; } };
}
function thresholds(st) { let v = {}; try { v = JSON.parse(st.alert_limits || '{}'); } catch (e) { v = {}; } return { b: v.b ?? 5, c: v.c ?? 0.1, u: v.u ?? 2 }; }
function overLimit(x, th) { const d = Number(x.delivered_14d || 0); if (!d) return false; return x.bounces / d * 100 > th.b || x.complaints / d * 100 > th.c || x.unsubs / d * 100 > th.u; }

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
    try { await rpc('lp_admin_set_setting', { p_key: k, p_value: v }); audit('set_setting', k, { value: v }); $('#sm').innerHTML = `<span class="okmsg">${t('Saved', 'Guardado')}: ${esc((LAB[k] || [k])[0])} = ${esc(v)}</span>`; }
    catch (err) { $('#sm').innerHTML = `<span class="errmsg">${esc(err.message)}</span>`; }
  };
  const ck = document.createElement('div'); ck.className = 'card'; ck.innerHTML = `<h2>${t('Check the read-only data functions', 'Comprobar las funciones de datos de solo lectura')}</h2><p class="mut">${t('Calls each read-only function of the latest batches and shows if it answers. Nothing is changed.', 'Llama a cada función de solo lectura de las últimas tandas y muestra si responde. No cambia nada.')}</p><p><button type="button" class="btn" id="rpct">${t('Test them', 'Probar')}</button></p><div id="rpcr"></div>`; body.appendChild(ck);
  $('#rpct').onclick = async () => {
    const z = '00000000-0000-0000-0000-000000000000', L = [['lp_admin_lead_notes_list', { p_limit: 1 }], ['lp_admin_avoid_counts', {}], ['lp_admin_stale_by_org', { p_days: 14 }], ['lp_admin_activity_daily', { p_days: 14 }], ['lp_admin_org_activity_daily', { p_org: z, p_days: 14 }], ['lp_admin_lead_activity', { p_ids: [] }], ['lp_admin_call_outcomes', { p_days: 14 }], ['lp_admin_call_outcomes_org', { p_org: z, p_days: 14 }], ['lp_admin_calls_rank', { p_days: 7 }], ['lp_admin_msg_counts', { p_days: 14 }], ['lp_admin_msg_counts_org', { p_org: z, p_days: 14 }], ['lp_admin_lead_notes_get', { p_ids: [] }], ['lp_admin_reaction_all', { p_days: 7 }], ['lp_admin_org_reaction', { p_org: z, p_days: 7 }], ['lp_admin_org_top_leads', { p_org: z, p_days: 14 }], ['lp_admin_signal_counts', {}], ['lp_admin_signal_daily', { p_days: 14 }], ['lp_admin_signal_zones', { p_days: 7 }]];
    $('#rpcr').innerHTML = `<p class="mut">${t('Testing…', 'Probando…')}</p>`; const out = [];
    for (const [f, a] of L) { const t0 = performance.now(); try { const r = await rpc(f, a); out.push({ [t('Function', 'Función')]: f, [t('Result', 'Resultado')]: r == null ? t('answers, but not as admin', 'responde, pero no como admin') : 'OK', ms: Math.round(performance.now() - t0) }); } catch (e) { out.push({ [t('Function', 'Función')]: f, [t('Result', 'Resultado')]: t('Error: ', 'Error: ') + e.message, ms: Math.round(performance.now() - t0) }); } }
    $('#rpcr').innerHTML = table(out); audit('rpc_check', 'settings', { ok: out.filter((x) => x[t('Result', 'Resultado')] === 'OK').length, total: out.length });
  };
}

// tanda 20 (14-dic-2026): Today view with what is urgent, week against week, saturation per lead and a batch simulator (read only).
async function today() {
  const [b, f7, f14, z, sat, q, al] = await Promise.all([rpc('lp_admin_batches'), rpc('lp_admin_funnel', { p_days: 7 }).catch(() => null), rpc('lp_admin_funnel', { p_days: 14 }).catch(() => null),
    rpc('lp_zone_stats').catch(() => null), rpc('lp_admin_saturation', { p_days: 30 }).catch(() => null), rpc('lp_billing_queue').catch(() => []), rpc('lp_admin_alerts').catch(() => [])]);
  const fr = await rpc('lp_admin_freshness').catch(() => null);
  const exh = await rpc('lp_admin_exports', { p_days: 2 }).catch(() => null);
  const zrn = ((await rpc('lp_admin_zone_requests').catch(() => [])) || []).filter((r) => r.status === 'new').length;
  const dq = await rpc('lp_admin_data_quality').catch(() => null);
  const dom = new Date().getUTCDate(), fm = await rpc('lp_admin_funnel', { p_days: dom }).catch(() => null);
  const [gw, sv, wd, stl, ad, co, rk, mc, rx] = await Promise.all([rpc('lp_admin_growth', { p_weeks: 12 }).catch(() => null), rpc('lp_admin_surveys').catch(() => null), rpc('lp_admin_weekly_deliveries', { p_weeks: 12 }).catch(() => []), rpc('lp_admin_stale_by_org', { p_days: 14 }).catch(() => null), rpc('lp_admin_activity_daily', { p_days: 14 }).catch(() => null), rpc('lp_admin_call_outcomes', { p_days: 14 }).catch(() => null), rpc('lp_admin_calls_rank', { p_days: 7 }).catch(() => null), rpc('lp_admin_msg_counts', { p_days: 14 }).catch(() => null), rpc('lp_admin_reaction_all', { p_days: 7 }).catch(() => null)]);
  const orgs = b.orgs || [], st = b.settings || {}, zones = (z && z.zones) || {};
  const pend = orgs.filter((o) => /^(pending|review|new|waiting)$/i.test(o.status || ''));
  const idle = orgs.filter((o) => o.perf && o.perf.delivered > 0 && o.perf.used / o.perf.delivered < 0.1);
  const urgent = [
    [pend.length, t('companies waiting for approval', 'empresas esperando aprobación'), 'companies'],
    [(q || []).length, t('sales waiting to be invoiced', 'ventas pendientes de facturar'), 'money'],
    [(al || []).filter((x) => overLimit(x, thresholds(st))).length, t('companies over the limits for bounces, complaints or unsubscribes', 'empresas por encima de los límites de rebotes, quejas o bajas'), 'alerts'],
    [zrn, t('new zone requests from companies', 'peticiones de zona nuevas de empresas'), 'companies'],
    [(exh && exh.heavy ? exh.heavy.length : 0), t('companies with more than 3 downloads in one day', 'empresas con más de 3 descargas en un día'), 'alerts'],
    [idle.length, t('companies that worked less than 10 % of their leads', 'empresas que trabajaron menos del 10 % de sus leads'), 'companies'],
  ];
  const ww = (k) => { const a = f7 ? Number(f7[k] || 0) : null, all = f14 ? Number(f14[k] || 0) : null; if (a === null || all === null) return ''; const prev = Math.max(0, all - a), d = a - prev;
    return `<div class="kpi"><b>${nf(a)}</b><span>${esc(WL[k] || k)}</span><span class="ops-d ${d > 0 ? 'up' : d < 0 ? 'dn' : ''}">${d > 0 ? '+' : ''}${nf(d)} ${t('vs previous 7 days', 'frente a los 7 días anteriores')} (${nf(prev)})</span></div>`; };
  const sb2 = sat && sat.buckets ? sat.buckets : null;
  const tot = orgs.reduce((a, o2) => { const p2 = o2.perf || {}; a.d += Number(p2.delivered || 0); a.u += Number(p2.used || 0); a.p += Number(p2.positive || 0); return a; }, { d: 0, u: 0, p: 0 });
  const cmpl = (al || []).reduce((a, x) => a + Number(x.complaints || 0), 0), d14 = (al || []).reduce((a, x) => a + Number(x.delivered_14d || 0), 0);
  const light = (v, g, o2) => (v === null ? '' : v >= g ? 'g' : v >= o2 ? 'o' : 'r');
  const wr = tot.d ? Math.round(tot.u / tot.d * 100) : null, pr = tot.u ? Math.round(tot.p / tot.u * 1000) / 10 : null, cr = d14 ? Math.round(cmpl / d14 * 10000) / 100 : 0, s3 = sat && sat.buckets ? Number(sat.buckets['3+'] || 0) : 0;
  const HL = [[t('Leads delivered', 'Leads entregados'), nf(tot.d), tot.d ? 'g' : 'o'], [t('Worked by companies', 'Trabajados por las empresas'), wr === null ? '-' : wr + ' %', light(wr, 30, 10)], [t('Positive of worked', 'Positivos de trabajados'), pr === null ? '-' : pr + ' %', light(pr, 3, 1)], [t('Complaints (14 days)', 'Quejas (14 días)'), cr + ' %', cr <= 0.1 ? 'g' : cr <= 0.3 ? 'o' : 'r'], [t('Leads sent to 3+ companies', 'Leads enviados a 3 o más empresas'), nf(s3), s3 ? 'r' : 'g']];
  const health10 = `<div class="card"><h2>${t('Network health', 'Salud de la red')}</h2><div class="ops-hl">${HL.map(([l, v, k]) => `<div class="ops-hc ${k}"><i aria-hidden="true"></i><b>${esc(v)}</b><span>${esc(l)} · ${k === 'g' ? t('on track', 'bien') : k === 'o' ? t('watch', 'vigilar') : t('act today', 'actuar hoy')}</span></div>`).join('')}</div><p class="mut">${t('Green: on track. Orange: watch. Red: act today.', 'Verde: bien. Naranja: vigilar. Rojo: actuar hoy.')}</p></div>`;
  body.innerHTML = `${health10}<div class="card ops-today"><h2>${t('What needs you today', 'Lo que te necesita hoy')}</h2>${urgent.filter((u) => u[0] > 0).length ? '<ul class="ops-u">' + urgent.filter((u) => u[0] > 0).map(([n, l, k]) => `<li><b>${nf(n)}</b> ${esc(l)} <button class="btn sm" data-go="${k}">${t('Open', 'Abrir')}</button></li>`).join('') + '</ul>' : `<p class="okmsg">${t('Nothing urgent. All clear.', 'Nada urgente. Todo en orden.')}</p>`}
     ${pend.length ? `<p class="mut">${t('Waiting', 'Esperando')}: ${pend.slice(0, 8).map((o) => esc(o.name || '-')).join(', ')}</p>` : ''}</div>
   <div class="card"><h2>${t('Last 7 days against the 7 before', 'Últimos 7 días frente a los 7 anteriores')}</h2><div class="kpis">${['registered', 'project', 'approved', 'intro', 'sale'].map(ww).join('') || `<p class="mut">-</p>`}</div></div>
   ${goalsCard(b, fm)}
   <div class="card"><h2>${t('Notice in the panels', 'Aviso en los paneles')}</h2><p class="mut">${t('A short line shown on top of My leads and this console, for maintenance or news. Leave it empty to hide it.', 'Una línea corta que sale arriba en Mis leads y en esta consola, para mantenimiento o novedades. Déjala vacía para quitarla.')}</p><div class="row"><input id="pn" maxlength="240" aria-label="${t('Notice in the panels', 'Aviso en los paneles')}" value="${esc((b.settings || {}).panel_notice || '')}" style="max-width:560px"><button class="btn blue" id="pns" type="button">${t('Save', 'Guardar')}</button></div><p id="pnm"></p></div>
   ${staleCard(stl)}${actCard(ad)}${outCard(co)}${reactCard(rx)}${msgCard(mc)}${rankCard(rk)}<div class="card"><h2>${t('Download the activity cards', 'Descargar las tarjetas de actividad')}</h2><p class="mut">${t('Calls per day, call results, messages and the company ranking in one CSV. The download is written to the activity log.', 'Llamadas por día, resultados de llamadas, mensajes y ranking de empresas en un CSV. La descarga queda en el registro de actividad.')}</p><p><button type="button" class="btn" id="actcsv">${t('Download CSV', 'Descargar CSV')}</button></p></div>${growthCard(gw)}${weeklyCard(wd)}${surveyCard(sv)}
   ${dqCard(dq)}
   ${fresh(fr)}
   <div class="lpx-two" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:18px">
   <div class="card"><h2>${t('Batch simulator', 'Simulador de tanda')}</h2><p class="mut">${t('Estimate only. Nothing is released from here.', 'Solo una estimación. Desde aquí no se suelta nada.')}</p>
     <label class="f">${t('Company', 'Empresa')}<select id="sim-o">${orgs.map((o, i) => `<option value="${i}">${esc(o.name || '-')} (${esc((o.zones || []).join(', ') || '-')})</option>`).join('')}</select></label>
     <label class="f">${t('Batch size', 'Tamaño de la tanda')}<input id="sim-n" type="number" min="50" step="50" value="${Number(st.initial_batch) || 1000}"></label><div id="sim-r"></div></div>
   <div class="card"><h2>${t('Saturation per lead (30 days)', 'Saturación por lead (30 días)')}</h2>${sb2 ? `<p class="mut">${t('How many companies received the same lead. The rule allows', 'Cuántas empresas recibieron el mismo lead. La regla permite')} ${nf(st.max_sends_per_lead_30d || 2)} ${t('sends per lead in 30 days.', 'envíos por lead en 30 días.')}</p>
     <div class="kpis">${kpi(t('Leads delivered', 'Leads entregados'), nf(sat.leads))}${kpi(t('To 1 company', 'A 1 empresa'), nf(sb2['1']))}${kpi(t('To 2 companies', 'A 2 empresas'), nf(sb2['2']))}${kpi(t('To 3 or more', 'A 3 o más'), nf(sb2['3+']))}</div>
     ${sat.top && sat.top.length && sat.top[0].orgs > 1 ? table(sat.top.map((x) => ({ lead: x.id + '…', companies: x.orgs, sends: x.sends, at: x.last_at })), ['lead', 'companies', 'sends', 'at'], { at: (v) => dt(v) }) : `<p class="okmsg">${sat.leads ? t('No lead went to more than one company.', 'Ningún lead fue a más de una empresa.') : t('No leads delivered in the last 30 days.', 'No se entregaron leads en los últimos 30 días.')}</p>`}` : `<p class="mut">-</p>`}</div></div>`;
  const sim = () => { const o = orgs[+$('#sim-o').value] || {}, n = Math.max(1, Number($('#sim-n').value) || 0), zs = (o.zones || []);
    const av = zs.map((k) => [k, Number(zones[k] || 0)]), tot = av.reduce((a, x) => a + x[1], 0);
    $('#sim-r').innerHTML = !zs.length ? `<p class="errmsg">${t('This company has no zones yet.', 'Esta empresa aún no tiene zonas.')}</p>`
      : `<table><tbody>${av.map(([k, v]) => `<tr><td>${esc(cap(k))}</td><td style="text-align:right"><b>${nf(v)}</b> ${t('buyers with score 30+', 'compradores con nota 30+')}</td></tr>`).join('')}</tbody></table>
       <p>${t('Up to', 'Hasta')} <b>${nf(Math.min(n, tot))}</b> ${t('leads could go in this batch', 'leads podrían ir en esta tanda')} (${t('asked', 'pedidos')} ${nf(n)}, ${t('available in its zones', 'disponibles en sus zonas')} ${nf(tot)}).</p>
       <p class="mut">${t('The real release also skips leads that already got', 'La tanda real además salta los leads que ya recibieron')} ${nf(st.max_sends_per_lead_30d || 2)} ${t('sends in 30 days, unsubscribes, duplicates of the company\'s own leads and Eco Beach City investors.', 'envíos en 30 días, las bajas, los duplicados de los leads propios de la empresa y los inversores de Eco Beach City.')}</p>`; };
  const gb = $('#goal-edit'); if (gb) gb.onclick = () => editGoals(b.settings || {});
  const acb = $('#actcsv'); if (acb) acb.onclick = () => {
    const rows = [];
    (ad || []).forEach((r) => rows.push({ section: 'activity_per_day', key: r.day, calls: r.call, visits: r.visit, other: r.other, answered: '', value: '' }));
    Object.entries(co || {}).forEach(([k, v]) => rows.push({ section: 'call_results_14d', key: k, calls: '', visits: '', other: '', answered: '', value: v }));
    if (mc) [['email_sent', mc.email_sent], ['email_replied', mc.email_replied], ['whatsapp_sent', mc.wa_sent], ['whatsapp_replied', mc.wa_replied]].forEach(([k, v]) => rows.push({ section: 'messages_14d', key: k, calls: '', visits: '', other: '', answered: '', value: v }));
    (rk || []).forEach((r) => rows.push({ section: 'calls_rank_7d', key: r.org, calls: r.calls, visits: r.visits, other: '', answered: r.answered, value: '' }));
    if (!rows.length) return; csv(rows, 'leadpool-activity-' + new Date().toISOString().slice(0, 10) + '.csv'); audit('export_activity', 'today', { rows: rows.length });
  };
  const pns = $('#pns'); if (pns) pns.onclick = async () => { const v = $('#pn').value.trim(); try { await rpc('lp_admin_set_setting', { p_key: 'panel_notice', p_value: v }); audit('set_setting', 'panel_notice', { value: v }); $('#pnm').innerHTML = `<span class="okmsg">${v ? t('Shown in the panels.', 'Se ve en los paneles.') : t('Notice removed.', 'Aviso quitado.')}</span>`; } catch (e) { $('#pnm').innerHTML = `<span class="errmsg">${esc(e.message)}</span>`; } };
  const mr = $('#mrep'); if (mr) mr.onclick = () => monthReport({ b, fm, gw, sv, sat, fr });
  if (orgs.length) { $('#sim-o').onchange = sim; $('#sim-n').oninput = sim; sim(); } else $('#sim-r').innerHTML = `<p class="mut">${t('No companies yet.', 'Aún no hay empresas.')}</p>`;
  body.onclick = (e) => { const g = e.target.closest('[data-go]'); if (g) { S.tab = g.dataset.go; tabs(); show(); } };
}
const FRL = { lp_pool: t('Buyers in the pool', 'Compradores en la red'), lp_signals: t('Signals (opens, clicks, replies)', 'Señales (aperturas, clics, respuestas)'), lp_deliveries: t('Leads delivered', 'Leads entregados'), lp_optouts: t('Unsubscribes', 'Bajas'), lp_orgs: t('Companies', 'Empresas'), lp_sales: t('Sales', 'Ventas'), lp_activity: t('Calls and visits logged', 'Llamadas y visitas registradas'), lp_stats_cache: t('Public figures (cache)', 'Cifras públicas (caché)') };
function fresh(fr) {
  if (!Array.isArray(fr)) return '';
  const age = (d) => (d ? (Date.now() - Date.parse(d)) / 864e5 : null);
  const cls = (x) => { const a = age(x.last); return a === null ? '' : x.t === 'lp_stats_cache' ? (a > 2 ? 'o' : 'g') : x.t === 'lp_signals' ? (a > 7 ? 'o' : 'g') : 'g'; };
  return `<div class="card"><h2>${t('How fresh the data is', 'Frescura de los datos')}</h2><div class="tw"><table><thead><tr><th>${t('Data', 'Dato')}</th><th>${t('Rows', 'Filas')}</th><th>${t('Last new row', 'Última fila nueva')}</th></tr></thead><tbody>${fr.map((x) => `<tr><td>${esc(FRL[x.t] || x.t)}</td><td>${nf(x.n)}</td><td>${x.last ? `<span class="pill ${cls(x)}">${dt(x.last)}</span>` : '<span class="mut">-</span>'}${x.scored ? ` <span class="mut">${t('scored', 'puntuado')} ${dt(x.scored)}</span>` : ''}</td></tr>`).join('')}</tbody></table></div><p class="mut">${t('Orange: public figures older than 2 days or no new signals in 7 days.', 'Naranja: cifras públicas de más de 2 días o sin señales nuevas en 7 días.')}</p></div>`;
}
const WL = { registered: t('Companies registered', 'Empresas registradas'), project: t('With project', 'Con proyecto'), approved: t('Approved', 'Aprobadas'), intro: t('With introductions', 'Con presentaciones'), sale: t('With a sale', 'Con una venta') };
// keyboard: 1-8 switch tabs; P toggles presentation mode (hides names, emails and phones)
document.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '') || document.querySelector('dialog[open]')) return;
  if (/^[1-8]$/.test(e.key) && TABS[+e.key - 1] && !document.querySelector('tr.lpx-cur')) { e.preventDefault(); S.tab = TABS[+e.key - 1][0]; tabs(); show(); }
  if (e.key === 'p' || e.key === 'P') { e.preventDefault(); pres(!document.body.classList.contains('ops-pres')); }
});
function pres(on) { document.body.classList.toggle('ops-pres', on); try { localStorage.setItem('ops-pres', on ? '1' : '0'); } catch (x) { /* */ } const b = $('#pres'); if (b) { b.textContent = on ? t('Presentation on', 'Presentación activada') : t('Presentation mode', 'Modo presentación'); b.setAttribute('aria-pressed', on ? 'true' : 'false'); } }

const SUP0 = [
  [t('Welcome and first batch', 'Bienvenida y primera tanda'), t('Welcome to LeadPool Club. Your company is approved. Your first batch of buyers for your zones is ready in My leads (leadpoolclub.com/my-leads/). Before writing to them, upload your own leads to the private vault so they stay yours with no commission. Any question, just reply to this email.', 'Bienvenidos a LeadPool Club. Vuestra empresa está aprobada. La primera tanda de compradores para vuestras zonas está lista en Mis leads (leadpoolclub.com/my-leads/). Antes de escribirles, subid vuestros leads propios a la caja fuerte privada para que sigan siendo vuestros sin comisión. Cualquier duda, responded a este email.')],
  [t('How to connect Brevo', 'Cómo conectar Brevo'), t('In My leads, open How to send and copy your webhook URL. In Brevo go to Settings, Webhooks, Add a webhook, paste the URL and tick opened, clicked, unsubscribed, hard bounce and spam. From then on your opens and clicks improve your batches.', 'En Mis leads, abrid Cómo enviar y copiad vuestra URL de webhook. En Brevo id a Ajustes, Webhooks, Añadir webhook, pegad la URL y marcad abierto, clic, baja, rebote duro y spam. A partir de ahí vuestras aperturas y clics mejoran vuestras tandas.')],
  [t('Why the next batch has not opened', 'Por qué no se abre la siguiente tanda'), t('The next batch opens when you have worked about 30 % of the last one (changed the status of each lead you contacted) or after 7 days. Marking statuses also improves the score of every buyer you receive.', 'La siguiente tanda se abre cuando habéis trabajado alrededor del 30 % de la última (cambiado el estado de cada lead contactado) o pasados 7 días. Marcar estados también mejora la nota de cada comprador que recibís.')],
  [t('Declaring a sale', 'Declarar una venta'), t('Thank you for letting us know. Please mark the buyer as Bought in My leads and declare the sale in your dashboard (Sales) with the price. We then send the 5 % invoice. Buyers that were already yours are excluded by the private vault check.', 'Gracias por avisar. Marcad al comprador como Compró en Mis leads y declarad la venta en vuestro panel (Ventas) con el precio. Después enviamos la factura del 5 %. Los compradores que ya eran vuestros quedan fuera gracias a la comprobación de la caja fuerte privada.')],
];
async function support() {
  const get = () => { try { return JSON.parse(localStorage.getItem('ops-sup') || 'null') || SUP0; } catch (e) { return SUP0; } };
  const put = (v) => { try { localStorage.setItem('ops-sup', JSON.stringify(v)); } catch (e) { /* */ } };
  const draw = () => { const L = get();
    body.innerHTML = `<div class="card"><h2>${t('Support replies', 'Respuestas de soporte')}</h2><p class="mut">${t('Answers to the questions companies ask most. Copy, adapt and send from your own email. Saved in this browser; nothing is sent from here.', 'Respuestas a las preguntas que más hacen las empresas. Copia, adapta y envía desde tu propio correo. Se guardan en este navegador; desde aquí no se envía nada.')}</p>
      ${L.map(([h, b], i) => `<div class="card" style="box-shadow:none"><h3 style="margin:0 0 6px;font-size:16px">${esc(h)}</h3><p style="white-space:pre-wrap;margin:0 0 10px">${esc(b)}</p><span class="row"><button class="btn sm blue" data-sc="${i}">${t('Copy', 'Copiar')}</button><button class="btn sm" data-se="${i}">${t('Edit', 'Editar')}</button><button class="btn sm" data-sd="${i}">${t('Delete', 'Borrar')}</button></span></div>`).join('')}
      <p class="row"><button class="btn" id="sadd">${t('Add a reply', 'Añadir respuesta')}</button><button class="btn" id="sres">${t('Back to the default replies', 'Volver a las respuestas de serie')}</button></p></div>`;
    $('#sadd').onclick = () => { const h = prompt(t('Title', 'Título')); if (!h) return; const b = prompt(t('Text', 'Texto')); if (!b) return; const L2 = get().slice(); L2.push([h.trim(), b]); put(L2); draw(); };
    $('#sres').onclick = () => { if (confirm(t('Replace your replies with the default ones?', '¿Cambiar tus respuestas por las de serie?'))) { localStorage.removeItem('ops-sup'); draw(); } };
  };
  draw();
  body.onclick = (e) => { const L = get().slice(), c = e.target.closest('[data-sc]'), ed = e.target.closest('[data-se]'), d = e.target.closest('[data-sd]');
    if (c) { navigator.clipboard && navigator.clipboard.writeText(L[+c.dataset.sc][1]); c.textContent = t('Copied', 'Copiado'); }
    if (ed) { const i = +ed.dataset.se, h = prompt(t('Title', 'Título'), L[i][0]); if (h === null) return; const b = prompt(t('Text', 'Texto'), L[i][1]); if (b === null) return; L[i] = [h.trim() || L[i][0], b]; put(L); draw(); }
    if (d && confirm(t('Delete this reply?', '¿Borrar esta respuesta?'))) { L.splice(+d.dataset.sd, 1); put(L); draw(); } };
}
function weeklyCard(wd) {
  if (!Array.isArray(wd) || !wd.length) return '';
  const weeks = [...new Set(wd.map((x) => x.week))].sort(), orgs = [...new Set(wd.map((x) => x.org))], PAL = ['#0b6bd3', '#c2521a', '#13805a', '#7c3aed', '#0e7490', '#a16207', '#be185d', '#475569'];
  const tot = (w) => wd.filter((x) => x.week === w).reduce((a, x) => a + Number(x.n), 0), mx = Math.max(1, ...weeks.map(tot));
  return `<div class="card"><h2>${t('Leads delivered per week, by company', 'Leads entregados por semana, por empresa')}</h2><div class="ops-st" role="img" aria-label="${t('Stacked bars, one per week', 'Barras apiladas, una por semana')}">${weeks.map((w) => `<div class="ops-sc" title="${esc(w)}: ${nf(tot(w))}"><div class="ops-sb" style="height:${(tot(w) / mx) * 100}%">${orgs.map((o, i) => { const n = Number((wd.find((x) => x.week === w && x.org === o) || {}).n || 0); return n ? `<span style="flex:${n};background:${PAL[i % PAL.length]}" title="${esc(o)}: ${nf(n)}"></span>` : ''; }).join('')}</div><small>${esc(w.slice(5))}</small></div>`).join('')}</div>
    <p class="ops-lg">${orgs.map((o, i) => `<span><i style="background:${PAL[i % PAL.length]}"></i>${esc(o)}</span>`).join('')}</p></div>`;
}
function growthCard(gw) {
  if (!Array.isArray(gw) || !gw.length) return '';
  const K = [['companies', t('Companies registered', 'Empresas registradas'), '#0b6bd3'], ['approved', t('Approved', 'Aprobadas'), '#13805a'], ['signup_tries', t('Sign-up attempts', 'Intentos de registro'), '#a16207'], ['delivered', t('Leads delivered', 'Leads entregados'), '#c2521a']];
  const col = (k, c) => { const mx = Math.max(1, ...gw.map((w) => Number(w[k] || 0))); return `<div class="ops-gw"><div class="ops-gb">${gw.map((w) => `<span title="${esc(w.week)}: ${nf(w[k] || 0)}" style="height:${Math.max(2, (Number(w[k] || 0) / mx) * 100)}%;background:${c}"></span>`).join('')}</div></div>`; };
  return `<div class="card"><h2>${t('Growth, last 12 weeks', 'Crecimiento, últimas 12 semanas')}</h2><div class="ops-g4">${K.map(([k, l, c]) => `<div><p style="margin:0 0 6px"><b>${nf(gw[gw.length - 1][k] || 0)}</b> <span class="mut">${esc(l)} ${t('this week', 'esta semana')}</span></p>${col(k, c)}</div>`).join('')}</div><p class="mut">${t('Each bar is a week, oldest on the left.', 'Cada barra es una semana, la más antigua a la izquierda.')}</p></div>`;
}
function reactCard(r) {
  if (r == null) return '';
  const tot = r.reduce((a, x) => a + x.hot, 0), re = r.reduce((a, x) => a + x.reacted, 0);
  return `<div class="card"><h2>${t('Network reaction speed, 7 days', 'Velocidad de reacción de la red, 7 días')}</h2>${r.length ? `<p class="mut">${nf(re)} ${t('of', 'de')} ${nf(tot)} ${t('hot leads got a call or message after their signal.', 'leads calientes recibieron una llamada o mensaje después de su señal.')}</p>` + table(r.map((x) => ({ org: x.org, [t('Hot leads', 'Leads calientes')]: x.hot, [t('With activity after', 'Con actividad después')]: x.reacted, '%': Math.round(x.reacted / Math.max(x.hot, 1) * 100) + ' %', [t('Hours to react (median)', 'Horas para reaccionar (mediana)')]: x.median_hours == null ? '-' : x.median_hours }))) : `<p class="mut">${t('No hot leads in the last 7 days.', 'Ningún lead caliente en los últimos 7 días.')}</p>`}</div>`;
}
function msgCard(m) {
  if (!m) return '';
  const pct = (a, b) => (a ? Math.round(b / a * 100) + ' %' : '-');
  return `<div class="card"><h2>${t('Emails and WhatsApps logged by companies, 14 days', 'Emails y WhatsApps registrados por las empresas, 14 días')}</h2>${table([{ [t('Channel', 'Canal')]: 'Email', [t('Sent', 'Enviados')]: m.email_sent, [t('Replied', 'Respondidos')]: m.email_replied, [t('Reply rate', 'Tasa de respuesta')]: pct(m.email_sent, m.email_replied) }, { [t('Channel', 'Canal')]: 'WhatsApp', [t('Sent', 'Enviados')]: m.wa_sent, [t('Replied', 'Respondidos')]: m.wa_replied, [t('Reply rate', 'Tasa de respuesta')]: pct(m.wa_sent, m.wa_replied) }])}<p class="mut">${nf(m.orgs || 0)} ${t('companies logged messages. Only what companies log by hand; emails sent from their own tools are not counted.', 'empresas registraron mensajes. Solo cuenta lo que las empresas registran a mano; los emails enviados desde sus propias herramientas no se cuentan.')}</p></div>`;
}
function rankCard(r) {
  if (r == null) return '';
  return `<div class="card"><h2>${t('Companies by calls logged, last 7 days', 'Empresas por llamadas registradas, últimos 7 días')}</h2>${r.length ? table(r.slice(0, 20).map((x, i) => ({ '#': i + 1, org: x.org, [t('Calls', 'Llamadas')]: x.calls, [t('Answered', 'Contestadas')]: x.answered, [t('Answer rate', 'Tasa de contestación')]: x.calls ? Math.round(x.answered / x.calls * 100) + ' %' : '-', [t('Visits', 'Visitas')]: x.visits }))) : `<p class="mut">${t('No company has logged activity in 7 days.', 'Ninguna empresa ha registrado actividad en 7 días.')}</p>`}</div>`;
}
function outCard(c) {
  if (!c) return '';
  const tot = Object.values(c).reduce((a, b) => a + b, 0);
  const G = [['answered', t('Answered', 'Contestó'), '#13805a'], ['no_answer', t('No answer', 'No contestó'), '#8a9bb3'], ['voicemail', t('Voicemail', 'Buzón'), '#5b6b82'], ['interested', t('Interested', 'Interesado'), '#0b6bd3'], ['call_back', t('Call back later', 'Volver a llamar'), '#d98a1c'], ['not_interested', t('Not interested', 'No le interesa'), '#b42318']];
  const known = G.reduce((a, [k]) => a + (c[k] || 0), 0), other = tot - known;
  return `<div class="card"><h2>${t('Result of logged calls, 14 days', 'Resultado de las llamadas registradas, 14 días')}</h2>${tot ? `<div class="ops-ob" role="img" aria-label="${t('Share of each result', 'Parte de cada resultado')}">${G.map(([k, , col]) => c[k] ? `<span style="flex:${c[k]};background:${col}"></span>` : '').join('')}${other ? `<span style="flex:${other};background:#dde6f1"></span>` : ''}</div>
    <ul class="ops-u">${G.map(([k, l, col]) => `<li><b>${nf(c[k] || 0)}</b><span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${col};margin-right:6px"></i>${l}</span><span class="mut" style="margin-left:auto">${Math.round((c[k] || 0) / tot * 100)} %</span></li>`).join('')}${other ? `<li><b>${nf(other)}</b><span>${t('Other', 'Otros')}</span></li>` : ''}</ul>
    <p class="mut">${nf(tot)} ${t('calls logged by all companies. Each call counts in one result only.', 'llamadas registradas por todas las empresas. Cada llamada cuenta en un solo resultado.')}</p>` : `<p class="mut">${t('No calls logged in 14 days yet.', 'Aún no hay llamadas registradas en 14 días.')}</p>`}</div>`;
}
function actCard(a) {
  if (!a || !a.length) return '';
  const C = [['call', '#0b6bd3', t('Calls', 'Llamadas')], ['visit', '#c2521a', t('Visits', 'Visitas')], ['other', '#8a9bb3', t('Other', 'Otras')]];
  const tot = (r) => r.call + r.visit + r.other, mx = Math.max(1, ...a.map(tot)), sum = (k) => a.reduce((s2, r) => s2 + r[k], 0);
  return `<div class="card"><h2>${t('Activity logged by companies, last 14 days', 'Actividad registrada por las empresas, últimos 14 días')}</h2>
    <p class="mut">${nf(sum('call'))} ${t('calls', 'llamadas')}, ${nf(sum('visit'))} ${t('visits', 'visitas')}, ${nf(sum('other'))} ${t('other (email, WhatsApp, video call)', 'otras (email, WhatsApp, videollamada)')}</p>
    <div class="ops-st" role="img" aria-label="${t('Daily activity bars', 'Barras de actividad diaria')}">${a.map((r) => `<div class="ops-sc" title="${esc(r.day)}: ${r.call} / ${r.visit} / ${r.other}"><div class="ops-sb" style="height:${Math.round(tot(r) / mx * 100)}%">${C.map(([k, c]) => r[k] ? `<span style="flex:${r[k]};background:${c}"></span>` : '').join('')}</div><small>${esc(String(r.day).slice(8, 10))}</small></div>`).join('')}</div>
    <div class="ops-lg">${C.map(([, c, l]) => `<span><i style="background:${c}"></i>${l}</span>`).join('')}</div>
    ${sum('call') + sum('visit') + sum('other') ? '' : `<p class="mut">${t('No activity logged yet. Companies log calls and visits from the lead card in My leads.', 'Aún no hay actividad registrada. Las empresas registran llamadas y visitas desde la ficha del lead en Mis leads.')}</p>`}</div>`;
}
function staleCard(x) {
  if (x == null) return '';
  const h = `<h2>${t('Companies with leads untouched for more than 14 days', 'Empresas con leads sin tocar más de 14 días')}</h2>`;
  if (!x.length) return `<div class="card">${h}<p class="mut">${t('None right now. Every company has touched the leads it got more than 14 days ago.', 'Ninguna ahora mismo. Todas las empresas han tocado los leads que recibieron hace más de 14 días.')}</p></div>`;
  return `<div class="card">${h}${table(x.map((r) => ({ org: r.org, [t('Untouched', 'Sin tocar')]: r.stale, [t('Delivered 14+ days ago', 'Entregados hace 14+ días')]: r.total, '%': Math.round(r.stale / Math.max(r.total, 1) * 100) + ' %', [t('Oldest delivery', 'Entrega más antigua')]: r.oldest ? new Date(r.oldest).toLocaleDateString() : '-' })))}<p class="mut">${t('Untouched means still "New" and no call or visit logged. Use it to talk to the company before its next batch.', 'Sin tocar quiere decir que sigue en "Nuevo" y sin llamada ni visita registrada. Sirve para hablar con la empresa antes de su próxima tanda.')}</p></div>`;
}
function surveyCard(sv) {
  if (!sv || !sv.n) return '';
  return `<div class="card"><h2>${t('What companies say about their batches', 'Qué dicen las empresas de sus tandas')}</h2><p><b style="font-size:22px">${sv.avg}</b> / 5 <span class="mut">${t('average from', 'de media en')} ${nf(sv.n)} ${t('answers', 'respuestas')}</span></p>${table((sv.recent || []).map((x) => ({ at: x.at, org: x.org, score: x.score, comment: x.comment || '' })), ['at', 'org', 'score', 'comment'], { at: (v) => dt(v) })}</div>`;
}
async function monthReport(d) {
  const sales = await rpc('lp_admin_sales').catch(() => []), mo = new Date().toISOString().slice(0, 7), bm = byMonth(Array.isArray(sales) ? sales : []).filter((x) => x.month === mo);
  const bt = (d.b.batches || []).filter((x) => String(x.at || '').slice(0, 7) === mo), H = (x) => esc(String(x ?? '-'));
  const row = (l, v) => `<tr><td>${H(l)}</td><td style="text-align:right"><b>${H(v)}</b></td></tr>`;
  const html = `<!doctype html><html lang="${ES ? 'es' : 'en'}"><head><meta charset="utf-8"><title>LeadPool Club ${mo}</title><style>body{font:15px/1.55 Inter,Arial,sans-serif;color:#0b1b33;max-width:820px;margin:32px auto;padding:0 20px}h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:28px 0 8px;border-bottom:2px solid #0b6bd3;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #dde6f1;padding:6px 8px;text-align:left;font-size:14px}.m{color:#5b6b82}</style></head><body>
<h1>LeadPool Club · ${t('Monthly summary', 'Resumen del mes')} ${mo}</h1><p class="m">${t('Generated on', 'Generado el')} ${new Date().toLocaleString()} · ${t('internal document, not sent to anyone', 'documento interno, no se envía a nadie')}</p>
<h2>${t('The month in numbers', 'El mes en cifras')}</h2><table>${row(t('Companies registered', 'Empresas registradas'), d.fm ? d.fm.registered : '-')}${row(t('Companies approved', 'Empresas aprobadas'), d.fm ? d.fm.approved : '-')}${row(t('Batches released', 'Tandas soltadas'), bt.length)}${row(t('Leads delivered', 'Leads entregados'), nf(bt.reduce((a, x) => a + Number(x.n || 0), 0)))}${row(t('Network sales', 'Ventas de la red'), bm.reduce((a, x) => a + x.network_sales, 0))}${row(t('Commission (estimate)', 'Comisión (estimada)'), bm.map((x) => nf(x.commission) + ' ' + x.currency).join(', ') || '0')}${d.sv && d.sv.n ? row(t('Average batch rating', 'Valoración media de las tandas'), d.sv.avg + ' / 5') : ''}</table>
<h2>${t('Companies', 'Empresas')}</h2><table><tr><th>${t('Company', 'Empresa')}</th><th>${t('Status', 'Estado')}</th><th>${t('Delivered', 'Entregados')}</th><th>${t('Worked', 'Trabajados')}</th><th>${t('Positive', 'Positivos')}</th><th>${t('Sales', 'Ventas')}</th><th>${t('Health', 'Salud')}</th></tr>${(d.b.orgs || []).map((o) => `<tr><td>${H(o.name)}</td><td>${H(o.status)}</td><td>${nf(o.perf.delivered)}</td><td>${nf(o.perf.used)}</td><td>${nf(o.perf.positive)}</td><td>${nf(o.perf.sales)}</td><td>${H(health(o).l)}</td></tr>`).join('')}</table>
${Array.isArray(d.gw) ? `<h2>${t('Last 12 weeks', 'Últimas 12 semanas')}</h2><table><tr><th>${t('Week', 'Semana')}</th><th>${t('Registered', 'Registradas')}</th><th>${t('Approved', 'Aprobadas')}</th><th>${t('New buyers', 'Compradores nuevos')}</th><th>${t('Delivered', 'Entregados')}</th></tr>${d.gw.map((w) => `<tr><td>${H(w.week)}</td><td>${nf(w.companies)}</td><td>${nf(w.approved)}</td><td>${nf(w.buyers_new)}</td><td>${nf(w.delivered)}</td></tr>`).join('')}</table>` : ''}
${d.sat && d.sat.buckets ? `<h2>${t('Saturation (30 days)', 'Saturación (30 días)')}</h2><p>${t('Leads delivered', 'Leads entregados')}: ${nf(d.sat.leads)} · ${t('to 2 companies', 'a 2 empresas')}: ${nf(d.sat.buckets['2'])} · ${t('to 3 or more', 'a 3 o más')}: ${nf(d.sat.buckets['3+'])}</p>` : ''}
<p class="m" style="margin-top:30px">${t('Figures from the LeadPool database at the time of download. Commission is 5 % of network sales unless the sale has its own rate.', 'Cifras de la base de LeadPool en el momento de la descarga. La comisión es el 5 % de las ventas de la red salvo que la venta tenga su propia tasa.')}</p></body></html>`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })); a.download = 'leadpool-summary-' + mo + '.html'; a.click(); audit('export_month_summary', mo);
}
function dqCard(q) {
  if (!q) return '';
  const inv = Number(q.investors_active || 0), ec = q.email_check || {};
  return `<div class="card"><h2>${t('Data quality', 'Calidad de los datos')}</h2>
    <p class="${inv ? 'errmsg' : 'okmsg'}" style="font-weight:700">${inv ? t('Warning: ', 'Atención: ') + nf(inv) + t(' Eco Beach City investors are active in the network. Review now.', ' inversores de Eco Beach City están activos en la red. Revisar ya.') : t('Eco Beach City investors in the network: 0. Checked ', 'Inversores de Eco Beach City en la red: 0. Comprobado ') + dt(q.checked_at) + '.'}</p>
    <div class="kpis">${kpi(t('Active buyers', 'Compradores activos'), nf(q.active))}${kpi(t('Email verified (MX)', 'Email verificado (MX)'), nf(ec.ok || 0))}${kpi(t('Email domain without MX', 'Dominio sin MX'), nf(ec.no_mx || 0))}${kpi(t('Repeated emails', 'Emails repetidos'), nf(q.dup_emails))}${kpi(t('Without country', 'Sin país'), nf(q.no_country))}${kpi(t('Without phone', 'Sin teléfono'), nf(q.no_phone))}${kpi(t('Opted out (all time)', 'Bajas (total)'), nf(q.opted_out))}${kpi(t('Archived (bounces and others)', 'Archivados (rebotes y otros)'), nf(q.archived))}</div>
    <p class="mut">${t('Read only: nothing is changed or deleted from here.', 'Solo lectura: desde aquí no se cambia ni se borra nada.')}</p></div>`;
}
function orgPage(o, h, sz, szw, n, steps, bt) {
  const H = (v) => esc(String(v ?? '-')), a = (S.act || {})[o.id] || {}, al = (S.al || []).find((x) => x.org === o.name);
  const html = `<!doctype html><html lang="${ES ? 'es' : 'en'}"><head><meta charset="utf-8"><title>${H(o.name)} · LeadPool Club</title><style>body{font:15px/1.55 Inter,Arial,sans-serif;color:#0b1b33;max-width:860px;margin:30px auto;padding:0 20px}h1{font-size:26px;margin:0}h2{font-size:17px;margin:24px 0 8px;border-bottom:2px solid #0b6bd3;padding-bottom:4px}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #dde6f1;padding:6px 8px;text-align:left;font-size:14px}.m{color:#5b6b82}.k{display:inline-block;border-radius:99px;padding:2px 10px;font-weight:700;background:${h.k === 'g' ? '#e7f6ef' : h.k === 'o' ? '#fff2dd' : '#fde8e6'}}@media print{button{display:none}}</style></head><body>
<button onclick="print()">${t('Print', 'Imprimir')}</button><h1>${H(o.name)}</h1><p class="m">${H(o.status)} · ${t('zones', 'zonas')}: ${H((o.zones || []).join(', '))} · ${t('generated', 'generado')} ${new Date().toLocaleString()}</p>
<h2>${t('Health', 'Salud')}</h2><p><span class="k">${H(h.l)}</span> ${H(h.why.join('. '))}</p>
<h2>${t('Funnel', 'Embudo')}</h2><table><tr>${steps.map(([l]) => `<th>${H(l)}</th>`).join('')}</tr><tr>${steps.map(([, v]) => `<td>${nf(v || 0)}</td>`).join('')}</tr></table><p class="m">${t('Reply rate', 'Tasa de respuesta')}: ${H(o.perf.reply_rate)} %</p>
<h2>${t('Activity logged (30 days)', 'Actividad registrada (30 días)')}</h2><p>${nf(a.call || 0)} ${t('calls', 'llamadas')} · ${nf(a.visit || 0)} ${t('visits', 'visitas')} · ${nf(a.meeting || 0)} ${t('video calls', 'videollamadas')}</p>
${al ? `<h2>${t('Last 14 days', 'Últimos 14 días')}</h2><p>${nf(al.complaints)} ${t('complaints', 'quejas')} · ${nf(al.bounces)} ${t('bounces', 'rebotes')} · ${nf(al.unsubs)} ${t('unsubscribes', 'bajas')} ${t('of', 'de')} ${nf(al.delivered_14d)}</p>` : ''}
<h2>${t('Batches', 'Tandas')}</h2>${bt.length ? `<table><tr><th>${t('Date', 'Fecha')}</th><th>${t('Leads', 'Leads')}</th><th>${t('Worked', 'Trabajados')}</th></tr>${bt.map((x) => `<tr><td>${dt(x.at)}</td><td>${nf(x.n)}</td><td>${nf(x.used)}</td></tr>`).join('')}</table>` : `<p class="m">-</p>`}
<h2>${t('Suggested next batch', 'Próxima tanda sugerida')}</h2><p>${sz ? nf(sz) + ' leads' : t('none for now', 'ninguna por ahora')}. <span class="m">${H(szw)}</span></p>
<h2>${t('Internal note', 'Nota interna')}</h2><p>${H(n.note || '-')}</p>${(n.tags || []).length ? `<p class="m">#${(n.tags || []).map(H).join(' #')}</p>` : ''}
<p class="m" style="margin-top:28px">${t('Internal document of LeadPool Club. Do not share outside the team.', 'Documento interno de LeadPool Club. No compartir fuera del equipo.')}</p></body></html>`;
  const w = window.open(URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), '_blank'); if (!w) alert(t('Allow pop-ups to open the page.', 'Permite ventanas emergentes para abrir la página.')); audit('company_full_page', o.name);
}
const GK = [['approved', t('Companies approved', 'Empresas aprobadas')], ['batches', t('Batches released', 'Tandas soltadas')], ['delivered', t('Leads delivered', 'Leads entregados')], ['sale', t('Companies with a sale', 'Empresas con una venta')]];
function goalsCard(b, fm) {
  let g = {}; try { g = JSON.parse((b.settings || {}).goals_month || '{}'); } catch (e) { g = {}; }
  const mo = new Date().toISOString().slice(0, 7), bt = (b.batches || []).filter((x) => String(x.at || '').slice(0, 7) === mo);
  const have = { approved: fm ? Number(fm.approved || 0) : 0, sale: fm ? Number(fm.sale || 0) : 0, batches: bt.length, delivered: bt.reduce((a, x) => a + Number(x.n || 0), 0) };
  const set = GK.filter(([k]) => Number(g[k]) > 0);
  return `<div class="card"><h2>${t('Goals this month', 'Objetivos de este mes')}</h2>${set.length ? set.map(([k, l]) => { const v = have[k], G = Number(g[k]), w = Math.min(100, Math.round((v / G) * 100));
    return `<div class="lpi-r" style="grid-template-columns:200px 1fr 90px"><span>${esc(l)}</span><span class="lpi-b"><i style="--w:${w}%;width:${w}%"></i></span><b>${nf(v)} / ${nf(G)}</b></div>`; }).join('') : `<p class="mut">${t('No goals set for this month yet.', 'Aún no hay objetivos para este mes.')}</p>`}
    <p class="mut">${t('Companies approved and with a sale count those registered this month.', 'Empresas aprobadas y con venta cuentan las registradas este mes.')}</p><button class="btn sm" id="goal-edit" type="button">${t('Set goals', 'Poner objetivos')}</button> <button class="btn sm" id="mrep" type="button">${t('Download monthly summary', 'Descargar resumen del mes')}</button></div>`;
}
function editGoals(st) {
  let g = {}; try { g = JSON.parse(st.goals_month || '{}'); } catch (e) { g = {}; }
  const d = document.createElement('dialog'); d.className = 'lpx-dlg';
  d.innerHTML = `<form method="dialog"><h3>${t('Goals this month', 'Objetivos de este mes')}</h3>${GK.map(([k, l]) => `<label class="f">${esc(l)}<input type="number" min="0" name="${k}" value="${Number(g[k]) || ''}"></label>`).join('')}<div class="lpx-df"><button type="button" class="btn" data-x="1">${t('Cancel', 'Cancelar')}</button><button type="submit" class="btn blue">${t('Save', 'Guardar')}</button></div></form>`;
  document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('close', () => d.remove());
  d.querySelector('form').addEventListener('submit', async (e) => { e.preventDefault(); const v = {}; GK.forEach(([k]) => { const n = Number(d.querySelector(`[name=${k}]`).value); if (n > 0) v[k] = n; });
    try { await rpc('lp_admin_set_setting', { p_key: 'goals_month', p_value: JSON.stringify(v) }); audit('set_goals', 'goals_month', v); d.close(); show(); } catch (err) { alert(err.message); } });
  d.showModal ? d.showModal() : d.setAttribute('open', '');
}
async function tasks() {
  const [L, b] = await Promise.all([rpc('lp_admin_tasks_list'), rpc('lp_admin_batches').catch(() => ({ orgs: [] }))]);
  const today = new Date().toISOString().slice(0, 10), open = (L || []).filter((x) => !x.done), done = (L || []).filter((x) => x.done);
  const row = (x) => `<li class="ops-tk${x.done ? ' dn' : ''}"><label><input type="checkbox" data-tk="${x.id}"${x.done ? ' checked' : ''}> <span>${esc(x.title)}</span></label><small>${[x.owner ? esc(x.owner) : '', x.org ? esc(x.org) : '', x.due ? `<span class="${!x.done && x.due < today ? 'errmsg' : ''}">${dt(x.due)}</span>` : ''].filter(Boolean).join(' · ')}</small></li>`;
  body.innerHTML = `<div class="card"><h2>${t('Team tasks', 'Tareas del equipo')}</h2>
    <form id="tkf" class="row" style="align-items:flex-end;flex-wrap:wrap;gap:8px"><label class="f" style="flex:2;min-width:220px">${t('Task', 'Tarea')}<input name="ti" required maxlength="300"></label><label class="f" style="flex:1;min-width:140px">${t('Who', 'Quién')}<input name="ow" maxlength="120"></label><label class="f">${t('Due', 'Para')}<input name="du" type="date"></label><label class="f">${t('Company', 'Empresa')}<select name="or"><option value="">-</option>${(b.orgs || []).map((o) => `<option value="${o.id}">${esc(o.name)}</option>`).join('')}</select></label><button class="btn blue" type="submit">${t('Add', 'Añadir')}</button></form>
    <ul class="ops-tks">${open.map(row).join('') || `<li class="mut">${t('Nothing pending.', 'Nada pendiente.')}</li>`}</ul>
    ${done.length ? `<details><summary class="mut">${t('Done in the last 30 days', 'Hechas en los últimos 30 días')} (${done.length})</summary><ul class="ops-tks">${done.map(row).join('')}</ul></details>` : ''}
    <p class="mut">${t('Tasks are closed, never deleted.', 'Las tareas se cierran, nunca se borran.')}</p></div>`;
  $('#tkf').onsubmit = async (e) => { e.preventDefault(); const f = e.target; try { await rpc('lp_admin_task_add', { p_title: f.ti.value.trim(), p_owner: f.ow.value.trim() || null, p_due: f.du.value || null, p_org: f.or.value || null }); audit('task_add', f.ti.value.trim().slice(0, 80)); show(); } catch (err) { alert(err.message); } };
  body.onchange = async (e) => { const c = e.target.closest('[data-tk]'); if (!c) return; try { await rpc('lp_admin_task_done', { p_id: Number(c.dataset.tk), p_done: c.checked }); audit(c.checked ? 'task_done' : 'task_reopen', c.dataset.tk); show(); } catch (err) { alert(err.message); } };
}
function compareOrgs() {
  const O = (S.b && S.b.orgs) || []; if (O.length < 2) return;
  const d = document.createElement('dialog'); d.className = 'lpx-dlg'; d.style.maxWidth = '760px';
  const opt = (sel) => O.map((o, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${esc(o.name)}</option>`).join('');
  d.innerHTML = `<form method="dialog"><h3>${t('Compare companies', 'Comparar empresas')}</h3><div class="row"><select id="ca">${opt(0)}</select><select id="cb">${opt(1)}</select></div><div id="cc" style="margin-top:12px"></div><div class="lpx-df"><button type="button" class="btn" data-x="1">${t('Close', 'Cerrar')}</button></div></form>`;
  document.body.appendChild(d); d.querySelector('[data-x]').onclick = () => d.close(); d.addEventListener('close', () => d.remove());
  const M = [[t('Status', 'Estado'), (o) => o.status], [t('Zones', 'Zonas'), (o) => (o.zones || []).join(', ')], [t('Delivered', 'Entregados'), (o) => nf(o.perf.delivered)], [t('% worked', '% trabajados'), (o) => o.perf.delivered ? Math.round(o.perf.used / o.perf.delivered * 100) + ' %' : '-'],
    [t('Positive', 'Positivos'), (o) => nf(o.perf.positive)], [t('% positive of worked', '% positivos de trabajados'), (o) => o.perf.used ? Math.round(o.perf.positive / o.perf.used * 1000) / 10 + ' %' : '-'], [t('Reply rate', 'Tasa de respuesta'), (o) => (o.perf.reply_rate ?? '-') + ' %'], [t('Sales', 'Ventas'), (o) => nf(o.perf.sales)],
    [t('Health', 'Salud'), (o) => health(o).l], [t('Calls and visits (30 days)', 'Llamadas y visitas (30 días)'), (o) => { const a = (S.act || {})[o.id]; return a ? nf((a.call || 0) + (a.visit || 0)) : '0'; }], [t('Brevo connected', 'Brevo conectado'), (o) => (o.hook ? t('yes', 'sí') : t('no', 'no'))]];
  const draw = () => { const a = O[+d.querySelector('#ca').value], c = O[+d.querySelector('#cb').value];
    d.querySelector('#cc').innerHTML = `<table><thead><tr><th></th><th>${esc(a.name)}</th><th>${esc(c.name)}</th></tr></thead><tbody>${M.map(([l, f]) => `<tr><td class="mut">${esc(l)}</td><td>${esc(String(f(a)))}</td><td>${esc(String(f(c)))}</td></tr>`).join('')}</tbody></table>`; };
  d.querySelector('#ca').onchange = draw; d.querySelector('#cb').onchange = draw; draw();
  d.showModal ? d.showModal() : d.setAttribute('open', '');
}
async function auditView() {
  const r = await rpc('lp_admin_audit_list', { p_limit: 300 });
  body.innerHTML = `<div class="card"><h2>${t('What admins did', 'Qué hicieron los admins')}</h2><p class="mut">${t('Batches released, settings changed, exports and searches, with who and when. Nothing here can be edited or deleted from the console.', 'Tandas soltadas, ajustes cambiados, exportaciones y búsquedas, con quién y cuándo. Desde la consola no se puede editar ni borrar nada de aquí.')}</p>${table((r || []).map((x) => ({ at: x.at, by: x.by_email, action: x.action, target: x.target, detail: x.detail ? JSON.stringify(x.detail) : '' })), ['at', 'by', 'action', 'target', 'detail'], { at: (v) => new Date(v).toLocaleString() })}</div>`;
}
const VIEWS = { tasks, support, audit: auditView, today, network, companies, leads, money, signals, alerts, settings };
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
  const row = $('#who') && $('#who').parentNode;
  if (row && !$('#pres')) { const pb = document.createElement('button'); pb.className = 'btn sm'; pb.id = 'pres'; pb.type = 'button'; pb.title = t('Hides names, emails and phones (key P)', 'Oculta nombres, emails y teléfonos (tecla P)'); pb.onclick = () => pres(!document.body.classList.contains('ops-pres')); row.insertBefore(pb, row.firstChild.nextSibling); }
  let pr = false; try { pr = localStorage.getItem('ops-pres') === '1'; } catch (x) { /* */ } pres(pr);
  if (!$('#ops-css')) { const c = document.createElement('style'); c.id = 'ops-css'; c.textContent = '.lpx-tln{list-style:none;margin:0;padding:0 0 0 16px;border-left:2px solid var(--line)}.lpx-tln li{position:relative;margin:0 0 12px;font-size:14px}.lpx-tln li:before{content:"";position:absolute;left:-22px;top:5px;width:10px;height:10px;border-radius:50%;background:#0ea5e9}.lpx-tln li.h:before{background:#f2661b}.lpx-tln small{display:block;color:var(--mut);font-size:12.5px}.ops-fn{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:12px 0}.ops-fn div{border:1px solid var(--line);border-radius:10px;padding:8px 10px}.ops-fn b{display:block;font:700 20px/1.1 "Inter Tight",Inter,sans-serif}.ops-fn span{font-size:12.5px;color:var(--mut)}.ops-fn em{display:block;font-style:normal;font-size:12px;color:#0b6bd3;font-weight:600}.ops-g4{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:18px}.ops-gb{display:flex;align-items:flex-end;gap:3px;height:70px;border-bottom:1px solid var(--line)}.ops-gb span{flex:1;border-radius:3px 3px 0 0;min-height:2px}.ops-st{display:flex;align-items:flex-end;gap:6px;height:160px;border-bottom:1px solid var(--line);padding-top:6px}.ops-sc{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;min-width:0}.ops-sb{width:100%;display:flex;flex-direction:column-reverse;border-radius:4px 4px 0 0;overflow:hidden;min-height:2px}.ops-sb span{display:block;min-height:2px}.ops-sc small{font-size:11px;color:var(--mut);margin-top:4px}.ops-lg{display:flex;flex-wrap:wrap;gap:12px;font-size:13px;margin:10px 0 0}.ops-lg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px}.ops-hl{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.ops-hc{border:1px solid var(--line);border-radius:12px;padding:12px 14px;position:relative}.ops-hc i{position:absolute;top:14px;right:14px;width:12px;height:12px;border-radius:50%;background:#13805a}.ops-hc.o i{background:#d98a1c}.ops-hc.r i{background:#b42318}.ops-hc b{display:block;font:700 24px/1.1 "Inter Tight",Inter,sans-serif}.ops-hc span{font-size:13px;color:var(--mut)}.ops-tks{list-style:none;margin:12px 0 0;padding:0}.ops-tk{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line)}.ops-tk label{display:flex;gap:8px;align-items:center;font-weight:500}.ops-tk input{width:auto;margin:0}.ops-tk small{color:var(--mut);font-size:12.5px;white-space:nowrap}.ops-tk.dn span{text-decoration:line-through;color:var(--mut)}.lpi-r{display:grid;gap:4px 10px;align-items:center;font-size:14px;margin:0 0 10px}.lpi-b{height:9px;border-radius:9px;background:#e3ebf5;overflow:hidden;display:block}.lpi-b i{display:block;height:100%;background:linear-gradient(90deg,#f2661b,#c2521a)}.ops-u{list-style:none;margin:0;padding:0}.ops-u li{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px}.ops-u li b{font:700 22px/1 "Inter Tight",Inter,sans-serif;min-width:44px}.ops-u li .btn{margin-left:auto}.ops-d{display:block;font-size:12.5px;margin-top:4px;color:var(--mut)}.ops-d.up{color:#13805a}.ops-d.dn{color:#b42318}body.ops-pres td[data-key="email"],body.ops-pres td[data-key="phone"],body.ops-pres td[data-key="full name"],body.ops-pres td[data-key="name"],body.ops-pres #who,body.ops-pres .ops-today .mut{filter:blur(6px);user-select:none}body.ops-pres .tab[data-k=leads]{display:none}.ops-lnb{border:1px dashed #b8c7da;border-radius:12px;padding:10px 14px;margin:12px 0;background:#f8fafd}.ops-lnb h3{margin:0 0 6px;font-size:15px}.ops-lnb textarea{width:100%}.ops-lnb fieldset{border:0;padding:0;margin:8px 0 0;display:flex;flex-wrap:wrap;gap:6px 14px;font-size:14px}.ops-lnb legend{font-weight:600;margin-bottom:4px}.ops-lnb label{display:flex;gap:6px;align-items:center}.ops-lnb input{width:auto;margin:0}html.lpx-d .ops-lnb{background:#13203a;border-color:#33496b}body.ops-pres .ops-lnb{display:none}.ops-ob{display:flex;height:14px;border-radius:7px;overflow:hidden;margin:4px 0 12px}.ops-oad{margin:10px 0}.ops-mb{display:flex;align-items:flex-end;gap:3px;height:42px;border-bottom:1px solid var(--line);max-width:340px}.ops-mb span{flex:1;border-radius:2px 2px 0 0}'; document.head.appendChild(c); }
  tabs(); show();
})();
