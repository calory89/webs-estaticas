/* p60 (7 Dec 2026): second batch of site-wide features. Numbered; each one fails silently. No tracking, no third parties. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement;
  if (W.__kp60) return; W.__kp60 = 1;
  var main = D.querySelector('main') || D.body, lang = ((main.getAttribute && main.getAttribute('lang')) || H.getAttribute('lang') || 'en').slice(0, 2);
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var T = {
    en: { chart: 'Show as chart', table: 'Show as table', expand: 'Full screen', close: 'Close', more: 'Show all', less: 'Show fewer', cite: 'Copy citation', citeOk: 'Citation copied', md: 'Copy as Markdown', units: 'Switch units', found: 'Found on this page', prevS: 'Previous section', nextS: 'Next section', txt: 'Text size', total: 'Total', avg: 'Average', print: 'Print this table', mapIt: 'Open in a map', copied: 'Copied' },
    es: { chart: 'Ver como gráfico', table: 'Ver como tabla', expand: 'Pantalla completa', close: 'Cerrar', more: 'Ver todo', less: 'Ver menos', cite: 'Copiar cita', citeOk: 'Cita copiada', md: 'Copiar como Markdown', units: 'Cambiar unidades', found: 'Encontrado en esta página', prevS: 'Sección anterior', nextS: 'Sección siguiente', txt: 'Tamaño del texto', total: 'Total', avg: 'Media', print: 'Imprimir esta tabla', mapIt: 'Abrir en un mapa', copied: 'Copiado' },
    de: { chart: 'Als Diagramm', table: 'Als Tabelle', expand: 'Vollbild', close: 'Schließen', more: 'Alle zeigen', less: 'Weniger zeigen', cite: 'Zitat kopieren', citeOk: 'Zitat kopiert', md: 'Als Markdown kopieren', units: 'Einheiten wechseln', found: 'Auf dieser Seite gefunden', prevS: 'Vorheriger Abschnitt', nextS: 'Nächster Abschnitt', txt: 'Textgröße', total: 'Summe', avg: 'Durchschnitt', print: 'Tabelle drucken', mapIt: 'In einer Karte öffnen', copied: 'Kopiert' },
    fr: { chart: 'Voir en graphique', table: 'Voir en tableau', expand: 'Plein écran', close: 'Fermer', more: 'Tout afficher', less: 'Afficher moins', cite: 'Copier la citation', citeOk: 'Citation copiée', md: 'Copier en Markdown', units: 'Changer d’unités', found: 'Trouvé sur cette page', prevS: 'Section précédente', nextS: 'Section suivante', txt: 'Taille du texte', total: 'Total', avg: 'Moyenne', print: 'Imprimer ce tableau', mapIt: 'Ouvrir dans une carte', copied: 'Copié' },
    nl: { chart: 'Als grafiek', table: 'Als tabel', expand: 'Volledig scherm', close: 'Sluiten', more: 'Alles tonen', less: 'Minder tonen', cite: 'Bronvermelding kopiëren', citeOk: 'Bronvermelding gekopieerd', md: 'Kopiëren als Markdown', units: 'Eenheden wisselen', found: 'Gevonden op deze pagina', prevS: 'Vorige sectie', nextS: 'Volgende sectie', txt: 'Tekstgrootte', total: 'Totaal', avg: 'Gemiddelde', print: 'Deze tabel afdrukken', mapIt: 'Openen in een kaart', copied: 'Gekopieerd' },
    ru: { chart: 'Показать график', table: 'Показать таблицу', expand: 'Во весь экран', close: 'Закрыть', more: 'Показать все', less: 'Свернуть', cite: 'Копировать ссылку на источник', citeOk: 'Скопировано', md: 'Копировать как Markdown', units: 'Сменить единицы', found: 'Найдено на странице', prevS: 'Предыдущий раздел', nextS: 'Следующий раздел', txt: 'Размер текста', total: 'Итого', avg: 'Среднее', print: 'Печать таблицы', mapIt: 'Открыть на карте', copied: 'Скопировано' },
    zh: { chart: '显示图表', table: '显示表格', expand: '全屏', close: '关闭', more: '显示全部', less: '收起', cite: '复制引用', citeOk: '引用已复制', md: '复制为 Markdown', units: '切换单位', found: '在本页找到', prevS: '上一节', nextS: '下一节', txt: '文字大小', total: '合计', avg: '平均', print: '打印此表', mapIt: '在地图中打开', copied: '已复制' },
    ms: { chart: 'Papar sebagai carta', table: 'Papar sebagai jadual', expand: 'Skrin penuh', close: 'Tutup', more: 'Papar semua', less: 'Papar kurang', cite: 'Salin petikan', citeOk: 'Petikan disalin', md: 'Salin sebagai Markdown', units: 'Tukar unit', found: 'Ditemui di halaman ini', prevS: 'Bahagian sebelumnya', nextS: 'Bahagian seterusnya', txt: 'Saiz teks', total: 'Jumlah', avg: 'Purata', print: 'Cetak jadual ini', mapIt: 'Buka dalam peta', copied: 'Disalin' },
    ar: { chart: 'عرض كرسم بياني', table: 'عرض كجدول', expand: 'ملء الشاشة', close: 'إغلاق', more: 'عرض الكل', less: 'عرض أقل', cite: 'نسخ الاقتباس', citeOk: 'تم نسخ الاقتباس', md: 'نسخ بصيغة Markdown', units: 'تبديل الوحدات', found: 'موجود في هذه الصفحة', prevS: 'القسم السابق', nextS: 'القسم التالي', txt: 'حجم النص', total: 'المجموع', avg: 'المتوسط', print: 'طباعة هذا الجدول', mapIt: 'فتح في خريطة', copied: 'تم النسخ' }
  };
  var L = T[lang] || T.en;
  function el(t, a, h) { var e = D.createElement(t); if (a) for (var k in a) { if (k === 'cls') e.className = a[k]; else e.setAttribute(k, a[k]); } if (h != null) e.textContent = h; return e; }
  function safe(f) { try { f(); } catch (e) { } }
  function toast(m) { var b = D.querySelector('.kp-toast'); if (!b) { b = el('div', { cls: 'kp-toast', role: 'status', 'aria-live': 'polite' }); D.body.appendChild(b); } b.textContent = m; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('on'); }, 1800); }
  function copy(t, m) { if (navigator.clipboard && W.isSecureContext) navigator.clipboard.writeText(t).then(function () { toast(m || L.copied); }); }
  function num(s) { s = String(s || '').replace(/[\s,  $€£%]|RM|MYR/g, '').replace(/^−/, '-'); return /^-?\d+(\.\d+)?$/.test(s) ? parseFloat(s) : null; }
  function tbar(tb, create) { var p = tb.closest('.ktable-wrap') || tb, b = p.previousElementSibling; if (b && b.classList.contains('kp-tbar')) return b; if (!create) return null; b = el('div', { cls: 'kp-tbar' }); p.parentNode.insertBefore(b, p); return b; }
  function tmenu(tb) { var b = tbar(tb); return b ? b.querySelector('.kp-tpanel') : null; }   // the "Table tools" menu p59 builds on tables of six rows or more
  function isYearTable(tb) { var rows = [].slice.call(tb.tBodies[0].rows); return rows.length >= 3 && rows.every(function (r) { return r.cells[0] && /^(19|20)\d\d$/.test(r.cells[0].textContent.trim()); }); }
  function btn(txt, f) { var b = el('button', { type: 'button', cls: 'kp-tbtn' }, txt); b.addEventListener('click', f); return b; }
  var tables = [].filter.call(main.querySelectorAll('table'), function (t) { return t.tHead && t.tBodies[0] && !t.closest('.ka, .kp-noenh, dialog'); });

  /* 1 to 6: tables whose first column is a year get "Show as chart" (1): a bar chart drawn from the table itself (2), one series at a
     time with buttons to switch between up to three numeric columns, so different units never share an axis (3), each bar labelled for
     screen readers (4), switching back to the table (5), and the chart follows the page language for numbers (6) */
  safe(function () {
    tables.forEach(function (tb) {
      var rows = [].slice.call(tb.tBodies[0].rows); if (rows.length < 3 || rows.length > 40) return;
      if (!rows.every(function (r) { return r.cells[0] && /^(19|20)\d\d$/.test(r.cells[0].textContent.trim()); })) return;
      var heads = [].map.call(tb.tHead.rows[0].cells, function (c) { return c.textContent.replace(/[↕↑↓]/g, '').trim(); });
      var cols = []; for (var c = 1; c < heads.length && cols.length < 3; c++) if (rows.every(function (r) { return r.cells[c] && num(r.cells[c].textContent) != null; })) cols.push(c);
      if (!cols.length) return;
      var data = rows.map(function (r) { return { y: r.cells[0].textContent.trim(), v: cols.map(function (c) { return num(r.cells[c].textContent); }) }; }).sort(function (a, b) { return a.y - b.y; });
      var nf = new Intl.NumberFormat(lang), box = el('figure', { cls: 'kp-chart' }); box.hidden = true;
      function draw(j) { var vals = data.map(function (d) { return d.v[j]; }), max = Math.max.apply(null, vals.concat([0])) || 1, bw = 22, gap = 12, gx = 56, h = 200, w = Math.max(320, gx + data.length * (bw + gap) + 10);
        var svg = '<svg viewBox="0 0 ' + w + ' ' + (h + 30) + '" role="img" aria-label="' + (heads[0] + ', ' + heads[cols[j]]).replace(/"/g, '') + '" class="kp-chart-svg" style="max-width:' + Math.max(420, w) + 'px"><line x1="' + gx + '" y1="' + h + '" x2="' + w + '" y2="' + h + '" class="ax"/><text x="' + (gx - 8) + '" y="12" text-anchor="end" class="lb">' + nf.format(max) + '</text><text x="' + (gx - 8) + '" y="' + h + '" text-anchor="end" class="lb">0</text>';
        data.forEach(function (d, i) { var v = d.v[j], x = gx + 8 + i * (bw + gap), bh = Math.max(v > 0 ? 2 : 0, v / max * (h - 16)); svg += '<rect x="' + x + '" y="' + (h - bh) + '" width="' + bw + '" height="' + bh + '" rx="3" class="s' + j + '"><title>' + d.y + ': ' + nf.format(v) + '</title></rect><text x="' + (x + bw / 2) + '" y="' + (h + 18) + '" text-anchor="middle" class="lb">' + (data.length > 16 ? String(d.y).slice(2) : d.y) + '</text>'; });
        box.innerHTML = svg + '</svg><figcaption>' + cols.map(function (c, k) { return '<button type="button" class="kp-ser' + (k === j ? ' on' : '') + '" data-j="' + k + '"><span class="kp-key s' + k + '"></span>' + heads[c] + '</button>'; }).join(' ') + '</figcaption>'; }
      draw(0); box.addEventListener('click', function (e) { var t = e.target.closest('.kp-ser'); if (t) draw(+t.dataset.j); });
      var host = tb.closest('.ktable-wrap') || tb; host.parentNode.insertBefore(box, host.nextSibling);
      var b = btn(L.chart, function () { var show = box.hidden; box.hidden = !show; host.hidden = show; b.textContent = show ? L.table : L.chart; }); var tb0 = tbar(tb, true); tb0.insertBefore(b, tb0.querySelector('.kp-tmenu'));
    });
  });

  /* 7 to 9: wide tables get "Full screen" (7) in a dialog that keeps sorting and filtering (8) and returns the table to its place on close (9) */
  safe(function () {
    tables.forEach(function (tb) { var host = tb.closest('.ktable-wrap') || tb; if (tb.tHead.rows[0].cells.length < 6 && tb.tBodies[0].rows.length < 25) return;
      var mn = tmenu(tb); if (!mn) return; mn.appendChild(btn(L.expand, function () { var dlg = el('dialog', { cls: 'kp-full' }), ph = D.createComment('kp'), x = btn(L.close, function () { dlg.close(); }); host.parentNode.insertBefore(ph, host); dlg.appendChild(x); dlg.appendChild(host); D.body.appendChild(dlg); dlg.addEventListener('close', function () { ph.parentNode.insertBefore(host, ph); ph.remove(); dlg.remove(); }); dlg.showModal(); })); });
  });

  /* 10 copy any table as Markdown (for notes, GitHub and AI assistants) */
  safe(function () { tables.forEach(function (tb) { var mn = tmenu(tb); if (!mn) return; mn.appendChild(btn(L.md, function () { var rows = [].filter.call(tb.rows, function (r) { return !r.hidden; }).map(function (r) { return '| ' + [].map.call(r.cells, function (c) { return c.textContent.replace(/[↕↑↓]/g, '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').trim(); }).join(' | ') + ' |'; }); rows.splice(1, 0, '|' + rows[0].split(' | ').map(function () { return ' --- '; }).join('|') + '|'); copy(rows.join('\n')); })); }); });

  /* 11 and 12: numeric tables with 3 to 60 rows show a total and an average for money and count columns, under the table, never in it */
  safe(function () {
    tables.forEach(function (tb) { var rows = [].slice.call(tb.tBodies[0].rows); if (rows.length < 3 || rows.length > 60 || !isYearTable(tb)) return; var heads = [].map.call(tb.tHead.rows[0].cells, function (c) { return c.textContent.replace(/[↕↑↓]/g, '').trim(); });
      var out = []; heads.forEach(function (hd, c) { if (!c || !/(billed|paid|due|units|lots|projects|fees|amount|price|total)/i.test(hd) || /median|average|%|year|rank|index|gap/i.test(hd)) return; var vs = rows.map(function (r) { return r.cells[c] ? num(r.cells[c].textContent) : null; }); if (vs.some(function (v) { return v == null; })) return; var s = vs.reduce(function (a, b) { return a + b; }, 0), nf = new Intl.NumberFormat(lang, { maximumFractionDigits: 1 }); out.push(hd + ': ' + L.total.toLowerCase() + ' ' + nf.format(s) + ', ' + L.avg.toLowerCase() + ' ' + nf.format(s / vs.length)); });
      if (!out.length) return; var p = el('p', { cls: 'kp-sum' }, out.join(' · ')); var host = tb.closest('.ktable-wrap') || tb; host.parentNode.insertBefore(p, host.nextSibling); });
  });

  /* 13 long lists (over 25 items) show the first 12 with "Show all" (13), 14 the button says how many are hidden, 15 opening it is remembered while you stay on the page */
  safe(function () {
    [].forEach.call(main.querySelectorAll('.kgen ul, .kgen ol, .kwrap ul'), function (ul) { if (ul.closest('nav, .kchips, .kbiz-t, .kp-recent') || ul.children.length <= 25) return; var hidden = [].slice.call(ul.children, 12); hidden.forEach(function (li) { li.hidden = true; });
      var b = el('button', { type: 'button', cls: 'kp-tbtn kp-more', 'aria-expanded': 'false' }, L.more + ' (' + (hidden.length + 12) + ')'); b.addEventListener('click', function () { var open = b.getAttribute('aria-expanded') === 'false'; hidden.forEach(function (li) { li.hidden = !open; }); b.setAttribute('aria-expanded', String(open)); b.textContent = open ? L.less : L.more + ' (' + (hidden.length + 12) + ')'; if (!open) ul.scrollIntoView({ block: 'nearest' }); }); ul.after(b); });
  });

  /* 16 to 18: register pages get "Copy citation" (16) with the record name, register, identifier and the date we read it (17), in the
     format a lawyer or journalist can paste (18) */
  safe(function () {
    var art = main.querySelector('.kprj-rg, article.kprj'); var acts = main.querySelector('.kp-acts'); var h1 = main.querySelector('h1'); if (!art || !h1) return;
    var facts = {}; [].forEach.call(art.querySelectorAll('table.kfacts tr'), function (r) { if (r.cells.length === 2) facts[r.cells[0].textContent.trim()] = r.cells[1].textContent.trim(); });
    var idk = ['Register project number', 'Strata plan', 'Building number (BIN)', 'BIN', 'Job number', 'Permit number', 'Advertising and sales permit', 'Permit iklan dan jualan', 'Project code'].filter(function (k) { return facts[k]; })[0];
    var s1 = art.querySelector('.ksrc a'), src = (s1 && s1.textContent.replace(/[\u2197\u2196]/g, '').trim()) || (art.textContent.match(/(KPKT TEDUH|TEDUH KPKT|Florida Department of Business and Professional Regulation|DBPR|NYC Department of Buildings|NSW Strata Hub|NSW Land Registry Services)/) || [])[1] || (lang === 'ms' ? 'daftar rasmi' : 'official register');   // the first source on the page names the register
    var read = (art.textContent.match(/(?:read|checked|Read|dibaca|Dibaca)\s+(?:on\s+|daripada daftar rasmi pada\s+)?(\d{1,2} [A-Z][a-z]{2,3} \d{4})/) || [])[1] || new Date().toISOString().slice(0, 10);
    var cite = h1.textContent.replace(/#$/, '').trim() + '. ' + src + (idk ? ', ' + idk.toLowerCase() + ' ' + facts[idk].replace(/\s*\(.*$/, '') : '') + (lang === 'ms' ? '. Dibaca oleh Kolaboro pada ' : '. Read by Kolaboro on ') + read + '. ' + location.href.split('#')[0];
    var b = btn(L.cite, function () { copy(cite, L.citeOk); }); if (acts) acts.appendChild(b); else { var box = el('div', { cls: 'kp-acts' }); box.appendChild(b); h1.after(box); }
  });

  /* 19 to 21: areas in m² or sq ft can be clicked to switch units (19), the choice is kept for the visit (20), with the conversion rounded sensibly (21) */
  safe(function () {
    var pref = sessionStorage.getItem('kp-units');
    function walk(n) { if (n.nodeType === 3) { var t = n.nodeValue, re = /(\d[\d,.  ]*)\s?(m²|sq ?ft)/g; if (!re.test(t)) return; var f = D.createDocumentFragment(), last = 0; t.replace(re, function (m, v, u, i) { f.appendChild(D.createTextNode(t.slice(last, i))); var x = num(v); var s = el('button', { type: 'button', cls: 'kp-unit', title: L.units, 'data-v': x, 'data-u': u.replace(' ', '') }, m); f.appendChild(s); last = i + m.length; }); f.appendChild(D.createTextNode(t.slice(last))); n.parentNode.replaceChild(f, n); } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE|BUTTON|A|INPUT|TEXTAREA|SVG)$/i.test(n.tagName)) [].slice.call(n.childNodes).forEach(walk); }
    [].forEach.call(main.querySelectorAll('.kprj-rg, .kgen article, .kwrap'), walk);
    var nf = new Intl.NumberFormat(lang, { maximumFractionDigits: 0 });
    function show(toFt) { [].forEach.call(main.querySelectorAll('.kp-unit'), function (s) { var v = +s.dataset.v, u = s.dataset.u; if (isNaN(v)) return; var m2 = u === 'm²' ? v : v / 10.7639; s.textContent = toFt ? nf.format(m2 * 10.7639) + ' sq ft' : nf.format(m2) + ' m²'; }); }
    if (pref) show(pref === 'ft');
    main.addEventListener('click', function (e) { var s = e.target.closest && e.target.closest('.kp-unit'); if (!s) return; var toFt = !/sq ft$/.test(s.textContent); sessionStorage.setItem('kp-units', toFt ? 'ft' : 'm'); show(toFt); });
  });

  /* 22 to 24: arriving from a search, the words searched for are highlighted on the page (22), the first one is scrolled into view (23),
     and a small note says how many were found (24) */
  safe(function () {
    var q = ''; try { var r = new URL(D.referrer); if (r.hostname === location.hostname && /\/search\//.test(r.pathname)) q = r.searchParams.get('q') || ''; } catch (e) { }
    q = (new URLSearchParams(location.search).get('hl') || q).trim(); if (q.length < 3 || !W.CSS || !CSS.highlights) return;
    var words = q.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 2; }).slice(0, 4); var ranges = [];
    var it = D.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentElement.closest('script, style, nav, .kp-tbar') ? 2 : 1; } }), n;
    while ((n = it.nextNode()) && ranges.length < 60) { var t = n.nodeValue.toLowerCase(); words.forEach(function (w) { var i = t.indexOf(w); while (i > -1 && ranges.length < 60) { var r = new Range(); r.setStart(n, i); r.setEnd(n, i + w.length); ranges.push(r); i = t.indexOf(w, i + w.length); } }); }
    if (!ranges.length) return; CSS.highlights.set('kp-hl', new Highlight(ranges.slice())); var tgt = ranges[0].startContainer.parentElement; if (tgt && W.scrollY < 50 && tgt.getBoundingClientRect().top > W.innerHeight) tgt.scrollIntoView({ block: 'center', behavior: RM ? 'auto' : 'smooth' }); toast(L.found + ': ' + ranges.length);
  });

  /* 25 and 26: "j" and "k" jump to the next and previous section heading */
  safe(function () { D.addEventListener('keydown', function (e) { if (e.metaKey || e.ctrlKey || e.altKey || (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) || (e.target && e.target.isContentEditable)) return; if (e.key !== 'j' && e.key !== 'k') return; var hs = [].filter.call(main.querySelectorAll('h2'), function (h) { return h.offsetParent; }); if (!hs.length) return; var y = 90, i; if (e.key === 'j') { for (i = 0; i < hs.length; i++) if (hs[i].getBoundingClientRect().top > y + 2) break; } else { for (i = hs.length - 1; i >= 0; i--) if (hs[i].getBoundingClientRect().top < y - 2) break; } var h = hs[i]; if (h) { h.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }); });

  /* 27 and 28: coordinates on a page become "Open in a map" links that use the phone's own map app (geo: link) where possible */
  safe(function () { var a = main.querySelector('a[href*="openstreetmap.org/?mlat"], a[href*="google.com/maps?q="]'); if (!a || main.querySelector('.kp-geo') || !/Android|iPhone|iPad/.test(navigator.userAgent)) return; var m = /(?:mlat=|q=)(-?\d+\.\d+)[,&](?:mlon=)?(-?\d+\.\d+)/.exec(a.href); if (!m) return; var g = el('a', { cls: 'kp-geo', href: (/iPhone|iPad/.test(navigator.userAgent) ? 'https://maps.apple.com/?ll=' + m[1] + ',' + m[2] + '&q=' : 'geo:' + m[1] + ',' + m[2] + '?q=' + m[1] + ',' + m[2]) }, L.mapIt); a.parentNode.insertBefore(D.createTextNode(' · '), a.nextSibling); a.parentNode.insertBefore(g, a.nextSibling.nextSibling); });

  /* 29 print just one table: the rest of the page is hidden while printing */
  safe(function () { tables.forEach(function (tb) { var mn = tmenu(tb); if (!mn || tb.tBodies[0].rows.length < 8) return; mn.appendChild(btn(L.print, function () { var host = tb.closest('.ktable-wrap') || tb; host.classList.add('kp-printonly'); H.classList.add('kp-printing'); W.print(); setTimeout(function () { host.classList.remove('kp-printonly'); H.classList.remove('kp-printing'); }, 500); })); }); });

  /* 30 links to projects you have already opened are marked (uses the recently viewed list kept in this browser) */
  safe(function () { var seen = {}; try { (JSON.parse(localStorage.getItem('kp-recent') || '[]') || []).forEach(function (x) { seen[x.p] = 1; }); } catch (e) { } [].forEach.call(main.querySelectorAll('a[href^="/projects/"]'), function (a) { if (seen[a.getAttribute('href')]) a.classList.add('kp-seen'); }); });

  H.classList.add('kp60');
})();
