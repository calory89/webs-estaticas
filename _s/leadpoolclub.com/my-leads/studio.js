// LeadPool Club, "How to send" tab: template studio (tanda 19, 14-dic-2026).
// Templates per buyer language with variables and a preview filled with a real lead of the batch,
// spam and tone checks (no promised returns, no false scarcity), saved quick replies.
// Everything is saved in this browser. Nothing is sent from here: "Open in my email" opens the company's own mail app.
import { $, esc, rpc, links } from '/lp-sb.js?v=4';

const ES = (localStorage.getItem('lp-lang') || navigator.language || 'en').slice(0, 2) === 'es';
const t = (en, es) => (ES ? es : en);
const LANGS = [['en', 'English'], ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['nl', 'Nederlands']];
const DEF = {
  en: ['{name}, still looking in {zone}?', 'Hi {name},\n\nYou asked about buying a home in Indonesia, so this may interest you: {project}, in {zone}, from {price}.\n\n- {point1}\n- {point2}\n\nBook a 15-minute call: {call_link}\nOr visit us: {visit_link}\n\nIs it to live in or to rent out? Just reply to this email.\n\nNot interested? One click: {unsubscribe_url}\n\n{your_name}'],
  es: ['{name}, ¿sigues buscando en {zone}?', 'Hola {name}:\n\nPreguntaste por comprar una casa en Indonesia, así que esto te puede interesar: {project}, en {zone}, desde {price}.\n\n- {point1}\n- {point2}\n\nReserva una llamada de 15 minutos: {call_link}\nO ven a verlo: {visit_link}\n\n¿Lo buscas para vivir o para alquilar? Responde a este email.\n\n¿No te interesa? Un clic: {unsubscribe_url}\n\n{your_name}'],
  pt: ['{name}, ainda procura em {zone}?', 'Olá {name},\n\nPerguntou por comprar uma casa na Indonésia, por isso isto pode interessar-lhe: {project}, em {zone}, a partir de {price}.\n\n- {point1}\n- {point2}\n\nMarque uma chamada de 15 minutos: {call_link}\nOu venha visitar: {visit_link}\n\nProcura para viver ou para arrendar? Basta responder a este email.\n\nNão tem interesse? Um clique: {unsubscribe_url}\n\n{your_name}'],
  fr: ['{name}, vous cherchez toujours à {zone} ?', 'Bonjour {name},\n\nVous vous êtes renseigné sur l\'achat d\'une maison en Indonésie, ceci peut donc vous intéresser : {project}, à {zone}, à partir de {price}.\n\n- {point1}\n- {point2}\n\nRéservez un appel de 15 minutes : {call_link}\nOu venez le voir : {visit_link}\n\nC\'est pour y vivre ou pour louer ? Répondez simplement à cet email.\n\nPas intéressé ? Un clic : {unsubscribe_url}\n\n{your_name}'],
  de: ['{name}, suchen Sie noch in {zone}?', 'Hallo {name},\n\nSie haben sich nach einem Haus in Indonesien erkundigt, daher könnte Sie das interessieren: {project} in {zone}, ab {price}.\n\n- {point1}\n- {point2}\n\nBuchen Sie ein 15-minütiges Gespräch: {call_link}\nOder besuchen Sie uns: {visit_link}\n\nSuchen Sie zum Wohnen oder zum Vermieten? Antworten Sie einfach auf diese E-Mail.\n\nKein Interesse? Ein Klick: {unsubscribe_url}\n\n{your_name}'],
  it: ['{name}, cerchi ancora a {zone}?', 'Ciao {name},\n\nHai chiesto informazioni per comprare una casa in Indonesia, quindi questo potrebbe interessarti: {project}, a {zone}, da {price}.\n\n- {point1}\n- {point2}\n\nPrenota una chiamata di 15 minuti: {call_link}\nOppure vieni a vederlo: {visit_link}\n\nLo cerchi per viverci o per affittarlo? Rispondi a questa email.\n\nNon ti interessa? Un clic: {unsubscribe_url}\n\n{your_name}'],
  nl: ['{name}, zoek je nog in {zone}?', 'Hallo {name},\n\nJe vroeg naar een huis kopen in Indonesië, dus dit kan je interesseren: {project}, in {zone}, vanaf {price}.\n\n- {point1}\n- {point2}\n\nPlan een gesprek van 15 minuten: {call_link}\nOf kom kijken: {visit_link}\n\nZoek je om er te wonen of om te verhuren? Beantwoord gewoon deze e-mail.\n\nGeen interesse? Eén klik: {unsubscribe_url}\n\n{your_name}'],
};
const KINDS = [['first', t('First email', 'Primer email')], ['visit', t('After a visit or call', 'Tras una visita o llamada')], ['later', t('Not now: write again in 3 months', 'Ahora no: volver a escribir en 3 meses')]];
const DEF2 = {
  visit: {
    en: ['{name}, thank you for your time', 'Hi {name},\n\nThank you for your time today. As promised, here are the plans and the price list of {project}: {interested_url}\n\nIs there anything you would like me to check for you (payment plan, rental figures we can document, legal steps)?\n\nIf you prefer to stop these emails: {unsubscribe_url}\n\n{your_name}'],
    es: ['{name}, gracias por tu tiempo', 'Hola {name}:\n\nGracias por tu tiempo hoy. Como te dije, aquí tienes los planos y la lista de precios de {project}: {interested_url}\n\n¿Quieres que te revise algo más (calendario de pagos, cifras de alquiler que podamos documentar, pasos legales)?\n\nSi prefieres no recibir más emails: {unsubscribe_url}\n\n{your_name}'],
  },
  later: {
    en: ['{name}, a quick hello from {zone}', 'Hi {name},\n\nA few months ago you told us it was not the right time. No pressure at all: is it still on your mind to buy in {zone}?\n\nIf it is, just reply and I will send you what is available now. If not, one click and we will not write again: {unsubscribe_url}\n\n{your_name}'],
    es: ['{name}, un saludo desde {zone}', 'Hola {name}:\n\nHace unos meses nos dijiste que no era el momento. Sin ninguna prisa: ¿sigues pensando en comprar en {zone}?\n\nSi es así, responde y te envío lo que hay disponible ahora. Si no, un clic y no volvemos a escribirte: {unsubscribe_url}\n\n{your_name}'],
  },
};
const PF = [['project', t('Project name', 'Nombre del proyecto')], ['price', t('Price from', 'Precio desde')], ['point1', t('Difference 1', 'Diferencia 1')], ['point2', t('Difference 2', 'Diferencia 2')],
  ['call_link', t('Link to book a call', 'Enlace para reservar llamada')], ['visit_link', t('Link to book a visit', 'Enlace para reservar visita')], ['your_name', t('Your name', 'Tu nombre')], ['desc', t('Short description for the project page', 'Descripción corta para la ficha del proyecto')], ['photo', t('Link to a photo (https://...)', 'Enlace a una foto (https://...)')], ['contact', t('Contact email for buyers', 'Email de contacto para compradores')]];
