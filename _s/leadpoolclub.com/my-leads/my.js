// LeadPool Club company panel (/my-leads/): batches received, status per lead, alerts, earnings, templates,
// Brevo webhook, suppression list and CSV with tracking links. 5-dec-2026. EN / ES.
import { sb, $, esc, nf, dt, rpc, needLogin, table, csv, links } from '/lp-sb.js?v=4';

const ES = (localStorage.getItem('lp-lang') || navigator.language || 'en').slice(0, 2) === 'es';
const t = (en, es) => (ES ? es : en);
// tanda 196b: dates and numbers in the panel language
const LOC = ES ? 'es-ES' : undefined;
// tanda 212: tolerate answers with missing parts (a new company, a partial reply) instead of breaking the view
const arr = (x) => (Array.isArray(x) ? x : []);
const nb = (b) => { b = b && typeof b === 'object' && !Array.isArray(b) ? b : {}; b.batches = arr(b.batches); b.perf = b.perf || {}; b.next = b.next || {}; b.zones = arr(b.zones); return b; };
// tanda 205: errors after an action show in a banner that does not block the page (was a browser alert)
const toastErr = (err, kind) => {
  const net = /fetch|network|abort|load failed/i.test((err && err.message) || '');
  let el = document.getElementById('lpx-etoast');
  if (!el) { el = document.createElement('div'); el.id = 'lpx-etoast'; el.setAttribute('role', 'alert'); el.style.cssText = 'position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:9999;max-width:min(560px,calc(100vw - 24px));background:#fff;color:#7a1610;border:1px solid #f1b8b2;border-left:4px solid #b42318;border-radius:10px;padding:10px 40px 10px 14px;box-shadow:0 6px 24px rgba(11,27,51,.18);font-size:14px'; document.body.appendChild(el); }
  el.innerHTML = `<b>${kind === 'dl' ? t('Download failed.', 'No se ha podido descargar.') : t('Not saved.', 'No guardado.')}</b> ${net ? t('No connection. Check it and try again.', 'Sin conexi\u00f3n. Rev\u00edsala y vuelve a intentarlo.') : t('Try again in a minute.', 'Vuelve a intentarlo en un minuto.')}<br><small style="color:#5b6b80">${esc((err && err.message) || '')}</small><button type="button" aria-label="${t('Close', 'Cerrar')}" style="position:absolute;top:6px;right:6px;border:0;background:none;font-size:18px;cursor:pointer;min-width:32px;min-height:32px;color:#5b6b80">\u00d7</button>`;
  el.querySelector('button').onclick = () => el.remove();
  clearTimeout(el._t); el._t = setTimeout(() => { if (el.isConnected) el.remove(); }, 10000);
};
window.LP_LABELS = ES
  ? { wanted: 'pedidos', sent_on: 'fecha', channel: 'canal', subject: 'asunto', by: 'quién', rows: 'filas', fmt: 'formato', full_name: 'nombre', email: 'email', phone: 'teléfono', country: 'país', language: 'idioma', score: 'nota', ready: 'a punto de comprar', zone: 'zona', status: 'estado', at: 'fecha', n: 'leads', used: 'trabajados', positive: 'positivos', open: 'abrir', what: 'qué hizo', kind: 'señal' }
  : { full_name: 'name', ready: 'ready to buy', at: 'date', n: 'leads', what: 'what they did' };
const STATUS = [['new', t('New', 'Nuevo')], ['contacted', t('Contacted', 'Contactado')], ['replied', t('Replied', 'Respondió')], ['call', t('Call', 'Llamada')], ['visit', t('Visit', 'Visita')],
  ['reserved', t('Reserved', 'Reservó')], ['bought', t('Bought', 'Compró')], ['not_interested', t('Not interested', 'No le interesa')], ['wrong_contact', t('Wrong contact', 'Contacto erróneo')]];
const S = { tab: 'batches', batch: null, rows: [] };
const TABS = [['batches', t('My batches', 'Mis tandas')], ['alerts', t('Hot now', 'Calientes ahora')], ['money', t('Earnings', 'Ganancias')], ['send', t('How to send', 'Cómo enviar')], ['data', t('Unsubscribes & duplicates', 'Bajas y duplicados')], ['help', t('Help', 'Ayuda')]];
const body = $('#body');
const kpi = (label, v) => `<div class="kpi"><b>${v}</b><span>${esc(label)}</span></div>`;

const NEWS_V = '2026-12-24b';
const newsSeen = () => { try { return localStorage.getItem('lp-news-seen') === NEWS_V; } catch (e) { return true; } };
function tabs() {
  if (S.tab === 'help') { try { localStorage.setItem('lp-news-seen', NEWS_V); } catch (e) { /* private mode */ } }
  $('#tabs').innerHTML = TABS.map(([k, l]) => `<span class="tab${S.tab === k ? ' on' : ''}" data-k="${k}">${l}${k === 'help' && !newsSeen() ? ` <i class="lp-newdot" role="img" aria-label="${t('New features', 'Novedades')}" title="${t('New features', 'Novedades')}"></i>` : ''}</span>`).join('');
  $('#tabs').onclick = (e) => { const x = e.target.closest('.tab'); if (!x) return; S.tab = x.dataset.k; tabs(); show(); };
  $('#tabs').onkeydown = (e) => { if (e.key !== 'Enter' && e.key !== ' ') return; const x = e.target.closest('.tab'); if (!x) return; e.preventDefault(); S.tab = x.dataset.k; tabs(); show(); };
}
async function guard(fn) {
  body.innerHTML = `<p class="mut" id="lpx-ld" role="status">${t('Loading…', 'Cargando…')}</p>`;
  const t0 = performance.now();
  // tanda 204: if loading takes long (slow or no connection), say so instead of a silent "Loading…"
  const slowT = setTimeout(() => { const l = document.getElementById('lpx-ld'); if (l) l.textContent = t('Still loading. This is taking longer than usual: check your connection, or wait a few more seconds.', 'Sigue cargando. Est\u00e1 tardando m\u00e1s de lo normal: revisa tu conexi\u00f3n o espera unos segundos m\u00e1s.'); }, 4000);
  try { await fn(); clearTimeout(slowT); if (window.LPT) window.LPT.view(S.tab, performance.now() - t0); } catch (e) {
    clearTimeout(slowT);
    const netErr = /fetch|network|abort|load failed/i.test(e.message || '');
    if (window.LPT) window.LPT.log('view', (S && S.tab ? S.tab + ': ' : '') + (e.message || e));
    body.innerHTML = `<div class="card"><p class="errmsg">${esc(/not allowed/.test(e.message) ? t('Your account is not linked to an approved company yet.', 'Tu cuenta aún no está vinculada a una empresa aprobada.') : netErr ? t('Could not reach the server. Check your connection and try again.', 'No se pudo conectar con el servidor. Revisa la conexión y vuelve a intentarlo.') : t('Something went wrong on our side. Try again in a minute; if it keeps happening, open Diagnostics and send us the report.', 'Algo ha fallado por nuestra parte. Vuelve a intentarlo en un minuto; si sigue pasando, abre Diagn\u00f3stico y env\u00edanos el informe.'))}</p>${!netErr && !/not allowed/.test(e.message) ? `<p class="mut" style="font-size:12.5px">${t('Technical detail', 'Detalle t\u00e9cnico')}: ${esc(e.message || '')}</p>` : ''}<p class="row"><button class="btn" type="button" id="gretry">${t('Try again', 'Reintentar')}</button><a class="btn" href="/dashboard">${t('Go to my dashboard', 'Ir a mi panel')}</a><button class="btn" type="button" id="gdiag">${t('Diagnostics', 'Diagnóstico')}</button></p></div>`;
    const gr = $('#gretry'); if (gr) gr.onclick = () => guard(fn);
    const gd = $('#gdiag'); if (gd) gd.onclick = () => window.LPT && window.LPT.open();
  }
}

