/* p59 (7 Dec 2026): site-wide features that work on every page without changing its HTML.
   Every feature is numbered; each one fails silently so a page never breaks because of it. No tracking, no third parties. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement;
  if (W.__kp59) return; W.__kp59 = 1;
  var m0 = D.querySelector('main'), lang = ((m0 && m0.getAttribute('lang')) || H.getAttribute('lang') || 'en').slice(0, 2), rtl = H.getAttribute('dir') === 'rtl';   // <main lang> wins: the Bahasa Melayu register pages keep the English site frame
  var RM = W.matchMedia && W.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var L = {
    en: { tools: 'Table tools', top: 'Back to top', filter: 'Filter this table', rows: 'rows', csv: 'Download CSV', copyT: 'Copy table', copied: 'Copied', linkC: 'Link copied', linkTo: 'Copy the link to this section', sortBy: 'Sort by', read: 'min read', recent: 'Recently viewed', clear: 'Clear', print: 'Print', share: 'Share', quote: 'Copy link to this text', keys: 'Keyboard shortcuts', kSearch: 'Search', kTop: 'Back to top', kPrev: 'Previous page', kNext: 'Next page', kHelp: 'This list', close: 'Close', exp: 'Open all', col: 'Close all', onPage: 'On this page', copy: 'Copy' },
    es: { tools: 'Opciones de tabla', top: 'Volver arriba', filter: 'Filtrar esta tabla', rows: 'filas', csv: 'Descargar CSV', copyT: 'Copiar tabla', copied: 'Copiado', linkC: 'Enlace copiado', linkTo: 'Copiar el enlace a esta sección', sortBy: 'Ordenar por', read: 'min de lectura', recent: 'Vistos hace poco', clear: 'Borrar', print: 'Imprimir', share: 'Compartir', quote: 'Copiar enlace a este texto', keys: 'Atajos de teclado', kSearch: 'Buscar', kTop: 'Volver arriba', kPrev: 'Página anterior', kNext: 'Página siguiente', kHelp: 'Esta lista', close: 'Cerrar', exp: 'Abrir todo', col: 'Cerrar todo', onPage: 'En esta página', copy: 'Copiar' },
    de: { tools: 'Tabellenoptionen', top: 'Nach oben', filter: 'Tabelle filtern', rows: 'Zeilen', csv: 'CSV herunterladen', copyT: 'Tabelle kopieren', copied: 'Kopiert', linkC: 'Link kopiert', linkTo: 'Link zu diesem Abschnitt kopieren', sortBy: 'Sortieren nach', read: 'Min. Lesezeit', recent: 'Zuletzt angesehen', clear: 'Leeren', print: 'Drucken', share: 'Teilen', quote: 'Link zu diesem Text kopieren', keys: 'Tastenkürzel', kSearch: 'Suche', kTop: 'Nach oben', kPrev: 'Vorherige Seite', kNext: 'Nächste Seite', kHelp: 'Diese Liste', close: 'Schließen', exp: 'Alle öffnen', col: 'Alle schließen', onPage: 'Auf dieser Seite', copy: 'Kopieren' },
    fr: { tools: 'Options du tableau', top: 'Haut de page', filter: 'Filtrer ce tableau', rows: 'lignes', csv: 'Télécharger le CSV', copyT: 'Copier le tableau', copied: 'Copié', linkC: 'Lien copié', linkTo: 'Copier le lien vers cette section', sortBy: 'Trier par', read: 'min de lecture', recent: 'Vus récemment', clear: 'Effacer', print: 'Imprimer', share: 'Partager', quote: 'Copier le lien vers ce texte', keys: 'Raccourcis clavier', kSearch: 'Recherche', kTop: 'Haut de page', kPrev: 'Page précédente', kNext: 'Page suivante', kHelp: 'Cette liste', close: 'Fermer', exp: 'Tout ouvrir', col: 'Tout fermer', onPage: 'Sur cette page', copy: 'Copier' },
    nl: { tools: 'Tabelopties', top: 'Naar boven', filter: 'Tabel filteren', rows: 'rijen', csv: 'CSV downloaden', copyT: 'Tabel kopiëren', copied: 'Gekopieerd', linkC: 'Link gekopieerd', linkTo: 'Link naar deze sectie kopiëren', sortBy: 'Sorteren op', read: 'min lezen', recent: 'Onlangs bekeken', clear: 'Wissen', print: 'Afdrukken', share: 'Delen', quote: 'Link naar deze tekst kopiëren', keys: 'Sneltoetsen', kSearch: 'Zoeken', kTop: 'Naar boven', kPrev: 'Vorige pagina', kNext: 'Volgende pagina', kHelp: 'Deze lijst', close: 'Sluiten', exp: 'Alles openen', col: 'Alles sluiten', onPage: 'Op deze pagina', copy: 'Kopiëren' },
    ru: { tools: 'Действия с таблицей', top: 'Наверх', filter: 'Фильтр таблицы', rows: 'строк', csv: 'Скачать CSV', copyT: 'Копировать таблицу', copied: 'Скопировано', linkC: 'Ссылка скопирована', linkTo: 'Скопировать ссылку на этот раздел', sortBy: 'Сортировать по', read: 'мин чтения', recent: 'Недавно просмотренные', clear: 'Очистить', print: 'Печать', share: 'Поделиться', quote: 'Копировать ссылку на этот текст', keys: 'Сочетания клавиш', kSearch: 'Поиск', kTop: 'Наверх', kPrev: 'Предыдущая страница', kNext: 'Следующая страница', kHelp: 'Этот список', close: 'Закрыть', exp: 'Открыть все', col: 'Закрыть все', onPage: 'На этой странице', copy: 'Копировать' },
    zh: { tools: '表格工具', top: '回到顶部', filter: '筛选此表', rows: '行', csv: '下载 CSV', copyT: '复制表格', copied: '已复制', linkC: '链接已复制', linkTo: '复制本节链接', sortBy: '排序', read: '分钟阅读', recent: '最近浏览', clear: '清除', print: '打印', share: '分享', quote: '复制此段文字的链接', keys: '键盘快捷键', kSearch: '搜索', kTop: '回到顶部', kPrev: '上一页', kNext: '下一页', kHelp: '此列表', close: '关闭', exp: '全部展开', col: '全部收起', onPage: '本页内容', copy: '复制' },
    ms: { tools: 'Pilihan jadual', top: 'Kembali ke atas', filter: 'Tapis jadual ini', rows: 'baris', csv: 'Muat turun CSV', copyT: 'Salin jadual', copied: 'Disalin', linkC: 'Pautan disalin', linkTo: 'Salin pautan ke bahagian ini', sortBy: 'Isih mengikut', read: 'min bacaan', recent: 'Dilihat baru-baru ini', clear: 'Kosongkan', print: 'Cetak', share: 'Kongsi', quote: 'Salin pautan ke teks ini', keys: 'Pintasan papan kekunci', kSearch: 'Cari', kTop: 'Kembali ke atas', kPrev: 'Halaman sebelumnya', kNext: 'Halaman seterusnya', kHelp: 'Senarai ini', close: 'Tutup', exp: 'Buka semua', col: 'Tutup semua', onPage: 'Di halaman ini', copy: 'Salin' },
    ar: { tools: 'خيارات الجدول', top: 'إلى الأعلى', filter: 'تصفية الجدول', rows: 'صفوف', csv: 'تنزيل CSV', copyT: 'نسخ الجدول', copied: 'تم النسخ', linkC: 'تم نسخ الرابط', linkTo: 'انسخ رابط هذا القسم', sortBy: 'ترتيب حسب', read: 'دقائق قراءة', recent: 'شوهد مؤخرًا', clear: 'مسح', print: 'طباعة', share: 'مشاركة', quote: 'نسخ رابط هذا النص', keys: 'اختصارات لوحة المفاتيح', kSearch: 'بحث', kTop: 'إلى الأعلى', kPrev: 'الصفحة السابقة', kNext: 'الصفحة التالية', kHelp: 'هذه القائمة', close: 'إغلاق', exp: 'فتح الكل', col: 'إغلاق الكل', onPage: 'في هذه الصفحة', copy: 'نسخ' }
  }[lang] || null;
  if (!L) L = { tools: 'Table tools', top: 'Back to top', filter: 'Filter this table', rows: 'rows', csv: 'Download CSV', copyT: 'Copy table', copied: 'Copied', linkC: 'Link copied', sortBy: 'Sort by', read: 'min read', recent: 'Recently viewed', clear: 'Clear', print: 'Print', share: 'Share', quote: 'Copy link to this text', keys: 'Keyboard shortcuts', kSearch: 'Search', kTop: 'Back to top', kPrev: 'Previous page', kNext: 'Next page', kHelp: 'This list', close: 'Close', exp: 'Open all', col: 'Close all', onPage: 'On this page', copy: 'Copy' };
  var main = D.querySelector('main') || D.body;
  function el(t, a, h) { var e = D.createElement(t); if (a) for (var k in a) { if (k === 'cls') e.className = a[k]; else e.setAttribute(k, a[k]); } if (h != null) e.textContent = h; return e; }
  function safe(f) { try { f(); } catch (e) { } }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* 1 toast messages, read out by screen readers */
  var toastBox;
  function toast(msg) { safe(function () { if (!toastBox) { toastBox = el('div', { cls: 'kp-toast', role: 'status', 'aria-live': 'polite' }); D.body.appendChild(toastBox); } toastBox.textContent = msg; toastBox.classList.add('on'); clearTimeout(toastBox._t); toastBox._t = setTimeout(function () { toastBox.classList.remove('on'); }, 1800); }); }
  /* 2 one clipboard helper with a fallback for older browsers */
  function copy(text, msg) { function ok() { toast(msg || L.copied); } if (navigator.clipboard && W.isSecureContext) navigator.clipboard.writeText(text).then(ok, function () { old(); }); else old(); function old() { var t = el('textarea'); t.value = text; t.style.position = 'fixed'; t.style.opacity = '0'; D.body.appendChild(t); t.select(); try { D.execCommand('copy'); ok(); } catch (e) { } t.remove(); } }

  /* 3 back-to-top button after one and a half screens, 4 hidden again near the top */
  safe(function () {
    var b = el('button', { cls: 'kp-top', type: 'button', 'aria-label': L.top, title: L.top + ' (t)' }); b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 5l-7 7m7-7l7 7M12 5v14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
    b.addEventListener('click', function () { W.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); var f = D.querySelector('.skip, header a'); if (f) f.focus({ preventScroll: true }); });
    D.body.appendChild(b); var on = false, tick = false;
    W.addEventListener('scroll', function () { if (tick) return; tick = true; requestAnimationFrame(function () { tick = false; var s = W.scrollY > W.innerHeight * 1.5; if (s !== on) { on = s; b.classList.toggle('on', s); } }); }, { passive: true });
  });

  /* 5 to 16: data tables. Sort by any column (5), numbers, money, percentages and dates sorted as numbers (6), aria-sort for screen
     readers (7), a filter box on tables over 12 rows (8) with a live row count (9), CSV download (10), copy as tab-separated text for
     spreadsheets (11), rows with one link open on click (12), keyboard sort with Enter or Space (13), a stable sort that keeps ties in
     page order (14), sort state in the column header (15), empty cells always last (16) */
  function cellVal(td) { var t = (td.getAttribute('data-v') || td.textContent || '').trim(); var n = t.replace(/[\s,  €$£%]|RM|MYR|AUD|USD|EUR/g, '').replace(/^−/, '-'); if (/^-?\d+(\.\d+)?$/.test(n)) return { n: parseFloat(n), t: t }; var d = /^\d{4}-\d{2}(-\d{2})?$/.test(t) ? Date.parse(t) : NaN; if (!isNaN(d)) return { n: d, t: t }; var dm = /^(?:(\d{1,2}) )?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{4})\b/.exec(t); if (dm) return { n: Date.UTC(+dm[3], 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(dm[2]) / 3, +(dm[1] || 1)), t: t };   /* 6b dates written as 16 Oct 2026 sort by date */ return { n: null, t: t.toLowerCase() }; }
  function tableText(tb, sep) { return [].map.call(tb.rows, function (r) { if (r.hidden) return null; return [].map.call(r.cells, function (c) { var x = c.textContent.replace(/\s+/g, ' ').trim(); return sep === ',' && /[",\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }).join(sep); }).filter(function (x) { return x != null; }).join('\n'); }
  safe(function () {
    var tables = main.querySelectorAll('table');
    [].forEach.call(tables, function (tb, ti) {
      if (!tb.tHead || !tb.tBodies[0] || tb.closest('.ka, .kp-noenh, dialog') || tb.tBodies[0].rows.length < 3) return;
      var h0 = tb.tHead.rows[tb.tHead.rows.length - 1].cells[0], bodyCells = tb.tBodies[0].querySelectorAll('td'), ticks = 0;
      [].forEach.call(bodyCells, function (c) { var t = c.textContent.trim(); if (/^[\u2713\u2714\u2717\u2718\u2715\u00d7]$/.test(t) || (!t && c.querySelector('svg, img'))) ticks++; });
      if (!h0 || !h0.textContent.trim() || (h0.children.length === 1 && /k-vh|sr-only|visually-hidden/.test(h0.children[0].className)) || (bodyCells.length && ticks / bodyCells.length > 0.4)) { tb.classList.add('kp-noenh'); return; }   // a feature matrix (ticks, or no visible first header), not a data table
      var body = tb.tBodies[0], rows = [].slice.call(body.rows); rows.forEach(function (r, i) { r._i = i; });
      var ths = tb.tHead.rows[tb.tHead.rows.length - 1].cells;
      [].forEach.call(ths, function (th, ci) {
        if (th.colSpan > 1) return; th.classList.add('kp-sortable'); th.tabIndex = 0; th.setAttribute('aria-sort', 'none'); th.title = L.sortBy + ' ' + th.textContent.trim();
        function go() { var dir = th.getAttribute('aria-sort') === 'ascending' ? -1 : 1; [].forEach.call(ths, function (o) { o.setAttribute('aria-sort', 'none'); });
          th.setAttribute('aria-sort', dir === 1 ? 'ascending' : 'descending');
          var rs = [].slice.call(body.rows); rs.sort(function (a, b) { var x = a.cells[ci] ? cellVal(a.cells[ci]) : { n: null, t: '' }, y = b.cells[ci] ? cellVal(b.cells[ci]) : { n: null, t: '' };
            if (!x.t && y.t) return 1; if (x.t && !y.t) return -1; var c = (x.n != null && y.n != null) ? x.n - y.n : String(x.t).localeCompare(String(y.t), lang, { numeric: true }); return c ? c * dir : a._i - b._i; });
          var fr = D.createDocumentFragment(); rs.forEach(function (r) { fr.appendChild(r); }); body.appendChild(fr); }
        th.addEventListener('click', go); th.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
      });
      rows.forEach(function (r) { [].forEach.call(r.cells, function (c) { var t = c.textContent.trim(); if (t && t.length < 15 && cellVal(c).n != null) c.classList.add('kp-num'); }); });
      rows.forEach(function (r) { var a = r.querySelectorAll('a[href]'); if (a.length === 1) { r.classList.add('kp-rowlink'); r.addEventListener('click', function (e) { if (e.target.closest('a, button, input') || (W.getSelection && String(W.getSelection()))) return; if (e.metaKey || e.ctrlKey) W.open(a[0].href, '_blank'); else a[0].click(); }); } });
      var bar = el('div', { cls: 'kp-tbar' }), host = tb.closest('.ktable-wrap') || tb;
      if (rows.length > 12) { var inp = el('input', { type: 'search', cls: 'kp-tfilter', placeholder: L.filter, 'aria-label': L.filter }), cnt = el('span', { cls: 'kp-tcount', 'aria-live': 'polite' }, rows.length + ' ' + L.rows);
        inp.addEventListener('input', function () { var q = inp.value.trim().toLowerCase(), n = 0; rows.forEach(function (r) { var show = !q || r.textContent.toLowerCase().indexOf(q) > -1; r.hidden = !show; if (show) n++; }); cnt.textContent = n + ' / ' + rows.length + ' ' + L.rows; });
        bar.appendChild(inp); bar.appendChild(cnt); }
      var bc = el('button', { type: 'button', cls: 'kp-tbtn' }, L.csv); bc.addEventListener('click', function () { var blob = new Blob(['\ufeff' + tableText(tb, ',')], { type: 'text/csv;charset=utf-8' }), a = el('a', { href: URL.createObjectURL(blob), download: ((D.title.split('|')[0] || 'kolaboro').trim().replace(/[^\w-]+/g, '-').toLowerCase().slice(0, 60) || 'kolaboro') + (ti ? '-' + (ti + 1) : '') + '.csv' }); D.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500); });
      var bt = el('button', { type: 'button', cls: 'kp-tbtn' }, L.copyT); bt.addEventListener('click', function () { copy(tableText(tb, '\t')); });
      if (rows.length < 6 && !bar.firstChild) { tb._kpBar = null; return; }   // short tables stay clean: sorting only
      /* the tools sit in one menu so the table keeps a single quiet button above it */
      var mb = el('button', { type: 'button', cls: 'kp-tbtn kp-tmenu-b', 'aria-expanded': 'false', 'aria-haspopup': 'true' }, L.tools), panel = el('div', { cls: 'kp-tpanel', role: 'group', 'aria-label': L.tools }), wrap = el('div', { cls: 'kp-tmenu' }); panel.hidden = true;
      function shut() { panel.hidden = true; mb.setAttribute('aria-expanded', 'false'); }
      mb.addEventListener('click', function (e) { e.stopPropagation(); var open = panel.hidden; [].forEach.call(D.querySelectorAll('.kp-tpanel'), function (p) { p.hidden = true; }); panel.hidden = !open; mb.setAttribute('aria-expanded', String(open)); });
      panel.addEventListener('click', function (e) { if (e.target.closest('button')) setTimeout(shut, 0); });
      D.addEventListener('click', function (e) { if (!wrap.contains(e.target)) shut(); }); wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape') { shut(); mb.focus(); } });
      panel.appendChild(bc); panel.appendChild(bt); wrap.appendChild(mb); wrap.appendChild(panel); bar.appendChild(wrap); host.parentNode.insertBefore(bar, host);
    });
  });

  /* 17 heading anchors: hover a section title to get a link, 18 click copies it, 19 headings without an id get a readable one */
  safe(function () {
    if (/^\/(?:(?:es|de|fr|nl|ru|zh|ar)\/)?$/.test(location.pathname)) return;   // not on the homepage
    var used = {};
    [].forEach.call(main.querySelectorAll('h2, h3'), function (h) {
      if (h.closest('.ka, nav, dialog, .kcta, header.kgen-h, .nav') || h.querySelector('a.kp-anc')) return;
      if (!h.id) { var s = (h.textContent || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9Ѐ-ӿ一-鿿؀-ۿ]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); if (!s) return; var id = s, i = 2; while (used[id] || D.getElementById(id)) id = s + '-' + i++; h.id = id; }
      // p64: the link is named for what it does (it was named "Link copied" before any click), and a heading inside a <summary> gets its
      // link after the summary, not inside it: a link inside a summary is a control inside a control (axe nested-interactive, 29 per project page)
      used[h.id] = 1; var a = el('a', { cls: 'kp-anc', href: '#' + h.id, 'aria-label': (L.linkTo || L.linkC) + ': ' + (h.textContent || '').trim().slice(0, 80) }); a.textContent = '#';
      a.addEventListener('click', function (e) { e.preventDefault(); history.replaceState(null, '', '#' + h.id); copy(location.href, L.linkC); h.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); });
      var sm = h.closest('summary');
      if (sm && sm.parentNode && sm.parentNode.tagName === 'DETAILS') { a.className = 'kp-anc kp-anc-d'; sm.parentNode.classList.add('kp-has-anc'); sm.parentNode.insertBefore(a, sm.nextSibling); }
      else h.appendChild(a);
    });
  });

  /* 20 "On this page" chips on long generated pages with four or more sections, 21 the current section is marked while scrolling */
  safe(function () {
    var art = main.querySelector('.kgen article, .kgen .wrap'); if (!art || main.querySelector('.ktoc, .kp-otp')) return;
    var hs = [].filter.call(art.querySelectorAll('h2[id]'), function (h) { return !h.closest('.kcta, .krules'); }); if (hs.length < 4) return;
    var nav = el('nav', { cls: 'kchips kp-otp', 'aria-label': L.onPage });
    hs.forEach(function (h) { var a = el('a', { href: '#' + h.id }); a.textContent = h.firstChild && h.firstChild.nodeType === 3 ? h.firstChild.textContent : h.textContent.replace(/#$/, ''); nav.appendChild(a); });
    var first = art.querySelector('h2'); first.parentNode.insertBefore(nav, first);
    spy(nav, hs);
  });
  function spy(nav, hs) { if (!('IntersectionObserver' in W)) return; var links = {}; [].forEach.call(nav.querySelectorAll('a[href^="#"]'), function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting && links[x.target.id]) { for (var k in links) links[k].removeAttribute('aria-current'); var a = links[x.target.id]; a.setAttribute('aria-current', 'true'); var n = a.parentElement; if (n.scrollWidth > n.clientWidth) n.scrollTo({ left: a.offsetLeft - 16, behavior: RM ? 'auto' : 'smooth' }); } }); }, { rootMargin: '-80px 0px -70% 0px' });
    hs.forEach(function (h) { io.observe(h); }); }
  /* 22 the project contents bar (ktoc) gets the same current-section marking */
  safe(function () { var t = main.querySelector('.ktoc'); if (!t) return; var hs = [].map.call(t.querySelectorAll('a[href^="#"]'), function (a) { return D.getElementById(a.getAttribute('href').slice(1)); }).filter(Boolean); if (hs.length) spy(t, hs); });

  /* 22b chip menus mark the page you are on */
  safe(function () { [].forEach.call(main.querySelectorAll('.kchips a[href]'), function (a) { if (a.pathname === location.pathname && !a.hash) a.setAttribute('aria-current', 'page'); }); });

  /* 23 reading time on long text pages */
  safe(function () { var art = main.querySelector('.kgen article, article.prose, .prose'); var h1 = main.querySelector('h1'); if (!art || !h1 || main.querySelector('.kp-rt')) return; var cl = art.cloneNode(true); [].forEach.call(cl.querySelectorAll('table, nav, .kp-tbar, .kti-stats'), function (x) { x.remove(); }); var tx = (cl.textContent || '').trim(); var w = tx.split(/\s+/).length; if (lang === 'zh') w = tx.length / 2; if (w < 700) return; var m = Math.max(1, Math.round(w / 230)); var s = el('p', { cls: 'kp-rt' }, m + ' ' + L.read); h1.parentNode.insertBefore(s, h1.nextSibling); });

  /* 24 dates shown as "3 days ago" with the exact date on hover, in the page language. Counted in calendar days. The label is added as
     text only where the date sits in running text; inside a grid or flex row (changelog, tickers) it goes in the tooltip instead */
  safe(function () { if (!W.Intl || !Intl.RelativeTimeFormat) return; var rf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }), n0 = new Date(), today = Date.UTC(n0.getFullYear(), n0.getMonth(), n0.getDate());
    [].forEach.call(main.querySelectorAll('time[datetime]'), function (t) { var a = t.getAttribute('datetime') || '', m = /^(\d{4})-(\d{2})-(\d{2})/.exec(a); if (!m || t.dataset.kpRel) return; var days = Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - today) / 864e5); if (Math.abs(days) > 60) return; t.dataset.kpRel = 1; var lab = rf.format(days, 'day'), pd = t.parentElement ? getComputedStyle(t.parentElement).display : '';
      if (!/^(block|inline|list-item|table-cell|inline-block)$/.test(pd)) { if (!t.title) t.title = lab; return; }
      t.title = t.textContent.trim(); t.after(el('span', { cls: 'kp-rel' }, ' (' + lab + ')')); }); });

  /* 25 recently viewed projects are remembered in this browser only (last 8), 26 shown on the database pages, 27 with a button to clear them */
  safe(function () {
    var m = /^\/(?:(?:es|de|fr|nl|ru|zh|ar)\/)?projects\/([a-z0-9-]+)\/$/.exec(location.pathname), K = 'kp-recent', list = store(K) || [];
    var HUBS = /^(registry|florida-condos|new-york-buildings|sydney-strata|compare|map|search)$/;
    if (m && !HUBS.test(m[1]) && !/^(registry|florida-condos|new-york-buildings|sydney-strata)-/.test(m[1])) { var h1 = main.querySelector('h1'); var name = h1 ? h1.textContent.replace(/#$/, '').trim().slice(0, 80) : m[1]; list = list.filter(function (x) { return x.p !== location.pathname; }); list.unshift({ p: location.pathname, n: name, t: Date.now() }); store(K, list.slice(0, 8)); return; }
    if (!/^\/(?:(?:es|de|fr|nl|ru|zh|ar)\/)?(?:projects\/(?:registry\/)?)?$/.test(location.pathname) || !list.length) return;
    var box = el('nav', { cls: 'kp-recent wrap', 'aria-label': L.recent }), b = el('b', null, L.recent + ':'); box.appendChild(b);
    list.forEach(function (x) { var a = el('a', { href: x.p }); a.textContent = x.n; box.appendChild(a); });
    var c = el('button', { type: 'button', cls: 'kp-tbtn' }, L.clear); c.addEventListener('click', function () { store(K, []); box.remove(); }); box.appendChild(c);
    var anchor = main.querySelector('.hero, .phero, .kgen-h, header'); if (anchor && anchor.parentNode === main) anchor.after(box); else main.insertBefore(box, main.firstChild);
  });

  /* 28 copy buttons next to citations, hashes and code values */
  safe(function () { [].forEach.call(main.querySelectorAll('.kgen code, .prose code'), function (c) { if (c.textContent.length < 6 || c.closest('pre') || c.nextSibling && c.nextSibling.className === 'kp-cp') return; var b = el('button', { type: 'button', cls: 'kp-cp', 'aria-label': L.copy, title: L.copy }, L.copy); b.addEventListener('click', function () { copy(c.textContent.trim()); }); c.after(b); }); });
  /* 29 copy buttons on code blocks */
  safe(function () { [].forEach.call(main.querySelectorAll('pre'), function (p) { if (p.querySelector('.kp-cp')) return; p.classList.add('kp-pre'); var b = el('button', { type: 'button', cls: 'kp-cp kp-cp-abs' }, L.copy); b.addEventListener('click', function () { copy(p.innerText.replace(new RegExp(L.copy + '$'), '').trim()); }); p.appendChild(b); }); });

  /* 30 links to other websites open in a new tab, 31 safely (noopener), 32 with a small arrow so readers know they leave the site */
  safe(function () { [].forEach.call(main.querySelectorAll('.kgen a[href^="http"], .prose a[href^="http"], .ksrc a[href^="http"]'), function (a) { try { var u = new URL(a.href); if (/(^|\.)kolaboro\.com$/.test(u.hostname)) return; } catch (e) { return; } a.target = '_blank'; a.rel = ((a.rel || '') + ' noopener').trim(); a.classList.add('kp-ext'); }); });

  /* 33 print and 34 share buttons on generated pages (registers, business, index editions) */
  safe(function () { var hh = main.querySelector('.kgen-h .wrap, .kgen .wrap > h1, .kgen article > h1'); if (!hh || main.querySelector('.kp-acts')) return; var box = el('div', { cls: 'kp-acts' });
    var p = el('button', { type: 'button', cls: 'kp-tbtn' }, L.print); p.addEventListener('click', function () { W.print(); }); box.appendChild(p);
    var s = el('button', { type: 'button', cls: 'kp-tbtn' }, L.share); s.addEventListener('click', function () { var d = { title: D.title, url: location.href.split('#')[0] }; if (navigator.share) navigator.share(d).catch(function () { }); else copy(d.url, L.linkC); }); box.appendChild(s);
    if (hh.tagName === 'H1') hh.after(box); else hh.appendChild(box); });

  /* 35 select text in an article and get a link that opens the page on that exact sentence (text fragments) */
  safe(function () { if (!('fragmentDirective' in D)) return; var btn = el('button', { type: 'button', cls: 'kp-qt' }, L.quote); btn.hidden = true; D.body.appendChild(btn); var cur = '';
    D.addEventListener('selectionchange', function () { clearTimeout(btn._t); btn._t = setTimeout(function () { var s = W.getSelection(), t = s && String(s).trim(); if (!t || t.length < 12 || t.length > 300 || !s.rangeCount || !main.contains(s.anchorNode) || (s.anchorNode.parentElement && s.anchorNode.parentElement.closest('input, textarea, table'))) { btn.hidden = true; return; } var r = s.getRangeAt(0).getBoundingClientRect(); cur = t; btn.style.top = (W.scrollY + r.top - 40) + 'px'; btn.style.left = Math.max(8, Math.min(W.innerWidth - 220, r.left + r.width / 2 - 100)) + 'px'; btn.hidden = false; }, 250); });
    btn.addEventListener('mousedown', function (e) { e.preventDefault(); }); btn.addEventListener('click', function () { var w = cur.replace(/\s+/g, ' ').split(' '), frag = w.length > 8 ? encodeURIComponent(w.slice(0, 4).join(' ')) + ',' + encodeURIComponent(w.slice(-4).join(' ')) : encodeURIComponent(cur); copy(location.href.split('#')[0] + '#:~:text=' + frag, L.linkC); btn.hidden = true; }); });

  /* 36 "Open all / Close all" when a page has three or more expandable answers */
  safe(function () { var ds = main.querySelectorAll('details'); if (ds.length < 3 || main.querySelector('.kp-dall')) return; var first = ds[0], b = el('button', { type: 'button', cls: 'kp-tbtn kp-dall' }, L.exp); var open = false; b.addEventListener('click', function () { open = !open; [].forEach.call(ds, function (d) { d.open = open; }); b.textContent = open ? L.col : L.exp; }); first.parentNode.insertBefore(b, first); });

  /* 37 a row or section reached through a link is highlighted for a moment */
  function flash() { safe(function () { if (!location.hash || location.hash.indexOf(':~:') > -1) return; var t = D.getElementById(decodeURIComponent(location.hash.slice(1))); if (!t) return; t.classList.remove('kp-flash'); void t.offsetWidth; t.classList.add('kp-flash'); }); }
  flash(); W.addEventListener('hashchange', flash);

  /* 38 to 43 keyboard: "/" search (38), "t" top (39), left and right arrows for page lists (40), "?" opens this list (41),
     Escape closes it (42), focus goes back where it was (43). Never fires while typing in a field. */
  var dlg;
  function help() { if (!dlg) { dlg = el('dialog', { cls: 'kp-keys', 'aria-label': L.keys }); var h = el('h2', null, L.keys), ul = el('ul'); [['/', L.kSearch], ['t', L.kTop], ['←', L.kPrev], ['→', L.kNext], ['?', L.kHelp]].forEach(function (k) { var li = el('li'), kb = el('kbd', null, k[0]); li.appendChild(kb); li.appendChild(D.createTextNode(' ' + k[1])); ul.appendChild(li); }); var c = el('button', { type: 'button', cls: 'kp-tbtn' }, L.close); c.addEventListener('click', function () { dlg.close(); }); dlg.appendChild(h); dlg.appendChild(ul); dlg.appendChild(c); dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); }); D.body.appendChild(dlg); }
    if (dlg.showModal) dlg.showModal(); }
  D.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return; var t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === '/') { var s = D.querySelector('header input[type=search], .nav input[type=search], header input[type=text], .nav input, input[type=search]'); if (s) { e.preventDefault(); s.focus(); s.select && s.select(); } }
    else if (e.key === 't') { W.scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' }); }
    else if (e.key === '?') { e.preventDefault(); help(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { var pg = main.querySelector('nav.pager'); if (!pg) return; var cur = pg.querySelector('b, [aria-current]'); if (!cur) return; var sib = (e.key === 'ArrowRight') !== rtl ? cur.nextElementSibling : cur.previousElementSibling; if (sib && sib.tagName === 'A') sib.click(); }
  });

  /* 44 mark this script as loaded for the site health check */
  H.classList.add('kp59');
})();
