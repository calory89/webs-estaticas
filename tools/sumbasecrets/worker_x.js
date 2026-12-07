// ---------- 7-dic-2026: 50 improvements (Pasola band, guides hub, compare tool, road routes, weather widget, field reports, first-party stats) ----------
const wita = () => new Date(Date.now() + 8 * 36e5);
const YR = () => { const y = wita().getUTCFullYear(); return y < 2026 ? String(D.built).slice(0, 4) : String(y); };
const CSS3 = `
section.pas{padding:0}
.pas{--iki:#1c2647;--ikr:#9a3322;--ikv:#f3ead7;--ikg:#dba843;background:var(--iki);color:var(--ikv);position:relative}
.pas-ik{height:20px;background:linear-gradient(135deg,var(--ikr) 25%,transparent 25%) -10px 0/20px 20px,linear-gradient(225deg,var(--ikr) 25%,transparent 25%) -10px 0/20px 20px,linear-gradient(315deg,var(--ikr) 25%,transparent 25%) 0 0/20px 20px,linear-gradient(45deg,var(--ikr) 25%,var(--ikv) 25%) 0 0/20px 20px;border-block:3px solid var(--ikg)}
.pas-ik.b{transform:scaleY(-1)}
.pas-in{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(24px,5vw,72px);align-items:center;padding-block:clamp(34px,5vw,58px)}
.pas h2{font-family:Fraunces,Georgia,serif;font-size:clamp(40px,6.4vw,76px);line-height:.98;margin:0 0 14px;letter-spacing:-.01em;color:var(--ikv)}
.pas-s{font-size:clamp(16px,1.6vw,19px);line-height:1.5;margin:0 0 16px;max-width:46ch;color:#e6dcc6}
.pas-a{display:flex;flex-wrap:wrap;gap:8px 22px;margin:0}.pas-a a{color:var(--ikv);text-underline-offset:4px;text-decoration-color:var(--ikg);font-weight:600}
.pas-r label{display:block;font-size:16px;margin:0 0 10px;color:#e6dcc6}
.pas-f{display:flex;gap:8px;flex-wrap:wrap}.pas-f input{flex:1 1 200px;min-width:0;font:inherit;padding:14px 16px;border-radius:10px;border:2px solid transparent;background:var(--ikv);color:#1b2722}
.pas-f input:focus-visible{outline:none;border-color:var(--ikg)}
.pas-f button{font:700 16px Inter,system-ui,sans-serif;padding:14px 20px;border-radius:10px;border:0;background:var(--ikg);color:#1c2647;cursor:pointer}.pas-f button:hover{background:#e9bd62}.pas-f button:focus-visible{outline:3px solid var(--ikv);outline-offset:2px}
.pas .msg{min-height:1.5em;margin:8px 0 0;color:var(--ikg);font-weight:600}
.pas-ev{list-style:none;margin:0;padding:0;display:grid;gap:0}.pas-ev li{display:grid;grid-template-columns:minmax(120px,auto) 1fr auto;gap:4px 16px;align-items:baseline;padding:12px 0;border-top:1px solid rgba(243,234,215,.22)}.pas-ev li:first-child{border-top:0}
.pas-ev time{font-family:Fraunces,Georgia,serif;font-size:20px;color:var(--ikg)}.pas-ev b{font-size:16px}.pas-ev span{grid-column:2;font-size:14px;color:#cfc5ae}.pas-ev i{font-style:normal;font-size:13px;font-weight:700;background:rgba(243,234,215,.14);padding:3px 9px;border-radius:999px;grid-row:1;grid-column:3}
.pas-ev li.done{opacity:.55}
.pas-n{font-size:13px;color:#cfc5ae;margin:12px 0 0}.pas-n a{color:inherit}
.pas.box{border-radius:18px;overflow:hidden;margin:22px 0}.pas.box .pas-in{padding:26px clamp(18px,3vw,34px);gap:24px}.pas.box h2{font-size:clamp(30px,4vw,44px)}
.gfeat{display:grid;grid-template-columns:1.35fr 1fr;gap:26px;margin:20px 0 30px;align-items:stretch}
.gf-lead{position:relative;display:block;border-radius:18px;overflow:hidden;min-height:340px;color:#fff;text-decoration:none;background:#22332d}
.gf-lead img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.gf-lead::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,20,16,0) 35%,rgba(10,20,16,.82) 100%)}
.gf-lead span{position:absolute;left:0;right:0;bottom:0;z-index:1;padding:24px}.gf-lead b{display:block;font-family:Fraunces,Georgia,serif;font-size:clamp(24px,3vw,34px);line-height:1.12;margin-bottom:8px;max-width:22ch}.gf-lead small{display:block;font-size:15px;line-height:1.45;opacity:.92;max-width:52ch}
.gf-lead:focus-visible,.gf-list a:focus-visible{outline:3px solid var(--gold);outline-offset:3px}
.gf-list{display:flex;flex-direction:column;justify-content:space-between}.gf-list h2{font:700 14px Inter,system-ui,sans-serif;color:var(--mute);margin:0 0 4px}
.gf-list a{display:grid;grid-template-columns:96px 1fr;gap:14px;align-items:center;padding:11px 0;border-top:1px solid var(--line);text-decoration:none;color:var(--ink)}
.gf-list a img{width:96px;height:68px;object-fit:cover;border-radius:10px;background:#dfe9e3}.gf-list a b{display:block;font-family:Fraunces,Georgia,serif;font-size:18px;line-height:1.22}.gf-list a small{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:14px;line-height:1.4;color:var(--mute)}
.gf-list a:hover b{color:var(--teal)}
.gmore{margin:6px 0 10px}.gmore summary{display:inline-flex;align-items:center;gap:8px;cursor:pointer;list-style:none;font-weight:700;color:var(--teal);padding:10px 16px;border:1px solid var(--line);border-radius:999px;background:var(--paper)}.gmore summary::-webkit-details-marker{display:none}.gmore summary::after{content:"+";font-size:18px;line-height:1}.gmore[open] summary::after{content:"−"}.gmore summary:hover{border-color:var(--teal)}.gmore summary:focus-visible{outline:3px solid var(--gold);outline-offset:2px}
.gq{width:100%;max-width:560px;font:inherit;padding:13px 16px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)}
#gnone{padding:18px;border:1px dashed var(--line);border-radius:14px}
.cmp-pick{display:grid;grid-template-columns:1fr auto 1fr;gap:12px;align-items:end;margin:18px 0 0}
.cmp-pick label{display:grid;gap:6px;font-weight:600;font-size:14px;color:var(--mute)}.cmp-pick select{width:100%;font:600 17px Inter,system-ui,sans-serif;padding:13px 12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)}
.cmp-swap{width:48px;height:48px;border-radius:50%;border:1px solid var(--line);background:var(--paper);color:var(--ink);font-size:20px;cursor:pointer}.cmp-swap:hover{border-color:var(--teal)}
.cmp-line{display:grid;grid-template-columns:18px 1fr 18px;align-items:center;gap:0;margin:34px 0 6px}
.cmp-line i{width:18px;height:18px;border-radius:50%;border:3px solid var(--bg);box-shadow:0 0 0 2px var(--ink)}.cmp-line span{display:block;border-top:3px dotted var(--ink);opacity:.55}
.cmp-sum{text-align:center;margin:0 0 26px}.cmp-sum b{display:block;font-family:Fraunces,Georgia,serif;font-size:clamp(26px,4vw,40px);line-height:1.1}.cmp-sum small{display:block;font-size:15px;color:var(--mute);margin-top:6px}.cmp-sum em{display:inline-block;font-style:normal;font-weight:700;margin-top:10px;padding:5px 14px;border-radius:999px;background:var(--paper);border:1px solid var(--line)}
.cmp-cols,.cmp-row{display:grid;grid-template-columns:1fr 1fr;gap:clamp(12px,3vw,28px)}
.cmp-c img{width:100%;height:auto;aspect-ratio:4/3;object-fit:cover;border-radius:16px;background:#dfe9e3}.cmp-c h2{font-family:Fraunces,Georgia,serif;font-size:clamp(20px,3.2vw,32px);line-height:1.12;margin:14px 0 4px}.cmp-c p{margin:0;color:var(--mute)}.cmp-c .cr{font-size:11px;opacity:.7;margin-top:4px}
.cmp-rows{margin:18px 0 8px}.cmp-row{border-top:1px solid var(--line);padding:13px 0 14px;row-gap:6px}.cmp-row h3{grid-column:1/-1;font:600 13px Inter,system-ui,sans-serif;color:var(--mute);margin:0}.cmp-row h3:empty{display:none}.cmp-row div{font-size:16px;line-height:1.45}.cmp-row div b{font-family:Fraunces,Georgia,serif;font-size:19px}
.cmp-acts{display:flex;gap:10px;flex-wrap:wrap;margin:20px 0}
.tw-reach td:nth-child(n+2){white-space:nowrap}
.rpf{display:grid;grid-template-columns:1fr 1fr;gap:14px 18px;margin:18px 0}.rpf label,.rpf fieldset{display:grid;gap:6px;font-weight:600;font-size:15px}.rpf .full{grid-column:1/-1}
.rpf input:not([type=checkbox]):not([type=radio]),.rpf select,.rpf textarea{font:inherit;padding:12px;border:1px solid var(--line);border-radius:10px;background:var(--paper);color:var(--ink);width:100%}
.rpf fieldset{border:1px solid var(--line);border-radius:12px;padding:12px 14px}.rpf fieldset label{display:flex;align-items:center;gap:8px;font-weight:500}.rpf .opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:6px 14px}
.rpf .hp{position:absolute;left:-9999px}
#prt{display:none}
.idp{border:1px solid var(--line);border-radius:18px;background:var(--paper);padding:clamp(18px,3vw,30px);margin:28px 0}
.idp>h2.h2s{margin:0 0 18px}
.idp-g{display:grid;grid-template-columns:1.15fr 1fr;gap:clamp(18px,3vw,34px);align-items:start}
.idp h3{font:700 15px Inter,system-ui,sans-serif;margin:0 0 8px;color:var(--ink)}
.idp p{margin:0 0 12px;line-height:1.6}.idp .fee{border-left:4px solid var(--gold);padding:2px 0 2px 14px}
.idp ul{margin:4px 0 0;padding-left:20px}.idp li{margin:5px 0;line-height:1.5}
.idp table{width:100%;border-collapse:collapse;font-size:15px;margin:0 0 8px}.idp td,.idp th{padding:9px 6px;border-bottom:1px solid var(--line);text-align:left;vertical-align:top}.idp th{font:600 13px Inter,system-ui,sans-serif;color:var(--mute)}.idp td:nth-child(n+2){white-space:nowrap}
.idp .note{font-size:13px;color:var(--mute);margin:6px 0 0}
.idp-f{display:flex;flex-wrap:wrap;gap:6px 18px;margin:16px 0 0;padding-top:14px;border-top:1px solid var(--line);font-size:13px;color:var(--mute)}.idp-f a{color:var(--teal)}
.mwet{border-left:4px solid var(--teal);padding:2px 0 2px 16px;margin:8px 0 18px}
@media(max-width:760px){.idp-g{grid-template-columns:1fr}}
@media(max-width:860px){.pas-in{grid-template-columns:1fr}.gfeat{grid-template-columns:1fr}.gf-lead{min-height:260px}}
@media(max-width:560px){.pas-ev li{grid-template-columns:1fr auto}.pas-ev span{grid-column:1/-1}.pas-ev i{grid-column:2}.cmp-pick{grid-template-columns:1fr}.cmp-swap{justify-self:center;transform:rotate(90deg)}.rpf{grid-template-columns:1fr}.cmp-row div{font-size:15px}}
@media print{body.haspr #main>section,body.haspr .nl,body.haspr .bnav{display:none!important}body.haspr #prt{display:block!important;font:13pt/1.45 Georgia,serif;color:#000;padding:0 6mm}
#prt h1{font:700 26pt Georgia,serif;margin:0 0 4pt}#prt .pm{font:11pt Arial,sans-serif;margin:0 0 14pt;padding-bottom:10pt;border-bottom:2pt solid #000}
#prt ol{list-style:none;margin:0;padding:0}#prt li{display:grid;grid-template-columns:28pt 1fr;gap:0 8pt;padding:9pt 0;border-bottom:.6pt solid #999;break-inside:avoid}#prt li>b{font:700 20pt Georgia,serif}
#prt li h2{font:700 14pt Georgia,serif;margin:0}#prt li p{margin:2pt 0 0;font:10pt Arial,sans-serif}#prt li .tp{font:italic 10.5pt Georgia,serif}#prt .pf{font:9pt Arial,sans-serif;margin-top:12pt;color:#333}}
`;