// tanda 101: how the next batch is decided, with the company's own numbers, and tips from its funnel (plan 1083, 1084)
function howNext(b) {
  const p = b.perf || {}, nx = b.next || {}, last = (b.batches || [])[0];
  if (!last) return '';
  const pct = (a, c) => (c ? Math.round((a / c) * 100) : 0);
  const usedLast = last.used || 0, need = nx.or_when_used || 0, left = Math.max(0, need - usedLast);
  const workRate = pct(p.used || 0, p.delivered || 0), posRate = p.used ? Math.round(((p.positive || 0) / p.used) * 1000) / 10 : 0;
  const when = nx.after ? new Date(nx.after) : null, now = Date.now();
  const rows = [
    [t('Worked from your last batch', 'Trabajado de tu última tanda'), `${nf(usedLast)} / ${nf(last.n)} (${pct(usedLast, last.n)} %)`, need ? (left ? t(`${nf(left)} more to open the next one early`, `Te faltan ${nf(left)} para abrir la siguiente antes`) : t('Enough to open the next one early', 'Suficiente para abrir la siguiente antes')) : ''],
    [t('Earliest date', 'Fecha más temprana'), when ? when.toLocaleDateString(ES ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short' }) : '-', when ? (when.getTime() <= now ? t('Date reached', 'Fecha cumplida') : t(`In ${Math.ceil((when.getTime() - now) / 864e5)} days, or sooner if you reach the worked leads above`, `En ${Math.ceil((when.getTime() - now) / 864e5)} días, o antes si llegas a los trabajados de arriba`)) : ''],
    [t('Size of the next batch', 'Tamaño de la próxima tanda'), nx.size ? nf(nx.size) : '-', t('It grows when you work more of each batch and get positive replies', 'Crece cuando trabajas más de cada tanda y consigues respuestas positivas')],
    [t('Your positive replies', 'Tus respuestas positivas'), `${nf(p.positive || 0)} (${String(posRate).replace('.', ES ? ',' : '.')} % ${t('of worked', 'de los trabajados')})`, ''],
  ];
  const tips = [];
  if (workRate < 30) tips.push(t('You have worked less than a third of your leads. Start with the ones marked hot or with the best score: they unlock the next batch fastest.', 'Has trabajado menos de un tercio de tus leads. Empieza por los calientes o los de mejor nota: son los que antes abren la siguiente tanda.'));
  if (p.used >= 20 && posRate < 3) tips.push(t('Few positive replies so far. Try a shorter first message with one question, and write in the buyer\'s language.', 'Pocas respuestas positivas por ahora. Prueba un primer mensaje más corto con una sola pregunta, y escribe en el idioma del comprador.'));
  if ((p.positive || 0) >= 5 && !(p.sales || 0)) tips.push(t('You have interested buyers but no sale yet. Offer a video call or a visit date to the ones who replied.', 'Tienes compradores interesados pero aún ninguna venta. Ofrece una videollamada o una fecha de visita a los que respondieron.'));
  if (!tips.length) tips.push(t('Good balance between worked leads and replies. Keep logging calls and statuses so your next batch grows.', 'Buen equilibrio entre leads trabajados y respuestas. Sigue registrando llamadas y estados para que tu próxima tanda crezca.'));
  return `<details class="card lpx-how"><summary><b>${t('How your next batch is decided', 'Cómo se decide tu próxima tanda')}</b></summary><table class="lpx-howt"><tbody>${rows.map(([a, v, n]) => `<tr><th scope="row">${esc(a)}</th><td><b>${esc(v)}</b>${n ? `<br><span class="mut">${esc(n)}</span>` : ''}</td></tr>`).join('')}</tbody></table><h3 style="font-size:15px;margin:12px 0 6px">${t('Tips for your numbers', 'Consejos para tus números')}</h3><ul style="margin:0;padding-left:18px">${tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>`;
}

async function batches() {
  let b;
  // tanda 97: ask for the rows of the batch that will open (same request as openBatch, so it is shared)
  try { const lb = S.batch || localStorage.getItem('lpx-firstb'); if (lb && lb !== 'all') rpc('lp_my_batch_rows', { p_batch: lb }).catch(() => null); } catch (e) { /* ignore */ }
  try { b = await rpc('lp_my_batches').then(nb); } catch (err) { const off = offGet(); if (off && !navigator.onLine) { body.innerHTML = `<div id="rows"></div>`; return openBatch(off.id); } throw err; }
  const p = b.perf || {}, nx = b.next || {};
  const nextTxt = !b.batches.length ? t('Your first batch is being prepared after approval.', 'Tu primera tanda se prepara tras la aprobación.')
    : t(`Next batch: about ${nf(nx.size)} leads, from ${dt(nx.after)} or as soon as you have worked ${nf(nx.or_when_used)} leads of the last one.`,
        `Próxima tanda: unos ${nf(nx.size)} leads, desde el ${dt(nx.after)} o en cuanto hayas trabajado ${nf(nx.or_when_used)} leads de la última.`);
  const rate = p.used ? (p.positive / p.used) * 100 : null;
  const tip = !b.batches.length ? '' : `<p class="lpx-tip">${p.delivered && p.used / p.delivered < 0.3
    ? t('Tip: work at least 30 % of your last batch to open the next one sooner.', 'Consejo: trabaja al menos el 30 % de tu última tanda para abrir antes la siguiente.')
    : rate !== null && rate < 2
      ? t('Tip: few replies so far. Try a shorter first email with one question, and test two subject lines.', 'Consejo: pocas respuestas por ahora. Prueba un primer email más corto con una pregunta y dos asuntos distintos.') + ` <a href="${ES ? '/es/blog/primer-email-a-un-lead/' : '/blog/first-email-to-a-shared-lead/'}">${t('See the guide', 'Ver la guía')}</a>`
      : t('Good pace. Companies with replies and visits unlock buyers with a score of 90 or more.', 'Buen ritmo. Las empresas con respuestas y visitas desbloquean compradores con nota de 90 o más.')}</p>`;
  // tanda 96: reserve the space of the Your day card (filled by lp-panel.js) so the page does not jump
  let dayH = 0; try { dayH = Math.min(600, Number(localStorage.getItem('lpx-dayh-' + (innerWidth < 700 ? 'm' : 'd'))) || 0); } catch (e) { /* ignore */ }
  body.innerHTML = `<div class="card lpx-dayc" id="lpx-dayc" data-slot style="min-height:${dayH || (innerWidth < 700 ? 300 : 190)}px"></div><div class="kpis">${kpi(t('Leads received', 'Leads recibidos'), nf(p.delivered))}${kpi(t('Worked', 'Trabajados'), nf(p.used))}${kpi(t('Positive (reply, call, visit)', 'Positivos (respuesta, llamada, visita)'), nf(p.positive))}${kpi(t('Sales from the network', 'Ventas de la red'), nf(p.sales))}${p.used ? kpi(t('Positive rate', 'Tasa de positivos'), (Math.round((p.positive / p.used) * 1000) / 10).toLocaleString(ES ? 'es-ES' : 'en-US') + ' %') : ''}</div>
   <div class="card lpx-next"><p class="lpx-nt">${esc(nextTxt)}</p>${b.batches.length && nx.or_when_used ? `<div class="lpx-tide"><i style="--w:${Math.min(100, Math.round((b.batches[0].used / nx.or_when_used) * 100))}%"></i></div><p class="lpx-tl">${nf(b.batches[0].used)} / ${nf(nx.or_when_used)} ${t('leads worked from your last batch', 'leads trabajados de tu última tanda')}</p>` : ''}${tip}<p class="mut">${t('We never send all leads at once: each buyer gets few projects, only in the zones they like (yours: ', 'Nunca enviamos todos los leads de golpe: cada comprador recibe pocos proyectos, solo de las zonas que le gustan (las tuyas: ')}${esc((b.zones || []).join(', '))}). ${t('Companies that work their leads get bigger batches.', 'Las empresas que trabajan sus leads reciben tandas más grandes.')}</p></div>${howNext(b)}
   <div class="card"><h2>${t('Batches', 'Tandas')}</h2>${b.batches.length ? table(b.batches.map((x) => ({ ...x, open: x.batch_id })), ['at', 'n', 'used', 'positive', 'open'], {
      at: (v) => dt(v), open: (id) => `<button class="btn sm blue" data-batch="${id}">${t('Open', 'Abrir')}</button> <button class="btn sm" data-csv="${id}">CSV</button> <button class="btn sm" data-crm="hubspot" data-b="${id}" title="${t('CSV ready to import into HubSpot', 'CSV listo para importar en HubSpot')}">HubSpot</button> <button class="btn sm" data-crm="pipedrive" data-b="${id}" title="${t('CSV ready to import into Pipedrive', 'CSV listo para importar en Pipedrive')}">Pipedrive</button>` }) : `<div class="lpx-empty"><p>${t('You have no batches yet. This is what happens next:', 'Aún no tienes tandas. Esto es lo que pasa ahora:')}</p><ol><li>${t('LeadPool reviews and approves your company.', 'LeadPool revisa y aprueba tu empresa.')}</li><li>${t('Your first batch appears here, with buyers for your zones.', 'Tu primera tanda aparece aquí, con compradores de tus zonas.')}</li><li>${t('Meanwhile, read', 'Mientras tanto, lee')} <button type="button" class="btn sm" data-goto="send">${t('How to send', 'Cómo enviar')}</button> ${t('and add your own leads in', 'y añade tus propios leads en')} <button type="button" class="btn sm" data-goto="data">${t('Unsubscribes & duplicates', 'Bajas y duplicados')}</button> ${t('so they stay out of any commission.', 'para que queden fuera de cualquier comisión.')}</li></ol><p><a href="${t('/welcome-kit/', '/es/kit-de-bienvenida/')}" target="_blank" rel="noopener">${t('Welcome kit: every guide and template for your first batch', 'Kit de bienvenida: todas las guías y plantillas para tu primera tanda')}</a></p></div>`}</div>
   <div id="srv"></div><p class="mut lpx-help">${t('Questions about your leads or your batches? Write to us at', '¿Dudas sobre tus leads o tus tandas? Escríbenos a')} <a style="color:inherit;text-decoration:underline" href="mailto:partners@leadpoolclub.com?subject=${encodeURIComponent(t('Help with My leads', 'Ayuda con Mis leads'))}">partners@leadpoolclub.com</a>.</p>
   <div id="twc"></div><div id="wk"></div>
   <div id="zrq"></div>
   <div id="prg"></div>
   <div class="card"><h2>${t('Search all your leads', 'Buscar en todos tus leads')}</h2><div class="row"><input id="gq" type="search" placeholder="${t('Name, email, country or status, in every batch', 'Nombre, email, país o estado, en todas las tandas')}" aria-label="${t('Search all your leads', 'Buscar en todos tus leads')}" style="max-width:420px"><button class="btn blue" id="gqb" type="button">${t('Search', 'Buscar')}</button><button class="btn" id="gqa" type="button">${t('See all', 'Ver todos')}</button></div></div>
   <div id="rows"></div>`;
  const gs = () => openBatch('all', $('#gq').value.trim()); $('#gqb').onclick = gs; $('#gqa').onclick = () => { $('#gq').value = ''; gs(); }; $('#gq').onkeydown = (e) => { if (e.key === 'Enter') gs(); };
  survey(b);
  progress(b);
  week();
  twice();
  zoneReq(b);
  try { if (b.batches.length) localStorage.setItem('lpx-firstb', String(b.batches[0].batch_id)); } catch (e) { /* ignore */ }
  if (b.batches.length) openBatch(S.batch || b.batches[0].batch_id);
  // tanda 94: warm the previous batch in idle time so switching to it opens from the 60 s copy
  if (b.batches.length > 1 && window.lpIdle && navigator.onLine !== false && !(navigator.connection && navigator.connection.saveData)) { const nx = b.batches.find((x) => x.batch_id !== (S.batch || b.batches[0].batch_id)); if (nx) setTimeout(() => window.lpIdle(() => rpc('lp_my_batch_rows', { p_batch: nx.batch_id }).catch(() => null)), 3000); }
}
// tanda 165: which languages the leads of this batch speak, so the team writes to each one in theirs
const LNM = { es: 'Espa\u00f1ol', en: 'English', de: 'Deutsch', fr: 'Fran\u00e7ais', pt: 'Portugu\u00eas', it: 'Italiano', nl: 'Nederlands', id: 'Bahasa Indonesia' };
function langMix(rows) {
  const live = (rows || []).filter((r) => !r.opted_out); if (live.length < 2) return '';
  const c = {}; live.forEach((r) => { const l = String(r.language || '').slice(0, 2).toLowerCase() || '?'; c[l] = (c[l] || 0) + 1; });
  const top = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 5);
  return `<p class="mut" id="lpx-lmix">${t('Languages in this list', 'Idiomas de esta lista')}: ${top.map(([l, n]) => `<b>${esc(LNM[l] || (l === '?' ? t('unknown', 'sin dato') : l))}</b> ${Math.round(100 * n / live.length)} %`).join(', ')}. ${t('Write to each lead in their language: the templates in Send come in English, Spanish, German, French, Portuguese, Italian and Dutch.', 'Escribe a cada lead en su idioma: las plantillas de Enviar est\u00e1n en ingl\u00e9s, espa\u00f1ol, alem\u00e1n, franc\u00e9s, portugu\u00e9s, italiano y neerland\u00e9s.')}</p>`;
}
async function openBatch(id, q) {
  S.batch = id;
  const ALL = id === 'all';
  $('#rows').innerHTML = `<p class="mut">${t('Loading leads…', 'Cargando leads…')}</p>`;
  let OFF = null;
  try { S.rows = await rpc('lp_my_batch_rows', { p_batch: ALL ? null : id }); if (!ALL) offPut(id, S.rows); }
  catch (err) {
    const off = offGet(); if (off && off.id === id) { S.rows = off.rows; OFF = off; }
    else {
      // tanda 210: the leads list could not load; say so with a retry instead of a stuck "Loading leads..."
      const net = /fetch|network|abort|load failed/i.test(err.message || '');
      $('#rows').innerHTML = `<div class="card"><p class="errmsg" role="alert">${net ? t('Could not load the leads: no connection. Check it and try again.', 'No se han podido cargar los leads: sin conexi\u00f3n. Rev\u00edsala y vuelve a intentarlo.') : t('Could not load the leads. Try again in a minute.', 'No se han podido cargar los leads. Vuelve a intentarlo en un minuto.')}</p><p class="mut" style="font-size:12.5px">${t('Technical detail', 'Detalle t\u00e9cnico')}: ${esc(err.message || '')}</p><button class="btn" type="button" id="rowsretry">${t('Try again', 'Reintentar')}</button></div>`;
      $('#rowsretry').onclick = () => openBatch(id, q);
      if (window.LPT) window.LPT.log('rows', err.message || String(err));
      return;
    }
  }
  window.LP_BUDGET = {}; (S.rows || []).forEach((r) => { if (Number(r.budget_min) > 0) window.LP_BUDGET[r.token] = Number(r.budget_min); });
  const zoneOf = (r) => Object.entries(r.interests || {}).sort((a, b) => b[1] - a[1])[0];
  $('#rows').innerHTML = `<div class="card"><div class="top"><h2 style="margin:0">${ALL ? t('All your leads, every batch', 'Todos tus leads, de todas las tandas') : t('Leads in this batch', 'Leads de esta tanda')} (${nf(S.rows.length)})</h2>
    <input id="flt" placeholder="${t('Filter by name, country, status…', 'Filtrar por nombre, país, estado…')}" style="max-width:300px"></div>
    <p class="mut">${t('Change the status as you work each lead: it improves the score of every buyer and gets you bigger batches.', 'Cambia el estado según trabajas cada lead: mejora la nota de cada comprador y te da tandas más grandes.')}</p>
    ${langMix(S.rows)}<div id="tbl"></div></div>`;
  const draw = () => {
    const f = ($('#flt').value || '').toLowerCase();
    const rows = S.rows.filter((r) => !f || [r.full_name, r.email, r.country, r.status, r.language].join(' ').toLowerCase().includes(f));
    $('#tbl').innerHTML = table(rows.slice(0, 500), ['full_name', 'email', 'phone', 'country', 'language', 'score', 'ready', 'zone', 'status'], {
      full_name: (v, r) => esc(v || '-') + prio(r) + (r.opted_out ? ' <span class="pill r">' + t('opted out', 'baja') + '</span>' : ''),
      email: (v) => v ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : '-',
      phone: (v) => esc(v || '-'),
      score: (v) => `<span class="pill${v >= 70 ? ' g' : ''}">${v}</span>`,
      ready: (v) => `<span class="pill${v >= 60 ? ' o' : ''}">${v}</span>`,
      zone: (_, r) => { const z = zoneOf(r); return z ? esc(z[0]) + ' ' + z[1] : '-'; },
      status: (v, r) => `<select data-tok="${r.token}" style="min-width:140px">${STATUS.map(([k, l]) => `<option value="${k}"${k === v ? ' selected' : ''}>${l}</option>`).join('')}</select>`,
    }) + (rows.length > 500 ? `<p class="mut">${t('Showing 500. Download the CSV for all.', 'Se muestran 500. Descarga el CSV para verlos todos.')}</p>` : '');
  };
  if (OFF) { const w = document.createElement('div'); w.className = 'card'; w.style.borderColor = '#d98a1c'; w.innerHTML = `<p style="margin:0"><b>${t('No connection: read-only copy saved on', 'Sin conexión: copia de solo lectura guardada el')} ${new Date(OFF.at).toLocaleString(LOC)}.</b> ${t('Changes are disabled until you are back online.', 'Los cambios están desactivados hasta que vuelvas a tener conexión.')}</p>`; $('#rows').insertBefore(w, $('#rows').firstChild); setInterval(() => document.querySelectorAll('#rows select[data-tok], #rows .lpx-nb').forEach((x) => { x.disabled = true; }), 1000); }
  if (q) $('#flt').value = q;
  let ft = null; $('#flt').oninput = () => { clearTimeout(ft); ft = setTimeout(draw, 160); }; draw();
  insights(S.rows);
  if (!ALL) campaigns(id);
  if (ALL) $('#rows').scrollIntoView({ block: 'start' });
}
// tanda 21 (14-dic-2026): priority of each lead (with the reason), quality of the batch, and leads by zone and country
function prio(r) {
  const why = [];
  if (r.ready >= 60) why.push(t('ready to buy ', 'a punto de comprar ') + r.ready);
  if (r.score >= 85) why.push(t('score ', 'nota ') + r.score);
  const k = why.length ? 'hot' : r.score >= 65 ? 'warm' : '';
  if (!k) return '';
  return ` <span class="lpp-pr" data-pr="${k}" data-l="${k === 'hot' ? t('hot', 'caliente') : t('warm', 'templado')}" title="${esc(k === 'hot' ? t('Contact first: ', 'Contacta primero: ') + why.join(', ') : t('Good score: ', 'Buena nota: ') + r.score)}"></span>`;
}
const ROLE = /^(info|admin|sales|contact|office|hello|support|noreply|no-reply|webmaster|marketing)@/i;
const DISP = /@(mailinator|guerrillamail|10minutemail|tempmail|yopmail|trashmail|sharklasers|getnada|dispostable)\./i;
function insights(rows) {
  if (!rows || !rows.length) return;
  const seen = {}, dup = [], bad = [], role = [], disp = [];
  rows.forEach((r) => { const e = String(r.email || '').trim().toLowerCase(); if (!e) return; if (seen[e]) dup.push(r); seen[e] = 1;
    if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(e)) bad.push(r); else if (ROLE.test(e)) role.push(r); else if (DISP.test(e)) disp.push(r); });
  const out = rows.filter((r) => r.opted_out).length, wrong = rows.filter((r) => r.status === 'wrong_contact').length, noph = rows.filter((r) => !r.phone).length;
  const ok = rows.length - out - bad.length - disp.length - dup.length;
  const pos = (r) => ['replied', 'call', 'visit', 'reserved', 'bought'].includes(r.status);
  const by = (f) => { const m = {}; rows.forEach((r) => { const k = f(r) || '-'; (m[k] = m[k] || [0, 0, 0]); m[k][0]++; if (r.status !== 'new') m[k][1]++; if (pos(r)) m[k][2]++; }); return Object.entries(m).sort((a, b) => b[1][0] - a[1][0]).slice(0, 8); };
  const zone = by((r) => { const z = Object.entries(r.interests || {}).sort((a, b) => b[1] - a[1])[0]; return z ? z[0].charAt(0).toUpperCase() + z[0].slice(1) : ''; });
  const ctry = by((r) => r.country);
  const mx = (l) => Math.max(1, ...l.map((x) => x[1][0]));
  const bars = (l, title) => `<div><h3 style="font-size:15px;margin:0 0 8px">${title}</h3>${l.map(([k, v]) => `<div class="lpi-r"><span>${esc(k)}</span><span class="lpi-b"><i style="--w:${(v[0] / mx(l)) * 100}%"></i></span><b>${nf(v[0])}</b><small>${nf(v[1])} ${t('worked', 'trabajados')} · ${nf(v[2])} ${t('positive', 'positivos')}</small></div>`).join('')}</div>`;
  const el = document.createElement('div');
  el.innerHTML = `<div class="card"><h2>${t('Quality of this batch', 'Calidad de esta tanda')}</h2><div class="kpis">${kpi(t('Ready to email', 'Listos para escribir'), nf(Math.max(0, ok)))}${kpi(t('Opted out', 'Dados de baja'), nf(out))}${kpi(t('Repeated email in the batch', 'Email repetido en la tanda'), nf(dup.length))}${kpi(t('Email with a typo', 'Email mal escrito'), nf(bad.length))}${kpi(t('Generic address (info@...)', 'Dirección genérica (info@...)'), nf(role.length))}${kpi(t('Marked wrong contact', 'Marcados como contacto erróneo'), nf(wrong))}${kpi(t('Without phone', 'Sin teléfono'), nf(noph))}</div>
    <p class="mut">${t('Never email opted-out leads. Generic addresses often reach a team, not the buyer: write more personally. Repeated or broken emails are counted once and skipped in your CSV tool.', 'Nunca escribas a los leads dados de baja. Las direcciones genéricas suelen llegar a un equipo y no al comprador: escribe de forma más personal. Los emails repetidos o rotos se cuentan una vez y se saltan en tu herramienta de envío.')}</p></div>
    <div class="card"><h2>${t('Where your leads are from and what they want', 'De dónde son tus leads y qué buscan')}</h2><div class="lpi-2">${bars(zone, t('By zone of interest', 'Por zona de interés'))}${bars(ctry, t('By country', 'Por país'))}</div></div>`;
  $('#rows').appendChild(el);
  if (S.batch && S.batch !== 'all') rpc('lp_my_batch_health', { p_batch: S.batch }).then((h) => { if (!h || !h.n || !el.isConnected) return; const pc = (v) => (Math.round((v / h.n) * 1000) / 10) + ' %';
    const box = document.createElement('div'); box.className = 'card'; const warn = h.bounces / h.n > 0.05 || h.complaints / h.n > 0.001;
    box.innerHTML = `<h2>${t('How your emails to this batch are doing', 'Cómo van tus emails a esta tanda')}</h2><div class="kpis">${kpi(t('Opened', 'Abrieron'), nf(h.opens) + ' · ' + pc(h.opens))}${kpi(t('Clicked', 'Hicieron clic'), nf(h.clicks) + ' · ' + pc(h.clicks))}${kpi(t('Bounced', 'Rebotaron'), nf(h.bounces) + ' · ' + pc(h.bounces))}${kpi(t('Unsubscribed', 'Se dieron de baja'), nf(h.unsubs) + ' · ' + pc(h.unsubs))}${kpi(t('Complaints', 'Quejas'), nf(h.complaints))}</div>
      <p class="${warn ? 'errmsg' : 'mut'}">${warn ? t('Bounces above 5 % or complaints hurt your sending reputation. Clean the list and write more personally before the next send.', 'Rebotes por encima del 5 % o quejas dañan tu reputación de envío. Limpia la lista y escribe de forma más personal antes del próximo envío.') : t('Opens and clicks only count if you connected Brevo or used the tracking links of the CSV.', 'Las aperturas y clics solo cuentan si conectaste Brevo o usaste los enlaces de seguimiento del CSV.')}</p>`;
    el.insertBefore(box, el.firstChild.nextSibling); }).catch(() => {});
  if (!$('#lpi-css')) { const c = document.createElement('style'); c.id = 'lpi-css'; c.textContent = '.lpp-pr{display:inline-block;margin-left:6px;vertical-align:middle}.lpp-pr::after{content:attr(data-l);font:700 11px/1 Inter,system-ui,sans-serif;padding:3px 7px;border-radius:99px;background:#fde7da;color:#a3410f}.lpp-pr[data-pr=warm]::after{background:#e0f0fb;color:#0b5a99}.lpi-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(300px,100%),1fr));gap:24px}.lpi-r{display:grid;grid-template-columns:110px 1fr 54px;gap:4px 10px;align-items:center;font-size:14px;margin:0 0 10px}.lpi-r small{grid-column:2/4;color:var(--mut);font-size:12px;margin-top:-4px}.lpi-b{height:9px;border-radius:9px;background:#e3ebf5;overflow:hidden}.lpi-b i{display:block;height:100%;width:var(--w);background:linear-gradient(90deg,#0ea5e9,#0b6bd3)}.lpi-r b{text-align:right}'; document.head.appendChild(c); }
}
body.addEventListener('change', async (e) => {
  const s = e.target.closest('select[data-tok]'); if (!s) return;
  s.disabled = true;
  // tanda 205: on failure, put back the saved status and say so next to the field (no blocking alert)
  const r = S.rows.find((x) => x.token === s.dataset.tok), prev = r ? r.status : null;
  const old = s.parentNode && s.parentNode.querySelector('.lpx-serr'); if (old) old.remove();
  try { await rpc('lp_set_delivery_status', { p_token: s.dataset.tok, p_status: s.value }); if (r) r.status = s.value; s.style.outline = '2px solid #13805a'; }
  catch (err) {
    if (prev != null) s.value = prev;
    s.style.outline = '2px solid #b42318';
    const m = document.createElement('small'); m.className = 'lpx-serr'; m.setAttribute('role', 'alert'); m.style.cssText = 'display:block;font-size:12.5px;margin-top:4px';
    if (!document.getElementById('lpx-serr-css')) { const st = document.createElement('style'); st.id = 'lpx-serr-css'; st.textContent = '.lpx-serr{color:#b42318}html.lpx-d .lpx-serr{color:#ffb4a8}'; document.head.appendChild(st); }
    m.textContent = (/fetch|network|abort|load failed/i.test(err.message || '') ? t('Not saved: no connection. Try again.', 'No guardado: sin conexi\u00f3n. Vuelve a intentarlo.') : t('Not saved. Try again in a minute.', 'No guardado. Vuelve a intentarlo en un minuto.'));
    s.insertAdjacentElement('afterend', m);
  }
  s.disabled = false;
});
body.addEventListener('click', async (e) => {
  const o = e.target.closest('[data-batch]'); if (o) { openBatch(o.dataset.batch); return; }
  const c = e.target.closest('[data-csv]');
  if (c) {
    c.disabled = true;
    try {
      const rows = await rpc('lp_my_batch_rows', { p_batch: c.dataset.csv });
      csv(rows.filter((r) => !r.opted_out).map((r) => {
        const z = Object.entries(r.interests || {}).sort((a, b) => b[1] - a[1])[0];
        return { name: r.full_name, email: r.email, phone: r.phone, country: r.country, language: r.language, score: r.score, ready_to_buy: r.ready,
          top_zone: z ? z[0] : '', budget_min: r.budget_min, status: r.status, ...links(r.token, z ? z[0] : '') };
      }), 'leadpool-' + c.dataset.csv.slice(0, 8) + '.csv'); if (window.lpLogExport) window.lpLogExport('batch ' + c.dataset.csv.slice(0, 8), rows.length, 'csv');
    } catch (err) { toastErr(err, 'dl'); }
    c.disabled = false; return;
  }
  const cr = e.target.closest('[data-crm]');
  if (cr) {
    cr.disabled = true;
    try {
      const rows = (await rpc('lp_my_batch_rows', { p_batch: cr.dataset.b })).filter((r) => !r.opted_out);
      const HS = cr.dataset.crm === 'hubspot';
      const out = rows.map((r) => { const z = Object.entries(r.interests || {}).sort((a, b2) => b2[1] - a[1])[0]; const L = links(r.token, z ? z[0] : ''); const nm = String(r.full_name || '').trim().split(/\s+/);
        const common = { 'LeadPool score': r.score, 'LeadPool ready to buy': r.ready, 'LeadPool zone': z ? z[0] : '', 'LeadPool status': r.status, 'LeadPool language': r.language, 'Unsubscribe link': L.unsubscribe_url, 'Interested link': L.interested_url };
        return HS ? { 'First Name': nm[0] || '', 'Last Name': nm.slice(1).join(' '), 'Email': r.email || '', 'Phone Number': r.phone || '', 'Country/Region': r.country || '', 'Lead Status': r.status === 'new' ? 'NEW' : r.status === 'contacted' ? 'ATTEMPTED_TO_CONTACT' : /replied|call|visit|reserved/.test(r.status) ? 'IN_PROGRESS' : r.status === 'bought' ? 'CONNECTED' : 'UNQUALIFIED', 'Lifecycle Stage': 'lead', ...common }
          : { 'Name': r.full_name || '', 'Email': r.email || '', 'Phone': r.phone || '', 'Country': r.country || '', 'Label': r.score >= 80 ? 'Hot' : r.score >= 65 ? 'Warm' : 'Cold', ...common }; });
      csv(out, 'leadpool-' + cr.dataset.crm + '-' + cr.dataset.b.slice(0, 8) + '.csv');
      if (window.lpLogExport) window.lpLogExport(cr.dataset.crm + ' ' + cr.dataset.b.slice(0, 8), out.length, 'csv');
    } catch (err) { toastErr(err, 'dl'); }
    cr.disabled = false; return;
  }
  const cp = e.target.closest('[data-copy]'); if (cp) { navigator.clipboard.writeText(cp.dataset.copy); cp.textContent = t('Copied', 'Copiado'); }
});