const QR0 = [
  [t('What is leasehold?', '¿Qué es el leasehold?'), t('Foreigners usually buy on leasehold: a long lease (often 25 to 30 years, extendable) registered with a notary. We send you the draft contract and you can review it with your own lawyer before paying anything.', 'Los extranjeros suelen comprar en leasehold: un arrendamiento largo (a menudo de 25 a 30 años, ampliable) registrado ante notario. Te enviamos el borrador del contrato y puedes revisarlo con tu propio abogado antes de pagar nada.')],
  [t('Price list and plans', 'Lista de precios y planos'), t('Here is the price list and the plans of the units that are still available. Tell me which one you like and I will send you the payment schedule.', 'Aquí tienes la lista de precios y los planos de las unidades que siguen disponibles. Dime cuál te gusta y te envío el calendario de pagos.')],
  [t('Visit', 'Visita'), t('You are welcome to visit. Tell me two dates that suit you and we will pick you up at the airport or meet you at the project.', 'Puedes venir a verlo cuando quieras. Dime dos fechas que te vengan bien y te recogemos en el aeropuerto o quedamos en el proyecto.')],
];
const SPAM = ['free', 'gratis', '100%', 'act now', 'click here', 'haz clic aquí', 'winner', 'cash', '$$$', '€€€', 'risk-free', 'sin riesgo', 'no cost', 'cheap', 'barato', 'urgent', 'urgente'];
const TONE = [/guarante\w*\s+(return|yield|income|rent)/i, /garantiz\w*\s+(rentab|retorno|ingres|alquiler)/i, /\b\d{1,2}\s?%\s*(roi|yield|return|rentabilidad|retorno|anual)/i, /\broi\b/i, /rentabilidad (asegurada|garantizada)/i, /only \d+ (left|remaining)/i, /(solo|sólo) quedan? \d+/i, /last (units?|chance)/i, /(últimas|ultimas) unidades/i, /limited time|hurry|don.t miss|no te lo pierdas|date prisa|por tiempo limitado/i, /rendement garanti|garantierte rendite|rendimento garantito|rentabilidade garantida/i];