// ---- real road distances (OpenStreetMap routing, built into D.x.road at build time) ----
function driveT(l, rk) { const u2 = D.ui2[l]; const m = Math.max(15, Math.round((rk / 35 * 60 + 10) / 15) * 15); const h = Math.floor(m / 60), mm = m % 60; return (h ? h + " " + u2.u_h : "") + (h && mm ? " " : "") + (mm ? mm + " " + u2.u_min : ""); }
function roadKm(s, key) { const r = D.x.road && D.x.road[s]; return r && r[key] != null ? r[key] : null; }
function roadOr(l, s, key, k) { const r = roadKm(s, key); return r != null ? [Math.round(r), driveT(l, r), 1] : driveH(l, k); }
// ---- Indonesian practical block for the main places (written natively in id_places.py) ----
function idpBlock(p, X) {
  const R = (D.x.road && D.x.road[p.s]) || {};
  const orig = [["Bandara Tambolaka (TMC)", "TMC"], ["Bandara Waingapu (WGP)", "WGP"]].concat(D.towns.map(t => ["Kota " + t.n, t.s]));
  const rows = orig.filter(o => R[o[1]] != null).map(o => [o[0], R[o[1]]]).sort((a, b) => a[1] - b[1]).slice(0, 4);
  const src = (X.src || []).map(s => `<a href="${esc(s[1])}" rel="noopener nofollow" target="_blank">${esc(s[0])}</a>`).join(", ");
  return `<section class="idp" aria-labelledby="idp-h"><h2 class="sec h2s" id="idp-h">🎟️ Tiket masuk, rute dan tips</h2><div class="idp-g"><div><h3>Tiket masuk dan jam buka</h3><p class="fee">${esc(X.tk)}</p><h3>Tips dari kami</h3><ul>${X.tips.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` +
    (rows.length ? `<div><h3>Jarak lewat jalan</h3><table><thead><tr><th>Dari</th><th>Jarak</th><th>Waktu</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc(r[0])}</td><td>${Math.round(r[1])} km</td><td>${esc(driveT("id", r[1]))}</td></tr>`).join("")}</tbody></table><p class="note">${esc(D.ui2.id.gt_note_road)}</p></div>` : "") +
    `</div><p class="idp-f">${src ? `<span>Sumber: ${src}</span>` : `<span>Belum ada tarif tertulis yang bisa kami verifikasi.</span>`}<a href="/id/report/#s=${p.s}">Tarif atau jalan sudah berubah? Laporkan dari lokasi</a></p></section>`;
}
// ---- month pages: year in the title, Pasola box, rainy season section ----
function monthYear(i) { const n = wita(); return i < n.getUTCMonth() ? n.getUTCFullYear() + 1 : n.getUTCFullYear(); }
function monthTitle(t, i) { return t.replace(/^([^:：]+)/, m0 => m0 + " " + monthYear(i)); }
function monthExtra(l, i) {
  const u2 = D.ui2[l], g = s => D.guides.find(x => x.s === s);
  let h = i <= 2 ? pasolaBand(l, true) : "";
  if ([10, 11, 0, 1, 2, 3].includes(i)) h += `<h2 class="sec h2s">🌧️ ${esc(u2.m_wet_t)}</h2><p class="mwet">${esc(u2.m_wet_b)}</p><ul class="chk">${[["sumba-in-the-rainy-season", u2.m_wet_l1], ["rainy-day-sumba", u2.m_wet_l2], ["sumba-waterfalls", u2.m_wet_l3], ["sumba-road-conditions", u2.m_wet_l4]].filter(x => g(x[0])).map(x => `<li><a href="/${l}/guide/${x[0]}/">${esc(x[1])}</a></li>`).join("")}</ul>`;
  if (i === 11 && g("sumba-christmas-new-year")) h += `<p>🎄 <a href="/${l}/guide/sumba-christmas-new-year/">${esc(gtxt(g("sumba-christmas-new-year"), l).t)}</a></p>`;
  return h;
}

// ---- Pasola: season state, home band, dates box, Event structured data ----
function pasola() {
  const X = D.x.pasola, now = wita(), m = now.getUTCMonth(), y = now.getUTCFullYear(), today = now.toISOString().slice(0, 10);
  const ev = X.ev.map(e => Object.assign({ left: Math.round((Date.parse(e.d) - Date.parse(today)) / 864e5) }, e));
  const next = ev.find(e => e.left >= 0);
  return { y: X.y, ev, next, src: X.src, known: ev.length > 0, season: ((m === 11 && y + 1 === X.y) || (m <= 2 && y === X.y)) && !(ev.length && !next) };
}
function pasolaBand(l, box) {
  const S = pasola(); if (!box && !S.season) return "";
  if (box && !S.known && !S.season) return "";
  const u2 = D.ui2[l], has = s => D.guides.some(g => g.s === s);
  let df; try { df = new Intl.DateTimeFormat(l, { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }); } catch (e) { df = new Intl.DateTimeFormat("en", { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" }); }
  const when = e => e.left < 0 ? u2.pas_past : e.left === 0 ? u2.pas_today : e.left === 1 ? u2.pas_tom : tpl(u2.pas_in, { n: e.left });
  const links = `<p class="pas-a">${has("pasola-2027") ? `<a href="/${l}/guide/pasola-2027/">${esc(u2.pas_how)}</a>` : ""}${has("pasola-without-a-tour") ? `<a href="/${l}/guide/pasola-without-a-tour/">${esc(u2.pas_watch)}</a>` : ""}</p>`;
  const left = `<div class="pas-l"><h2 id="pas-h">Pasola ${S.y}</h2><p class="pas-s">${S.known ? esc(tpl(u2.pas_official, { s: S.src.n })) : esc(tpl(u2.pas_tba, { y: S.y }))}</p>${links}</div>`;
  const right = S.known
    ? `<div class="pas-r"><ol class="pas-ev">${S.ev.map(e => `<li${e.left < 0 ? ' class="done"' : ""}><time datetime="${e.d}">${esc(df.format(new Date(e.d + "T00:00:00Z")))}</time><b>${esc(e.n)}</b><i>${esc(when(e))}</i><span>${esc(e.w || "")}</span></li>`).join("")}</ol>${S.src.u ? `<p class="pas-n">${esc(u2.pas_src)}: <a href="${esc(S.src.u)}" rel="noopener nofollow" target="_blank">${esc(S.src.n)}</a></p>` : ""}</div>`
    : `<div class="pas-r"><form data-ok="${esc(u2.pas_ok)}" onsubmit="return ssSub(this,'pasola27')"><label for="pas-e${box ? "b" : ""}">${esc(u2.pas_notify)}</label><div class="pas-f"><input id="pas-e${box ? "b" : ""}" type="email" name="e" required inputmode="email" autocomplete="email" placeholder="${esc(u2.email)}"><button type="submit">${esc(u2.pas_btn)}</button></div></form><p class="msg" aria-live="polite"></p></div>`;
  return `<section class="pas${box ? " box noprint" : ""}" aria-labelledby="pas-h"><div class="pas-ik" aria-hidden="true"></div><div class="${box ? "" : "w "}pas-in">${left}${right}</div><div class="pas-ik b" aria-hidden="true"></div></section>`;
}
const PASOLA_GUIDES = ["pasola-2027", "pasola-dates", "pasola-guide", "pasola-safety-tips", "pasola-without-a-tour", "nyale-sumba"];
function pasolaLD(l) {
  const S = pasola(); if (!S.known) return [];
  return S.ev.map(e => ({ "@context": "https://schema.org", "@type": "Event", name: `${e.n} ${S.y}`, startDate: e.d, endDate: e.d, eventStatus: "https://schema.org/EventScheduled", eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode", isAccessibleForFree: true,
    location: Object.assign({ "@type": "Place", name: e.w || "Sumba", address: { "@type": "PostalAddress", addressRegion: "East Nusa Tenggara", addressCountry: "ID" } }, e.ll ? { geo: { "@type": "GeoCoordinates", latitude: e.ll[0], longitude: e.ll[1] } } : {}),
    image: `${BASE}/og/guide-pasola-2027.jpg`, description: D.ui2[l].pas_areas ? `Pasola, ${D.ui2[l].pas_areas}` : "Pasola", url: `${BASE}/${l}/guide/pasola-2027/`, organizer: S.src.n ? { "@type": "Organization", name: S.src.n, url: S.src.u || undefined } : undefined }));
}

// ---- guides hub: featured strip, six cards per topic, the rest behind a native disclosure (lighter page) ----
function guidesPage(l) {
  const u = D.ui[l], u2 = D.ui2[l];
  const all = D.guides.filter(g => !g.info), by = {}; TOPICS.forEach(k => by[k] = []);
  all.forEach(g => by[guideTopic(g.s)].push(g)); by.itin.sort((a, b) => itinDays(a) - itinDays(b));
  const feat = D.x.feat.map(s => D.guides.find(g => g.s === s)).filter(Boolean);
  const fl = feat[0] && (() => { const t = gtxt(feat[0], l), h = ghero(feat[0]); return `<a class="gf-lead" href="/${l}/guide/${feat[0].s}/"><img src="${h.b.replace("/ph/1280/", "/ph/960/")}" alt="" fetchpriority="high"><span><b>${esc(t.t)}</b><small>${esc(t.d)}</small></span></a>`; })();
  const fr = feat.slice(1, 5).map(g => { const t = gtxt(g, l), h = ghero(g); return `<a href="/${l}/guide/${g.s}/"><img src="${h.s}" alt="" loading="lazy" width="96" height="68"><span><b>${esc(t.t)}</b><small>${esc(t.d)}</small></span></a>`; }).join("");
  const chips = `<div class="tpf" role="group"><button data-tp="all" class="on" aria-pressed="true">${esc(u2.tp_all)} <i>${all.length}</i></button>${TOPICS.filter(k => by[k].length).map(k => `<button data-tp="${k}" aria-pressed="false">${TP_ICON[k]} ${esc(tpName(l, k))} <i>${by[k].length}</i></button>`).join("")}</div>`;
  const secs = TOPICS.filter(k => by[k].length).map(k => { const a = by[k], first = a.slice(0, 6), rest = a.slice(6);
    return `<section class="gsec" data-tp="${k}" id="tp-${k}"><h2 class="sec h2s">${TP_ICON[k]} ${esc(tpName(l, k))} <small>${esc(tpl(u2.n_guides, { n: a.length }))}</small></h2><div class="gg">${first.map(g => gcard(g, l)).join("")}</div>${rest.length ? `<details class="gmore"><summary>${esc(tpl(u2.gh_all, { n: a.length }))}</summary><div class="gg">${rest.map(g => gcard(g, l)).join("")}</div></details>` : ""}</section>`; }).join("");
  const body = `<section><div class="w"><h1 class="h1">${esc(u.guides)}</h1><p class="lead">${esc(tpl(u2.n_guides, { n: all.length }))} · 12 ${esc(u2.n_langs)}</p>