async function alerts() {
  const [r0, acts, mb] = await Promise.all([rpc('lp_my_alerts', { p_days: 14 }), rpc('lp_my_activity', { p_token: null }).catch(() => []), rpc('lp_my_batches').then(nb).catch(() => null)]); const r = r0 || [];
  const noLeads = !!(mb && Array.isArray(mb.batches) && !mb.batches.length); // tanda 130: a new company with no batch yet
  const td0 = new Date(); td0.setHours(0, 0, 0, 0); const LASTACT = {}; (acts || []).forEach((a) => { const x = Date.parse(a.at); if (!LASTACT[a.token] || x > LASTACT[a.token]) LASTACT[a.token] = x; });
  const late = (c) => c.token && Date.now() - Date.parse(c.at) > 24 * 3600e3 && !(LASTACT[c.token] >= Date.parse(c.at));
  const TODAY = new Set((acts || []).filter((a) => Date.parse(a.at) >= td0.getTime()).map((a) => a.token));
  const K = { open: t('opened your email', 'abrió tu email'), click: t('clicked a link', 'hizo clic'), interest: t('said "I am interested"', 'dijo "me interesa"'), search: t('told us what they look for', 'nos dijo qué busca'),
    reply: t('replied', 'respondió'), call_booked: t('booked a call', 'reservó llamada'), visit: t('visited', 'visitó'), view: t('looked at projects', 'miró proyectos') };
  const W = { interest: 5, reply: 5, call_booked: 5, visit: 5, search: 4, click: 3, view: 2, open: 1 };
  const by = {}; r.forEach((x) => { const k = x.token || x.full_name || '-'; const c = by[k] || (by[k] = { token: x.token, full_name: x.full_name || '-', at: x.at, zone: x.zone, score: x.score, n: 0, w: 0, kinds: [] }); c.n++; c.w += W[x.kind] || 1; if (String(x.at) > String(c.at)) c.at = x.at; if (!c.kinds.includes(x.kind)) c.kinds.push(x.kind); });
  const L = Object.values(by).sort((a, b2) => String(b2.at).localeCompare(String(a.at)) || b2.w - a.w);
  body.innerHTML = `<p class="lpx-sum">${t('Leads that opened, clicked, searched or answered in the last 14 days, newest first. Call or write to them today: interest fades within days.', 'Leads que abrieron, hicieron clic, buscaron o respondieron en los últimos 14 días, el más reciente primero. Llámales o escríbeles hoy: el interés se enfría en pocos días.')}</p>
   <div class="card"><h2>${t('Hot now', 'Calientes ahora')} (<span id="hotn">${nf(L.length)}</span>)</h2>${L.filter(late).length ? `<p class="lpx-tip" style="margin:0 0 10px;padding:8px 10px;border-radius:8px;background:#fff4e5;color:#6a3a00">${nf(L.filter(late).length)} ${L.filter(late).length === 1 ? t('hot lead has waited more than 24 h with no call or message logged after their signal.', 'lead caliente lleva más de 24 h sin llamada ni mensaje registrado tras su señal.') : t('hot leads have waited more than 24 h with no call or message logged after their signal.', 'leads calientes llevan más de 24 h sin llamada ni mensaje registrado tras su señal.')} ${t('A short call today still helps.', 'Una llamada corta hoy todavía ayuda.')}</p>` : ''}${L.length ? `<p class="row"><select id="hfz" aria-label="${t('Zone', 'Zona')}" style="max-width:180px"><option value="">${t('All zones', 'Todas las zonas')}</option>${[...new Set(L.map((c) => c.zone).filter(Boolean))].sort().map((z) => `<option>${esc(z)}</option>`).join('')}</select><select id="hfk" aria-label="${t('Signal', 'Señal')}" style="max-width:200px"><option value="">${t('All signals', 'Todas las señales')}</option>${['open', 'click', 'interest', 'reply', 'call_booked', 'visit', 'search', 'view'].filter((k) => L.some((c) => c.kinds.includes(k))).map((k) => `<option value="${k}">${esc(K[k] || k)}</option>`).join('')}</select><select id="hfo" aria-label="${t('Order', 'Orden')}" style="max-width:200px"><option value="new">${t('Newest first', 'Más recientes primero')}</option><option value="score">${t('Best score first', 'Mejor nota primero')}</option></select></p><div class="tw"><table><thead><tr><th data-k="at">${t('Last signal', 'Última señal')}</th><th data-k="full_name">${t('Name', 'Nombre')}</th><th data-k="what">${t('What they did', 'Qué hizo')}</th><th data-k="zone">${t('Zone', 'Zona')}</th><th data-k="score">${t('Score', 'Nota')}</th><th data-k="go">${t('Action', 'Acción')}</th></tr></thead><tbody id="hotb"></tbody></tbody></table></div>` : (noLeads ? `<div class="lpx-empty"><p>${t('You have no leads yet. When your first batch arrives, the buyers who open, click or answer will show up here, newest first.', 'Aún no tienes leads. Cuando llegue tu primera tanda, aquí verás los compradores que abren, hacen clic o responden, el más reciente primero.')}</p><p><button type="button" class="btn sm" data-goto="send">${t('How to send', 'Cómo enviar')}</button></p></div>` : `<p class="mut">${t('Nobody showed interest in the last 14 days yet. Connect Brevo or use the tracking links so opens and clicks show up here.', 'Nadie ha mostrado interés en los últimos 14 días todavía. Conecta Brevo o usa los enlaces de seguimiento para que aperturas y clics salgan aquí.')}</p>`)}</div>`;
  const ROWX = (c) => `<tr><td>${dt(c.at)}</td><td>${esc(c.full_name)}${late(c) ? ` <span class="pill o" title="${t('More than 24 h since the signal and nothing logged after it', 'Más de 24 h desde la señal y nada registrado después')}">${t('24 h+ waiting', 'espera 24 h+')}</span>` : ''}${c.token && TODAY.has(c.token) ? ` <span class="pill" title="${t('You already logged a call, visit or message today', 'Ya registraste una llamada, visita o mensaje hoy')}">${t('done today', 'hecho hoy')}</span>` : ''}</td><td>${esc(c.kinds.map((k) => K[k] || k).join(', '))}${c.n > 1 ? ` <span class="mut">(${c.n})</span>` : ''}</td><td>${esc(c.zone || '-')}</td><td>${esc(c.score ?? '-')}</td><td><button class="btn sm blue" type="button" data-find="${esc(c.full_name)}" data-tok="${esc(c.token || '')}">${t('Open and call', 'Abrir y llamar')}</button></td></tr>`;
  const draw = () => { const hb = $('#hotb'); if (!hb) return; const z = $('#hfz').value, k = $('#hfk').value, o = $('#hfo').value; let F = L.filter((c) => (!z || c.zone === z) && (!k || c.kinds.includes(k))); if (o === 'score') F = F.slice().sort((a, b2) => (b2.score || 0) - (a.score || 0)); hb.innerHTML = F.length ? F.map(ROWX).join('') : `<tr><td colspan="6" class="mut">${t('No leads match these filters.', 'Ningún lead con estos filtros.')}</td></tr>`; $('#hotn').textContent = F.length === L.length ? nf(L.length) : nf(F.length) + ' / ' + nf(L.length); };
  if ($('#hotb')) { ['#hfz', '#hfk', '#hfo'].forEach((x) => { $(x).onchange = draw; }); draw(); }
  body.onclick = (e) => { const f = e.target.closest('[data-find]'); if (!f) return; if (f.dataset.tok && window.lpOpenLead) { window.lpOpenLead(f.dataset.tok); return; } S.tab = 'batches'; tabs(); show(); setTimeout(() => { const n = f.dataset.find; openBatch('all', n).then(() => setTimeout(() => { const td = [...document.querySelectorAll('#rows td[data-key="full name"]')].find((x) => x.textContent.trim().startsWith(n)); if (td) td.click(); }, 700)); }, 1500); };
}

