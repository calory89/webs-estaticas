/* LeadPool Club: unsubscribe (/u/), "I'm interested" (/i/) and short survey (/s/) pages for leads. 5-dec-2026.
   The link carries ?t=<delivery token>&z=<zone>. Nothing personal is shown on the page. */
(function () {
  var FN = 'https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/lp-signal';
  var P = new URLSearchParams(location.search), T = (P.get('t') || '').toLowerCase(), Z = (P.get('z') || '').toLowerCase();
  var MODE = document.body.getAttribute('data-mode');
  var ZN = { sumba: 'Sumba', lombok: 'Lombok', bali: 'Bali', gili: 'Gili', phuket: 'Phuket', karimunjawa: 'Karimunjawa', flores: 'Flores', indonesia: 'Indonesia', thailand: 'Thailand', europe: 'Europe' };
  var L = {
    en: { u1: 'Unsubscribe', u2: 'You will not get more emails about {z} from the LeadPool Club network.', u3: 'Unsubscribe from {z}', u4: 'Unsubscribe from everything',
          u5: 'Done. You will not get more emails about {z}.', u6: 'Done. You have been removed from every company in the network.',
          i1: 'Thanks for your interest', i2: 'We have told the project. They will contact you soon by email.', i3: 'Help us send you only what fits (30 seconds):', i4: 'Answer 3 questions',
          s1: 'What are you looking for?', s2: 'Where would you buy?', s3: 'Your budget (EUR)', s4: 'When would you like to buy?', s5: 'Send', s6: 'Thank you. From now on you will only get projects that fit.',
          w: { now: 'Now', '3m': 'In 3 months', '6m': 'In 6 months', '12m': 'Within a year', later: 'Just looking' }, bad: 'This link is not valid or has expired.', err: 'Something went wrong. Please try again.', priv: 'Privacy and data policy' },
    es: { u1: 'Darse de baja', u2: 'No recibirás más emails sobre {z} de la red LeadPool Club.', u3: 'Darme de baja de {z}', u4: 'Darme de baja de todo',
          u5: 'Hecho. No recibirás más emails sobre {z}.', u6: 'Hecho. Te hemos quitado de todas las empresas de la red.',
          i1: 'Gracias por tu interés', i2: 'Se lo hemos dicho al proyecto. Te escribirán pronto por email.', i3: 'Ayúdanos a enviarte solo lo que encaja (30 segundos):', i4: 'Responder 3 preguntas',
          s1: '¿Qué buscas?', s2: '¿Dónde comprarías?', s3: 'Tu presupuesto (EUR)', s4: '¿Cuándo te gustaría comprar?', s5: 'Enviar', s6: 'Gracias. A partir de ahora solo recibirás proyectos que encajen.',
          w: { now: 'Ya', '3m': 'En 3 meses', '6m': 'En 6 meses', '12m': 'En un año', later: 'Solo mirando' }, bad: 'Este enlace no es válido o ha caducado.', err: 'Algo ha fallado. Inténtalo de nuevo.', priv: 'Privacidad y datos' },
    nl: { u1: 'Afmelden', u2: 'Je krijgt geen e-mails meer over {z} van het LeadPool Club-netwerk.', u3: 'Afmelden voor {z}', u4: 'Afmelden voor alles',
          u5: 'Klaar. Je krijgt geen e-mails meer over {z}.', u6: 'Klaar. Je bent bij alle bedrijven in het netwerk verwijderd.',
          i1: 'Bedankt voor je interesse', i2: 'We hebben het project ingelicht. Ze nemen snel per e-mail contact op.', i3: 'Help ons je alleen te sturen wat past (30 seconden):', i4: 'Beantwoord 3 vragen',
          s1: 'Wat zoek je?', s2: 'Waar zou je kopen?', s3: 'Je budget (EUR)', s4: 'Wanneer wil je kopen?', s5: 'Versturen', s6: 'Dank je. Vanaf nu krijg je alleen projecten die passen.',
          w: { now: 'Nu', '3m': 'Over 3 maanden', '6m': 'Over 6 maanden', '12m': 'Binnen een jaar', later: 'Alleen kijken' }, bad: 'Deze link is niet geldig of verlopen.', err: 'Er ging iets mis. Probeer het opnieuw.', priv: 'Privacy en gegevens' },
    de: { u1: 'Abmelden', u2: 'Du bekommst keine E-Mails mehr zu {z} aus dem LeadPool-Club-Netzwerk.', u3: 'Von {z} abmelden', u4: 'Von allem abmelden',
          u5: 'Erledigt. Du bekommst keine E-Mails mehr zu {z}.', u6: 'Erledigt. Du wurdest bei allen Firmen im Netzwerk entfernt.',
          i1: 'Danke für dein Interesse', i2: 'Wir haben das Projekt informiert. Es meldet sich bald per E-Mail.', i3: 'Hilf uns, dir nur Passendes zu schicken (30 Sekunden):', i4: '3 Fragen beantworten',
          s1: 'Was suchst du?', s2: 'Wo würdest du kaufen?', s3: 'Dein Budget (EUR)', s4: 'Wann möchtest du kaufen?', s5: 'Senden', s6: 'Danke. Ab jetzt bekommst du nur passende Projekte.',
          w: { now: 'Jetzt', '3m': 'In 3 Monaten', '6m': 'In 6 Monaten', '12m': 'Innerhalb eines Jahres', later: 'Nur schauen' }, bad: 'Dieser Link ist ungültig oder abgelaufen.', err: 'Etwas ist schiefgelaufen. Bitte erneut versuchen.', priv: 'Datenschutz' },
    fr: { u1: 'Se désinscrire', u2: 'Vous ne recevrez plus d’e-mails sur {z} du réseau LeadPool Club.', u3: 'Me désinscrire de {z}', u4: 'Me désinscrire de tout',
          u5: 'C’est fait. Vous ne recevrez plus d’e-mails sur {z}.', u6: 'C’est fait. Vous avez été retiré de toutes les entreprises du réseau.',
          i1: 'Merci de votre intérêt', i2: 'Nous avons prévenu le projet. Il vous écrira bientôt par e-mail.', i3: 'Aidez-nous à vous envoyer seulement ce qui vous convient (30 secondes) :', i4: 'Répondre à 3 questions',
          s1: 'Que cherchez-vous ?', s2: 'Où achèteriez-vous ?', s3: 'Votre budget (EUR)', s4: 'Quand aimeriez-vous acheter ?', s5: 'Envoyer', s6: 'Merci. Désormais vous ne recevrez que des projets adaptés.',
          w: { now: 'Maintenant', '3m': 'Dans 3 mois', '6m': 'Dans 6 mois', '12m': 'D’ici un an', later: 'Je regarde' }, bad: 'Ce lien n’est pas valide ou a expiré.', err: 'Une erreur est survenue. Réessayez.', priv: 'Confidentialité' },
    pt: { u1: 'Cancelar subscrição', u2: 'Não vais receber mais emails sobre {z} da rede LeadPool Club.', u3: 'Cancelar {z}', u4: 'Cancelar tudo',
          u5: 'Feito. Não vais receber mais emails sobre {z}.', u6: 'Feito. Foste removido de todas as empresas da rede.',
          i1: 'Obrigado pelo teu interesse', i2: 'Avisámos o projeto. Vão contactar-te em breve por email.', i3: 'Ajuda-nos a enviar-te só o que encaixa (30 segundos):', i4: 'Responder a 3 perguntas',
          s1: 'O que procuras?', s2: 'Onde comprarias?', s3: 'O teu orçamento (EUR)', s4: 'Quando gostarias de comprar?', s5: 'Enviar', s6: 'Obrigado. A partir de agora só vais receber projetos que encaixem.',
          w: { now: 'Já', '3m': 'Em 3 meses', '6m': 'Em 6 meses', '12m': 'Dentro de um ano', later: 'Só a ver' }, bad: 'Este link não é válido ou expirou.', err: 'Algo correu mal. Tenta de novo.', priv: 'Privacidade' }
  };
  var lang = (navigator.language || 'en').slice(0, 2), t = L[lang] || L.en;
  var $ = function (s) { return document.querySelector(s); };
  var box = $('#box');
  function zl(z) { return ZN[z] || (z ? z.charAt(0).toUpperCase() + z.slice(1) : 'Indonesia'); }
  function post(b) { return fetch(FN, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then(function (r) { return r.json(); }).catch(function () { return { ok: false }; }); }
  function render(info) {
    if (info && info.lang && L[info.lang]) { t = L[info.lang]; lang = info.lang; }
    document.documentElement.lang = lang;
    var zone = Z || (info && info.zones && info.zones[0]) || 'indonesia';
    var zs = (info && info.zones) || [zone];
    $('#priv').textContent = t.priv;
    if (!info || !info.ok) { box.innerHTML = '<h1>LeadPool Club</h1><p class="errmsg">' + t.bad + '</p>'; return; } // tanda 131: the page keeps a main heading
    if (MODE === 'u') {
      box.innerHTML = '<h1>' + t.u1 + '</h1><p>' + t.u2.replace('{z}', zl(zone)) + '</p><div class="row"><button class="btn acc" id="b1">' + t.u3.replace('{z}', zl(zone)) + '</button><button class="btn" id="b2">' + t.u4 + '</button></div><p id="m" class="mut" style="margin-top:14px"></p>';
      $('#b1').onclick = function () { go('unsub', zone, t.u5.replace('{z}', zl(zone))); };
      $('#b2').onclick = function () { go('unsub_all', null, t.u6); };
    } else if (MODE === 'i') {
      box.innerHTML = '<h1>' + t.i1 + '</h1><p>' + t.i2 + '</p><p class="mut">' + t.i3 + '</p><a class="btn blue" href="/s/?t=' + T + (Z ? '&z=' + Z : '') + '">' + t.i4 + '</a>';
      post({ a: 'interest', t: T, z: Z || null });
    } else {
      var all = ['sumba', 'lombok', 'bali', 'gili', 'flores', 'karimunjawa', 'phuket'];
      var pick = {}; zs.forEach(function (z) { if (all.indexOf(z) >= 0) pick[z] = 1; });
      box.innerHTML = '<h1>' + t.s1 + '</h1><label class="f">' + t.s2 + '</label><div class="chips" id="zc">' +
        all.map(function (z) { return '<span class="chip' + (pick[z] ? ' on' : '') + '" data-z="' + z + '">' + zl(z) + '</span>'; }).join('') +
        '</div><label class="f" for="bud">' + t.s3 + '</label><select id="bud"><option value="">-</option><option value="60000">&lt; 100.000</option><option value="150000">100.000 - 200.000</option><option value="300000">200.000 - 400.000</option><option value="600000">400.000 - 800.000</option><option value="1000000">&gt; 800.000</option></select>' +
        '<label class="f">' + t.s4 + '</label><div class="chips" id="wc">' + Object.keys(t.w).map(function (k) { return '<span class="chip" data-w="' + k + '">' + t.w[k] + '</span>'; }).join('') + '</div>' +
        '<button class="btn acc" id="send">' + t.s5 + '</button><p id="m" style="margin-top:14px"></p>';
      var when = null;
      $('#zc').onclick = function (e) { var c = e.target.closest('.chip'); if (!c) return; c.classList.toggle('on'); };
      $('#wc').onclick = function (e) { var c = e.target.closest('.chip'); if (!c) return; [].forEach.call(document.querySelectorAll('#wc .chip'), function (x) { x.classList.remove('on'); }); c.classList.add('on'); when = c.getAttribute('data-w'); };
      $('#send').onclick = function () {
        var zones = [].map.call(document.querySelectorAll('#zc .chip.on'), function (c) { return c.getAttribute('data-z'); });
        $('#send').disabled = true;
        post({ a: 'survey', t: T, zones: zones, budget: Number($('#bud').value) || null, when: when }).then(function (r) {
          if (r && r.ok) box.innerHTML = '<h1>✓</h1><p class="okmsg">' + t.s6 + '</p>'; else { $('#send').disabled = false; $('#m').innerHTML = '<span class="errmsg">' + t.err + '</span>'; }
        });
      };
    }
  }
  function go(a, z, okText) {
    [].forEach.call(document.querySelectorAll('button'), function (b) { b.disabled = true; });
    post({ a: a, t: T, z: z }).then(function (r) { $('#m').innerHTML = r && r.ok ? '<span class="okmsg">' + okText + '</span>' : '<span class="errmsg">' + t.err + '</span>'; });
  }
  if (!/^[a-f0-9]{24}$/.test(T)) { render(null); return; }
  fetch(FN + '?a=info&t=' + T).then(function (r) { return r.json(); }).then(render).catch(function () { render(null); });
})();