<input class="gq" type="search" id="gq" placeholder="🔎 ${esc(u2.filter_guides)}" aria-label="${esc(u2.filter_guides)}" enterkeyhint="search">${chips}
${fl ? `<div class="gfeat">${fl}<div class="gf-list"><h2>${esc(u2.gh_start)}</h2>${fr}</div></div>` : ""}<p id="gnone" hidden>${esc(u2.gh_none)}</p>${secs}
<h2 class="sec h2s">🗓️ ${esc(u2.months_t)}</h2><div class="chips">${MON_SLUGS.map((m, j) => `<a class="chip" href="/${l}/month/${m}/">${esc(D.months[l][j].t.split(/[:：]/)[0])}</a>`).join("")}</div></div></section>`;
  const js = "var cur='all',q=document.getElementById('gq'),nn=document.getElementById('gnone'),ft=document.querySelector('.gfeat');function f(){var v=(q.value||'').toLowerCase().trim(),tot=0;document.querySelectorAll('.gsec').forEach(function(s){var on=cur==='all'||s.dataset.tp===cur,n=0,d=s.querySelector('.gmore');if(d&&(v||cur!=='all'))d.open=true;s.querySelectorAll('.gc').forEach(function(a){var ok=on&&(!v||a.textContent.toLowerCase().indexOf(v)>-1);a.style.display=ok?'':'none';if(ok)n++});s.style.display=n?'':'none';tot+=n});if(ft)ft.style.display=(v||cur!=='all')?'none':'';nn.hidden=tot>0}function set(k){cur=k;document.querySelectorAll('.tpf button').forEach(function(x){x.classList.toggle('on',x.dataset.tp===k);x.setAttribute('aria-pressed',x.dataset.tp===k)});f()}document.querySelectorAll('.tpf button').forEach(function(b){b.onclick=function(){set(b.dataset.tp);history.replaceState(null,'',b.dataset.tp==='all'?location.pathname:'#tp='+b.dataset.tp)}});q.oninput=f;var m=location.hash.match(/tp=([a-z]+)/);if(m)set(m[1]);";
  const ld = [{ "@context": "https://schema.org", "@type": "CollectionPage", name: `${u.guides} · Sumba Secrets`, url: `${BASE}/${l}/guides/`, inLanguage: l, isPartOf: { "@type": "WebSite", name: "Sumba Secrets", url: `${BASE}/${l}/` },
    mainEntity: { "@type": "ItemList", numberOfItems: all.length, itemListElement: all.map((g, i) => ({ "@type": "ListItem", position: i + 1, url: `${BASE}/${l}/guide/${g.s}/` })) } }, crumbsLD([["Sumba Secrets", `/${l}/`], [u.guides, `/${l}/guides/`]])];
  return page(l, "/guides/", { title: u.guides, desc: `${tpl(u2.n_guides, { n: all.length })}: ${TOPICS.filter(k => by[k].length).map(k => tpName(l, k)).join(", ")}.`, body, js, ld, preload: feat[0] ? ghero(feat[0]).b.replace("/ph/1280/", "/ph/960/") : undefined });
}

// ---- compare two places ----
function comparePage(l) {
  const u = D.ui[l], u2 = D.ui2[l];
  const data = D.places.map(p => { const t = P(p, l), ph = photos(p)[0], [tk, town] = nearestOf(p.ll, D.towns);
    const ck = Object.keys(CLIM_PTS).map(k => [km(CLIM_PTS[k], p.ll), k]).sort((a, b) => a[0] - b[0])[0][1];
    const dry = D.climate[ck].slice().sort((a, b) => a[3] - b[3]).slice(0, 4).map(r => r[0]).sort((a, b) => a - b);
    return { s: p.s, n: t.n, c: p.c, r: p.r, ll: p.ll, i: ph ? ph.b.replace("/ph/1280/", "/ph/960/") : "", cr: ph ? `${ph.a} · ${ph.l}` : "", tip: t.tip, sec: p.sec ? 1 : 0, ss: D.x.sunset.includes(p.s) ? 1 : 0, tn: town.n, tk: Math.round(tk), a: D.airports.map(a => Math.round(km(a.ll, p.ll))), dry }; });
  const opts = Object.keys(D.rslug).map(r => `<optgroup label="${esc(u.reg[r])}">${D.places.filter(p => p.r === r).map(p => [P(p, l).n, p.s]).sort((a, b) => a[0].localeCompare(b[0])).map(x => `<option value="${x[1]}">${esc(x[0])}</option>`).join("")}</optgroup>`).join("");
  const T = { cat: u.cat, reg: u.reg, ic: CAT_ICON, col: CAT_COLOR, h: u2.u_h, m: u2.u_min, line: u2.gt_km, road: u2.gt_drive, real: u2.road_real, same: u2.cmp_same, type: u2.cmp_type, region: u2.cmp_region, tmc: u2.cmp_tmc, wgp: u2.cmp_wgp, town: u2.cmp_town, dry: u2.cmp_dry, sun: u2.cmp_sunset, yes: u2.cmp_yes, no: u2.cmp_no, sec: u2.cmp_secret, tip: u2.cmp_tip, open: u2.cmp_open, one: u2.cmp_oneday, two: u2.cmp_twoday, btw: u2.cmp_between, copied: u2.t_copied, l };
  const body = `<div class="w"><article class="pl"><div class="crumbs"><a href="/${l}/">Sumba Secrets</a> › <a href="/${l}/tools/">${esc(u2.tl_t)}</a></div><h1>${esc(u2.cmp_t)}</h1><p class="lead">${esc(u2.cmp_d)}</p>
