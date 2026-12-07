/* p61 (7 Dec 2026): /map/ layer "Buildings from official registers". About 98,000 buildings and projects that carry coordinates on
   their register (Malaysia KPKT TEDUH, New York City DOB, New South Wales strata) drawn as dots once the map is zoomed in.
   Data: /data/geo/r/index.json and one file per 0.1 degree cell (built by /open/geo-build.py). Loaded only when the box is ticked. */
(function () {
  'use strict';
  var MP = document.querySelector('.kmp'); if (!MP || window.__kp61m) return; window.__kp61m = 1;
  var form = MP.querySelector('form'), mapEl = MP.querySelector('.kmp-m'); if (!form || !mapEl) return;
  var LG = (document.documentElement.lang || 'en').slice(0, 2);
  var T = {
    en: { lab: 'Buildings from official registers', zoom: '{n} buildings and projects from official registers in this view. Zoom in to see them one by one.', none: 'No building from an official register in this view. The registers cover Malaysia, New York City and New South Wales.', load: 'Loading the register records…', shown: '{n} buildings and projects from official registers in this view. Blue: Malaysia (red: abandoned). Green: New York City. Orange: New South Wales.', cap: 'Showing the {n} largest of {t} register records in this view. Zoom in to see the rest.', err: 'The register records did not load. Try again.', go: 'Go to', top: 'Largest in this view', homes: '{n} homes', ab: 'abandoned', y: { m: 'certificate {y}', n: 'filed {y}', a: 'registered {y}' } },
    es: { lab: 'Edificios de registros oficiales', zoom: '{n} edificios y proyectos de registros oficiales en esta vista. Acerca el mapa para verlos uno a uno.', none: 'Ningún edificio de un registro oficial en esta vista. Los registros cubren Malasia, Nueva York y Nueva Gales del Sur.', load: 'Cargando los registros…', shown: '{n} edificios y proyectos de registros oficiales en esta vista. Azul: Malasia (rojo: abandonado). Verde: Nueva York. Naranja: Nueva Gales del Sur.', cap: 'Se muestran los {n} mayores de {t} registros en esta vista. Acerca el mapa para ver el resto.', err: 'No se pudieron cargar los registros. Inténtalo de nuevo.', go: 'Ir a', top: 'Los mayores de esta vista', homes: '{n} viviendas', ab: 'abandonado', y: { m: 'certificado {y}', n: 'presentado {y}', a: 'registrado {y}' } },
    de: { lab: 'Gebäude aus amtlichen Registern', zoom: '{n} Gebäude und Projekte aus amtlichen Registern in dieser Ansicht. Heranzoomen, um sie einzeln zu sehen.', none: 'Kein Gebäude aus einem amtlichen Register in dieser Ansicht. Die Register decken Malaysia, New York City und New South Wales ab.', load: 'Registereinträge werden geladen…', shown: '{n} Gebäude und Projekte aus amtlichen Registern in dieser Ansicht. Blau: Malaysia (rot: aufgegeben). Grün: New York City. Orange: New South Wales.', cap: 'Angezeigt werden die {n} größten von {t} Registereinträgen in dieser Ansicht. Heranzoomen für den Rest.', err: 'Die Registereinträge konnten nicht geladen werden. Bitte erneut versuchen.', go: 'Gehe zu', top: 'Die größten in dieser Ansicht', homes: '{n} Wohnungen', ab: 'aufgegeben', y: { m: 'Abnahme {y}', n: 'eingereicht {y}', a: 'registriert {y}' } },
    fr: { lab: 'Immeubles des registres officiels', zoom: '{n} immeubles et projets des registres officiels dans cette vue. Zoomez pour les voir un par un.', none: 'Aucun immeuble d’un registre officiel dans cette vue. Les registres couvrent la Malaisie, New York et la Nouvelle-Galles du Sud.', load: 'Chargement des registres…', shown: '{n} immeubles et projets des registres officiels dans cette vue. Bleu : Malaisie (rouge : abandonné). Vert : New York. Orange : Nouvelle-Galles du Sud.', cap: 'Les {n} plus grands sur {t} enregistrements dans cette vue. Zoomez pour voir le reste.', err: 'Les registres ne se sont pas chargés. Réessayez.', go: 'Aller à', top: 'Les plus grands de cette vue', homes: '{n} logements', ab: 'abandonné', y: { m: 'certificat {y}', n: 'déposé {y}', a: 'enregistré {y}' } },
    nl: { lab: 'Gebouwen uit officiële registers', zoom: '{n} gebouwen en projecten uit officiële registers in deze weergave. Zoom in om ze een voor een te zien.', none: 'Geen gebouw uit een officieel register in deze weergave. De registers dekken Maleisië, New York City en New South Wales.', load: 'Registergegevens laden…', shown: '{n} gebouwen en projecten uit officiële registers in deze weergave. Blauw: Maleisië (rood: verlaten). Groen: New York City. Oranje: New South Wales.', cap: 'De {n} grootste van {t} registergegevens in deze weergave. Zoom in voor de rest.', err: 'De registergegevens zijn niet geladen. Probeer het opnieuw.', go: 'Ga naar', top: 'De grootste in deze weergave', homes: '{n} woningen', ab: 'verlaten', y: { m: 'certificaat {y}', n: 'ingediend {y}', a: 'geregistreerd {y}' } },
    ru: { lab: 'Здания из официальных реестров', zoom: 'Зданий и проектов из официальных реестров в этой области: {n}. Приблизьте карту, чтобы увидеть их по одному.', none: 'В этой области нет зданий из официальных реестров. Реестры охватывают Малайзию, Нью-Йорк и Новый Южный Уэльс.', load: 'Загружаем записи реестров…', shown: 'Зданий и проектов из официальных реестров в этой области: {n}. Синий: Малайзия (красный: заброшен). Зелёный: Нью-Йорк. Оранжевый: Новый Южный Уэльс.', cap: 'Показаны {n} крупнейших из {t} записей в этой области. Приблизьте карту, чтобы увидеть остальные.', err: 'Записи реестров не загрузились. Попробуйте ещё раз.', go: 'Перейти:', top: 'Крупнейшие в этой области', homes: 'квартир: {n}', ab: 'заброшен', y: { m: 'сертификат {y}', n: 'подан {y}', a: 'зарегистрирован {y}' } },
    zh: { lab: '官方登记中的建筑', zoom: '此视图内有 {n} 个来自官方登记的建筑和项目。放大地图可逐个查看。', none: '此视图内没有来自官方登记的建筑。登记覆盖马来西亚、纽约市和新南威尔士州。', load: '正在加载登记记录…', shown: '此视图内有 {n} 个来自官方登记的建筑和项目。蓝色：马来西亚（红色：烂尾）。绿色：纽约市。橙色：新南威尔士州。', cap: '显示此视图内 {t} 条登记记录中最大的 {n} 条。放大可查看其余。', err: '登记记录加载失败，请重试。', go: '前往', top: '此视图内最大的', homes: '{n} 套', ab: '烂尾', y: { m: '竣工证 {y}', n: '申报 {y}', a: '登记 {y}' } },
    ar: { lab: 'مبانٍ من السجلات الرسمية', zoom: '{n} مبنى ومشروعًا من السجلات الرسمية في هذا العرض. قرّب الخريطة لرؤيتها واحدًا واحدًا.', none: 'لا يوجد مبنى من سجل رسمي في هذا العرض. السجلات تغطي ماليزيا ومدينة نيويورك ونيو ساوث ويلز.', load: 'جارٍ تحميل سجلات المباني…', shown: '{n} مبنى ومشروعًا من السجلات الرسمية في هذا العرض. الأزرق: ماليزيا (الأحمر: متروك). الأخضر: مدينة نيويورك. البرتقالي: نيو ساوث ويلز.', cap: 'يُعرض أكبر {n} من {t} سجل في هذا العرض. قرّب الخريطة لرؤية الباقي.', err: 'تعذّر تحميل السجلات. حاول مرة أخرى.', go: 'انتقل إلى', top: 'الأكبر في هذا العرض', homes: '{n} مسكنًا', ab: 'متروك', y: { m: 'شهادة {y}', n: 'قُدّم {y}', a: 'سُجّل {y}' } }
  };
  var L = T[LG] || T.en, REG = { m: 'Malaysia, KPKT TEDUH', n: 'New York City, Department of Buildings', a: 'New South Wales, strata register' }, COL = { m: '#2340B8', n: '#0B7A55', a: '#E8772E' };
  var JUMP = [['Kuala Lumpur', 3.139, 101.687], ['New York City', 40.742, -73.989], ['Sydney', -33.87, 151.207]];
  var nf = function (n) { try { return Number(n).toLocaleString(LG === 'zh' ? 'zh-CN' : LG, { numberingSystem: 'latn' }); } catch (e) { return String(n); } };
  var el = function (t, c, x) { var e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  var lab = el('label', 'kmp-hm'); lab.htmlFor = 'kmp-rb'; var cb = el('input'); cb.type = 'checkbox'; cb.id = 'kmp-rb'; cb.name = 'rb'; cb.value = '1'; lab.appendChild(cb); lab.appendChild(document.createTextNode(' ')); lab.appendChild(el('span', '', L.lab)); form.appendChild(lab);
  var box = el('div', 'kmp-rb'); box.hidden = true; var note = el('p', 'kmp-rbn'); note.setAttribute('role', 'status'); note.setAttribute('aria-live', 'polite');
  var jump = el('p', 'kmp-rbj'); jump.appendChild(el('span', '', L.go + ' ')); JUMP.forEach(function (j) { var b = el('button', 'kp-tbtn', j[0]); b.type = 'button'; b.addEventListener('click', function () { go(j[1], j[2]); }); jump.appendChild(b); jump.appendChild(document.createTextNode(' ')); });
  var list = el('ul', 'kmp-rbl lk'); box.appendChild(note); box.appendChild(jump); box.appendChild(list);
  var cnt = MP.querySelector('.kmp-n'); (cnt || form).parentNode.insertBefore(box, (cnt || form).nextSibling);
  var IDX = null, layer = null, cache = {}, run = 0, renderer = null, timer = null, pending = null, hooked = false;
  function idx() { return IDX ? Promise.resolve(IDX) : fetch('/data/geo/r/index.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { IDX = d; return d; }); }
  function cell(k) { return cache[k] ? Promise.resolve(cache[k]) : fetch('/data/geo/r/' + k + '.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) { cache[k] = d.c || []; return cache[k]; }); }
  function clear() { var map = window.__kbMap; if (layer && map) map.removeLayer(layer); layer = null; list.textContent = ''; }
  function boot() { try { mapEl.dispatchEvent(new Event('pointerdown')); } catch (e) { } }
  function go(la, lo) { if (!cb.checked) { cb.checked = true; box.hidden = false; } var map = window.__kbMap; if (map) { map.setView([la, lo], 14); } else { pending = [la, lo]; boot(); } mapEl.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  function pop(p) { var d = el('div', 'kmp-pop'), a = el('a', '', p[2]); a.href = '/projects/' + p[1] + '/'; var b = el('b'); b.appendChild(a); d.appendChild(b);
    d.appendChild(el('div', '', [p[5] ? L.homes.replace('{n}', nf(p[5])) : '', p[7] ? L.ab : p[6] ? L.y[p[0]].replace('{y}', p[6]) : ''].filter(Boolean).join(' · '))); d.appendChild(el('small', '', REG[p[0]])); return d; }
  function draw() {
    var map = window.__kbMap, Lf = window.__kbL; if (!map || !Lf) return;
    if (!cb.checked) { clear(); box.hidden = true; return; }
    box.hidden = false; var my = ++run;
    idx().then(function (I) {
      if (my !== run) return;
      var b = map.getBounds(), z = map.getZoom(), la0 = Math.floor(b.getSouth() * 10), la1 = Math.floor(b.getNorth() * 10), lo0 = Math.floor(b.getWest() * 10), lo1 = Math.floor(b.getEast() * 10), keys = [], n = 0;
      for (var k in I.cells) { var q = k.split('_'), la = +q[0], lo = +q[1]; if (la >= la0 && la <= la1 && lo >= lo0 && lo <= lo1) { keys.push(k); n += I.cells[k]; } }
      if (!n) { clear(); note.textContent = L.none; return; }
      if (z < 12 || keys.length > 16) { clear(); note.textContent = L.zoom.replace('{n}', nf(n)); return; }
      note.textContent = L.load;
      return Promise.all(keys.map(cell)).then(function (arr) {
        if (my !== run || !cb.checked) return;
        var pts = []; arr.forEach(function (c) { c.forEach(function (p) { if (b.contains([p[3], p[4]])) pts.push(p); }); });
        pts.sort(function (x, y) { return (y[5] || 0) - (x[5] || 0); });
        var show = pts.slice(0, 5000); clear(); renderer = renderer || Lf.canvas({ padding: 0.3 }); layer = Lf.layerGroup();
        show.forEach(function (p) { var m = Lf.circleMarker([p[3], p[4]], { renderer: renderer, radius: z >= 16 ? 7 : z >= 14 ? 5 : 4, weight: 1, color: '#fff', fillColor: p[7] ? '#C2341B' : COL[p[0]], fillOpacity: 0.9 }); m.bindPopup(function () { return pop(p); }); m.addTo(layer); });
        layer.addTo(map);
        note.textContent = (pts.length > show.length ? L.cap : pts.length ? L.shown : L.none).replace('{n}', nf(show.length)).replace('{t}', nf(pts.length));
        if (pts.length) { var h = el('li', 'kmp-rbh'); h.appendChild(el('b', '', L.top)); list.appendChild(h); }
        pts.slice(0, 12).forEach(function (p) { var li = el('li'), a = el('a', '', p[2]); a.href = '/projects/' + p[1] + '/'; li.appendChild(a); li.appendChild(el('small', '', [p[5] ? L.homes.replace('{n}', nf(p[5])) : '', p[7] ? L.ab : p[6] ? L.y[p[0]].replace('{y}', p[6]) : ''].filter(Boolean).join(' · '))); list.appendChild(li); });
      });
    }).catch(function () { if (my === run) note.textContent = L.err; });
  }
  function later() { clearTimeout(timer); timer = setTimeout(draw, 180); }
  function hook() { var map = window.__kbMap; if (!map || hooked) return; hooked = true; map.on('moveend', later); if (pending) { map.setView(pending, 14); pending = null; } draw(); }
  document.addEventListener('kb:map', hook); hook();
  cb.addEventListener('change', function () { box.hidden = !cb.checked; if (!cb.checked) { clear(); return; } if (window.__kbMap) draw(); else { note.textContent = L.load; boot(); } });
  if (/[?&]rb=1/.test(location.search)) { cb.checked = true; box.hidden = false; note.textContent = L.load; boot(); }
})();