async function money() {
  // tanda 129: a company with no sales yet gets an empty answer; show zeros instead of an error
  const m = (await rpc('lp_my_earnings')) || {};
  body.innerHTML = `<p class="lpx-sum">${t('What you owe for network sales and what you earned from leads you shared. You only pay 5 % when a buyer from the network buys.', 'Lo que debes por ventas de la red y lo que ganaste con los leads que compartiste. Solo pagas un 5 % cuando un comprador de la red compra.')}</p><div class="kpis">${kpi(t('Commission to pay', 'Comisión por pagar'), nf(m.owe || 0) + ' €')}${kpi(t('Commission paid', 'Comisión pagada'), nf(m.paid || 0) + ' €')}${kpi(t('Earned from your shared leads (2 %)', 'Ganado con tus leads compartidos (2 %)'), nf(Math.round(m.earned_from_shared || 0)) + ' €')}</div>
    <div class="card"><h2>${t('Your sales', 'Tus ventas')}</h2>${(m.sales || []).length ? table(m.sales) : `<p class="mut">${t('No sales declared yet.', 'Aún no hay ventas declaradas.')}</p>`}
    <p class="mut">${t('When a network lead buys, mark it as "Bought" in My batches and declare the sale in your dashboard (Sales). You pay 5 % only on network buyers; leads that were already yours are excluded by the private duplicate check.', 'Cuando un lead de la red compre, márcalo como "Compró" en Mis tandas y declara la venta en tu panel (Ventas). Pagas un 5 % solo por compradores de la red; los leads que ya eran tuyos se excluyen con la comprobación privada de duplicados.')}</p>
    <a class="btn" href="/dashboard/sales">${t('Declare a sale', 'Declarar una venta')}</a></div>`;
}

const TPL = {
  en: [
    ['A · New project, two ways to talk', 'Hi {name}, a new beachfront project in {zone}', 'Hi {name},\n\nYou asked about buying a beach home in Indonesia, so we thought this could interest you: {project}, in {zone}, from {price}.\n\nTwo things that make it different:\n- {point1}\n- {point2}\n\nIf you want to know more, you can book a 15-minute call here: {call_link}\nOr come and see it in person: {visit_link}\n\nIf it is not for you, this link removes you: {unsubscribe_url}\n\n{your_name}'],
    ['B · Short question', '{name}, still looking in {zone}?', 'Hi {name},\n\nQuick question: are you still thinking about a place in {zone}?\n\nWe have {units} units left at {project}, {status}. I can send you the price list and photos, or we can talk for 15 minutes ({call_link}).\n\nJust reply to this email.\n\nNot interested? One click: {unsubscribe_url}\n\n{your_name}'],
    ['C · Proof first', 'What {zone} buyers are choosing this year', 'Hi {name},\n\nWe build {project} in {zone}. {proof}.\n\nIf you would like to see the numbers and the plans, tell us here: {interested_url}\nOr visit us when you are in Indonesia: {visit_link}\n\nYou can stop these emails any time: {unsubscribe_url}\n\n{your_name}'],
  ],
  es: [
    ['A · Proyecto nuevo, dos formas de hablar', 'Hola {name}, un proyecto nuevo frente al mar en {zone}', 'Hola {name}:\n\nPreguntaste por comprar una casa de playa en Indonesia, así que pensamos que esto te puede interesar: {project}, en {zone}, desde {price}.\n\nDos cosas que lo hacen distinto:\n- {point1}\n- {point2}\n\nSi quieres saber más, puedes reservar una llamada de 15 minutos aquí: {call_link}\nO venir a verlo en persona: {visit_link}\n\nSi no es para ti, con este enlace te das de baja: {unsubscribe_url}\n\n{your_name}'],
    ['B · Pregunta corta', '{name}, ¿sigues buscando en {zone}?', 'Hola {name}:\n\nUna pregunta rápida: ¿sigues pensando en algo en {zone}?\n\nNos quedan {units} unidades en {project}, {status}. Te puedo mandar precios y fotos, o hablamos 15 minutos ({call_link}).\n\nSolo responde a este email.\n\n¿No te interesa? Un clic: {unsubscribe_url}\n\n{your_name}'],
    ['C · Primero las pruebas', 'Lo que eligen este año los que compran en {zone}', 'Hola {name}:\n\nConstruimos {project} en {zone}. {proof}.\n\nSi quieres ver números y planos, dínoslo aquí: {interested_url}\nO visítanos cuando estés en Indonesia: {visit_link}\n\nPuedes dejar de recibir estos emails cuando quieras: {unsubscribe_url}\n\n{your_name}'],
  ],
};
async function send() {
  // tanda 98: start the template studio and its leads together with the batch list
  const pStudio = window.lpLoadTpl(); try { const fb = localStorage.getItem('lpx-firstb'); if (fb) rpc('lp_my_batch_rows', { p_batch: fb }).catch(() => null); } catch (e) { /* ignore */ }
  const [b, hook, hs] = await Promise.all([rpc('lp_my_batches').then(nb), rpc('lp_my_hook').catch(() => null), rpc('lp_my_hook_status').catch(() => null)]);
  body.innerHTML = `<p class="lpx-sum">${t('How to write to your leads: what works, how to connect Brevo, and templates in each buyer\'s language with their own unsubscribe link.', 'Cómo escribir a tus leads: lo que funciona, cómo conectar Brevo y plantillas en el idioma de cada comprador con su propio enlace de baja.')}</p><div class="card"><h2>${t('What works', 'Lo que funciona')}</h2><ol>
     <li>${t('Email first, never a cold WhatsApp. Offer WhatsApp or a call inside the email.', 'Primero email, nunca un WhatsApp en frío. Ofrece WhatsApp o llamada dentro del email.')}</li>
     <li>${t('Two differences of your project and two ways to act: book a call or visit in person.', 'Dos diferencias de tu proyecto y dos formas de actuar: reservar llamada o visitar en persona.')}</li>
     <li>${t('Test 2 subject lines on 100 + 100 leads before sending to the rest.', 'Prueba 2 asuntos con 100 + 100 leads antes de enviar al resto.')}</li>
     <li>${t('Always include the unsubscribe link of the CSV ({unsubscribe_url}) and the open pixel. Unsubscribes are respected by the whole network.', 'Incluye siempre el enlace de baja del CSV ({unsubscribe_url}) y el píxel de apertura. Las bajas las respeta toda la red.')}</li>
     <li>${t('Write each campaign differently: same template to everyone ends in spam.', 'Escribe cada campaña distinta: la misma plantilla para todos acaba en spam.')}</li></ol></div>
   <div class="card" id="lpx-tools"><h2>${t('Free tools for your emails', 'Herramientas gratis para tus emails')}</h2><p><a href="${t('/tools/#t-subj', '/es/herramientas/#t-subj')}" target="_blank" rel="noopener">${t('Subject line ideas', 'Ideas de asuntos')}</a> \u00b7 <a href="${t('/tools/#t-desc', '/es/herramientas/#t-desc')}" target="_blank" rel="noopener">${t('Short project description', 'Descripci\u00f3n corta del proyecto')}</a> \u00b7 <a href="${t('/tools/#t-fx', '/es/herramientas/#t-fx')}" target="_blank" rel="noopener">${t('Your price in their currencies', 'Tu precio en sus monedas')}</a> \u00b7 <a href="${t('/tools/#t-msg', '/es/herramientas/#t-msg')}" target="_blank" rel="noopener">${t('WhatsApp and LinkedIn messages', 'Mensajes de WhatsApp y LinkedIn')}</a> \u00b7 <a href="${t('/tools/#t-dns', '/es/herramientas/#t-dns')}" target="_blank" rel="noopener">${t('Is your domain ready to send?', '\u00bfTu dominio est\u00e1 listo para enviar?')}</a> \u00b7 <a href="${t('/dossier-template/', '/es/plantilla-dossier/')}" target="_blank" rel="noopener">${t('Project dossier template', 'Plantilla de dossier')}</a></p></div>
   <div class="card"><h2>${t('Connect Brevo (2 minutes)', 'Conecta Brevo (2 minutos)')}</h2>
     <p>${t('In Brevo go to Settings, Webhooks, Add a webhook. Paste this URL and tick: opened, clicked, unsubscribed, hard bounce, spam. Your opens and clicks then improve each buyer\'s score and your batches.', 'En Brevo ve a Ajustes, Webhooks, Añadir webhook. Pega esta URL y marca: abierto, clic, baja, rebote duro, spam. Así tus aperturas y clics mejoran la nota de cada comprador y tus tandas.')} <a href="${t('/webhook/', '/es/webhook/')}">${t('Format for other tools', 'Formato para otras herramientas')}</a></p>
     ${hook ? `<p><code>${esc(hook)}</code></p><button class="btn sm" data-copy="${esc(hook)}">${t('Copy URL', 'Copiar URL')}</button>${hs ? `<p class="${hs.total ? 'okmsg' : 'mut'}" id="lpx-hs">${hs.total ? t('Signals received through your webhook', 'Señales recibidas por tu webhook') + `: <b>${nf(hs.total)}</b> (${t('last 30 days', 'últimos 30 días')}: ${nf(hs.last_30d)}, ${t('last one', 'la última')}: ${dt(hs.last_at)})` : t('Nothing has arrived through your webhook yet. After you add it in Brevo, the first open or click appears here.', 'Aún no ha llegado nada por tu webhook. Cuando lo añadas en Brevo, aquí aparecerá la primera apertura o clic.')}</p>` : ''}` : `<p class="mut">${t('Only the company owner or admin sees this URL.', 'Solo el dueño o admin de la empresa ve esta URL.')}</p>`}
     <p class="mut" style="margin-top:10px">${t('Without Brevo: in the CSV each lead has its own links (unsubscribe_url, interested_url, survey_url, open_pixel, click_prefix + your URL). Use them as merge fields in any tool.', 'Sin Brevo: en el CSV cada lead lleva sus enlaces (unsubscribe_url, interested_url, survey_url, open_pixel, click_prefix + tu URL). Úsalos como campos en cualquier herramienta.')}</p></div>
   <div id="studio"></div>`;
  const { studio } = await pStudio;
  await studio($('#studio'), (b.batches[0] || {}).batch_id);
}