<div class="cmp-pick"><label>${esc(u2.cmp_a)}<select id="ca">${opts}</select></label><button type="button" class="cmp-swap" id="csw" aria-label="${esc(u2.cmp_swap)}" title="${esc(u2.cmp_swap)}">⇄</button><label>${esc(u2.cmp_b)}<select id="cb">${opts}</select></label></div>
<div id="cout" aria-live="polite"></div><p class="cmp-acts noprint"><button type="button" class="btn alt2" id="ccp">🔗 ${esc(u2.cmp_copy)}</button><a class="btn alt2" href="/${l}/map/">🗺️ ${esc(u.map)}</a></p>
<p class="note">${esc(u2.gt_note)}</p><noscript><p><a href="/${l}/places/">${esc(u.places)}</a></p></noscript></article></div>
<script type="application/json" id="cmpd">${JSON.stringify({ P: data, T }).replace(/</g, "\\u003c")}</script>`;
  const js = "var J=JSON.parse(document.getElementById('cmpd').textContent),PL=J.P,T=J.T,BY={};PL.forEach(function(p){BY[p.s]=p});var A=document.getElementById('ca'),B=document.getElementById('cb'),O=document.getElementById('cout');" +
    "function e(s){var d=document.createElement('div');d.textContent=s==null?'':s;return d.innerHTML}" +
    "function km(p,q){var R=6371,t=function(x){return x*Math.PI/180},a=t(q[0]-p[0]),b=t(q[1]-p[1]),h=Math.sin(a/2)*Math.sin(a/2)+Math.cos(t(p[0]))*Math.cos(t(q[0]))*Math.sin(b/2)*Math.sin(b/2);return 2*R*Math.asin(Math.sqrt(h))}" +
    "function dur(road){var m=Math.max(15,Math.round((road/35*60+10)/15)*15),h=Math.floor(m/60),mm=m%60;return [m,(h?h+' '+T.h:'')+(h&&mm?' ':'')+(mm?mm+' '+T.m:'')]}" +
    "function rd(k){var r=k*1.35;return r<10?Math.max(1,Math.round(r)):Math.round(r/5)*5}" +
    "var MF;try{MF=new Intl.DateTimeFormat(T.l,{month:'short',timeZone:'UTC'})}catch(x){MF=new Intl.DateTimeFormat('en',{month:'short',timeZone:'UTC'})}function mon(a){return a.map(function(m){return MF.format(new Date(Date.UTC(2026,m-1,15)))}).join(', ')}" +
    "function air(p,i){var k=p.a[i];return '<b>~'+rd(k)+' km</b><br>'+e(dur(k*1.35)[1])}" +
    "function col(p){return '<div class=\"cmp-c\">'+(p.i?'<img src=\"'+p.i+'\" alt=\"'+e(p.n)+'\" width=\"960\" height=\"720\">':'')+'<h2>'+e(p.n)+'</h2><p>'+T.ic[p.c]+' '+e(T.cat[p.c])+', '+e(T.reg[p.r])+'</p>'+(p.cr?'<p class=\"cr\">'+e(p.cr)+'</p>':'')+'</div>'}" +
    "function row(h,x,y){return '<div class=\"cmp-row\"><h3>'+e(h)+'</h3><div>'+x+'</div><div>'+y+'</div></div>'}" +
    "function draw(){var a=BY[A.value],b=BY[B.value];if(!a||!b)return;try{history.replaceState(null,'','#a='+a.s+'&b='+b.s)}catch(x){}if(a.s===b.s){O.innerHTML='<p class=\"note\">'+e(T.same)+'</p>';return}" +
    "var k=km(a.ll,b.ll),road=rd(k),d=dur(k*1.35);" +
    "O.innerHTML='<div class=\"cmp-line\" aria-hidden=\"true\"><i style=\"background:'+T.col[a.c]+'\"></i><span></span><i style=\"background:'+T.col[b.c]+'\"></i></div><p class=\"cmp-sum\"><b>~'+road+' km, '+e(d[1])+'</b><small id=\"creal\">'+e(T.btw)+': '+e(T.line.toLowerCase())+' '+Math.round(k)+' km</small><em>'+e(d[0]<=150?T.one:T.two)+'</em></p>'+" +
    "'<div class=\"cmp-cols\">'+col(a)+col(b)+'</div><div class=\"cmp-rows\">'+row(T.tmc,air(a,0),air(b,0))+row(T.wgp,air(a,1),air(b,1))+row(T.town,e(a.tn)+', '+a.tk+' km',e(b.tn)+', '+b.tk+' km')+row(T.dry,e(mon(a.dry)),e(mon(b.dry)))+row(T.sun,a.ss?'🌇 '+e(T.yes):e(T.no),b.ss?'🌇 '+e(T.yes):e(T.no))+row(T.sec,a.sec?'★ '+e(T.yes):'–',b.sec?'★ '+e(T.yes):'–')+row(T.tip,e(a.tip),e(b.tip))+" +
    "row('','<a class=\"btn\" href=\"/'+T.l+'/place/'+a.s+'/\">'+e(T.open)+'</a>','<a class=\"btn\" href=\"/'+T.l+'/place/'+b.s+'/\">'+e(T.open)+'</a>')+'</div>';" +
    "var key=a.s+b.s;fetch('/api/route?p='+a.ll.join(',')+';'+b.ll.join(',')).then(function(r){return r.json()}).then(function(j){if(j&&j.ok&&A.value+B.value===key){var c=document.getElementById('creal');if(c)c.textContent=T.real.replace('{k}',Math.round(j.km))+' · '+T.line+' '+Math.round(k)+' km'}}).catch(function(){})}" +
    "var h=location.hash,ma=h.match(/a=([a-z0-9-]+)/),mb=h.match(/b=([a-z0-9-]+)/);A.value=ma&&BY[ma[1]]?ma[1]:'weekuri-lagoon';B.value=mb&&BY[mb[1]]?mb[1]:(A.value==='walakiri-beach'?'weekuri-lagoon':'walakiri-beach');A.onchange=B.onchange=draw;" +
    "document.getElementById('csw').onclick=function(){var t=A.value;A.value=B.value;B.value=t;draw()};document.getElementById('ccp').onclick=function(){try{navigator.clipboard.writeText(location.href)}catch(x){}if(window.ssToast)ssToast(T.copied)};draw();";
  return page(l, "/compare/", { title: u2.cmp_t, desc: u2.cmp_d, body, js, ld: [{ "@context": "https://schema.org", "@type": "WebApplication", name: u2.cmp_t, url: `${BASE}/${l}/compare/`, applicationCategory: "TravelApplication", operatingSystem: "Any", inLanguage: l, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" } }, crumbsLD([["Sumba Secrets", `/${l}/`], [u2.tl_t, `/${l}/tools/`], [u2.cmp_t, `/${l}/compare/`]])] });
}

// ---- saved places: route planner with real road distance (OSRM through /api/route) and a print sheet for Save as PDF ----
function savedPage(l) {
  const u2 = D.ui2[l], u = D.ui[l];
  const idx = Object.fromEntries(D.places.map(p => { const ph = photos(p)[0], t = P(p, l); return [p.s, { n: t.n, i: ph ? ph.s : "", r: u.reg[p.r], c: u.cat[p.c], tp: t.tip, ll: p.ll }]; }));
  const body = `<section><div class="w"><h1 class="h1">★ ${esc(u2.saved)}</h1><p id="viscount" class="lead" hidden></p><div id="sv" class="grid"></div><div id="recent" hidden><h2 class="sec h2s">🕘 ${esc(u2.recent_t)}</h2><div class="chips" id="recentl"></div></div>
