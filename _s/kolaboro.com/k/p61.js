/* p61 (7 Dec 2026): third batch of site-wide features. Numbered; each one fails silently. No tracking, no third parties.
   1 to 6: compare tray for register records. 7 to 12: "Follow this market" by email on market pages. 13: the map layer loader. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement;
  if (W.__kp61) return; W.__kp61 = 1;
  var main = D.querySelector('main') || D.body;
  var lang = ((main.getAttribute && main.getAttribute('lang')) || H.getAttribute('lang') || 'en').slice(0, 2);
  var T = {
    en: { cAdd: 'Compare', cIn: 'In the comparison', cTray: 'Compare ({n})', cFull: 'The comparison is full (four). Remove one first.', cClear: 'Clear the comparison',
      fH: 'Follow {m}', fP: 'Get an email when we add a new project in {m}. At most one email a day, and every email has a link to stop.', fE: 'Your email', fB: 'Follow {m}', fN: 'We send a confirmation link first. Your address is used only for these alerts.', fW: 'Every change, week by week', fA: 'Atom feed', fOk: 'Almost done: open the confirmation link we just sent to {e}.', fBad: 'Add a valid email address.', fRate: 'Too many requests from this connection. Try again later.', fErr: 'Could not save right now. Try again in a minute.', fOff: 'Email alerts are not open right now. Use the feed in the meantime.' },
    es: { cAdd: 'Comparar', cIn: 'En la comparación', cTray: 'Comparar ({n})', cFull: 'La comparación está llena (cuatro). Quita uno primero.', cClear: 'Vaciar la comparación',
      fH: 'Seguir {m}', fP: 'Recibe un email cuando añadamos un proyecto nuevo en {m}. Como máximo un email al día, y cada email lleva un enlace para darte de baja.', fE: 'Tu email', fB: 'Seguir {m}', fN: 'Primero enviamos un enlace de confirmación. Tu dirección solo se usa para estos avisos.', fW: 'Todos los cambios, semana a semana', fA: 'Feed Atom', fOk: 'Casi listo: abre el enlace de confirmación que acabamos de enviar a {e}.', fBad: 'Escribe un email válido.', fRate: 'Demasiadas solicitudes desde esta conexión. Inténtalo más tarde.', fErr: 'No se pudo guardar ahora. Inténtalo en un minuto.', fOff: 'Los avisos por email no están abiertos ahora. Mientras tanto, usa el feed.' },
    de: { cAdd: 'Vergleichen', cIn: 'Im Vergleich', cTray: 'Vergleichen ({n})', cFull: 'Der Vergleich ist voll (vier). Bitte zuerst einen Eintrag entfernen.', cClear: 'Vergleich leeren',
      fH: '{m} beobachten', fP: 'Eine E-Mail, sobald wir ein neues Projekt in {m} aufnehmen. Höchstens eine E-Mail pro Tag, jede mit Abmeldelink.', fE: 'Ihre E-Mail', fB: '{m} beobachten', fN: 'Wir senden zuerst einen Bestätigungslink. Ihre Adresse wird nur für diese Hinweise verwendet.', fW: 'Alle Änderungen, Woche für Woche', fA: 'Atom-Feed', fOk: 'Fast fertig: Öffnen Sie den Bestätigungslink, den wir gerade an {e} gesendet haben.', fBad: 'Bitte eine gültige E-Mail-Adresse eingeben.', fRate: 'Zu viele Anfragen von dieser Verbindung. Bitte später erneut versuchen.', fErr: 'Speichern gerade nicht möglich. Bitte in einer Minute erneut versuchen.', fOff: 'E-Mail-Hinweise sind derzeit nicht verfügbar. Nutzen Sie solange den Feed.' },
    fr: { cAdd: 'Comparer', cIn: 'Dans la comparaison', cTray: 'Comparer ({n})', cFull: 'La comparaison est complète (quatre). Retirez-en un d’abord.', cClear: 'Vider la comparaison',
      fH: 'Suivre {m}', fP: 'Recevez un e-mail quand nous ajoutons un nouveau projet sur le marché {m}. Un e-mail par jour au maximum, chacun avec un lien de désinscription.', fE: 'Votre e-mail', fB: 'Suivre {m}', fN: 'Nous envoyons d’abord un lien de confirmation. Votre adresse ne sert qu’à ces alertes.', fW: 'Tous les changements, semaine par semaine', fA: 'Flux Atom', fOk: 'Presque fini : ouvrez le lien de confirmation que nous venons d’envoyer à {e}.', fBad: 'Saisissez une adresse e-mail valide.', fRate: 'Trop de demandes depuis cette connexion. Réessayez plus tard.', fErr: 'Enregistrement impossible pour le moment. Réessayez dans une minute.', fOff: 'Les alertes par e-mail ne sont pas ouvertes pour le moment. Utilisez le flux en attendant.' },
    nl: { cAdd: 'Vergelijken', cIn: 'In de vergelijking', cTray: 'Vergelijken ({n})', cFull: 'De vergelijking is vol (vier). Verwijder er eerst een.', cClear: 'Vergelijking wissen',
      fH: '{m} volgen', fP: 'Ontvang een e-mail wanneer we een nieuw project in {m} toevoegen. Hooguit één e-mail per dag, elk met een afmeldlink.', fE: 'Uw e-mail', fB: '{m} volgen', fN: 'We sturen eerst een bevestigingslink. Uw adres wordt alleen voor deze meldingen gebruikt.', fW: 'Alle wijzigingen, week na week', fA: 'Atom-feed', fOk: 'Bijna klaar: open de bevestigingslink die we zojuist naar {e} hebben gestuurd.', fBad: 'Vul een geldig e-mailadres in.', fRate: 'Te veel verzoeken vanaf deze verbinding. Probeer het later opnieuw.', fErr: 'Opslaan lukt nu niet. Probeer het over een minuut opnieuw.', fOff: 'E-mailmeldingen zijn nu niet beschikbaar. Gebruik intussen de feed.' },
    ru: { cAdd: 'Сравнить', cIn: 'В сравнении', cTray: 'Сравнить ({n})', cFull: 'В сравнении уже четыре объекта. Сначала уберите один.', cClear: 'Очистить сравнение',
      fH: 'Следить за рынком: {m}', fP: 'Письмо, когда мы добавим новый проект на рынке {m}. Не больше одного письма в день, в каждом есть ссылка для отписки.', fE: 'Ваш email', fB: 'Следить', fN: 'Сначала мы отправим ссылку для подтверждения. Адрес используется только для этих уведомлений.', fW: 'Все изменения по неделям', fA: 'Лента Atom', fOk: 'Почти готово: откройте ссылку подтверждения, которую мы отправили на {e}.', fBad: 'Укажите действительный адрес email.', fRate: 'Слишком много запросов с этого подключения. Попробуйте позже.', fErr: 'Сейчас не удалось сохранить. Попробуйте через минуту.', fOff: 'Уведомления по email сейчас недоступны. Пока используйте ленту.' },
    zh: { cAdd: '对比', cIn: '已加入对比', cTray: '对比（{n}）', cFull: '对比已满（四个）。请先移除一个。', cClear: '清空对比',
      fH: '关注{m}', fP: '当我们在{m}新增项目时发邮件通知您。每天最多一封，每封邮件都有退订链接。', fE: '您的邮箱', fB: '关注{m}', fN: '我们会先发送确认链接。您的地址仅用于这些提醒。', fW: '每周的全部变化', fA: 'Atom 订阅', fOk: '快完成了：请打开我们刚发送到 {e} 的确认链接。', fBad: '请填写有效的邮箱地址。', fRate: '此连接的请求过多，请稍后再试。', fErr: '暂时无法保存，请一分钟后再试。', fOff: '邮件提醒暂未开放，请先使用订阅源。' },
    ar: { cAdd: 'قارن', cIn: 'ضمن المقارنة', cTray: 'قارن ({n})', cFull: 'المقارنة ممتلئة (أربعة). أزل واحدًا أولًا.', cClear: 'امسح المقارنة',
      fH: 'تابع {m}', fP: 'تصلك رسالة عندما نضيف مشروعًا جديدًا في {m}. رسالة واحدة يوميًا على الأكثر، وفي كل رسالة رابط للإيقاف.', fE: 'بريدك الإلكتروني', fB: 'تابع {m}', fN: 'نرسل أولًا رابط تأكيد. يُستخدم عنوانك لهذه التنبيهات فقط.', fW: 'كل التغييرات أسبوعًا بأسبوع', fA: 'خلاصة Atom', fOk: 'أوشكنا: افتح رابط التأكيد الذي أرسلناه للتو إلى {e}.', fBad: 'أدخل بريدًا إلكترونيًا صالحًا.', fRate: 'طلبات كثيرة من هذا الاتصال. حاول لاحقًا.', fErr: 'تعذّر الحفظ الآن. حاول بعد دقيقة.', fOff: 'تنبيهات البريد غير متاحة الآن. استخدم الخلاصة حاليًا.' },
    ms: { cAdd: 'Bandingkan', cIn: 'Dalam perbandingan', cTray: 'Bandingkan ({n})', cFull: 'Perbandingan sudah penuh (empat). Buang satu dahulu.', cClear: 'Kosongkan perbandingan' }
  };
  var L = T[lang] || T.en; for (var k0 in T.en) if (!L[k0]) L[k0] = T.en[k0];
  function el(t, a, h) { var e = D.createElement(t); if (a) for (var k in a) { if (k === 'cls') e.className = a[k]; else e.setAttribute(k, a[k]); } if (h != null) e.textContent = h; return e; }
  function safe(f) { try { f(); } catch (e) { } }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function toast(m) { var b = D.querySelector('.kp-toast'); if (!b) { b = el('div', { cls: 'kp-toast', role: 'status', 'aria-live': 'polite' }); D.body.appendChild(b); } b.textContent = m; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('on'); }, 2200); }

  /* 1 "Compare" on every register record (1), up to four kept in this browser (2), a tray that follows you between pages (3),
     one tap to clear it (4), the comparison page keeps the tray in step with its address (5), a clear message when it is full (6) */
  safe(function () {
    var KEY = 'kp-cmp', list = (store(KEY) || []).filter(function (x) { return x && /^[a-z0-9-]{1,90}$/.test(x.s); }).slice(0, 4);
    var onCmp = /^\/compare\/registers\/$/.test(location.pathname), tray = null;
    function href() { return '/compare/registers/?p=' + list.map(function (x) { return x.s; }).join(','); }
    function paint() { if (onCmp) return; if (!list.length) { if (tray) { tray.remove(); tray = null; } return; }
      if (!tray) { tray = el('div', { cls: 'kp-tray', role: 'region', 'aria-label': L.cAdd }); var a = el('a', { href: '#' }), x = el('button', { type: 'button', 'aria-label': L.cClear, title: L.cClear }, '×'); x.addEventListener('click', function () { list = []; store(KEY, list); paint(); sync(); }); tray.appendChild(a); tray.appendChild(x); D.body.appendChild(tray); }
      var a2 = tray.querySelector('a'); a2.href = href(); a2.textContent = L.cTray.replace('{n}', list.length); }
    var btn = null, slug = null;
    function sync() { if (!btn) return; var inL = list.some(function (x) { return x.s === slug; }); btn.setAttribute('aria-pressed', String(inL)); btn.textContent = inL ? L.cIn : L.cAdd; }
    if (onCmp) { var cur = []; [].forEach.call(main.querySelectorAll('table.kcmp thead th a:first-child'), function (a) { var m = /\/projects\/([a-z0-9-]+)\/$/.exec(a.getAttribute('href') || ''); if (m) cur.push({ s: m[1], n: a.textContent.trim().slice(0, 80) }); }); if (/[?&]p=/.test(location.search) || cur.length) store(KEY, cur); return; }
    var m = /^\/(?:ms\/)?projects\/([a-z0-9-]{1,90})\/$/.exec(location.pathname), art = main.querySelector('article.kprj-rg');
    if (m && art && !/^(?:registry|florida-condos|new-york-buildings|sydney-strata)(?:-|$)/.test(m[1])) {
      slug = m[1]; var h1 = main.querySelector('h1'), acts = main.querySelector('.kp-acts'); if (!acts && h1) { acts = el('div', { cls: 'kp-acts' }); h1.after(acts); }
      if (acts) { btn = el('button', { type: 'button', cls: 'kp-tbtn kp-cmpb', 'aria-pressed': 'false' }, L.cAdd);
        btn.addEventListener('click', function () { var i = -1; list.forEach(function (x, j) { if (x.s === slug) i = j; });
          if (i > -1) list.splice(i, 1); else { if (list.length >= 4) { toast(L.cFull); return; } list.push({ s: slug, n: h1 ? h1.textContent.replace(/#$/, '').trim().slice(0, 80) : slug }); }
          store(KEY, list); sync(); paint(); });
        acts.insertBefore(btn, acts.firstChild); sync(); }
    }
    paint();
  });

  /* 7 "Follow this market": one field on every market page (7) that saves a standard search alert for that place through the alerts
     service the site already runs, with its double opt-in (8); the weekly change page and its feed next to it (9); messages in the page
     language (10); a clear note when the service is closed (11); nothing is sent until the visitor presses the button (12) */
  safe(function () {
    var m = /^\/(?:(es|de|fr|nl|ru|zh|ar)\/)?m\/([a-z0-9-]{2,60})\/$/.exec(location.pathname); if (!m || D.querySelector('.kfollow')) return;
    var slug = m[2], hero = main.querySelector('section'); if (!hero) return;
    var crumb = D.getElementById('mk-crumb'), bdi = main.querySelector('h1 bdi');
    var shown = (crumb ? crumb.textContent.replace(/^[\s\/]+/, '').trim() : '') || (bdi ? bdi.textContent.trim() : '') || slug.replace(/-/g, ' ').replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); });
    var FIX = { medellin: 'Medellín', merida: 'Mérida' }, places = [slug.replace(/-/g, ' ')]; if (FIX[slug]) places.push(FIX[slug]); if (crumb && places.indexOf(shown) < 0) places.push(shown);
    var wk = main.querySelector('a[href*="/weekly/' + slug + '/"]');
    var sec = el('section', { cls: 'wrap kfollow', 'aria-labelledby': 'kf-h' }), box = el('div', { cls: 'kfollow-in' });
    var h = el('h2', { id: 'kf-h' }, L.fH.replace('{m}', shown)), p = el('p', null, L.fP.replace('{m}', shown));
    var f = el('form', { novalidate: '' }), lab = el('label', { cls: 'k-vh', 'for': 'kf-e' }, L.fE), inp = el('input', { id: 'kf-e', type: 'email', name: 'email', autocomplete: 'email', placeholder: L.fE, required: '' }), b = el('button', { type: 'submit', cls: 'btn btn-hi' }, L.fB.replace('{m}', shown));
    var out = el('p', { cls: 'kf-out', role: 'status', 'aria-live': 'polite' }), note = el('p', { cls: 'k-small' }, L.fN + ' ');
    if (wk) { var a1 = el('a', { href: '/weekly/' + slug + '/' }, L.fW), a2 = el('a', { href: '/weekly/' + slug + '/feed.atom' }, L.fA); note.appendChild(a1); note.appendChild(D.createTextNode(' · ')); note.appendChild(a2); }
    f.appendChild(lab); f.appendChild(inp); f.appendChild(b); box.appendChild(h); box.appendChild(p); box.appendChild(f); box.appendChild(out); box.appendChild(note); sec.appendChild(box); hero.after(sec);
    function say(t, c) { out.textContent = t; out.className = 'kf-out' + (c ? ' ' + c : ''); }
    f.addEventListener('submit', function (e) { e.preventDefault(); var em = inp.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) { say(L.fBad, 'bad'); inp.focus(); return; }
      b.disabled = true; b.setAttribute('aria-busy', 'true'); say('');
      fetch('/api/x/y/alerts/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: em, text: 'New projects in ' + (FIX[slug] || places[0].replace(/\b[a-z]/g, function (c) { return c.toUpperCase(); })), filter: { places: places } }) })
        .then(function (r) { return r.json().catch(function () { return { error: 'http' }; }).then(function (j) { j._s = r.status; return j; }); })
        .then(function (j) { if (j.ok) { say(L.fOk.replace('{e}', em), 'ok'); f.hidden = true; } else say(j._s === 429 || j.error === 'rate' ? L.fRate : j.error === 'email' ? L.fBad : j._s === 503 ? L.fOff : L.fErr, 'bad'); })
        .catch(function () { say(L.fErr, 'bad'); }).then(function () { b.disabled = false; b.removeAttribute('aria-busy'); });
    });
  });

  /* 14 (p62) register pages: a "buying here?" box with the check request and alerts for the market */
  safe(function () {
    var art = main.querySelector('article.kprj-rg'); if (!art || D.querySelector('.kbuy')) return;
    var m = /\/projects\/([a-z0-9-]{1,90})\/$/.exec(location.pathname); if (!m) return; var slug = m[1];
    var ms = lang === 'ms', reg = /-fl$/.test(slug) ? 'fl' : /-ny$/.test(slug) ? 'ny' : /-nsw$/.test(slug) ? 'au' : 'rg';
    var MK = { rg: ['Malaysia', ['Malaysia']], fl: ['Florida', ['Miami', 'Fort Lauderdale', 'Orlando', 'Jacksonville']], ny: ['New York', ['New York']], au: ['Sydney', ['Sydney']] }[reg];
    var S = ms ? { h: 'Mahu membeli di sini?', p: 'Sebelum membayar deposit, minta seseorang di pihak anda menyemak dokumen dengan daftar rasmi: ejen tempatan, perjanjian jual beli dibaca dengan rekod daftar, dan laporan bertulis sebelum anda membayar.', b: 'Minta semakan sebelum membeli', s: 'Lihat contoh laporan', fh: 'Projek baharu di {m}', fp: 'E-mel apabila Kolaboro menambah projek baharu di {m}. Paling banyak satu e-mel sehari, setiap satu dengan pautan berhenti.', fe: 'E-mel anda', fb: 'Hantar kepada saya', ok: 'Hampir siap: kami menghantar pautan pengesahan ke {e}.', bad: 'Masukkan alamat e-mel yang sah.', err: 'Tidak dapat disimpan sekarang. Cuba lagi sebentar lagi.' }
      : { h: 'Thinking of buying here?', p: 'Before you pay a deposit, have someone on your side check the documents against the register: a local agent, the contract read against what the register holds, and a written report before you pay.', b: 'Request a pre-purchase check', s: 'See a sample report', fh: 'New projects in {m}', fp: 'Get an email when Kolaboro adds a new project in {m}. At most one email a day, each with a link to stop.', fe: 'Your email', fb: 'Email me', ok: 'Almost done: we sent a confirmation link to {e}.', bad: 'Add a valid email address.', err: 'Could not save right now. Try again in a minute.' };
    var box = el('aside', { cls: 'kbuy', 'aria-labelledby': 'kbuy-h' });
    box.appendChild(el('h2', { id: 'kbuy-h' }, S.h)); box.appendChild(el('p', null, S.p));
    var row = el('p', { cls: 'kbuy-r' }), a1 = el('a', { cls: 'btn btn-hi', href: '/book/?p=' + slug + '&s=check#kreq', 'data-ev': 'reg_buy_check' }, S.b), a2 = el('a', { cls: 'btn btn-line', href: '/report/sample/' }, S.s);
    row.appendChild(a1); row.appendChild(D.createTextNode(' ')); row.appendChild(a2); box.appendChild(row);
    a1.addEventListener('click', function () { try { if (W.kbEvent) W.kbEvent('reg_buy_check', slug); } catch (e) { } });
    var f = el('form', { cls: 'kbuy-f', novalidate: '' }), fl = el('p', { cls: 'kbuy-fh' }); fl.appendChild(el('strong', null, S.fh.replace('{m}', MK[0]))); fl.appendChild(D.createTextNode(' ' + S.fp.replace('{m}', MK[0])));
    var lab = el('label', { cls: 'k-vh', 'for': 'kbuy-e' }, S.fe), inp = el('input', { id: 'kbuy-e', type: 'email', autocomplete: 'email', placeholder: S.fe, required: '' }), sb = el('button', { type: 'submit', cls: 'btn btn-line' }, S.fb), out = el('p', { cls: 'kf-out', role: 'status', 'aria-live': 'polite' });
    var wr = el('div', { cls: 'kbuy-in' }); wr.appendChild(lab); wr.appendChild(inp); wr.appendChild(sb);
    f.appendChild(fl); f.appendChild(wr); box.appendChild(f); box.appendChild(out);
    f.addEventListener('submit', function (e) { e.preventDefault(); var em = inp.value.trim();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(em)) { out.textContent = S.bad; out.className = 'kf-out bad'; inp.focus(); return; }
      sb.disabled = true; sb.setAttribute('aria-busy', 'true');
      fetch('/api/x/y/alerts/save', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: em, text: 'New projects in ' + MK[0], filter: { places: MK[1] } }) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) { if (j && j.ok) { out.textContent = S.ok.replace('{e}', em); out.className = 'kf-out ok'; f.hidden = true; try { if (W.kbEvent) W.kbEvent('reg_follow', reg); } catch (e2) { } } else { out.textContent = j && j.error === 'email' ? S.bad : S.err; out.className = 'kf-out bad'; } })
        .catch(function () { out.textContent = S.err; out.className = 'kf-out bad'; }).then(function () { sb.disabled = false; sb.removeAttribute('aria-busy'); });
    });
    var hs = [].slice.call(art.querySelectorAll('h2')), at = hs.filter(function (h) { return /reviews|ulasan/i.test(h.textContent); })[0] || hs[hs.length - 1];
    var anchor = at ? (at.closest('section') && art.contains(at.closest('section')) && at.closest('section') !== art ? at.closest('section') : at) : null;
    if (anchor) anchor.parentNode.insertBefore(box, anchor); else art.appendChild(box);
  });

  /* 13 the map page loads its register layer only there */
  safe(function () { if (!D.querySelector('.kmp .kmp-m')) return; var s = el('script', { src: '/k/p61-map.js?v=1' }); s.defer = true; D.head.appendChild(s); });

  H.classList.add('kp61');
})();