async function myWeek() {
  if ($('#mywk')) { if (!myWeek.re) return; $('#mywk').remove(); myWeek.re = false; }
  const anchor = body.querySelector('.card'); if (!anchor) return;
  const c = document.createElement('div'); c.className = 'card'; c.id = 'mywk'; c.innerHTML = `<h2>${t('My week', 'Mi semana')}</h2><p class="mut">${t('Loading…', 'Cargando…')}</p>`; anchor.parentNode.insertBefore(c, anchor);
  let A = [], hasMine = false; try { A = (await rpc('lp_my_activity_mine', { p_days: 14 })) || []; hasMine = A.some((a) => a.mine === true) && A.some((a) => a.mine === false); } catch (e) { try { A = (await rpc('lp_my_activity', { p_token: null })) || []; } catch (e2) { A = []; } }
  let onlyMe = false; try { onlyMe = hasMine && localStorage.getItem('lp-wk-me') === '1'; } catch (e) { /* private mode */ }
  A = arr(A);
  if (onlyMe) A = A.filter((a) => a.mine);
  const key = (d) => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const days = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); days.push(key(d)); }
  const by = {}; A.forEach((a) => { const k = key(a.at); (by[k] = by[k] || { call: 0, visit: 0, other: 0 }); by[k][a.kind === 'call' ? 'call' : a.kind === 'visit' ? 'visit' : 'other']++; });
  const cnt = (from, to) => A.filter((a) => { const x = Date.now() - Date.parse(a.at); return x >= from * 864e5 && x < to * 864e5; }).length;
  const now = cnt(0, 7), prev = cnt(7, 14), mx = Math.max(1, ...days.map((k) => { const v = by[k] || {}; return (v.call || 0) + (v.visit || 0) + (v.other || 0); }));
  const C = [['call', '#0b6bd3', t('Calls', 'Llamadas')], ['visit', '#c2521a', t('Visits', 'Visitas')], ['other', '#8a9bb3', t('Messages and other', 'Mensajes y otras')]];
  const wd = (k) => new Date(k + 'T12:00:00').toLocaleDateString(ES ? 'es-ES' : 'en-GB', { weekday: 'short' });
  c.innerHTML = `<h2>${t('My week', 'Mi semana')}</h2>${hasMine ? `<p class="row"><label class="mut" for="wkme" style="font-size:13px">${t('Show', 'Mostrar')}</label><select id="wkme" style="max-width:200px"><option value="0"${onlyMe ? '' : ' selected'}>${t('Whole team', 'Todo el equipo')}</option><option value="1"${onlyMe ? ' selected' : ''}>${t('Only me', 'Solo yo')}</option></select></p>` : ''}<p><b style="font-size:22px">${nf(now)}</b> ${now === 1 ? t('activity logged in 7 days', 'actividad registrada en 7 días') : t('activities logged in 7 days', 'actividades registradas en 7 días')} <span class="mut">· ${t('previous 7 days', '7 días anteriores')}: ${nf(prev)}${prev ? ' (' + (now - prev >= 0 ? '+' : '') + Math.round((now - prev) / prev * 100) + ' %)' : ''}</span></p>
    <div class="ops-st" role="img" aria-label="${t('Activity per day, last 7 days', 'Actividad por día, últimos 7 días')}" style="display:flex;align-items:flex-end;gap:6px;height:130px;border-bottom:1px solid var(--line)">${days.map((k) => { const v = by[k] || {}, tot = (v.call || 0) + (v.visit || 0) + (v.other || 0); return `<div title="${esc(k)}: ${tot}" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><div style="width:100%;display:flex;flex-direction:column-reverse;height:${Math.round(tot / mx * 100)}%;min-height:2px;border-radius:4px 4px 0 0;overflow:hidden">${C.map(([kk, col]) => v[kk] ? `<span style="flex:${v[kk]};background:${col}"></span>` : '').join('')}</div><small style="font-size:11px;color:var(--mut);margin-top:4px">${esc(wd(k))}</small></div>`; }).join('')}</div>
    <p style="display:flex;gap:12px;flex-wrap:wrap;font-size:13px;margin:10px 0 0">${C.map(([, col, l]) => `<span><i style="display:inline-block;width:10px;height:10px;border-radius:3px;background:${col};margin-right:5px"></i>${l}</span>`).join('')}</p>
    ${A.length ? '' : `<p class="mut">${t('Nothing logged yet. Log calls and visits from the lead card.', 'Aún no hay nada registrado. Registra llamadas y visitas desde la ficha del lead.')}</p>`}<div id="mwg"></div><div id="mwq"></div><div id="mwt"></div><div id="mwteam"></div>`;
  if ($('#wkme')) $('#wkme').onchange = () => { try { localStorage.setItem('lp-wk-me', $('#wkme').value); } catch (e) { /* private mode */ } myWeek.re = true; myWeek(); };
  rpc('lp_my_team_stats').then((TM) => { if (!TM || TM.length < 2 || !$('#mwteam')) return; $('#mwteam').innerHTML = `<h3 style="margin:16px 0 6px;font-size:15px">${t('My team', 'Mi equipo')}</h3>` + table(TM.map((m) => ({ [t('Member', 'Miembro')]: m.name + (m.me ? ' (' + t('me', 'yo') + ')' : ''), [t('Assigned', 'Asignados')]: m.assigned, [t('Worked', 'Trabajados')]: m.worked, [t('Calls, 7 days', 'Llamadas, 7 días')]: m.calls_7d, [t('Activity, 7 days', 'Actividad, 7 días')]: m.activity_7d }))) + `<p class="mut" style="font-size:12.5px">${t('Worked means the status is no longer New. Calls count only what each person logged.', 'Trabajados quiere decir que el estado ya no es Nuevo. Las llamadas cuentan solo lo que cada persona registró.')}</p>`; }).catch(() => {});
  try { const Q = window.lpTagCounts ? window.lpTagCounts() : []; if (Q.some((q) => q[2])) $('#mwq').innerHTML = `<h3 style="margin:16px 0 6px;font-size:15px">${t('Leads by quick note', 'Leads por nota rápida')}</h3><p style="display:flex;flex-wrap:wrap;gap:6px;margin:0">${Q.map(([, l, n]) => `<span class="pill">${esc(l)}: <b>${nf(n)}</b></span>`).join('')}</p><p class="mut" style="font-size:12.5px">${t('From the quick notes on the lead cards.', 'De las notas rápidas de las fichas.')}</p>`; } catch (e) { /* overlay not loaded */ }
  const wk = A.filter((a) => Date.now() - Date.parse(a.at) < 7 * 864e5), calls = wk.filter((a) => a.kind === 'call').length;
  const goalOf = () => { let g = 50; try { g = +localStorage.getItem('lp-callgoal') || 50; } catch (e) { /* private mode */ } return g; };
  const drawGoal = () => { const g = goalOf(), p = Math.min(100, Math.round(calls / g * 100)); $('#mwg').innerHTML = `<h3 style="margin:16px 0 6px;font-size:15px">${t('Weekly call goal', 'Objetivo semanal de llamadas')}</h3><p style="margin:0 0 6px"><b>${nf(calls)}</b> / ${nf(g)} ${t('calls in 7 days', 'llamadas en 7 días')}</p><div style="height:10px;border-radius:99px;background:#e3ebf5;max-width:360px;overflow:hidden"><i style="display:block;height:100%;width:${p}%;background:#0b6bd3"></i></div><p class="row" style="margin-top:8px"><label class="mut" for="mwgi" style="font-size:13px">${t('Goal', 'Objetivo')}</label><input id="mwgi" type="number" min="1" max="1000" value="${g}" style="max-width:110px"><button type="button" class="btn sm" id="mwgs">${t('Save goal', 'Guardar objetivo')}</button><span class="mut" style="font-size:12.5px">${t('Saved in this browser.', 'Se guarda en este navegador.')}</span></p>`;
    $('#mwgs').onclick = () => { const v = Math.max(1, Math.min(1000, Math.round(+$('#mwgi').value || 50))); try { localStorage.setItem('lp-callgoal', String(v)); } catch (e) { /* private mode */ } drawGoal(); }; };
  drawGoal();
  const byTok = {}; wk.forEach((a) => { byTok[a.token] = (byTok[a.token] || 0) + 1; }); const top = Object.entries(byTok).sort((a, b) => b[1] - a[1]).slice(0, 5);
  if (top.length) { let N = {}; try { N = (await rpc('lp_my_lead_names', { p_tokens: top.map((x) => x[0]) })) || {}; } catch (e) { N = {}; }
    $('#mwt').innerHTML = `<h3 style="margin:16px 0 6px;font-size:15px">${t('Leads with most activity this week', 'Leads con más actividad esta semana')}</h3><ol class="lpg">${top.map(([tok, n]) => `<li><a href="#lead=${encodeURIComponent(tok)}" data-ol="${esc(tok)}">${esc(N[tok] || t('Lead', 'Lead'))}</a> <span class="mut">${n} ${n === 1 ? t('activity', 'actividad') : t('activities', 'actividades')}</span></li>`).join('')}</ol>`;
    $('#mwt').onclick = (e) => { const a = e.target.closest('[data-ol]'); if (!a) return; e.preventDefault(); if (window.lpOpenLead) window.lpOpenLead(a.dataset.ol); }; }
}
// tanda 116: how fast leads get a first touch after they arrive, with a 48 h goal (plan 499, 500)
function ftCard(ft) {
  if (!ft || !ft.delivered || $('#ftc')) return;
  const pct = Math.round((ft.within_48h / ft.delivered) * 100), med = ft.median_hours;
  const medTxt = med == null ? '-' : med < 1 ? t('under 1 h', 'menos de 1 h') : med < 48 ? `${String(med).replace('.', ES ? ',' : '.')} h` : `${Math.round(med / 24)} ${t('days', 'días')}`;
  const c = document.createElement('div'); c.className = 'card'; c.id = 'ftc';
  c.innerHTML = `<h2>${t('How fast you reach new leads', 'Lo rápido que contactas los leads nuevos')}</h2><p class="mut">${t('Last 60 days. A touch is any call, visit, message or status change you log. A new lead is freshest in its first 48 hours.', 'Últimos 60 días. Contactar es cualquier llamada, visita, mensaje o cambio de estado que registres. Un lead nuevo está más fresco en sus primeras 48 horas.')}</p>
    <div class="kpis">${kpi(t('Touched within 48 h', 'Contactados en 48 h'), pct + ' %')}${kpi(t('Typical time to first touch', 'Tiempo típico hasta el primer contacto'), medTxt)}${kpi(t('Waiting more than 48 h', 'Esperando más de 48 h'), nf(ft.waiting_over_48h))}</div>
    <div class="lpx-tide" role="img" aria-label="${t('Goal: 80 % within 48 h', 'Objetivo: 80 % en 48 h')}" style="margin-top:10px"><i style="--w:${Math.min(100, Math.round(pct / 0.8))}%"></i></div><p class="mut" style="margin:6px 0 0">${t('Goal: 80 % of new leads touched within 48 hours.', 'Objetivo: el 80 % de los leads nuevos contactados en 48 horas.')} ${pct >= 80 ? t('You are there.', 'Lo estás cumpliendo.') : t('Use the "Untouched" filters in your batch to find who is waiting.', 'Usa los filtros de leads sin tocar en tu tanda para ver quién espera.')}</p>`;
  const anchor = body.querySelector('.card'); if (anchor) anchor.parentNode.insertBefore(c, anchor);
}