<div id="rt" hidden><h2 class="sec h2s">🧭 ${esc(u2.route_t)}</h2><p id="rtd"></p><p id="rtr" class="note" hidden></p><ol id="rto" class="chk"></ol><p class="acts"><a id="rtg" class="btn" target="_blank" rel="noopener">${esc(u2.route_gm)}</a> <button id="rto2" class="btn alt2">✨ ${esc(u2.optimise)}</button> <button id="rtp" class="btn alt2">📄 ${esc(u2.pdf_btn2)}</button> <button id="rts" class="btn alt2">↗ ${esc(u2.route_share)}</button> <button id="rtk" class="btn alt2">⬇️ ${esc(u2.dl_kml)}</button> <button id="rtc" class="btn alt2">🗑 ${esc(u2.clear_all)}</button></p><div id="map" class="mapsm" style="height:360px"></div></div>
<p id="rte" class="note">${esc(u2.route_empty)} <a href="/${l}/secret-spots/">★ ${esc(u.secrets)} →</a></p></div></section><div id="prt"></div>`;
  const TX = { rd: u2.route_d, dt: u2.drive_total, rm: u2.rm, up: u2.up, dn: u2.down, h: u2.u_h, mi: u2.u_min, real: u2.road_real, note: u2.road_note, pt: u2.pdf_title, pm: u2.pdf_made, leg: u2.pdf_leg, hint: u2.pdf_hint, pl: u.count };
  const js = `(function(){var I=${JSON.stringify(idx)},a=[],TX=${JSON.stringify(TX)},m=null,grp=null,RD=null,RK='';
function load(){try{a=JSON.parse(localStorage.getItem('ss_saved')||'[]')}catch(e){a=[]}a=a.filter(function(s){return I[s]})}function save(){try{localStorage.setItem('ss_saved',JSON.stringify(a))}catch(e){}document.querySelectorAll('.ico .bdg,.bnav .bdg').forEach(function(b){b.textContent=a.length;b.hidden=!a.length})}
load();var hs=location.hash.match(/s=([a-z0-9,-]+)/);if(hs){hs[1].split(',').forEach(function(s){if(I[s]&&a.indexOf(s)<0)a.push(s)});save()}
function e(s){var d=document.createElement('div');d.textContent=s;return d.innerHTML}
function km(p,q){var R=6371,t=function(x){return x*Math.PI/180},dl=t(q[0]-p[0]),dn=t(q[1]-p[1]),h=Math.sin(dl/2)*Math.sin(dl/2)+Math.cos(t(p[0]))*Math.cos(t(q[0]))*Math.sin(dn/2)*Math.sin(dn/2);return 2*R*Math.asin(Math.sqrt(h))}
function hm(mins){var hh=Math.floor(mins/60),mm=mins%60;return (hh?hh+' '+TX.h:'')+(hh&&mm?' ':'')+(mm?mm+' '+TX.mi:'')}
function optimise(){if(a.length<3)return;var left=a.slice(1),o=[a[0]];while(left.length){var c=I[o[o.length-1]].ll,bi=0,bd=1e9;left.forEach(function(s,i){var d=km(c,I[s].ll);if(d<bd){bd=d;bi=i}});o.push(left.splice(bi,1)[0])}a=o;save();render()}
function legs(){var out=[];for(var i=1;i<a.length;i++)out.push(RD&&RD.legs&&RD.legs[i-1]!=null?RD.legs[i-1]:km(I[a[i-1]].ll,I[a[i]].ll)*1.35);return out}
function sheet(){var L=legs(),tot=L.reduce(function(x,y){return x+y},0),mins=Math.round((tot/35*60+a.length*10)/15)*15;document.getElementById('prt').innerHTML='<h1>'+e(TX.pt)+'</h1><p class="pm">'+a.length+' '+e(TX.pl)+' · ~'+Math.round(tot)+' km · ~'+e(hm(mins))+'</p><ol>'+a.map(function(s,i){var x=I[s];return '<li><b>'+(i+1)+'</b><div><h2>'+e(x.n)+'</h2><p>'+e(x.c)+', '+e(x.r)+' · GPS '+x.ll[0].toFixed(4)+', '+x.ll[1].toFixed(4)+(i?' · '+e(TX.leg)+': ~'+Math.round(L[i-1])+' km':'')+'</p><p class="tp">'+e(x.tp)+'</p></div></li>'}).join('')+'</ol><p class="pf">'+e(TX.pm.replace('{d}',new Date().toISOString().slice(0,10)))+' · '+location.origin+location.pathname+'#s='+a.join(',')+'<br>'+e(TX.note)+'</p>'}
function line(){if(!m||!grp)return;grp.eachLayer(function(x){if(x._ssline)grp.removeLayer(x)});var ll=RD&&RD.g?RD.g:a.map(function(s){return I[s].ll});var pl=L.polyline(ll,RD&&RD.g?{color:'#0e6f66',weight:4,opacity:.9}:{color:'#0e6f66',weight:4,opacity:.8,dashArray:'6 8'});pl._ssline=1;pl.addTo(grp)}
function text(){var tot=0;for(var i=1;i<a.length;i++)tot+=km(I[a[i-1]].ll,I[a[i]].ll);var road=RD?RD.km:tot*1.35,mins=Math.round((road/35*60+a.length*10)/15)*15;document.getElementById('rtd').textContent=TX.rd.replace('{k}',Math.round(tot))+' '+TX.dt.replace('{h}',hm(mins));var r=document.getElementById('rtr');r.hidden=!RD;if(RD)r.textContent='🛣️ '+TX.real.replace('{k}',Math.round(RD.km))+'. '+TX.note}
function road(){var key=a.join(',');RD=null;RK=key;if(a.length<2||a.length>12)return;fetch('/api/route?p='+a.map(function(s){return I[s].ll.join(',')}).join(';')).then(function(r){return r.json()}).then(function(j){if(j&&j.ok&&RK===key){RD=j;text();line();sheet()}}).catch(function(){})}
function render(){var el=document.getElementById('sv');el.innerHTML=a.map(function(s){var x=I[s];return '<div class="svw"><a class="card" href="/${l}/place/'+s+'/"><div class="ph">'+(x.i?'<img src="'+x.i+'" alt="" loading="lazy">':'')+'</div><div class="tx"><h3>'+e(x.n)+'</h3><p class="rg">'+e(x.r)+'</p></div></a><button class="svx" data-s="'+s+'" aria-label="'+e(TX.rm)+': '+e(x.n)+'">×</button></div>'}).join('');
el.querySelectorAll('.svx').forEach(function(b){b.onclick=function(){a.splice(a.indexOf(b.dataset.s),1);save();render()}});
document.getElementById('rte').hidden=!!a.length;var rt=document.getElementById('rt');document.body.classList.toggle('haspr',a.length>1);if(a.length<2){rt.hidden=true;return}rt.hidden=false;RD=null;text();sheet();
var ol=document.getElementById('rto');ol.innerHTML=a.map(function(s,i){return '<li><a href="/${l}/place/'+s+'/">'+e(I[s].n)+'</a><button data-i="'+i+'" data-d="-1" aria-label="'+e(TX.up)+'"'+(i?'':' disabled')+'>↑</button><button data-i="'+i+'" data-d="1" aria-label="'+e(TX.dn)+'"'+(i<a.length-1?'':' disabled')+'>↓</button></li>'}).join('');
ol.querySelectorAll('button').forEach(function(b){b.onclick=function(){var i=+b.dataset.i,j=i+(+b.dataset.d),t=a[i];a[i]=a[j];a[j]=t;save();render()}});
document.getElementById('rtg').href='https://www.google.com/maps/dir/'+a.slice(0,10).map(function(s){return I[s].ll.join(',')}).join('/');
(function boot(){if(!window.L){setTimeout(boot,150);return}if(!m){m=L.map('map',{scrollWheelZoom:false});L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',{maxZoom:18,attribution:'Tiles &copy; Esri, HERE, Garmin, OpenStreetMap contributors'}).addTo(m);L.control.scale({imperial:false}).addTo(m)}if(grp)m.removeLayer(grp);grp=L.layerGroup().addTo(m);var ll=a.map(function(s){return I[s].ll});line();a.forEach(function(s,i){L.marker(I[s].ll,{icon:L.divIcon({className:'',html:'<div style="background:#0e6f66;color:#fff;border:2px solid #fff;border-radius:50%;width:26px;height:26px;display:grid;place-items:center;font:700 13px system-ui;box-shadow:0 2px 6px rgba(0,0,0,.4)">'+(i+1)+'</div>',iconSize:[26,26],iconAnchor:[13,13]})}).addTo(grp).bindPopup(e(I[s].n))});m.fitBounds(L.latLngBounds(ll).pad(.15))})();road()}
document.getElementById('rto2').onclick=optimise;
document.getElementById('rtp').onclick=function(){sheet();if(window.ssToast)ssToast(TX.hint);setTimeout(function(){print()},350)};
document.getElementById('rtc').onclick=function(){if(!confirm(this.textContent.trim()+'?'))return;a=[];save();render()};
document.getElementById('rts').onclick=function(){var u=location.origin+location.pathname+'#s='+a.join(',');if(navigator.share)navigator.share({title:document.title,url:u}).catch(function(){});else{try{navigator.clipboard.writeText(u)}catch(x){}if(window.ssToast)ssToast('✓ '+u.slice(0,40)+'…')}};
document.getElementById('rtk').onclick=function(){var k='<?xml version="1.0" encoding="UTF-8"?><kml xmlns="http://www.opengis.net/kml/2.2"><Document><name>Sumba Secrets</name>'+a.map(function(s,i){return '<Placemark><name>'+(i+1)+'. '+e(I[s].n)+'</name><Point><coordinates>'+I[s].ll[1]+','+I[s].ll[0]+',0</coordinates></Point></Placemark>'}).join('')+'</Document></kml>';var bl=new Blob([k],{type:'application/vnd.google-earth.kml+xml'}),x=document.createElement('a');x.href=URL.createObjectURL(bl);x.download='sumba-route.kml';document.body.appendChild(x);x.click();x.remove()};
render()})();`;
  return page(l, "/saved/", { title: u2.saved, body, js, robots: "noindex", leaflet: true });
}

// ---- real road distance between up to 12 points on Sumba (OSRM public server, cached 30 days at the edge) ----
async function apiRoute(url, ctx) {
  const raw = (url.searchParams.get("p") || "").split(";").map(x => x.split(",").map(Number));
  if (raw.length < 2 || raw.length > 12 || raw.some(x => x.length !== 2 || !(x[0] > -10.7 && x[0] < -9.0 && x[1] > 118.6 && x[1] < 121.1))) return Response.json({ ok: false }, { status: 400 });
  const pts = raw.map(x => [+x[0].toFixed(4), +x[1].toFixed(4)]);
  return cached("route-v1/" + pts.map(x => x.join(",")).join(";"), 2592000, async () => {
    let j = null;
    try { const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${pts.map(x => x[1] + "," + x[0]).join(";")}?overview=simplified&geometries=geojson&steps=false`, { headers: { "user-agent": "sumbasecrets.com route planner (info@ecobeachcity.com)" } }); if (r.ok) j = await r.json(); } catch (e) {}
    if (!j || j.code !== "Ok" || !j.routes || !j.routes[0]) return new Response('{"ok":false}', { status: 502, headers: { "content-type": "application/json" } });
    const rt = j.routes[0];
    return new Response(JSON.stringify({ ok: true, km: Math.round(rt.distance / 100) / 10, legs: rt.legs.map(x => Math.round(x.distance / 100) / 10), g: rt.geometry.coordinates.map(c => [+c[1].toFixed(5), +c[0].toFixed(5)]) }), { headers: { "content-type": "application/json" } });
  }, ctx);
}