const ls = (k, d) => { try { return JSON.parse(localStorage.getItem(k) || 'null') ?? d; } catch (e) { return d; } };
const put = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full */ } };
const tplOf = (l, k) => { k = k || 'first'; const key = k === 'first' ? l : k + ':' + l; const sv = ls('lp-tpl', {})[key]; if (sv) return sv; if (k === 'first') return DEF[l] || DEF.en; return (DEF2[k] || {})[l] || (DEF2[k] || {}).en; };

function fill(txt, lead, proj) {
  const z = lead ? (Object.entries(lead.interests || {}).sort((a, b) => b[1] - a[1])[0] || [])[0] : '';
  const L = lead ? links(lead.token, z || '') : {};
  const v = { name: lead ? String(lead.full_name || '').split(/\s+/)[0] : t('Anna', 'Ana'), zone: proj.zone || (z ? z.charAt(0).toUpperCase() + z.slice(1) : '') || 'Sumba', ...proj, ...L };
  return txt.replace(/\{(\w+)\}/g, (m, k) => (v[k] != null && v[k] !== '' ? v[k] : m));
}
function check(subject, body) {
  const out = [], all = subject + '\n' + body, low = all.toLowerCase();
  if (!/\{unsubscribe_url\}/.test(body)) out.push(['r', t('Add the unsubscribe link {unsubscribe_url}. Without it the email must not be sent.', 'Añade el enlace de baja {unsubscribe_url}. Sin él no se puede enviar.')]);
  TONE.forEach((re) => { const m = all.match(re); if (m) out.push(['r', t('Remove "', 'Quita "') + m[0] + t('": no promised returns and no false scarcity in the network.', '": en la red no se prometen rentabilidades ni se usa escasez falsa.')]); });
  SPAM.forEach((w) => { if (low.includes(w)) out.push(['o', t('Word that often lands in spam: ', 'Palabra que suele ir a spam: ') + w]); });
  if ((all.match(/!/g) || []).length > 2) out.push(['o', t('Too many exclamation marks.', 'Demasiados signos de exclamación.')]);
  if (/\b[A-Z]{5,}\b/.test(subject)) out.push(['o', t('Avoid capital letters in the subject.', 'Evita mayúsculas en el asunto.')]);
  if (subject.length > 60) out.push(['o', t('Subject longer than 60 characters: it gets cut on phones.', 'Asunto de más de 60 caracteres: se corta en el móvil.')]);
  const nl = (body.match(/https?:\/\/|\{(call_link|visit_link|interested_url|survey_url)\}/g) || []).length;
  if (nl > 4) out.push(['o', t('More than 4 links: keep one or two.', 'Más de 4 enlaces: deja uno o dos.')]);
  const words = body.split(/\s+/).filter(Boolean).length;
  if (words > 180) out.push(['o', t('Long email (', 'Email largo (') + words + t(' words). Under 120 gets more replies.', ' palabras). Por debajo de 120 recibe más respuestas.')]);
  if (!/\?/.test(body)) out.push(['o', t('Ask one easy question: replies raise the score and your next batch.', 'Haz una pregunta fácil: las respuestas suben la nota y tu próxima tanda.')]);
  return out;
}

