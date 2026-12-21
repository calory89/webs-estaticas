/* LeadPool Club brand mark (4-dec-2026): swaps the header/footer logo icon for the new mark. */
(function(){var S='<svg class="lpmark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#0b6bd3"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lpg)"/><path d="M6.5 17c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.2 0" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M6.5 23c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.2 0 3.6-1.8 4.6-.6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.8" stroke-linecap="round"/><circle cx="23.8" cy="9.6" r="3.4" fill="#ff7a2e"/></svg>',n=0;
function fix(){document.querySelectorAll('span.bg-gradient-to-br.from-sky-500').forEach(function(s){if(s.getAttribute('data-lpb'))return;s.setAttribute('data-lpb','1');n++;var id='lpgb'+n;s.style.background='none';s.style.boxShadow='none';
 s.innerHTML=S.replace('class="lpmark"','class="lpmark" style="width:100%;height:100%"').replace('id="lpg"','id="'+id+'"').replace('url(#lpg)','url(#'+id+')')})}
fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});})();
/* 4-dec-2026: the hero buyer cards are examples, so their badge says "Example" (not "Live") */
(function(){var W={en:'Example',es:'Ejemplo',pt:'Exemplo',fr:'Exemple',de:'Beispiel'};
function fix(){var l=(document.documentElement.lang||'en').slice(0,2);document.querySelectorAll('span.text-emerald-300').forEach(function(s){if(s.getAttribute('data-lpreal'))return;var t=s.lastChild;if(t&&t.nodeType===3&&/^\s*Live\s*$/.test(t.nodeValue)){t.nodeValue=W[l]||W.en;s.setAttribute('data-lpx','1')}else if(s.getAttribute('data-lpx')&&t&&t.nodeType===3&&t.nodeValue!==(W[l]||W.en)){t.nodeValue=W[l]||W.en}})}
fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true,characterData:true});})();
/* 5-dec-2026: inside the dashboard, quick links to the new panels (My leads for companies, Admin console for admins) */
(function(){/* tanda 138: admin emails are no longer written in public code; only their SHA-256 hashes (the real check is lp_is_admin in the database) */ var ADMH=['cc2bec81bb77c6dae2ea7a981102ab4663cc434cdd99a639a312a70a707e88b2','3420ae92f4ea162a7a5dc50d52076b7862d569a007dbe4d70bc4296d1482a029','0bd04fb5a99e48422bf8728a89e91836f62709c2b515a828d2364fd0300842d6'],ISADM=false,LASTE=null; function chk(e){if(e===LASTE)return;LASTE=e;ISADM=false;if(!e||!window.crypto||!crypto.subtle)return;crypto.subtle.digest('SHA-256',new TextEncoder().encode(e)).then(function(b){var h=Array.prototype.map.call(new Uint8Array(b),function(x){return ('0'+x.toString(16)).slice(-2)}).join('');ISADM=ADMH.indexOf(h)>=0;var q=document.getElementById('lp-qbar');if(q&&ISADM&&!q.querySelector('a[href="/ops/"]'))q.remove()}).catch(function(){})}
function email(){try{var v=JSON.parse(localStorage.getItem('sb-gmdalfsvtfhzepyrdmjj-auth-token')||'null');return ((v&&v.user&&v.user.email)||'').toLowerCase()}catch(e){return ''}}
function bar(){chk(email());var on=/^\/dashboard/.test(location.pathname),b=document.getElementById('lp-qbar');
 if(!on){if(b)b.remove();return}
 if(b)return;var es=(document.documentElement.lang||'en').slice(0,2)==='es';
 b=document.createElement('div');b.id='lp-qbar';
 b.setAttribute('style','position:fixed;right:16px;bottom:16px;z-index:60;display:flex;gap:8px;font:600 13px Inter,system-ui,sans-serif');
 var s='background:#fff;color:#0f1f3a;border:1px solid #e3e9f2;border-radius:999px;padding:9px 14px;text-decoration:none;box-shadow:0 4px 14px rgba(15,31,58,.12)';
 b.innerHTML='<a href="/my-leads/" style="'+s+'">'+(es?'Mis tandas de leads':'My lead batches')+'</a>'+(ISADM?'<a href="/ops/" style="'+s+';background:#0f1f3a;color:#fff;border-color:#0f1f3a">Admin console</a>':'');
 document.body.appendChild(b)}
bar();setInterval(bar,1500);})();