// ---- embeddable weather box ----
function embedWeather(l) {
  if (!L.includes(l)) l = "en";
  const u2 = D.ui2[l];
  return `<!doctype html><html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(u2.ww_t)} · Sumba Secrets</title><meta name="robots" content="noindex"><link rel="canonical" href="${BASE}/${l}/weather/">
<style>html,body{margin:0}body{font:15px/1.35 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#fffdf8;color:#1b2722;padding:12px 14px}h1{font:700 15px system-ui,sans-serif;margin:0 0 10px}.g{display:grid;grid-template-columns:repeat(auto-fit,minmax(118px,1fr));gap:8px}.c{border:1px solid #e4dccb;border-radius:12px;padding:10px 12px}.c b{display:block;font-size:13px;color:#5d6a63;font-weight:600}.c span{display:block;font-size:24px;font-weight:700;margin:2px 0}.c small{color:#5d6a63}p{margin:10px 0 0;font-size:12px}a{color:#0e6f66;font-weight:700;text-decoration:none}
@media(prefers-color-scheme:dark){body{background:#18211d;color:#ece6d8}.c{border-color:#2a3530}.c b,.c small{color:#a3ada6}a{color:#7fd0c4}}</style></head><body><h1>${esc(u2.ww_t)}</h1><div class="g" id="g">${D.towns.map(t => `<div class="c"><b>${esc(t.n)}</b><span id="t-${t.s}">…</span><small id="d-${t.s}"></small></div>`).join("")}</div><p><a href="${BASE}/${l}/weather/" target="_blank" rel="noopener">${esc(u2.ww_by)}</a></p>
<script>fetch('/api/wx').then(function(r){return r.json()}).then(function(a){var I=['☀️','⛅','☁️','🌫️','🌦️','🌧️','🌦️','⛈️'];a.forEach(function(x){var c=x.current.weather_code,g=c===0?0:c<=2?1:c===3?2:c<=48?3:c<=57?4:c<=67?5:c<=82?6:7,t=document.getElementById('t-'+x.s),d=document.getElementById('d-'+x.s);if(!t)return;t.textContent=I[g]+' '+Math.round(x.current.temperature_2m)+'°';if(x.daily)d.textContent=Math.round(x.daily.temperature_2m_min[0])+'° / '+Math.round(x.daily.temperature_2m_max[0])+'° · 💧 '+x.daily.precipitation_probability_max[0]+'%'})}).catch(function(){document.getElementById('g').textContent='–'})</script></body></html>`;
}