function projectPage(p) {
  const H = (v) => esc(String(v || '')), ph = /^https:\/\//.test(p.photo || '') ? p.photo : '';
  return `<!doctype html><html lang="${ES ? 'es' : 'en'}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${H(p.project)}</title><style>body{font:16px/1.6 Inter,Arial,sans-serif;color:#0b1b33;margin:0;background:#f3f6fa}.w{max-width:760px;margin:0 auto;padding:28px 20px}.c{background:#fff;border-radius:16px;padding:26px;box-shadow:0 10px 30px rgba(11,27,51,.08)}h1{font-size:30px;line-height:1.15;margin:0 0 6px}.m{color:#5b6b82}img{width:100%;border-radius:12px;margin:0 0 18px}ul{padding-left:20px}a.b{display:inline-block;background:#c2521a;color:#fff;text-decoration:none;font-weight:700;padding:12px 18px;border-radius:999px;margin:6px 8px 0 0}a.s{background:#0b1b33}</style></head><body><div class="w"><div class="c">
${ph ? `<img src="${H(ph)}" alt="${H(p.project)}">` : ''}<h1>${H(p.project) || t('Your project', 'Tu proyecto')}</h1><p class="m">${H(p.zone || '')}${p.price ? ' · ' + t('from', 'desde') + ' ' + H(p.price) : ''}</p>
${p.desc ? `<p>${H(p.desc)}</p>` : ''}${p.point1 || p.point2 ? `<ul>${p.point1 ? `<li>${H(p.point1)}</li>` : ''}${p.point2 ? `<li>${H(p.point2)}</li>` : ''}</ul>` : ''}
<p>${/^https?:\/\//.test(p.call_link || '') ? `<a class="b" href="${H(p.call_link)}">${t('Book a 15-minute call', 'Reserva una llamada de 15 minutos')}</a>` : ''}${/^https?:\/\//.test(p.visit_link || '') ? `<a class="b s" href="${H(p.visit_link)}">${t('Book a visit', 'Reserva una visita')}</a>` : ''}</p>
${p.contact ? `<p class="m">${t('Questions', 'Preguntas')}: <a href="mailto:${H(p.contact)}">${H(p.contact)}</a></p>` : ''}${p.your_name ? `<p class="m">${H(p.your_name)}</p>` : ''}
<p class="m" style="font-size:13px;margin-top:22px">${t('Prices and availability to be confirmed in writing by the developer. This sheet is not an offer of returns.', 'Precios y disponibilidad a confirmar por escrito por el promotor. Esta ficha no es una oferta de rentabilidad.')}</p></div></div></body></html>`;
}
try { window.LP_TPL = { langs: Object.keys(DEF), get: (l, k) => tplOf(l, k), fill: (txt, lead) => fill(txt, lead, ls('lp-proj', {})) }; } catch (e) { /* no window */ }
export async function studio(el, batchId) {
  const proj = ls('lp-proj', {});
  let leads = [];
  if (batchId) { try { leads = (await rpc('lp_my_batch_rows', { p_batch: batchId })).filter((r) => !r.opted_out).slice(0, 300); } catch (e) { leads = []; } }
  let lang = ES ? 'es' : 'en', kind = 'first';
  el.innerHTML = `<div class="card lps"><h2>${t('Template studio', 'Estudio de plantillas')}</h2>
    <p class="mut">${t('One template per buyer language. The preview uses a real lead of your last batch, with their own unsubscribe and tracking links. Saved in this browser.', 'Una plantilla por idioma del comprador. La vista previa usa un lead real de tu última tanda, con sus propios enlaces de baja y seguimiento. Se guarda en este navegador.')}</p>
    <details class="lps-p"><summary>${t('Your project details (used in every language)', 'Datos de tu proyecto (se usan en todos los idiomas)')}</summary><div class="lps-g">${PF.map(([k, l]) => `<label class="f">${l}<input data-p="${k}" value="${esc(proj[k] || '')}"></label>`).join('')}</div></details>
    <div class="lps-cols"><div>
      <label class="f">${t('Which email', 'Qué email')}<select id="lps-k">${KINDS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
      <label class="f">${t('Language of the template', 'Idioma de la plantilla')}<select id="lps-l">${LANGS.map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select></label>
      <label class="f">${t('Subject', 'Asunto')}<input id="lps-s"></label>
      <label class="f">${t('Email', 'Email')}<textarea id="lps-b" rows="14"></textarea></label>
      <p class="mut lps-v">${t('Variables', 'Variables')}: ${['name', 'zone', 'project', 'price', 'point1', 'point2', 'call_link', 'visit_link', 'your_name', 'unsubscribe_url', 'interested_url', 'survey_url'].map((v) => `<button type="button" class="lps-var" data-v="${v}">{${v}}</button>`).join(' ')}</p>
      <p class="row"><button class="btn blue" id="lps-save" type="button">${t('Save template', 'Guardar plantilla')}</button><button class="btn" id="lps-reset" type="button">${t('Back to the default', 'Volver a la de serie')}</button></p>
      <p class="row" id="lps-hw" hidden><label class="f" style="margin:0;flex:1">${t('Earlier versions of this template', 'Versiones anteriores de esta plantilla')}<select id="lps-h"></select></label><button class="btn" id="lps-hr" type="button">${t('Load into the editor', 'Cargar en el editor')}</button></p>
      <div id="lps-chk" aria-live="polite"></div>
    </div><div>
      <label class="f">${t('Preview with lead', 'Vista previa con el lead')}<select id="lps-lead">${leads.length ? leads.map((r, i) => `<option value="${i}">${esc(r.full_name || '-')} · ${esc((r.language || '').toUpperCase())} · ${esc(r.country || '')}</option>`).join('') : `<option value="-1">${t('Example lead', 'Lead de ejemplo')}</option>`}</select></label>
      <p class="mut" id="lps-auto"></p>
      <div class="lps-pv"><p class="lps-ps"></p><pre class="lps-pb"></pre></div>
      <p class="row"><button class="btn" id="lps-cs" type="button">${t('Copy subject', 'Copiar asunto')}</button><button class="btn" id="lps-cb" type="button">${t('Copy email', 'Copiar email')}</button><a class="btn" id="lps-me" href="#">${t('Send a test to myself', 'Enviarme una prueba')}</a><a class="btn blue" id="lps-mail" href="#">${t('Open in my email', 'Abrir en mi correo')}</a></p>
      <p class="mut">${t('Nothing is sent from LeadPool: your own email app opens with the text ready.', 'LeadPool no envía nada: se abre tu propia aplicación de correo con el texto listo.')}</p>
    </div></div></div>
    <div class="card"><h2>${t('Project page for buyers', 'Ficha del proyecto para compradores')}</h2><p class="mut">${t('A one-page sheet made from your project details, to attach or host on your own site. It never contains data of your leads.', 'Una ficha de una página hecha con los datos de tu proyecto, para adjuntarla o subirla a tu propia web. Nunca lleva datos de tus leads.')}</p><button class="btn blue" id="lps-page" type="button">${t('Download project page', 'Descargar ficha del proyecto')}</button> <span id="lps-pm" class="mut"></span></div>
    <div class="card"><h2>${t('Quick replies', 'Respuestas rápidas')}</h2><p class="mut">${t('Answers you give often. Copy and paste them into your replies.', 'Respuestas que das a menudo. Cópialas y pégalas en tus respuestas.')}</p><div id="lps-qr"></div>
      <p class="row"><button class="btn" id="lps-qa" type="button">${t('Add a quick reply', 'Añadir respuesta rápida')}</button></p></div>`;
  if (!$('#lps-css')) { const s = document.createElement('style'); s.id = 'lps-css'; s.textContent = '.lps-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}@media(max-width:900px){.lps-cols{grid-template-columns:1fr}}.lps-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(220px,100%),1fr));gap:4px 16px;margin-top:8px}.lps-p summary{cursor:pointer;font-weight:600;margin:6px 0 4px}.lps-var{border:1px solid var(--line);background:var(--paper,#fff);border-radius:6px;padding:1px 6px;font:12.5px ui-monospace,Menlo,monospace;cursor:pointer;color:var(--ink);margin:2px 0}.lps-pv{border:1px solid var(--line);border-radius:12px;padding:14px 16px;background:var(--bg,#f6f9fc)}.lps-ps{font-weight:700;margin:0 0 10px}.lps-pb{white-space:pre-wrap;font:14px/1.55 Inter,system-ui,sans-serif;margin:0;overflow-wrap:anywhere}#lps-chk ul{margin:8px 0 0;padding-left:18px}#lps-chk li.r{color:#b42318;font-weight:600}#lps-chk li.o{color:#9a5b00}#lps-chk .ok{color:#13805a;font-weight:600}.lps-q{border:1px solid var(--line);border-radius:12px;padding:12px 14px;margin:0 0 10px}.lps-q h3{margin:0 0 6px;font-size:15px}.lps-q p{margin:0 0 8px;white-space:pre-wrap}html.lpx-d .lps-pv{background:#0f1b30}'; document.head.appendChild(s); }
  const S = $('#lps-s'), B = $('#lps-b'), L = $('#lps-l'), sel = $('#lps-lead');
  const lead = () => leads[+sel.value] || null;
  const hist = () => { const key = kind === 'first' ? lang : kind + ':' + lang, H = (ls('lp-tpl-hist', {})[key]) || []; $('#lps-hw').hidden = !H.length; $('#lps-h').innerHTML = H.map((x, i) => `<option value="${i}">${esc(new Date(x[0]).toLocaleString(ES ? 'es-ES' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }))} · ${esc(String(x[1]).slice(0, 40))}</option>`).join(''); };
  const load = () => { const [s, b] = tplOf(lang, kind); L.value = lang; S.value = s; B.value = b; draw(); hist(); };
  const draw = () => {
    const p = ls('lp-proj', {}), ld = lead();
    $('.lps-ps').textContent = fill(S.value, ld, p); $('.lps-pb').textContent = fill(B.value, ld, p);
    const ch = check(S.value, B.value);
    $('#lps-chk').innerHTML = ch.length ? '<ul>' + ch.map(([k, m]) => `<li class="${k}">${esc(m)}</li>`).join('') + '</ul>' : `<p class="ok">${t('Looks good: clear, with an unsubscribe link and no risky words.', 'Bien: claro, con enlace de baja y sin palabras de riesgo.')}</p>`;
    const me = ((document.getElementById('who') || {}).textContent || '').match(/[\w.+-]+@[\w-]+\.[\w.]+/);
    $('#lps-me').href = 'mailto:' + encodeURIComponent(me ? me[0] : '') + '?subject=' + encodeURIComponent('[' + t('Test', 'Prueba') + '] ' + $('.lps-ps').textContent) + '&body=' + encodeURIComponent($('.lps-pb').textContent);
    $('#lps-mail').href = 'mailto:' + encodeURIComponent(ld && ld.email ? ld.email : '') + '?subject=' + encodeURIComponent($('.lps-ps').textContent) + '&body=' + encodeURIComponent($('.lps-pb').textContent);
  };
  const auto = () => { const ld = lead(); const l = ld && DEF[(ld.language || '').slice(0, 2)] ? (ld.language || '').slice(0, 2) : null; $('#lps-auto').textContent = l ? t('Template chosen by the lead\'s language: ', 'Plantilla elegida por el idioma del lead: ') + LANGS.find((x) => x[0] === l)[1] : ''; if (l && l !== lang) { lang = l; load(); } else draw(); };
  L.onchange = () => { lang = L.value; load(); };
  $('#lps-k').onchange = () => { kind = $('#lps-k').value; load(); };
  S.oninput = draw; B.oninput = draw; sel.onchange = auto;
  el.querySelectorAll('[data-p]').forEach((i) => { i.oninput = () => { const p = ls('lp-proj', {}); p[i.dataset.p] = i.value.trim(); put('lp-proj', p); draw(); }; });
  el.querySelectorAll('.lps-var').forEach((b) => { b.onclick = () => { const v = '{' + b.dataset.v + '}', a = B.selectionStart ?? B.value.length; B.value = B.value.slice(0, a) + v + B.value.slice(B.selectionEnd ?? a); B.focus(); B.selectionStart = B.selectionEnd = a + v.length; draw(); }; });
  $('#lps-save').onclick = () => { const all = ls('lp-tpl', {}); const key = kind === 'first' ? lang : kind + ':' + lang; const prev = all[key] || tplOf(lang, kind); if (prev && (prev[0] !== S.value || prev[1] !== B.value)) { const H = ls('lp-tpl-hist', {}); H[key] = [[Date.now(), prev[0], prev[1]]].concat(H[key] || []).slice(0, 5); put('lp-tpl-hist', H); } all[key] = [S.value, B.value]; put('lp-tpl', all); hist(); $('#lps-save').textContent = t('Saved', 'Guardada'); setTimeout(() => { $('#lps-save').textContent = t('Save template', 'Guardar plantilla'); }, 1200); };
  $('#lps-reset').onclick = () => { if (!confirm(t('Replace this template with the default one?', '¿Cambiar esta plantilla por la de serie?'))) return; const all = ls('lp-tpl', {}); delete all[kind === 'first' ? lang : kind + ':' + lang]; put('lp-tpl', all); load(); };
  const copy = (txt, b) => { navigator.clipboard && navigator.clipboard.writeText(txt).then(() => { const o = b.textContent; b.textContent = t('Copied', 'Copiado'); setTimeout(() => { b.textContent = o; }, 1100); }); };
  $('#lps-cs').onclick = (e) => copy($('.lps-ps').textContent, e.target);
  $('#lps-cb').onclick = (e) => copy($('.lps-pb').textContent, e.target);
  const qr = () => {
    const list = ls('lp-qr', null) || QR0;
    $('#lps-qr').innerHTML = list.map(([h, b], i) => `<div class="lps-q"><h3>${esc(h)}</h3><p>${esc(b)}</p><span class="row"><button class="btn sm" data-qc="${i}" type="button">${t('Copy', 'Copiar')}</button><button class="btn sm" data-qe="${i}" type="button">${t('Edit', 'Editar')}</button><button class="btn sm" data-qd="${i}" type="button">${t('Delete', 'Borrar')}</button></span></div>`).join('') || `<p class="mut">${t('No quick replies yet.', 'Aún no hay respuestas rápidas.')}</p>`;
    $('#lps-qr').onclick = (e) => {
      const c = e.target.closest('[data-qc]'), ed = e.target.closest('[data-qe]'), d = e.target.closest('[data-qd]');
      if (c) copy(list[+c.dataset.qc][1], c);
      if (ed) { const i = +ed.dataset.qe; const h = prompt(t('Title', 'Título'), list[i][0]); if (h === null) return; const b = prompt(t('Text', 'Texto'), list[i][1]); if (b === null) return; list[i] = [h.trim() || list[i][0], b]; put('lp-qr', list); qr(); }
      if (d && confirm(t('Delete this quick reply?', '¿Borrar esta respuesta rápida?'))) { list.splice(+d.dataset.qd, 1); put('lp-qr', list); qr(); }
    };
  };
  $('#lps-qa').onclick = () => { const h = prompt(t('Title of the quick reply', 'Título de la respuesta rápida')); if (!h) return; const b = prompt(t('Text', 'Texto')); if (!b) return; const list = ls('lp-qr', null) || QR0.slice(); list.push([h.trim(), b]); put('lp-qr', list); qr(); };
  $('#lps-page').onclick = () => { const p = ls('lp-proj', {}); if (!p.project) { $('#lps-pm').textContent = t('First fill in the project name in Your project details.', 'Primero rellena el nombre del proyecto en Datos de tu proyecto.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([projectPage(p)], { type: 'text/html;charset=utf-8' })); a.download = (p.project || 'project').toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.html'; a.click(); $('#lps-pm').textContent = ''; };
  $('#lps-hr').onclick = () => { const key = kind === 'first' ? lang : kind + ':' + lang, H = (ls('lp-tpl-hist', {})[key]) || [], x = H[+$('#lps-h').value]; if (!x) return; S.value = x[1]; B.value = x[2]; draw(); $('#lps-hr').textContent = t('Loaded: press Save to keep it', 'Cargada: pulsa Guardar para quedártela'); setTimeout(() => { $('#lps-hr').textContent = t('Load into the editor', 'Cargar en el editor'); }, 2500); };
  qr(); load(); auto();
}