/* 5-dec-2026: honest hero. Headline says what the network really has, and the hero card shows live buyer counts per zone (no examples). */
(function(){
var H={en:'Buyers for your project in Indonesia, free until one buys.',es:'Compradores para tu proyecto en Indonesia, gratis hasta que uno compre.',pt:'Compradores para o teu projeto na Indonésia, grátis até um comprar.',fr:'Des acheteurs pour votre projet en Indonésie, gratuits jusqu’à la vente.',de:'Käufer für dein Projekt in Indonesien, kostenlos bis einer kauft.'};
var C={en:['Buyers in the network now','buyers','Live'],es:['Compradores en la red ahora','compradores','En directo'],pt:['Compradores na rede agora','compradores','Ao vivo'],fr:['Acheteurs dans le réseau','acheteurs','En direct'],de:['Käufer im Netzwerk','Käufer','Live']};
var ZN={sumba:'Sumba',indonesia:'Indonesia',lombok:'Lombok',bali:'Bali',gili:'Gili',flores:'Flores',karimunjawa:'Karimunjawa',europe:'Europe'};
var data=null,TOT=null,ALL={en:'Total',es:'Total',pt:'Total',fr:'Total',de:'Gesamt'};
function lang(){var l=(document.documentElement.lang||'en').slice(0,2);return H[l]?l:'en'}
function load(){fetch('https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/lp_zone_stats',{method:'POST',headers:{apikey:'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz','content-type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(j){data=j&&j.zones;return fetch('https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/lp_pool_stats',{method:'POST',headers:{apikey:'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz','content-type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(p){TOT=p&&p.total;apply()})}).catch(function(){})}
function set(el,txt){if(el&&el.textContent!==txt)el.textContent=txt}
function apply(){
 if(location.pathname!=='/'&&!/^\/(es|pt|fr|de)\/?$/.test(location.pathname))return;
 var l=lang(),h=document.querySelector('main h1, h1');
 if(h&&h.textContent!==H[l])h.textContent=H[l];
 var live=document.querySelector('span.text-emerald-300');if(!live||!data)return;
 var card=live.parentElement&&live.parentElement.parentElement;if(!card)return;
 var title=card.querySelector('p');set(title,C[l][0]);
 var t=live.lastChild;if(t&&t.nodeType===3&&t.nodeValue!==C[l][2])t.nodeValue=C[l][2];live.removeAttribute('data-lpx');live.setAttribute('data-lpreal','1');
 var zs=Object.keys(data).sort(function(a,b){return data[b]-data[a]}).slice(0,3);
 var rows=[].filter.call(card.querySelectorAll('p'),function(p){return p!==title&&p.parentElement&&p.parentElement.querySelector('span,div')&&/·/.test(p.textContent+'·')}).slice(0,3);
 rows.forEach(function(p,i){var z=zs[i];if(!z){if(TOT){set(p,ALL[l]+' · '+Number(TOT).toLocaleString(l==='en'?'en-US':l)+' '+C[l][1]);var i2=p.previousElementSibling;if(i2&&i2.childElementCount===0)set(i2,'∑')}return}set(p,(ZN[z]||z)+' · '+Number(data[z]).toLocaleString(l==='en'?'en-US':l)+' '+C[l][1]);
   var ini=p.previousElementSibling||p.parentElement.querySelector('span,div');if(ini&&ini.childElementCount===0)set(ini,(ZN[z]||z).slice(0,2).toUpperCase())});
}
load();new MutationObserver(function(){apply()}).observe(document.documentElement,{childList:true,subtree:true});})();
/* 6-dec-2026: translate the English footer and contact page, honest buyer number, page title per language, zones block on the home page */
(function(){
var D={
 es:{'Contact Us':'Contacto','Help & FAQ':'Ayuda y preguntas','Terms & Conditions':'Términos y condiciones','Privacy Policy':'Política de privacidad','About Us':'Sobre nosotros','Network agreement':'Acuerdo de la red','Contact':'Contacto','Company':'Empresa','Legal':'Legal',
  "Have any questions? We're here to help. Contact us and we'll get back to you as soon as possible.":'¿Tienes dudas? Escríbenos y te respondemos lo antes posible.','Send us a Message':'Envíanos un mensaje','Full Name':'Nombre completo','Phone Number':'Teléfono','Message':'Mensaje','Send Message':'Enviar mensaje','All rights reserved.':'Todos los derechos reservados.'},
 pt:{'Contact Us':'Contacto','Help & FAQ':'Ajuda e perguntas','Terms & Conditions':'Termos e condições','Privacy Policy':'Política de privacidade','About Us':'Sobre nós','Network agreement':'Acordo da rede','Contact':'Contacto','Company':'Empresa','Legal':'Legal',
  "Have any questions? We're here to help. Contact us and we'll get back to you as soon as possible.":'Tens dúvidas? Escreve-nos e respondemos o mais rápido possível.','Send us a Message':'Envia-nos uma mensagem','Full Name':'Nome completo','Phone Number':'Telefone','Message':'Mensagem','Send Message':'Enviar mensagem','All rights reserved.':'Todos os direitos reservados.'},
 fr:{'Contact Us':'Contact','Help & FAQ':'Aide et FAQ','Terms & Conditions':'Conditions générales','Privacy Policy':'Politique de confidentialité','About Us':'À propos','Network agreement':'Accord du réseau','Contact':'Contact','Company':'Entreprise','Legal':'Mentions légales',
  "Have any questions? We're here to help. Contact us and we'll get back to you as soon as possible.":'Des questions ? Écrivez-nous et nous vous répondrons au plus vite.','Send us a Message':'Envoyez-nous un message','Full Name':'Nom complet','Phone Number':'Téléphone','Message':'Message','Send Message':'Envoyer','All rights reserved.':'Tous droits réservés.'},
 de:{'Contact Us':'Kontakt','Help & FAQ':'Hilfe und FAQ','Terms & Conditions':'AGB','Privacy Policy':'Datenschutz','About Us':'Über uns','Network agreement':'Netzwerkvertrag','Contact':'Kontakt','Company':'Unternehmen','Legal':'Rechtliches',
  "Have any questions? We're here to help. Contact us and we'll get back to you as soon as possible.":'Fragen? Schreib uns und wir antworten so schnell wie möglich.','Send us a Message':'Schreib uns eine Nachricht','Full Name':'Vollständiger Name','Phone Number':'Telefon','Message':'Nachricht','Send Message':'Nachricht senden','All rights reserved.':'Alle Rechte vorbehalten.'}};
var HON={en:[/hundreds of thousands of buyer leads/i,'over 150,000 buyers'],es:[/cientos de miles de leads compradores/i,'más de 150.000 compradores'],pt:[/centenas de milhares de leads (de )?compradores/i,'mais de 150.000 compradores'],fr:[/des centaines de milliers de leads (d'|d’)?acheteurs/i,'plus de 150 000 acheteurs'],de:[/Hunderttausende (von )?Käufer-?Leads/i,'über 150.000 Käufer']};
var TI={en:'LeadPool Club: buyers for your project in Indonesia, free until one buys',es:'LeadPool Club: compradores para tu proyecto en Indonesia, gratis hasta que uno compre',pt:'LeadPool Club: compradores para o teu projeto na Indonésia, grátis até um comprar',fr:'LeadPool Club : des acheteurs pour votre projet en Indonésie, gratuits jusqu’à la vente',de:'LeadPool Club: Käufer für dein Projekt in Indonesien, kostenlos bis einer kauft'};
var CT={es:'Contacto · LeadPool Club',pt:'Contacto · LeadPool Club',fr:'Contact · LeadPool Club',de:'Kontakt · LeadPool Club'};
var ZB={en:['Buyers by zone','See how many buyers fit your zone','All zones'],es:['Compradores por zona','Mira cuántos compradores encajan con tu zona','Todas las zonas'],pt:['Compradores por zona','Vê quantos compradores encaixam na tua zona','Todas as zonas'],fr:['Acheteurs par zone','Voyez combien d’acheteurs correspondent à votre zone','Toutes les zones'],de:['Käufer nach Zone','So viele Käufer passen zu deiner Zone','Alle Zonen']};
var ZS=[['sumba','Sumba'],['lombok','Lombok'],['bali','Bali'],['gili','Gili'],['flores','Flores'],['karimunjawa','Karimunjawa']];
function L(){var l=(document.documentElement.lang||'en').slice(0,2);return /^(en|es|pt|fr|de)$/.test(l)?l:'en'}
var busy=false;
function run(){if(busy)return;busy=true;try{
 var l=L(),d=D[l];
 if(d){var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null),n,todo=[];
  while(n=w.nextNode()){var t=n.nodeValue,k=t.trim();if(!k||k.length>140)continue;
   if(d[k])todo.push([n,t.replace(k,d[k])]);else if(k.indexOf('All rights reserved.')>=0)todo.push([n,t.replace('All rights reserved.',d['All rights reserved.'])]);}
  todo.forEach(function(x){if(x[0].nodeValue!==x[1])x[0].nodeValue=x[1]});
  [].forEach.call(document.querySelectorAll('input[placeholder],textarea[placeholder]'),function(i){var k=i.getAttribute('placeholder');if(d[k])i.setAttribute('placeholder',d[k])});}
 var h=HON[l];if(h){[].forEach.call(document.querySelectorAll('main p, section p, p'),function(p){if(p.childElementCount===0&&h[0].test(p.textContent)){var v=p.textContent.replace(h[0],h[1]);if(v!==p.textContent)p.textContent=v}})}
 var path=location.pathname;
 if(path==='/'&&document.title!==TI[l])document.title=TI[l];
 if(/^\/contact\/?$/.test(path)&&CT[l]&&document.title!==CT[l])document.title=CT[l];
 // footer: links to zones and blog
 var leg=[].filter.call(document.querySelectorAll('footer a'),function(a){return a.getAttribute('href')==='/demand'})[0];
 if(leg&&!document.getElementById('lp-f-zones')){var li=leg.closest('li');if(li){var z=li.cloneNode(true);z.id='lp-f-zones';var a=z.querySelector('a');a.setAttribute('href','/zones/');a.textContent=ZB[l][0];li.parentNode.insertBefore(z,li.nextSibling);
   var bl=li.cloneNode(true);bl.id='lp-f-blog';var b2=bl.querySelector('a');b2.setAttribute('href',l==='es'?'/es/blog/':'/blog/');b2.textContent='Blog';z.parentNode.insertBefore(bl,z.nextSibling);}}
 var fz=document.querySelector('#lp-f-zones a');if(fz&&fz.textContent!==ZB[l][0])fz.textContent=ZB[l][0];
 // home: zones block after the live countries section
 if(path==='/'){var hs=[].filter.call(document.querySelectorAll('h2'),function(x){return /^\s*[\d.,\s ]{4,}\D/.test(x.textContent)});var sec=hs[0]&&(hs[0].closest('section')||hs[0].parentElement.parentElement);
  if(sec){var blk=document.getElementById('lp-zones');if(!blk){blk=document.createElement('section');blk.id='lp-zones';blk.setAttribute('style','padding:8px 16px 40px;text-align:center');sec.parentNode.insertBefore(blk,sec.nextSibling)}
   if(blk.getAttribute('data-l')!==l){blk.setAttribute('data-l',l);var c='display:inline-block;margin:5px;padding:10px 16px;border-radius:999px;border:1px solid #e3e9f2;background:#fff;color:#0f1f3a;font:600 14px Inter,system-ui,sans-serif;text-decoration:none;box-shadow:0 1px 2px rgba(15,31,58,.05)';
    blk.innerHTML='<h3 style="font:700 20px Inter,system-ui,sans-serif;color:#0f1f3a;margin:0 0 6px">'+ZB[l][0]+'</h3><p style="font:15px Inter,system-ui,sans-serif;color:#5b6b82;margin:0 0 12px">'+ZB[l][1]+'</p><div>'+ZS.map(function(z){return '<a style="'+c+'" href="/zones/'+z[0]+'/">'+z[1]+'</a>'}).join('')+'<a style="'+c+';background:#0f1f3a;color:#fff;border-color:#0f1f3a" href="/zones/">'+ZB[l][2]+' →</a></div>'}}}
}catch(e){}busy=false}
var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;run()},120)}).observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['lang']});
run();})();