// ---- town pages: services, what you can reach, guides ----
function townExtra(l, t) {
  const u = D.ui[l], u2 = D.ui2[l];
  const sv = { a: [], f: [], hH: [], h: [], p: [] }; D.svc.d.forEach(x => { if (sv[x[0]] && km(t.ll, [x[1], x[2]]) <= 12) sv[x[0]].push(x[3] || ""); });
  const lab = { a: ["🏧", u2.tw_atm], f: ["⛽", u2.tw_fuel], hH: ["🏥", u2.tw_hosp], h: ["🩺", u2.tw_pk], p: ["💊", u2.tw_ph] };
  const rows = Object.keys(lab).filter(k => sv[k].length).map(k => `<tr><td>${lab[k][0]} ${esc(lab[k][1])}</td><td><b>${sv[k].length}</b></td><td>${esc(Array.from(new Set(sv[k].filter(Boolean))).slice(0, 8).join(", "))}</td></tr>`).join("");
  const reach = D.places.map(p => [km(t.ll, p.ll), p]).filter(x => x[0] <= 70).sort((a, b) => a[0] - b[0]).slice(0, 14);
  const rank = s => /weather/.test(s) ? 0 : /^day-trips/.test(s) ? 1 : /airport/.test(s) ? 2 : s.startsWith(t.s + "-to-") ? 3 : 4;
  const gs = D.guides.filter(g => !g.info && g.s.split("-").includes(t.s)).sort((a, b) => rank(a.s) - rank(b.s)).slice(0, 12);
  return (rows ? `<h2 class="sec h2s">🏧 ${esc(tpl(u2.tw_svc_t, { n: t.n }))}</h2><div class="tblw"><table class="tbl"><tbody>${rows}</tbody></table></div><p class="note">${esc(u2.tw_svc_note)} <a href="/${l}/map/">🗺️ ${esc(u.map)}</a></p>` : "") +
    (reach.length ? `<h2 class="sec h2s">🚗 ${esc(tpl(u2.tw_reach_t, { n: t.n }))}</h2><div class="tblw"><table class="tbl tw-reach"><thead><tr><th>${esc(u2.gx_place)}</th><th>${esc(u2.gx_type)}</th><th>${esc(u2.gt_drive)}</th></tr></thead><tbody>${reach.map(([k, p]) => { const [rk, h] = roadOr(l, p.s, t.s, k); return `<tr><td><a href="/${l}/place/${p.s}/">${esc(P(p, l).n)}</a></td><td>${CAT_ICON[p.c]} ${esc(u.cat[p.c])}</td><td>~${rk} km · ${esc(h)}</td></tr>`; }).join("")}</tbody></table></div><p class="note">${esc(u2.gt_note)}</p>` : "") +
    (gs.length ? `<h2 class="sec h2s">📚 ${esc(tpl(u2.tw_guides_t, { n: t.n }))}</h2><ul class="chk">${gs.map(g => `<li><a href="/${l}/guide/${g.s}/">${esc(gtxt(g, l).t)}</a></li>`).join("")}</ul>` : "");
}

// ---- field report: GPS, fees, facilities, road and photos sent from the place; nothing is published without review ----
function reportPage(l) {
  const u = D.ui[l], u2 = D.ui2[l];
  const opts = D.places.map(p => [P(p, l).n, p.s]).sort((a, b) => a[0].localeCompare(b[0])).map(x => `<option value="${x[1]}">${esc(x[0])}</option>`).join("");
  const fac = ["toilet", "food", "shade", "stairs", "signal", "guide"], road = ["ok", "slow", "4x4", "no"];
  const body = `<div class="w"><article class="pl"><div class="crumbs"><a href="/${l}/">Sumba Secrets</a> › <a href="/${l}/about/">${esc(u.about)}</a></div><h1>📍 ${esc(u2.rp_t)}</h1><p class="lead">${esc(u2.rp_d)}</p>
<form class="rpf" id="rpf" onsubmit="return false"><label class="full">${esc(u2.rp_place)}<select name="s"><option value="_new">➕ ${esc(u2.rp_new)}</option>${opts}</select></label>
<label class="full" id="rpn">${esc(u2.rp_newname)}<input name="nn" maxlength="80"></label>
<p class="full" style="margin:0"><button type="button" class="btn" id="rpg">📡 ${esc(u2.rp_gps)}</button> <span id="rpgo" aria-live="polite"></span></p>
<label>${esc(u2.rp_fee)}<input name="fee" type="number" min="0" inputmode="numeric"></label><label>${esc(u2.rp_park)}<input name="park" type="number" min="0" inputmode="numeric"></label>
<fieldset class="full"><legend>${esc(u2.rp_fac)}</legend><div class="opts">${fac.map(f => `<label><input type="checkbox" name="f_${f}"> ${esc(u2["rp_f_" + f])}</label>`).join("")}</div></fieldset>
<fieldset class="full"><legend>${esc(u2.rp_road)}</legend><div class="opts">${road.map(r => `<label><input type="radio" name="road" value="${r}"> ${esc(u2["rp_road_" + r])}</label>`).join("")}</div></fieldset>
<label>${esc(u2.rp_date)}<input name="d" type="date"></label><label>${esc(u2.rp_name)}<input name="n" autocomplete="name" maxlength="60"></label>
<label class="full">${esc(u2.rp_notes)}<textarea name="t" rows="4" maxlength="1500"></textarea></label>
<label class="full">${esc(u2.rp_photos)}<input name="ph" type="file" accept="image/*" multiple></label><input class="hp" name="w" tabindex="-1" autocomplete="off" aria-hidden="true">
<p class="full" style="margin:0"><button class="btn" type="submit" id="rps">✉️ ${esc(u2.rp_send)}</button></p><p class="full msg" id="rpm" aria-live="polite"></p></form></article></div>`;
  const T = { ok: u2.rp_gps_ok, err: u2.rp_gps_err, sent: u2.rp_sent, bad: u2.rp_err, l };
  const js = `var T=${JSON.stringify(T)},F=document.getElementById('rpf'),GP=null,M=document.getElementById('rpm');
var hs=location.hash.match(/s=([a-z0-9-]+)/);if(hs)F.s.value=hs[1];function nn(){document.getElementById('rpn').style.display=F.s.value==='_new'?'':'none'}F.s.onchange=nn;nn();try{F.d.value=new Date(Date.now()+8*36e5).toISOString().slice(0,10)}catch(x){}
document.getElementById('rpg').onclick=function(){var o=document.getElementById('rpgo');o.textContent='…';if(!navigator.geolocation){o.textContent=T.err;return}navigator.geolocation.getCurrentPosition(function(p){GP=[+p.coords.latitude.toFixed(6),+p.coords.longitude.toFixed(6),Math.round(p.coords.accuracy)];o.textContent=T.ok.replace('{c}',GP[0]+', '+GP[1]+' (±'+GP[2]+' m)')},function(){o.textContent=T.err},{enableHighAccuracy:true,timeout:20000,maximumAge:0})};
function shrink(f){return new Promise(function(res){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.8).split(',')[1])};im.onerror=function(){res(null)};im.src=r.result};r.onerror=function(){res(null)};r.readAsDataURL(f)})}
F.onsubmit=function(){if(F.w.value){M.textContent=T.sent;return false}var b=document.getElementById('rps');if(b.disabled)return false;b.disabled=true;M.textContent='…';var o={l:T.l,s:F.s.value,nn:F.nn.value,gps:GP,fee:F.fee.value,park:F.park.value,road:(F.road.value||''),d:F.d.value,n:F.n.value,t:F.t.value,fac:[].filter.call(F.querySelectorAll('input[type=checkbox]'),function(c){return c.checked}).map(function(c){return c.name.slice(2)})};
Promise.all([].slice.call(F.ph.files,0,3).map(shrink)).then(function(ph){o.ph=ph.filter(Boolean);return fetch('/api/field',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o)})}).then(function(r){return r.json()}).then(function(j){b.disabled=false;if(j.ok){M.textContent='✅ '+T.sent;F.reset();GP=null;document.getElementById('rpgo').textContent='';nn()}else M.textContent='⚠ '+T.bad}).catch(function(){b.disabled=false;M.textContent='⚠ '+T.bad});return false};`;
  return page(l, "/report/", { title: u2.rp_t, desc: u2.rp_d, body, js, robots: "noindex,follow", nonews: true });
}
async function apiField(req, url, env) {
  if (!env.DATA) return Response.json({ ok: false }, { status: 503 });
  if (req.method === "GET") { // reading is for the editors only (same key as the translation proxy)
    if (!env.TR_KEY || req.headers.get("x-tr-key") !== env.TR_KEY) return new Response("Forbidden", { status: 403 });
    const ph = url.searchParams.get("ph");
    if (ph) { const v = /^fieldph:[0-9a-z:]+$/.test(ph) ? await env.DATA.get(ph, "arrayBuffer") : null; return v ? new Response(v, { headers: { "content-type": "image/jpeg" } }) : new Response("Not found", { status: 404 }); }
    const ls = await env.DATA.list({ prefix: "field:pending:", limit: 100 }); const out = [];
    for (const k of ls.keys) { const v = await env.DATA.get(k.name, "json"); if (v) out.push(Object.assign({ key: k.name }, v)); }
    return Response.json({ ok: true, n: out.length, reports: out });
  }
  let b = {}; try { b = await req.json(); } catch (e) { return Response.json({ ok: false }, { status: 400 }); }
  const isNew = b.s === "_new", pl = D.places.find(p => p.s === b.s);
  if ((!isNew && !pl) || (isNew && String(b.nn || "").trim().length < 3)) return Response.json({ ok: false }, { status: 400 });
  const gps = Array.isArray(b.gps) && b.gps.length >= 2 && b.gps[0] > -11 && b.gps[0] < -8.8 && b.gps[1] > 118.5 && b.gps[1] < 121.2 ? b.gps.slice(0, 3).map(Number) : null;
  const num = v => { const n = parseInt(v, 10); return isFinite(n) && n >= 0 && n < 1e7 ? n : null; };
  const ip = req.headers.get("cf-connecting-ip") || ""; const rk = `rlf:${ip}:${new Date().toISOString().slice(0, 13)}`; const n = +(await env.DATA.get(rk) || 0); if (n > 12) return Response.json({ ok: false }, { status: 429 });
  await env.DATA.put(rk, String(n + 1), { expirationTtl: 7200 });
  const id = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const photos = (Array.isArray(b.ph) ? b.ph : []).filter(x => typeof x === "string" && x.length > 1000 && x.length < 900000).slice(0, 3); const keys = [];
  for (let i = 0; i < photos.length; i++) { try { const bin = Uint8Array.from(atob(photos[i]), c => c.charCodeAt(0)); if (bin[0] === 0xff && bin[1] === 0xd8) { const k = `fieldph:${id}:${i}`; await env.DATA.put(k, bin); keys.push(k); } } catch (e) {} }
  await env.DATA.put(`field:pending:${id}`, JSON.stringify({ s: isNew ? "_new" : b.s, nn: String(b.nn || "").slice(0, 80), gps, fee: num(b.fee), park: num(b.park), fac: (Array.isArray(b.fac) ? b.fac : []).map(x => String(x).slice(0, 12)).slice(0, 8), road: String(b.road || "").slice(0, 6), d: String(b.d || "").slice(0, 10), n: String(b.n || "").slice(0, 60), t: String(b.t || "").slice(0, 1500), l: String(b.l || "").slice(0, 5), ph: keys, at: new Date().toISOString(), c: req.cf && req.cf.country }));
  return Response.json({ ok: true });
}