async function data() {
  const pEx = rpc('lp_my_exports').catch(() => []); // tanda 97: in parallel with the list
  const pFt = rpc('lp_my_first_touch', { p_days: 60 }).catch(() => null);
  const sup = await rpc('lp_my_suppressions'); setTimeout(myWeek, 0); pFt.then((ft) => ftCard(ft));
  body.innerHTML = `<p class="lpx-sum">${t('People you must never email, and how to keep your own leads out of the network commission.', 'Personas a las que nunca debes escribir y cómo dejar tus propios leads fuera de la comisión de la red.')}</p><div class="card"><h2>${t('People you must not email', 'Personas a las que no debes escribir')} (${nf(sup.length)})</h2>
    <p class="mut">${t('Unsubscribed or bounced leads of your batches, from any company in the network. Import this list into your Brevo / Mailchimp as blocked contacts.', 'Leads de tus tandas que se dieron de baja o rebotaron, en cualquier empresa de la red. Importa esta lista en tu Brevo / Mailchimp como contactos bloqueados.')}</p>
    <button class="btn" id="dl">${t('Download list (CSV)', 'Descargar lista (CSV)')}</button></div>
   <div class="card"><h2>${t('Your own leads stay yours', 'Tus propios leads siguen siendo tuyos')}</h2>
    <p>${t('Before your first batch, upload your existing leads to the private vault. They are encrypted on your computer; we never see them. Any lead that was already yours is excluded from commission.', 'Antes de tu primera tanda, sube tus leads actuales a la caja fuerte privada. Se cifran en tu ordenador; nunca los vemos. Cualquier lead que ya fuera tuyo queda fuera de la comisión.')}</p>
    <a class="btn blue" href="/vault/">${t('Open the private vault', 'Abrir la caja fuerte privada')}</a></div>`;
  // tanda 148: one file with everything the company has in My leads except the buyer rows (those stay in each batch CSV) (plan 389)
  { const c0 = document.createElement('div'); c0.className = 'card'; c0.innerHTML = `<h2>${t('Your company data', 'Los datos de tu empresa')}</h2><p class="mut">${t('One file with your batches, team, activity log, zone requests, downloads and the do-not-email list. The buyers of each batch are in that batch\'s CSV.', 'Un archivo con tus tandas, equipo, registro de actividad, peticiones de zona, descargas y la lista de no escribir. Los compradores de cada tanda están en el CSV de esa tanda.')}</p><button class="btn" type="button" id="dlall">${t('Download my company data (JSON)', 'Descargar los datos de mi empresa (JSON)')}</button> <span class="mut" id="dlallm" role="status"></span>`; body.appendChild(c0);
    c0.querySelector('#dlall').onclick = async () => { const m = c0.querySelector('#dlallm'); m.textContent = t('Preparing…', 'Preparando…');
      try { const [bt, tm, ac, zr, exs] = await Promise.all([rpc('lp_my_batches').then(nb).catch(() => null), rpc('lp_my_team').catch(() => null), rpc('lp_my_activity_mine', { p_days: 365 }).catch(() => null), rpc('lp_my_zone_requests').catch(() => null), rpc('lp_my_exports').catch(() => null)]);
        const out = { exported_at: new Date().toISOString(), batches: bt, team: tm, activity: ac, zone_requests: zr, downloads: exs, do_not_email: sup };
        const a2 = document.createElement('a'); a2.href = URL.createObjectURL(new Blob([JSON.stringify(out, null, 2)], { type: 'application/json' })); a2.download = 'leadpool-company-data-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a2); a2.click(); a2.remove();
        if (window.lpLogExport) window.lpLogExport('company data', 1, 'json'); m.textContent = t('Downloaded.', 'Descargado.'); } catch (e) { m.textContent = e.message; } }; }
  $('#dl').onclick = () => { csv(sup, 'leadpool-do-not-email.csv'); if (window.lpLogExport) window.lpLogExport('do-not-email', sup.length, 'csv'); };
  const ex = await pEx;
  if (ex && ex.length) { const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<h2>${t('Downloads by your team', 'Descargas de tu equipo')}</h2><p class="mut">${t('Who downloaded leads and when. Lists stay inside your company.', 'Quién descargó leads y cuándo. Las listas se quedan dentro de tu empresa.')}</p>${table(ex.map((x) => ({ at: x.at, by: x.by || '-', what: x.what, rows: x.rows, fmt: x.fmt })), ['at', 'by', 'what', 'rows', 'fmt'], { at: (v) => new Date(v).toLocaleString(LOC) })}`; body.appendChild(c); }
}

// tanda 39: ask LeadPool for more leads in a zone
async function zoneReq(b) {
  const el = $('#zrq'); if (!el) return;
  const [zs, mine] = await Promise.all([sb.rpc('lp_zone_stats').then((r) => (r.data && r.data.zones) || {}).catch(() => ({})), rpc('lp_my_zone_requests').catch(() => [])]);
  const Z = Array.from(new Set(['bali', 'lombok', 'sumba', 'flores', 'java', 'komodo'].concat(Object.keys(zs || {})).concat(b.zones || []))).filter((z) => z !== 'indonesia').sort();
  const ST = { new: t('sent', 'enviada'), seen: t('seen by LeadPool', 'vista por LeadPool'), planned: t('planned', 'prevista'), done: t('done', 'hecha') };
  // tanda 125: your zones with the live network figure (plan 297)
  const ZN = { gili: 'Gili Islands' }, myz = (b.zones || []).filter((z) => z && z !== 'indonesia');
  const yz = myz.length ? `<div class="card" id="lpx-myz"><h2>${t('Your zones', 'Tus zonas')}</h2><p class="mut">${t('Buyers in the network with a score of 30 or more for each of your zones, updated every hour.', 'Compradores de la red con nota 30 o más para cada una de tus zonas, actualizado cada hora.')}</p><div class="kpis">${myz.map((z) => `<a class="kpi" style="text-decoration:none;color:inherit" href="/zones/${encodeURIComponent(z)}/" target="_blank" rel="noopener"><b>${zs[z] ? nf(zs[z]) : t('Not scored yet', 'Aún sin nota')}</b><span>${esc(ZN[z] || z.charAt(0).toUpperCase() + z.slice(1))}</span></a>`).join('')}</div>${zs.indonesia ? `<p class="mut">${t('Buyers scored for Indonesia in general', 'Compradores con nota para Indonesia en general')}: <b>${nf(zs.indonesia)}</b></p>` : ''}</div>` : '';
  el.innerHTML = yz + `<details class="card"><summary style="cursor:pointer;font-weight:700;font-size:17px">${t('Ask for more leads in a zone', 'Pedir más leads de una zona')}</summary>
    <p class="mut">${t('Tell us where you need more buyers. We look at it and tell you when there are more leads for that zone. It never adds commission.', 'Dinos dónde necesitas más compradores. Lo revisamos y te avisamos cuando haya más leads para esa zona. Nunca añade comisión.')}</p>
    <form id="zrf" class="row" style="flex-wrap:wrap;align-items:flex-end;gap:8px"><label class="f">${t('Zone', 'Zona')}<select name="z">${Z.map((z) => `<option value="${esc(z)}">${esc(z.charAt(0).toUpperCase() + z.slice(1))}${zs[z] ? ' · ' + nf(zs[z]) : ''}</option>`).join('')}</select></label><label class="f">${t('How many leads', 'Cuántos leads')}<input name="n" type="number" min="0" step="100" value="1000"></label><label class="f" style="flex:1;min-width:220px">${t('Note (optional)', 'Nota (opcional)')}<input name="t" maxlength="600" placeholder="${t('Type of buyer, budget, language…', 'Tipo de comprador, presupuesto, idioma…')}"></label><button class="btn blue" type="submit">${t('Send request', 'Enviar petición')}</button></form><p id="zrm"></p>
    ${(mine || []).length ? table(mine.map((r) => ({ at: r.at, zone: r.zone, wanted: r.wanted, status: ST[r.status] || r.status })), ['at', 'zone', 'wanted', 'status'], { at: (v) => dt(v) }) : ''}</details>`;
  $('#zrf').onsubmit = async (e) => { e.preventDefault(); const f = e.target; if (f.dataset.busy) return; f.dataset.busy = '1'; const sbt = f.querySelector('button[type=submit],button:not([type])'); if (sbt) sbt.disabled = true; try { await rpc('lp_request_zone', { p_zone: f.z.value, p_wanted: Number(f.n.value) || 0, p_note: f.t.value.trim() || null }); zoneReq(b); setTimeout(() => { const m = $('#zrm'); if (m) m.innerHTML = `<span class="okmsg">${t('Request sent. You will see its status here.', 'Petición enviada. Verás aquí su estado.')}</span>`; const d = $('#zrq details'); if (d) d.open = true; }, 300); } catch (err) { $('#zrm').innerHTML = `<span class="errmsg">${esc(/too many/.test(err.message) ? t('You already sent 5 requests today.', 'Ya enviaste 5 peticiones hoy.') : err.message)}</span>`; } finally { delete f.dataset.busy; if (sbt) sbt.disabled = false; } };
}
// tanda 36: what was sent to each batch (campaign notes)
async function campaigns(batchId) {
  const L = await rpc('lp_my_campaigns', { p_batch: batchId }).catch(() => null); if (L === null || !$('#rows')) return;
  const el = document.createElement('div'); el.className = 'card'; el.id = 'camp';
  const CH = [['email', 'Email'], ['whatsapp', 'WhatsApp'], ['call', t('Calls', 'Llamadas')], ['other', t('Other', 'Otro')]];
  el.innerHTML = `<h2>${t('What you sent to this batch', 'Qué enviaste a esta tanda')}</h2><p class="mut">${t('Write down each send: date, channel and subject. Your team sees it and you can compare which subjects worked.', 'Apunta cada envío: fecha, canal y asunto. Lo ve tu equipo y puedes comparar qué asuntos funcionaron.')}</p>
    ${L.length ? table(L.map((c) => ({ sent_on: c.sent_on, channel: (CH.find((x) => x[0] === c.channel) || [0, c.channel || '-'])[1], subject: c.subject || '-', note: c.note || '' })), ['sent_on', 'channel', 'subject', 'note']) : ''}
    <form id="cpf" class="row" style="flex-wrap:wrap;align-items:flex-end;gap:8px;margin-top:10px"><label class="f">${t('Date', 'Fecha')}<input type="date" name="d" value="${new Date().toISOString().slice(0, 10)}"></label><label class="f">${t('Channel', 'Canal')}<select name="c">${CH.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></label><label class="f" style="flex:2;min-width:220px">${t('Subject or message', 'Asunto o mensaje')}<input name="s" maxlength="200" required></label><label class="f" style="flex:1;min-width:160px">${t('Note (optional)', 'Nota (opcional)')}<input name="n" maxlength="300"></label><button class="btn blue" type="submit">${t('Save send', 'Guardar envío')}</button></form>`;
  $('#rows').insertBefore(el, $('#rows').firstChild.nextSibling);
  el.querySelector('#cpf').onsubmit = async (e) => { e.preventDefault(); const f = e.target; if (f.dataset.busy) return; f.dataset.busy = '1'; const sbt = f.querySelector('button[type=submit],button:not([type])'); if (sbt) sbt.disabled = true; try { await rpc('lp_add_campaign', { p_batch: batchId, p_sent: f.d.value || null, p_subject: f.s.value.trim(), p_channel: f.c.value, p_note: f.n.value.trim() || null }); el.remove(); campaigns(batchId); } catch (err) { toastErr(err); } finally { delete f.dataset.busy; if (sbt) sbt.disabled = false; } };
}
// tanda 33: my week against last week, and leads that clicked twice in 24 hours
async function week() {
  const w = await rpc('lp_my_week').catch(() => null); const el = $('#wk'); if (!w || !w.this || !w.last || !el) return;
  const R = [['leads', t('Leads worked', 'Leads trabajados')], ['statuses', t('Status changes', 'Cambios de estado')], ['replied', t('Replies marked', 'Respuestas marcadas')], ['calls', t('Calls and video calls', 'Llamadas y videollamadas')], ['visits', t('Visits', 'Visitas')]];
  if (!R.some(([k]) => (w.this[k] || 0) + (w.last[k] || 0))) return;
  el.innerHTML = `<div class="card"><h2>${t('My week', 'Mi semana')}</h2><div class="kpis">${R.map(([k, l]) => { const a = Number(w.this[k] || 0), b2 = Number(w.last[k] || 0), d = a - b2;
    return `<div class="kpi"><b>${nf(a)}</b><span>${esc(l)}</span><span class="mut" style="display:block;font-size:12.5px;margin-top:4px">${d > 0 ? '+' : ''}${nf(d)} ${t('vs last week', 'frente a la semana pasada')}</span></div>`; }).join('')}</div></div>`;
}
async function twice() {
  const r = await rpc('lp_my_alerts', { p_days: 2 }).catch(() => []); const el = $('#twc'); if (!el || !r || !r.length) return;
  const now = Date.now(), by = {};
  r.filter((x) => x.kind === 'click' && now - Date.parse(x.at) < 864e5).forEach((x) => { by[x.full_name] = (by[x.full_name] || 0) + 1; });
  const L = Object.keys(by).filter((k) => by[k] >= 2); if (!L.length) return;
  el.innerHTML = `<div class="card" style="border-color:#f2661b"><h2>${t('Clicked twice in 24 hours', 'Hicieron clic dos veces en 24 horas')}</h2><p>${t('These leads are reading your emails right now. Call or write to them today:', 'Estos leads están leyendo tus emails ahora mismo. Llámales o escríbeles hoy:')} ${L.slice(0, 10).map((n) => `<b>${esc(n)}</b>`).join(', ')}${L.length > 10 ? ' …' : ''}</p></div>`;
}
// tanda 41: optional read-only copy of the last batch for when there is no connection (only on this device, off by default)
const OFFK = 'lp-off';
function offOn() { try { return localStorage.getItem('lp-off-on') === '1'; } catch (e) { return false; } }
function offGet() { try { return JSON.parse(localStorage.getItem(OFFK) || 'null'); } catch (e) { return null; } }
function offPut(id, rows) { if (!offOn()) return; try { localStorage.setItem(OFFK, JSON.stringify({ id, at: Date.now(), rows: (rows || []).slice(0, 2000).map((r) => ({ token: r.token, full_name: r.full_name, email: r.email, phone: r.phone, country: r.country, language: r.language, score: r.score, ready: r.ready, interests: r.interests, status: r.status, opted_out: r.opted_out })) })); } catch (e) { /* full */ } }
function offToggle() { const on = !offOn(); try { localStorage.setItem('lp-off-on', on ? '1' : '0'); if (!on) localStorage.removeItem(OFFK); } catch (e) { /* */ } return on; }
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/my-leads/sw.js', { scope: '/my-leads/' }).catch(() => {});
// tanda 27: badges, the company against the network average (no names), and the first-week checklist
async function progress(b) {
  const el = $('#prg'); if (!el) return;
  const [bm, rows] = await Promise.all([rpc('lp_my_benchmark').catch(() => null), b.batches.length ? rpc('lp_my_batch_rows', { p_batch: null }).catch(() => []) : Promise.resolve([])]);
  const st = (k) => rows.some((r) => r.status === k), p = b.perf || {};
  const BADGES = [[p.used >= 1, t('First lead worked', 'Primer lead trabajado')], [st('replied') || st('call') || st('visit'), t('First reply', 'Primera respuesta')], [st('call'), t('First call', 'Primera llamada')], [st('visit'), t('First visit', 'Primera visita')], [st('reserved') || st('bought'), t('First reservation', 'Primera reserva')], [st('bought') || p.sales > 0, t('First sale', 'Primera venta')], [p.delivered && p.used / p.delivered >= 0.3, t('30 % of a batch worked', '30 % de una tanda trabajado')]];
  let tplSaved = false, proj = false; try { tplSaved = Object.keys(JSON.parse(localStorage.getItem('lp-tpl') || '{}')).length > 0; proj = !!(JSON.parse(localStorage.getItem('lp-proj') || '{}').project); } catch (e) { /* */ }
  const first = b.batches.length ? b.batches[b.batches.length - 1] : null, d7 = first ? (Date.now() - Date.parse(first.at)) / 864e5 : 0;
  const CHK = [[proj, t('Fill in your project details in How to send', 'Rellena los datos de tu proyecto en Cómo enviar'), 'send'], [tplSaved, t('Save a template in your buyers\' language', 'Guarda una plantilla en el idioma de tus compradores'), 'send'], [p.used >= 50, t('Mark the status of your first 50 leads', 'Marca el estado de tus primeros 50 leads'), ''], [st('replied') || st('call'), t('Get a first reply or call', 'Consigue una primera respuesta o llamada'), ''], [p.delivered && p.used / p.delivered >= 0.3, t('Work 30 % of the batch to open the next one', 'Trabaja el 30 % de la tanda para abrir la siguiente'), '']];
  const okN = CHK.filter((c) => c[0]).length;
  const cmp = (me, net, l) => (me == null || net == null) ? '' : `<div class="lpb-c"><span>${l}</span><b>${me} %</b><span class="mut">${t('network average', 'media de la red')} ${net} %</span><span class="lpb-bar"><i style="width:${Math.min(100, me)}%"></i><u style="left:${Math.min(100, net)}%"></u></span></div>`;
  el.innerHTML = `<div class="lpb-2">
    <div class="card"><h2>${t('Your progress', 'Tu progreso')}</h2><div class="lpb-g">${BADGES.map(([ok, l]) => `<span class="lpb${ok ? ' on' : ''}" title="${ok ? t('Done', 'Conseguido') : t('Not yet', 'Todavía no')}">${ok ? '✓' : '○'} ${esc(l)}</span>`).join('')}</div>
      ${bm && bm.companies >= 3 && bm.me_worked != null ? `<h3 style="font-size:15px;margin:16px 0 8px">${t('You and the network', 'Tú y la red')}</h3>${cmp(bm.me_worked, bm.net_worked, t('Leads worked', 'Leads trabajados'))}${cmp(bm.me_positive, bm.net_positive, t('Positive of worked', 'Positivos de trabajados'))}<p class="mut">${t('Position by leads worked', 'Puesto por leads trabajados')}: ${bm.rank_worked} ${t('of', 'de')} ${bm.companies}. ${t('Other companies are never named.', 'Nunca se nombra a otras empresas.')}</p>` : `<p class="mut" style="margin-top:12px">${t('The comparison with the network appears when at least 3 companies have worked 50 leads or more.', 'La comparación con la red aparece cuando al menos 3 empresas han trabajado 50 leads o más.')}</p>`}</div>
    ${first && d7 <= 21 && okN < CHK.length ? `<div class="card"><h2>${t('Your first week', 'Tu primera semana')} (${okN}/${CHK.length})</h2><ul class="lpb-l">${CHK.map(([ok, l, tab]) => `<li class="${ok ? 'on' : ''}">${ok ? '✓' : '○'} ${tab && !ok ? `<a href="#" data-tabgo="${tab}">${esc(l)}</a>` : esc(l)}</li>`).join('')}</ul></div>` : ''}</div>`;
  el.onclick = (e) => { const a = e.target.closest('[data-tabgo]'); if (!a) return; e.preventDefault(); S.tab = a.dataset.tabgo; tabs(); show(); };
  if (!$('#lpb-css')) { const c = document.createElement('style'); c.id = 'lpb-css'; c.textContent = '.lpb-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(340px,100%),1fr));gap:18px}.lpb-2>.card{margin:0 0 18px}.lpb-g{display:flex;flex-wrap:wrap;gap:6px}.lpb{border:1px dashed var(--line);border-radius:99px;padding:5px 11px;font-size:13px;color:var(--mut)}.lpb.on{border:1px solid #13805a;background:#e7f6ef;color:#0d6b49;font-weight:600}.lpb-c{display:grid;grid-template-columns:150px 60px 1fr;gap:4px 10px;align-items:center;font-size:14px;margin:0 0 12px}.lpb-bar{grid-column:1/-1;height:9px;border-radius:9px;background:#e3ebf5;position:relative}.lpb-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#0ea5e9,#0b6bd3)}.lpb-bar u{position:absolute;top:-3px;width:2px;height:15px;background:#c2521a}.lpb-l{list-style:none;margin:0;padding:0}.lpb-l li{padding:7px 0;border-bottom:1px solid var(--line);font-size:14px}.lpb-l li.on{color:#0d6b49}html.lpx-d .lpb.on{background:#0f2a21}'; document.head.appendChild(c); }
}
// tanda 26: one-question survey per worked batch, and the help tab
async function survey(b) {
  const done = await rpc('lp_my_surveys').catch(() => ({}));
  const x = (b.batches || []).find((y) => y.n && y.used / y.n >= 0.3 && !(done || {})[y.batch_id]);
  if (!x || !$('#srv')) return;
  $('#srv').innerHTML = `<div class="card"><h2>${t('One question about your batch of', 'Una pregunta sobre tu tanda del')} ${dt(x.at)}</h2><p class="mut">${t('How useful were these leads for your sales team? It helps us choose your next batch.', '¿Hasta qué punto fueron útiles estos leads para tu equipo comercial? Nos ayuda a elegir tu próxima tanda.')}</p>
    <div class="row" role="group" aria-label="${t('From 1, not useful, to 5, very useful', 'De 1, nada útil, a 5, muy útil')}">${[1, 2, 3, 4, 5].map((n) => `<button class="btn" type="button" data-sv="${n}">${n}</button>`).join('')}<span class="mut">${t('1 not useful · 5 very useful', '1 nada útil · 5 muy útil')}</span></div>
    <input id="svc" maxlength="1000" placeholder="${t('Anything to tell us? (optional)', '¿Algo que contarnos? (opcional)')}" style="margin-top:10px"></div>`;
  $('#srv').onclick = async (e) => { const v = e.target.closest('[data-sv]'); if (!v) return;
    // tanda 207: one answer per click, even on a double click
    const box = $('#srv'); if (box.dataset.busy) return; box.dataset.busy = '1'; box.querySelectorAll('[data-sv]').forEach((x) => { x.disabled = true; });
    try { await rpc('lp_batch_survey_add', { p_batch: x.batch_id, p_score: Number(v.dataset.sv), p_comment: $('#svc').value.trim() || null }); $('#srv').innerHTML = `<div class="card"><p class="okmsg">${t('Thank you. We use it to choose your next batch.', 'Gracias. Lo usamos para elegir tu próxima tanda.')}</p></div>`; }
    catch (err) { toastErr(err); box.querySelectorAll('[data-sv]').forEach((x) => { x.disabled = false; }); } finally { delete box.dataset.busy; } };
}
const GUIDE30 = [
  [t('Minutes 0-5', 'Minutos 0-5'), t('Open the envelope in the top bar: reminders due, leads waiting for your answer and forgotten leads. Answer those first.', 'Abre el sobre de la barra de arriba: recordatorios del día, leads que esperan tu respuesta y olvidados. Atiende eso primero.')],
  [t('Minutes 5-15', 'Minutos 5-15'), t('Go to Hot now and call or write to the leads that showed interest. Log each call with its result.', 'Ve a Calientes ahora y llama o escribe a los leads que mostraron interés. Registra cada llamada con su resultado.')],
  [t('Minutes 15-25', 'Minutos 15-25'), t('Filter by next step "Send the first email", select 20 to 50 leads and send your template from your own email tool. Mark them as Contacted.', 'Filtra por siguiente paso "Envía el primer email", selecciona de 20 a 50 leads y envía tu plantilla desde tu herramienta de email. Márcalos como Contactado.')],
  [t('Minutes 25-30', 'Minutos 25-30'), t('Write down what you sent in "What you sent to this batch" and set reminders for tomorrow. Your next batch opens sooner.', 'Apunta lo que enviaste en "Qué enviaste a esta tanda" y pon recordatorios para mañana. Tu próxima tanda se abre antes.')],
];
const HELP = [
  [t('What counts as touching a lead?', '¿Qué cuenta como "tocar" un lead?'), t('A lead is touched when you change its status or log a call, visit or meeting. Opening it or adding a private note does not count. The small grey, orange or red tag next to the name shows the days since the last touch, or since delivery if you never touched it. Orange is 7 days or more, red is 14 or more.', 'Un lead está tocado cuando cambias su estado o registras una llamada, visita o reunión. Abrirlo o añadir una nota privada no cuenta. La etiqueta pequeña gris, naranja o roja junto al nombre dice los días desde el último toque, o desde la entrega si nunca lo tocaste. Naranja es 7 días o más y rojo 14 o más.')],
  [t('How do batches work?', '¿Cómo funcionan las tandas?'), t('You get a first batch of buyers for your zones. The next one opens when you have worked about 30 % of the last batch (changed the status of the leads you contacted) or after 7 days.', 'Recibes una primera tanda de compradores para tus zonas. La siguiente se abre cuando has trabajado alrededor del 30 % de la última (cambiado el estado de los leads contactados) o pasados 7 días.')],
  [t('What do the score and "ready to buy" mean?', '¿Qué significan la nota y "a punto de comprar"?'), t('The score (0-100) says how interested a buyer is in your zone, from what they opened, clicked, searched and answered. "Ready to buy" uses only the last 30-60 days of activity.', 'La nota (0-100) dice cuánto le interesa tu zona a un comprador, según lo que abrió, pulsó, buscó y respondió. "A punto de comprar" usa solo la actividad de los últimos 30-60 días.')],
  [t('How do I change a status?', '¿Cómo cambio un estado?'), t('Use the status menu in the table, drag the card in the Board view, press 1 to 9 on a selected lead, or swipe the card on a phone. You can undo with the Undo button or Ctrl+Z.', 'Usa el menú de estado de la tabla, arrastra la tarjeta en la vista Tablero, pulsa del 1 al 9 sobre un lead seleccionado o desliza la tarjeta en el móvil. Puedes deshacer con el botón Deshacer o Ctrl+Z.')],
  [t('Who sees my notes?', '¿Quién ve mis notas?'), t('Notes, reminders, tags, calls and visits are shared with your whole company. Other companies never see them.', 'Las notas, recordatorios, etiquetas, llamadas y visitas se comparten con toda tu empresa. Otras empresas nunca las ven.')],
  [t('How do I send emails?', '¿Cómo envío los emails?'), t('From your own email tool. Download the CSV or Excel: each lead has its own unsubscribe and tracking links. The template studio in How to send prepares the text in the buyer\'s language.', 'Desde tu propia herramienta de email. Descarga el CSV o Excel: cada lead lleva sus enlaces de baja y seguimiento. El estudio de plantillas de Cómo enviar prepara el texto en el idioma del comprador.')],
  [t('What happens when someone unsubscribes?', '¿Qué pasa cuando alguien se da de baja?'), t('They leave the whole network at once. Download the list in Unsubscribes & duplicates and block them in your email tool.', 'Sale de toda la red al momento. Descarga la lista en Bajas y duplicados y bloquéalos en tu herramienta de email.')],
  [t('How much does it cost?', '¿Cuánto cuesta?'), t('Nothing to join and nothing per lead. You pay 5 % of the price only when a buyer from the network buys from you. Buyers that were already yours pay nothing.', 'Nada por entrar y nada por lead. Pagas el 5 % del precio solo cuando un comprador de la red te compra. Los compradores que ya eran tuyos no pagan nada.')],
  [t('How do I declare a sale?', '¿Cómo declaro una venta?'), t('Mark the buyer as Bought and declare the sale with its price in your dashboard (Sales). We then send the invoice.', 'Marca al comprador como Compró y declara la venta con su precio en tu panel (Ventas). Después enviamos la factura.')],
  [t('How do I protect my own leads?', '¿Cómo protejo mis propios leads?'), t('Upload them to the private vault before your first batch. They are encrypted on your computer and we never see them; any match is excluded from commission.', 'Súbelos a la caja fuerte privada antes de tu primera tanda. Se cifran en tu ordenador y nunca los vemos; cualquier coincidencia queda fuera de la comisión.')],
  [t('Can I share a lead with a colleague?', '¿Puedo pasar un lead a un compañero?'), t('Yes. Open the lead and use "Copy link for my team", or assign it to a seller of your team.', 'Sí. Abre el lead y usa "Copiar enlace para mi equipo", o asígnalo a un vendedor de tu equipo.')],
  [t('Keyboard shortcuts', 'Atajos de teclado'), t('Press ? to see them all: / to search, J and K to move, 1 to 9 for status, N for a note, E to copy the email, Enter to open the lead.', 'Pulsa ? para verlos todos: / para buscar, J y K para moverte, 1 a 9 para el estado, N para una nota, E para copiar el email, Intro para abrir el lead.')],
  [t('I need help', 'Necesito ayuda'), t('Write to partners@leadpoolclub.com and we answer within one working day.', 'Escribe a partners@leadpoolclub.com y respondemos en un día laborable.')],
];
const NEWS = [
  [t('Help centre', 'Centro de ayuda'), t('All 32 guides in one place, grouped by task, with a search box: leadpoolclub.com/help/. The link is also at the end of this tab.', 'Las 32 gu\u00edas en un solo sitio, agrupadas por tarea y con buscador: leadpoolclub.com/es/ayuda/. El enlace est\u00e1 tambi\u00e9n al final de esta pesta\u00f1a.')],
  [t('Dates in your language', 'Fechas en tu idioma'), t('Dates and figures in the panel now follow the language you chose, even if your browser is in another one.', 'Las fechas y las cifras del panel siguen ahora el idioma que elegiste, aunque tu navegador est\u00e9 en otro.')],
  [t('Panel tour with a video', 'Recorrido del panel con v\u00eddeo'), t('A 36-second video and screenshots of this panel with example data, to show your team: leadpoolclub.com/panel-tour/.', 'Un v\u00eddeo de 36 segundos y capturas de este panel con datos de ejemplo, para ense\u00f1arlo a tu equipo: leadpoolclub.com/es/recorrido-del-panel/.')],
  [t('Languages of each list', 'Idiomas de cada lista'), t('Every list of leads shows which languages its buyers speak, so your team writes to each one in theirs. The templates in Send come in English, Spanish, German, French, Portuguese, Italian and Dutch.', 'Cada lista de leads muestra en qu\u00e9 idiomas hablan sus compradores, para que tu equipo escriba a cada uno en el suyo. Las plantillas de Enviar est\u00e1n en ingl\u00e9s, espa\u00f1ol, alem\u00e1n, franc\u00e9s, portugu\u00e9s, italiano y neerland\u00e9s.')],
  [t('Is your webhook working?', '\u00bfFunciona tu webhook?'), t('Send shows how many signals have arrived through your webhook and when the last one came in. The format for any email tool, not only Brevo, is on leadpoolclub.com/webhook/.', 'Enviar muestra cu\u00e1ntas se\u00f1ales han llegado por tu webhook y cu\u00e1ndo fue la \u00faltima. El formato para cualquier herramienta de email, no solo Brevo, est\u00e1 en leadpoolclub.com/es/webhook/.')],
  [t('Five new free tools', 'Cinco herramientas gratis nuevas'), t('A short project description and buyer questions in five languages, your price in your buyers\u2019 currencies, a contact card for their phone and a one-link page for your project. Send links to them, and the tools page has a search box.', 'Una descripci\u00f3n corta del proyecto y las preguntas de los compradores en cinco idiomas, tu precio en las monedas de tus compradores, una tarjeta de contacto para su m\u00f3vil y una p\u00e1gina de enlaces del proyecto. Enviar enlaza a ellas y la p\u00e1gina de herramientas tiene un buscador.')],
  [t('Project dossier template', 'Plantilla de dossier del proyecto'), t('The eleven things a buyer abroad asks before travelling, as a list to fill with your own facts and save as PDF.', 'Las once cosas que pregunta un comprador desde el extranjero antes de viajar, como lista para rellenar con tus datos y guardar en PDF.')],
  [t('Your zones and a welcome kit', 'Tus zonas y un kit de bienvenida'), t('My batches shows how many buyers in the network have a score for each of your zones. Before your first batch it explains the next steps and links to the welcome kit with every guide and template you need. There is also a help link to partners@leadpoolclub.com.', 'Mis tandas muestra cuántos compradores de la red tienen nota para cada una de tus zonas. Antes de tu primera tanda explica los pasos siguientes y enlaza al kit de bienvenida con todas las guías y plantillas. También hay un enlace de ayuda a partners@leadpoolclub.com.')],
  [t('Check your email domain', 'Comprueba tu dominio de email'), t('A new free tool checks SPF, DKIM and DMARC for your sending domain, so your emails reach the inbox.', 'Una herramienta gratis nueva comprueba SPF, DKIM y DMARC de tu dominio de envío, para que tus emails lleguen a la bandeja de entrada.')],
  [t('Faster and steadier', 'Más rápido y estable'), t('Pages load their data in parallel and no longer jump while loading. You get a notice if your session expires or the connection drops, and the page updates itself when you come back. If something looks wrong, press Ctrl+Shift+D for the diagnostics panel.', 'Las páginas cargan sus datos en paralelo y ya no saltan al cargar. Te avisa si caduca la sesión o se corta la conexión, y se actualiza sola cuando vuelves. Si algo va raro, pulsa Ctrl+Shift+D para abrir el diagnóstico.')],
  [t('Teams', 'Equipos'), t('Assign selected leads to a teammate, split the unassigned evenly with a preview, filter by unassigned or "mine, untouched", and see My team in My week.', 'Asigna los seleccionados a un compañero, reparte los sin asignar a partes iguales con vista previa, filtra por sin asignar o "míos sin tocar" y mira Mi equipo en Mi semana.')],
  [t('Bulk actions', 'Acciones con seleccionados'), t('Add a quick note, set Not now in 30, 60 or 90 days, log a call with no answer or copy a team summary for many leads at once. Every bulk action asks first.', 'Añade una nota rápida, pon Ahora no a 30, 60 o 90 días, registra una llamada sin respuesta o copia un resumen para el equipo de muchos leads a la vez. Cada acción pregunta antes.')],
  [t('Quick notes', 'Notas rápidas'), t('One click to mark "to live in", "to rent out", "budget confirmed", "wants a visit", "asks for plans" or "not now". They show next to the name and can be filtered.', 'Un clic para marcar "para vivir", "para alquilar", "presupuesto confirmado", "quiere visita", "pide planos" o "no ahora". Se ven junto al nombre y se pueden filtrar.')],
  [t('Reminders', 'Recordatorios'), t('The calendar shows this week, lets you click a day, postpone 7 days, mark done, and move all overdue at once.', 'El calendario muestra esta semana, deja pulsar un día, posponer 7 días, marcar hecho y mover todos los atrasados a la vez.')],
  [t('Stuck leads', 'Leads parados'), t('A filter for leads stuck 14 days in Replied, Call or Visit, with a suggestion of what to do next on the lead card.', 'Un filtro de leads parados 14 días en Respondió, Llamada o Visita, con una sugerencia del siguiente paso en la ficha.')],
  [t('Your day and My week', 'Tu día y Mi semana'), t('A short summary of today, a streak of days with activity, a weekly call goal you can change, and a chart of your week.', 'Un resumen corto de hoy, una racha de días con actividad, un objetivo semanal de llamadas que puedes cambiar y un gráfico de tu semana.')],
  [t('Quick call log', 'Llamada rápida'), t('Log a call as answered, no answer or voicemail in one click from the lead card. After 3 calls with no answer, the card suggests another channel.', 'Registra una llamada como contestó, no contestó o buzón con un clic desde la ficha. Tras 3 llamadas sin respuesta, la ficha sugiere otro canal.')],
  [t('Suggested template', 'Plantilla sugerida'), t('The lead card proposes a template for the lead status and language, with a WhatsApp version and a character count. Nothing is sent for you.', 'La ficha propone una plantilla según el estado y el idioma del lead, con versión para WhatsApp y contador de caracteres. No se envía nada por ti.')],
  [t('Local time and good time to call', 'Hora local y buena hora para llamar'), t('See the lead local time, estimated from the country, and filter the leads you can call now.', 'Ve la hora local del lead, estimada por su país, y filtra los leads a los que puedes llamar ahora.')],
  [t('Signals in the last 48 h', 'Señales de las últimas 48 h'), t('An orange dot marks leads who opened, clicked or replied in the last 48 hours, in the table and on the board.', 'Un punto naranja marca a los leads que abrieron, hicieron clic o respondieron en las últimas 48 horas, en la tabla y en el tablero.')],
  [t('Board tools', 'Tablero'), t('Order cards by recent signal or score, fold empty columns and highlight cards with the search box (press /).', 'Ordena las tarjetas por señal reciente o nota, pliega columnas vacías y resalta tarjetas con el buscador (pulsa /).')],
  [t('Hot now filters', 'Filtros en Calientes ahora'), t('Filter by zone and signal, sort by score, and see which hot leads have waited more than 24 h.', 'Filtra por zona y señal, ordena por nota y ve qué leads calientes llevan más de 24 h esperando.')],
];
const FU14 = [
  [1, t('Day 1: first contact', 'Día 1: primer contacto'), t('Send the first email from your template and, if they gave a phone, try one short call. Say who you are and why you write: they asked about property in Indonesia.', 'Envía el primer email de tu plantilla y, si dejó teléfono, prueba una llamada corta. Di quién eres y por qué escribes: preguntó por propiedades en Indonesia.')],
  [3, t('Day 3: second try', 'Día 3: segundo intento'), t('If there is no answer, call at another time of day or send a short follow-up with one clear question. Do not resend the same email.', 'Si no hay respuesta, llama a otra hora del día o envía un seguimiento corto con una pregunta clara. No reenvíes el mismo email.')],
  [7, t('Day 7: add value', 'Día 7: aporta algo útil'), t('Send something useful: plans, the payment calendar or the legal steps for foreigners. Facts you can document, never promised returns.', 'Envía algo útil: planos, el calendario de pagos o los pasos legales para extranjeros. Datos que puedas documentar, nunca rentabilidades prometidas.')],
  [14, t('Day 14: close the loop', 'Día 14: cierra el ciclo'), t('Ask plainly if they are still looking. If not now, mark Later and set a reminder in 90 days. If they ask to stop, mark it and stop.', 'Pregunta claramente si sigue buscando. Si ahora no, márcalo para más adelante y pon un recordatorio a 90 días. Si pide que no le escribas, márcalo y para.')],
];
async function help() {
  body.innerHTML = `<div class="card"><h2>${t('New features', 'Novedades')}</h2><p class="mut">${t('What changed in My leads recently.', 'Lo que ha cambiado hace poco en Mis leads.')}</p><ul class="lpg">${NEWS.map(([a, b2]) => `<li><b>${esc(a)}</b> ${esc(b2)}</li>`).join('')}</ul></div><div class="card"><h2>${t('14-day follow-up', 'Seguimiento de 14 días')}</h2><p class="mut">${t('What to do with a new lead, counted from the day it arrives. The lead card shows the step that applies today.', 'Qué hacer con un lead nuevo, contando desde el día que llega. La ficha del lead muestra el paso que toca hoy.')}</p><ol class="lpg">${FU14.map(([, a, b2]) => `<li><b>${esc(a)}</b> ${esc(b2)}</li>`).join('')}</ol></div><div class="card"><h2>${t('Work a batch in 30 minutes a day', 'Trabaja una tanda en 30 minutos al día')}</h2><ol class="lpg">${GUIDE30.map(([a, b2]) => `<li><b>${esc(a)}</b> ${esc(b2)}</li>`).join('')}</ol></div><div class="card"><h2>${t('Help', 'Ayuda')}</h2><input id="hq" type="search" placeholder="${t('Search the help', 'Buscar en la ayuda')}" aria-label="${t('Search the help', 'Buscar en la ayuda')}" style="max-width:420px"><div id="hl" style="margin-top:14px"></div></div>`;
  const draw = () => { const q = ($('#hq').value || '').toLowerCase().trim(), L = HELP.filter(([a, b]) => !q || (a + ' ' + b).toLowerCase().includes(q));
    $('#hl').innerHTML = L.length ? L.map(([a, b]) => `<details class="lpx-scr"${q ? ' open' : ''}><summary>${esc(a)}</summary><p style="margin:8px 0 0">${esc(b)}</p></details>`).join('') : `<p class="mut">${t('Nothing found. Write to partners@leadpoolclub.com.', 'No se encontró nada. Escribe a partners@leadpoolclub.com.')}</p>`; };
  $('#hq').oninput = draw; draw(); $('#hq').focus();
  // tanda 198: link to the public help centre with all guides
  body.insertAdjacentHTML('beforeend', `<div class="card" id="lpx-hc"><h2>${t('All guides', 'Todas las gu\u00edas')}</h2><p>${t('32 short guides grouped by task: getting started, writing to your leads, selling the project, scores and data, tools.', '32 gu\u00edas cortas agrupadas por tarea: para empezar, escribir a tus leads, vender el proyecto, notas y datos, herramientas.')}</p><a class="btn" href="${t('/help/', '/es/ayuda/')}" target="_blank" rel="noopener">${t('Open the help centre', 'Abrir el centro de ayuda')}</a></div>`);
  body.insertAdjacentHTML('beforeend', `<div class="card"><h2>${t('Diagnostics and backup', 'Diagnóstico y copia')}</h2><p class="mut">${t('If something looks slow or broken, open the diagnostics panel: it runs a self-test and lets you copy a report with no personal data. You can also back up your filters, quick notes and reminders to move them to another computer. Shortcut: Ctrl+Shift+D.', 'Si algo va lento o falla, abre el panel de diagnóstico: hace una autoprueba y te deja copiar un informe sin datos personales. También puedes hacer una copia de tus filtros, notas rápidas y recordatorios para pasarlos a otro ordenador. Atajo: Ctrl+Shift+D.')}</p><p class="row"><button class="btn" type="button" id="hdiag">${t('Open diagnostics', 'Abrir diagnóstico')}</button></p></div>`);
  const hd = $('#hdiag'); if (hd) hd.onclick = () => window.LPT && window.LPT.open();
  const oc = document.createElement('div'); oc.className = 'card'; const paintOff = () => { oc.innerHTML = `<h2>${t('Read without connection', 'Leer sin conexión')}</h2><p>${t('Keep a read-only copy of the last batch you opened on this device, for trips or bad coverage. It is stored only in this browser. Do not turn it on in a shared computer.', 'Guarda en este dispositivo una copia de solo lectura de la última tanda que abriste, para viajes o mala cobertura. Solo se guarda en este navegador. No lo actives en un ordenador compartido.')}</p><button class="btn" type="button" id="offb">${offOn() ? t('Turn off and remove the copy', 'Desactivar y quitar la copia') : t('Turn on', 'Activar')}</button>`; oc.querySelector('#offb').onclick = () => { offToggle(); paintOff(); }; }; paintOff(); body.appendChild(oc);
  const team = await rpc('lp_my_team').catch(() => []); const reg = 'https://leadpoolclub.com/auth?mode=register&next=%2Fmy-leads%2F';
  const c = document.createElement('div'); c.className = 'card'; c.innerHTML = `<h2>${t('Your team', 'Tu equipo')}</h2>${(team || []).length ? `<ul style="margin:0 0 10px;padding-left:20px">${team.map((m) => `<li>${esc(m.name)}${m.me ? ' (' + t('you', 'tú') + ')' : ''}</li>`).join('')}</ul>` : ''}
    <ol style="margin:0;padding-left:20px"><li>${t('Send this link to your colleague so they create an account:', 'Manda este enlace a tu compañero para que cree su cuenta:')} <button class="btn sm" type="button" id="cpreg">${t('Copy link', 'Copiar enlace')}</button></li><li>${t('Write to partners@leadpoolclub.com with their email and we add them to your company, usually within one working day.', 'Escribe a partners@leadpoolclub.com con su email y lo añadimos a tu empresa, normalmente en un día laborable.')}</li><li>${t('They will see the same leads, notes and reminders as you.', 'Verá los mismos leads, notas y recordatorios que tú.')}</li></ol>`;
  body.appendChild(c); $('#cpreg').onclick = (e) => { navigator.clipboard && navigator.clipboard.writeText(reg); e.target.textContent = t('Copied', 'Copiado'); };
}
const VIEWS = { batches, alerts, money, send, data, help };
const SKIPREF = () => S.tab === 'batches' && !!document.querySelector('#rows table');
// tanda 91: silent refresh of the current view after a long time away or when the connection comes back
window.LP_AUTOREF = true;
let lastRef = Date.now();
async function silentRefresh(force) {
  if (!force && Date.now() - lastRef < 60000) return;
  const ae = document.activeElement;
  if (document.querySelector('dialog[open]') || /lead=/.test(location.hash) || (ae && body.contains(ae) && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) return;
  if (SKIPREF()) return;
  lastRef = Date.now(); const y = window.scrollY; const t0 = performance.now();
  if (window.LPT) window.LPT.fresh();
  try { await VIEWS[S.tab](); window.scrollTo(0, y); if (window.LPT) { window.LPT.view(S.tab + ' (auto)', performance.now() - t0); window.LPT.unbar('stale'); window.LPT.bar('ref', 'ok', t('Data updated.', 'Datos actualizados.'), 2500); } }
  catch (e) { if (window.LPT) window.LPT.log('refresh', S.tab + ': ' + (e.message || e)); }
}
window.addEventListener('lp:wake', (e) => { if (e.detail && e.detail.ms > 5 * 60000) silentRefresh(true); });
window.addEventListener('lp:online', () => silentRefresh(true));
// tanda 101: the template studio also feeds the suggested template in the lead card, so load it in idle time after the first view
let STP = null;
window.lpLoadTpl = () => (STP = STP || import('/my-leads/studio.js?v=7').catch((e) => { STP = null; throw e; }));
setTimeout(() => (window.lpIdle || setTimeout)(() => window.lpLoadTpl().catch(() => null)), 2500);
function show() { guard(VIEWS[S.tab]); }
(async () => {
  const s = await needLogin('/my-leads/'); if (!s) return;
  document.documentElement.lang = ES ? 'es' : 'en';
  $('#who').textContent = s.user.email;
  $('#h1').textContent = t('My leads', 'Mis leads');
  const lg = $('#lang'); if (lg) { lg.textContent = ES ? 'English' : 'Español'; lg.onclick = () => { localStorage.setItem('lp-lang', ES ? 'en' : 'es'); location.reload(); }; }
  const dh = $('#dash'); if (dh) dh.textContent = t('Dashboard', 'Panel');
  document.title = t('My leads', 'Mis leads') + ' · LeadPool Club';
  tabs(); show();
})();

// tanda 129: buttons in empty states that open another tab
document.addEventListener('click', (e) => { const g = e.target.closest && e.target.closest('[data-goto]'); if (!g) return; const tb = document.querySelector('#tabs .tab[data-k="' + g.getAttribute('data-goto') + '"]'); if (tb) { e.preventDefault(); tb.click(); } });