// ---- first-party page counter: no cookies, no IP, nothing sent to third parties. One small KV record per isolate and day. ----
const STAT = { buf: null, t: 0, id: "" };
const AIB = [["GPTBot", "gptbot"], ["ChatGPT-User", "chatgpt-user"], ["OAI-SearchBot", "oai-search"], ["ClaudeBot", "claudebot"], ["Claude-User", "claude-user"], ["Claude-SearchBot", "claude-search"], ["PerplexityBot", "perplexitybot"], ["Perplexity-User", "perplexity-user"], ["Googlebot", "googlebot"], ["bingbot", "bingbot"], ["Applebot", "applebot"], ["Bytespider", "bytespider"], ["Amazonbot", "amazonbot"], ["meta-externalagent", "meta"], ["YandexBot", "yandex"], ["DuckDuckBot", "duckduckbot"], ["CCBot", "ccbot"]];
const BOTRX = /bot|crawl|spider|slurp|facebookexternalhit|preview|monitor|curl|wget|python|headless|lighthouse|pingdom|uptime|scan|fetch|http/i;
function statHit(req, url, res, env, ctx) {
  try {
    if (!env.DATA || req.method !== "GET" || res.status !== 200 || !/^\/([a-z]{2}\/|map\/?$)/.test(url.pathname) || !/text\/html/.test(res.headers.get("content-type") || "")) return;
    const ua = req.headers.get("user-agent") || "", B = STAT.buf || (STAT.buf = { pv: 0, p: {}, l: {}, c: {}, r: {}, b: {}, s: {} });
    const inc = (o, k) => { if (k && (o[k] != null || Object.keys(o).length < 400)) o[k] = (o[k] || 0) + 1; };
    const ai = AIB.find(x => ua.includes(x[0]));
    if (ai) inc(B.b, ai[1]);
    else {
      if (!ua || BOTRX.test(ua) || req.headers.get("sec-fetch-mode") !== "navigate") return;
      B.pv++; inc(B.p, url.pathname); inc(B.l, url.pathname.slice(1, 3)); inc(B.c, (req.cf && req.cf.country) || "??");
      const ref = req.headers.get("referer") || ""; let rh = ""; try { rh = ref ? new URL(ref).hostname.replace(/^www\./, "") : ""; } catch (e) {}
      if (rh && rh !== "sumbasecrets.com") inc(B.r, rh);
      const us = url.searchParams.get("utm_source"); if (us) inc(B.s, us.slice(0, 40));
    }
    if (Date.now() - STAT.t > 60000 || B.pv >= 40) ctx.waitUntil(statFlush(env));
  } catch (e) {}
}
async function statFlush(env) {
  const B = STAT.buf; if (!B) return; STAT.buf = null; STAT.t = Date.now();
  try {
    if (!STAT.id) STAT.id = crypto.randomUUID().slice(0, 8);
    const k = `st:${new Date().toISOString().slice(0, 10)}:${STAT.id}`; let d = null; try { d = await env.DATA.get(k, "json"); } catch (e) {}
    if (d) { d.pv += B.pv; for (const f of ["p", "l", "c", "r", "b", "s"]) for (const x in B[f]) d[f][x] = (d[f][x] || 0) + B[f][x]; } else d = B;
    await env.DATA.put(k, JSON.stringify(d), { expirationTtl: 86400 * 75 });
  } catch (e) {}
}
async function apiStats(req, url, env) {
  if (!env.TR_KEY || req.headers.get("x-tr-key") !== env.TR_KEY || !env.DATA) return new Response("Forbidden", { status: 403 });
  const days = Math.min(31, Math.max(1, +(url.searchParams.get("d") || 7))), out = { days: {}, tot: { pv: 0, p: {}, l: {}, c: {}, r: {}, b: {}, s: {} }, partial: false }; let reads = 0;
  for (let i = 0; i < days; i++) {
    const day = new Date(Date.now() - i * 864e5).toISOString().slice(0, 10); let cur = null, pv = 0;
    do { const ls = await env.DATA.list({ prefix: `st:${day}:`, cursor: cur || undefined }); cur = ls.list_complete ? null : ls.cursor;
      for (const k of ls.keys) { if (reads++ > 800) { out.partial = true; break; } const d = await env.DATA.get(k.name, "json"); if (!d) continue; pv += d.pv || 0; out.tot.pv += d.pv || 0; for (const f of ["p", "l", "c", "r", "b", "s"]) for (const x in (d[f] || {})) out.tot[f][x] = (out.tot[f][x] || 0) + d[f][x]; }
    } while (cur && !out.partial);
    out.days[day] = pv;
  }
  const top = (o, n) => Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n)); out.tot.p = top(out.tot.p, 150); out.tot.r = top(out.tot.r, 40);
  return Response.json(out);
}

// ---- editor uploads (same key as the translation proxy): share cards to the OG store and translated guide bodies to the DATA store ----
async function apiAdmin(req, url, env) {
  if (!env.TR_KEY || req.headers.get("x-tr-key") !== env.TR_KEY) return new Response("Forbidden", { status: 403 });
  const what = url.pathname.split("/").pop();
  if (what === "og" && req.method === "PUT" && env.OG) {
    const k = url.searchParams.get("k") || ""; if (!/^[a-z0-9-]{2,90}$/.test(k)) return new Response("bad key", { status: 400 });
    const body = await req.arrayBuffer(); if (body.byteLength < 2000 || body.byteLength > 700000) return new Response("bad size", { status: 400 });
    await env.OG.put("og:" + k, body); return Response.json({ ok: true, k, n: body.byteLength });
  }
  if (what === "kv" && req.method === "POST" && env.DATA) {
    let a = []; try { a = await req.json(); } catch (e) {} if (!Array.isArray(a) || a.length > 250) return new Response("bad body", { status: 400 });
    let n = 0; for (const x of a) { if (x && typeof x.key === "string" && /^g6:[a-z]{2}:[a-z0-9-]+:[0-9a-f]{10}$/.test(x.key) && typeof x.value === "string" && x.value.length < 400000) { await env.DATA.put(x.key, x.value); n++; } }
    return Response.json({ ok: true, n });
  }
  return new Response("Not found", { status: 404 });
}
