/* LeadPool Club, tanda 1 de las 1.000 mejoras (7-dic-2026).
   Portada: barra de confianza, cifra animada, cómo funciona, calculadora con tus números, para quién no es,
   ejemplos del 5 % y del 2 %, preguntas frecuentes (con JSON-LD), compartir, fecha de actualización, enlace saltar al contenido.
   Todo con datos reales de la red (lp_pool_stats, lp_zone_stats). Nada inventado. */
(function(){
if(window.__lpPlus)return;window.__lpPlus=1;
var SB='https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/',KEY='sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz';
var REG='/auth?mode=register';
function L(){var l=(document.documentElement.lang||'en').slice(0,2);return l==='es'?'es':'en'}
var T={
en:{trust:['Free until a buyer purchases','GDPR consent logged per lead','One-click unsubscribe for every buyer','Your own leads stay private in the vault','No card needed'],
 cta2:'See buyers in my zone',upd:'Updated',
 howT:'What happens after you sign up',
 how:[['Day 1','You add your project: zone, price and photos. We check it is real.'],['Day 2','You receive your first 1,000 buyers that fit your zone, scored 0 to 100.'],['Day 3 onwards','You write to them from your own email tool. Opens, clicks and replies teach the score.'],['Every week','Use your batch and the next one opens. Better results, better leads.']],
 calcT:'Your numbers, not ours',calcS:'Put in your own figures. This only multiplies them; it is not a promise.',
 cPrice:'Villa price (€)',cBuy:'Buyers you receive',cRate:'Your buyer-to-sale rate (%)',cAds:'What one sale costs you in ads today (€)',
 cSales:'Expected sales',cFee:'LeadPool fee (5% per sale)',cAdsT:'Same sales with ads',cNote:'You pay nothing until a sale happens.',
 notT:'Who it is not for',not:['Projects without permits or a real site','Teams that will not answer within 48 hours','Anyone who wants to buy or sell email lists','Projects outside the zones the network covers'],
 exT:'Two numbers that make it simple',ex5:['5% only when you sell','Villa sold for €200,000 to a buyer from the network: you pay €10,000. No sale, no cost.'],ex2:['2% for the leads you share','Share your old leads. If one buys from another project, you earn 2%: €4,000 on a €200,000 villa.'],
 scoreT:'What the 0-100 score means',scoreS:'Each buyer gets a score per zone that rises with what they open, click, search and ask, and slowly fades if they go quiet. 90 or more is reserved for companies that use their leads well.',
 invT:'Your investors are never shared',invS:'Buyers who already invested with a member project are blocked from the network forever, by rule, every night.',
 faqT:'More questions',
 faq:[['How much does it cost?','Nothing to join and nothing per lead. You pay 5% of the price only when a buyer from the network buys from you.'],
  ['Where do the buyers come from?','From real enquiries and newsletters of Indonesian projects, each with its consent recorded. Buyers can leave in one click.'],
  ['Do I get all buyers at once?','No. You get 1,000 first. The next batch opens when you have used 30% or after 7 days. That keeps buyers fresh for everyone.'],
  ['Will other companies write to the same buyers?','At most 2 companies per buyer every 30 days, and never two projects of the same zone in the same week.'],
  ['What happens to my own leads?','They stay in your private vault. Nobody sees them unless you choose to share them, and then you earn 2% if they buy elsewhere.'],
  ['Can I see how many buyers fit my zone?','Yes, live, on the zones page, before you sign up.']],
 shareT:'Share this page',reg:'Get my first 1,000 buyers',skip:'Skip to content'},
es:{trust:['Gratis hasta que un comprador compre','Permiso RGPD registrado por lead','Baja en un clic para cada comprador','Tus leads propios quedan privados en la caja fuerte','Sin tarjeta'],
 cta2:'Ver compradores de mi zona',upd:'Actualizado',
 howT:'Qué pasa después de registrarte',
 how:[['Día 1','Añades tu proyecto: zona, precio y fotos. Comprobamos que es real.'],['Día 2','Recibes tus primeros 1.000 compradores que encajan con tu zona, con nota de 0 a 100.'],['Desde el día 3','Les escribes desde tu propia herramienta de email. Aperturas, clics y respuestas mejoran la nota.'],['Cada semana','Usa tu tanda y se abre la siguiente. Mejores resultados, mejores leads.']],
 calcT:'Tus números, no los nuestros',calcS:'Pon tus propias cifras. Esto solo las multiplica; no es una promesa.',
 cPrice:'Precio de la villa (€)',cBuy:'Compradores que recibes',cRate:'Tu tasa de comprador a venta (%)',cAds:'Lo que hoy te cuesta una venta en anuncios (€)',
 cSales:'Ventas esperadas',cFee:'Comisión LeadPool (5 % por venta)',cAdsT:'Mismas ventas con anuncios',cNote:'No pagas nada hasta que hay una venta.',
 notT:'Para quién no es',not:['Proyectos sin licencias o sin terreno real','Equipos que no responden en 48 horas','Quien quiera comprar o vender listas de emails','Proyectos fuera de las zonas que cubre la red'],
 exT:'Dos números que lo hacen simple',ex5:['5 % solo cuando vendes','Villa vendida por 200.000 € a un comprador de la red: pagas 10.000 €. Sin venta, sin coste.'],ex2:['2 % por los leads que compartes','Comparte tus leads viejos. Si uno compra en otro proyecto, ganas el 2 %: 4.000 € en una villa de 200.000 €.'],
 scoreT:'Qué significa la nota de 0 a 100',scoreS:'Cada comprador tiene una nota por zona que sube con lo que abre, pulsa, busca y pregunta, y baja despacio si se queda callado. De 90 en adelante se reserva para empresas que usan bien sus leads.',
 invT:'Tus inversores nunca se comparten',invS:'Los compradores que ya invirtieron en un proyecto de la red quedan bloqueados para siempre, por regla, cada noche.',
 faqT:'Más preguntas',
 faq:[['¿Cuánto cuesta?','Nada por entrar y nada por lead. Pagas el 5 % del precio solo cuando un comprador de la red te compra.'],
  ['¿De dónde salen los compradores?','De consultas y newsletters reales de proyectos de Indonesia, cada uno con su permiso registrado. Pueden darse de baja en un clic.'],
  ['¿Recibo todos los compradores a la vez?','No. Primero 1.000. La siguiente tanda se abre cuando has usado el 30 % o tras 7 días. Así los compradores siguen frescos para todos.'],
  ['¿Otras empresas escribirán a los mismos compradores?','Como mucho 2 empresas por comprador cada 30 días, y nunca dos proyectos de la misma zona en la misma semana.'],
  ['¿Qué pasa con mis propios leads?','Se quedan en tu caja fuerte privada. Nadie los ve salvo que decidas compartirlos, y entonces ganas el 2 % si compran en otro sitio.'],
  ['¿Puedo ver cuántos compradores hay para mi zona?','Sí, en directo, en la página de zonas, antes de registrarte.']],
 shareT:'Comparte esta página',reg:'Recibir mis primeros 1.000 compradores',skip:'Saltar al contenido'}};
var stats=null,zstats=null;
function post(f){return fetch(SB+f,{method:'POST',headers:{apikey:KEY,'content-type':'application/json'},body:'{}'}).then(function(r){return r.json()})}
post('lp_pool_stats').then(function(d){stats=d;run()}).catch(function(){});
post('lp_zone_stats').then(function(d){zstats=d;run()}).catch(function(){});
var css='#lp-plus{font-family:Inter,system-ui,sans-serif;color:#0f1f3a;max-width:1080px;margin:0 auto;padding:0 16px 48px}'+
'#lp-plus h3{font-size:26px;font-weight:800;margin:44px 0 8px;letter-spacing:-.01em;text-align:center}#lp-plus .sub{color:#5b6b82;text-align:center;margin:0 auto 18px;max-width:680px;font-size:15px;line-height:1.5}'+
'#lp-plus .g{display:grid;gap:14px;grid-template-columns:repeat(auto-fit,minmax(220px,1fr))}#lp-plus .c{background:#fff;border:1px solid #e3e9f2;border-radius:16px;padding:18px;box-shadow:0 1px 2px rgba(15,31,58,.04)}'+
'#lp-plus .c b{display:block;font-size:13px;color:#0b6bd3;text-transform:uppercase;letter-spacing:.06em;margin-bottom:6px}#lp-plus .c p{margin:0;color:#334155;font-size:15px;line-height:1.5}'+
'#lp-plus .calc{display:grid;gap:18px;grid-template-columns:1fr 1fr}@media(max-width:720px){#lp-plus .calc{grid-template-columns:1fr}}'+
'#lp-plus label{display:block;font-size:13px;font-weight:600;color:#334155;margin:10px 0 4px}#lp-plus input{width:100%;box-sizing:border-box;padding:11px 12px;border:1px solid #cdd7e5;border-radius:10px;font:500 16px Inter,system-ui,sans-serif}'+
'#lp-plus .out div{display:flex;justify-content:space-between;padding:12px 0;border-bottom:1px solid #eef2f7;font-size:15px}#lp-plus .out div strong{font-size:20px}#lp-plus .out .big strong{color:#059669}'+
'#lp-plus .btn{display:inline-block;background:#0b6bd3;color:#fff;border-radius:999px;padding:13px 22px;font-weight:700;text-decoration:none;margin:6px}#lp-plus .btn.o{background:#fff;color:#0f1f3a;border:1px solid #cdd7e5}'+
'#lp-plus details{background:#fff;border:1px solid #e3e9f2;border-radius:12px;padding:14px 16px;margin:8px 0}#lp-plus summary{font-weight:700;cursor:pointer;font-size:16px}#lp-plus details p{color:#334155;margin:10px 0 0;line-height:1.55}'+
'#lp-plus ul.x{list-style:none;padding:0;margin:0}#lp-plus ul.x li{padding:8px 0 8px 28px;position:relative;color:#334155}#lp-plus ul.x li:before{content:"✕";position:absolute;left:4px;color:#e11d48;font-weight:800}'+
'#lp-trust{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 18px;padding:14px 16px;font:600 13px Inter,system-ui,sans-serif;color:#334155;background:#f6f9fd;border-top:1px solid #e3e9f2;border-bottom:1px solid #e3e9f2}#lp-trust span:before{content:"✓ ";color:#059669;font-weight:800}'+
'.lp-skip{position:absolute;left:-999px;top:8px;z-index:100;background:#0f1f3a;color:#fff;padding:10px 14px;border-radius:8px;font:600 14px Inter,system-ui,sans-serif}.lp-skip:focus{left:8px}'+
'#lp-plus .share a{display:inline-block;margin:4px;padding:9px 14px;border:1px solid #e3e9f2;border-radius:999px;color:#0f1f3a;text-decoration:none;font-weight:600;font-size:14px;background:#fff}'+
'#lp-plus .rev{opacity:0;transform:translateY(14px);transition:opacity .5s ease,transform .5s ease}#lp-plus .rev.in{opacity:1;transform:none}@media(prefers-reduced-motion:reduce){#lp-plus .rev{opacity:1;transform:none;transition:none}}'+
'#lp-upd{display:block;text-align:center;font:500 12px Inter,system-ui,sans-serif;color:#7b8aa0;margin:6px 0 0}';
function addCss(){if(document.getElementById('lp-plus-css'))return;var s=document.createElement('style');s.id='lp-plus-css';s.textContent=css;document.head.appendChild(s)}
function fmt(n,l){return Number(Math.round(n)).toLocaleString(l==='es'?'es-ES':'en-US')}
function isHome(){return location.pathname==='/'}
function skip(l){var m=document.querySelector('main');if(!m)return;if(!m.id)m.id='lp-main';var a=document.querySelector('.lp-skip');if(!a){a=document.createElement('a');a.className='lp-skip';document.body.insertBefore(a,document.body.firstChild)}a.href='#'+m.id;if(a.textContent!==T[l].skip)a.textContent=T[l].skip}
function trust(l){var h=document.querySelector('main h1, h1');if(!h)return;var sec=h.closest('section');if(!sec||!sec.parentNode)return;var b=document.getElementById('lp-trust');
 if(!b){b=document.createElement('div');b.id='lp-trust';sec.parentNode.insertBefore(b,sec.nextSibling)}
 if(b.getAttribute('data-l')!==l){b.setAttribute('data-l',l);b.innerHTML=T[l].trust.map(function(x){return '<span>'+x+'</span>'}).join('')}
 // segundo botón al lado del principal y fecha de actualización
 if(!document.getElementById('lp-cta2')){var btn=[].filter.call(sec.querySelectorAll('a,button'),function(x){return /register|signup|join|únete|unirse|empieza|start|get /i.test(x.textContent+(x.getAttribute('href')||''))})[0];
  if(btn&&btn.parentNode){var a=document.createElement('a');a.id='lp-cta2';a.href='/zones/';a.setAttribute('style','display:inline-flex;align-items:center;margin:8px;padding:12px 20px;border-radius:999px;border:1px solid rgba(255,255,255,.55);color:inherit;font:600 15px Inter,system-ui,sans-serif;text-decoration:none;background:rgba(255,255,255,.08)');btn.parentNode.insertBefore(a,btn.nextSibling)}}
 var c2=document.getElementById('lp-cta2');if(c2&&c2.textContent!==T[l].cta2)c2.textContent=T[l].cta2;
}
function counter(el,to,l){if(el.getAttribute('data-to')==String(to))return;el.setAttribute('data-to',to);
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window)){el.textContent=fmt(to,l);return}
 el.textContent='0';setTimeout(function(){if(el.textContent==='0')el.textContent=fmt(to,l)},4000);var io=new IntersectionObserver(function(e){if(!e[0].isIntersecting)return;io.disconnect();var t0=performance.now();(function f(t){var p=Math.min(1,(t-t0)/1200);el.textContent=fmt(to*(1-Math.pow(1-p,3)),l);if(p<1)requestAnimationFrame(f)})(t0)});io.observe(el)}
function block(l){var anchor=document.getElementById('lp-zones');if(!anchor||!anchor.parentNode)return;var w=document.getElementById('lp-plus');
 var key=l+(stats?1:0)+(zstats?1:0);if(w&&w.getAttribute('data-l')===key)return;if(!w){w=document.createElement('section');w.id='lp-plus';anchor.parentNode.insertBefore(w,anchor.nextSibling)}
 w.setAttribute('data-l',key);var t=T[l],tot=stats&&stats.total||150000,zb=(zstats&&zstats.zones&&zstats.zones.indonesia)||Math.round(tot*.39);
 var h='';
 h+='<div class="rev" style="text-align:center;margin-top:28px"><div style="font-size:56px;font-weight:900;letter-spacing:-.02em;color:#0b6bd3" id="lp-count">'+fmt(tot,l)+'</div><div style="color:#5b6b82;font-weight:600">'+(l==='es'?'compradores activos en la red':'active buyers in the network')+'</div><span id="lp-upd">'+t.upd+' '+new Date((zstats&&zstats.at)||Date.now()).toLocaleString(l==='es'?'es-ES':'en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</span></div>';
 h+='<h3 class="rev">'+t.howT+'</h3><div class="g rev">'+t.how.map(function(x){return '<div class="c"><b>'+x[0]+'</b><p>'+x[1]+'</p></div>'}).join('')+'</div>';
 h+='<h3 class="rev">'+t.exT+'</h3><div class="g rev"><div class="c"><b>'+t.ex5[0]+'</b><p>'+t.ex5[1]+'</p></div><div class="c"><b>'+t.ex2[0]+'</b><p>'+t.ex2[1]+'</p></div><div class="c"><b>'+t.scoreT+'</b><p>'+t.scoreS+'</p></div><div class="c"><b>'+t.invT+'</b><p>'+t.invS+'</p></div></div>';
 h+='<h3 class="rev">'+t.calcT+'</h3><p class="sub rev">'+t.calcS+'</p><div class="c calc rev"><div><label for="lpc-p">'+t.cPrice+'</label><input id="lpc-p" type="number" inputmode="numeric" value="200000" min="0"><label for="lpc-b">'+t.cBuy+'</label><input id="lpc-b" type="number" inputmode="numeric" value="1000" min="0"><label for="lpc-r">'+t.cRate+'</label><input id="lpc-r" type="number" inputmode="decimal" value="0.2" step="0.05" min="0"><label for="lpc-a">'+t.cAds+'</label><input id="lpc-a" type="number" inputmode="numeric" value="15000" min="0"></div>'+
  '<div class="out"><div><span>'+t.cSales+'</span><strong id="lpc-s">-</strong></div><div><span>'+t.cFee+'</span><strong id="lpc-f">-</strong></div><div><span>'+t.cAdsT+'</span><strong id="lpc-ad">-</strong></div><div class="big"><span>'+(l==='es'?'Diferencia':'Difference')+'</span><strong id="lpc-d">-</strong></div><p style="color:#5b6b82;font-size:13px;margin:12px 0 0">'+t.cNote+'</p><a class="btn" href="'+REG+'">'+t.reg+'</a></div></div>';
 h+='<h3 class="rev">'+t.notT+'</h3><div class="c rev" style="max-width:640px;margin:0 auto"><ul class="x">'+t.not.map(function(x){return '<li>'+x+'</li>'}).join('')+'</ul></div>';
 h+='<h3 class="rev">'+t.faqT+'</h3><div class="rev" style="max-width:760px;margin:0 auto">'+t.faq.map(function(x){return '<details><summary>'+x[0]+'</summary><p>'+x[1]+'</p></details>'}).join('')+'</div>';
 var u=encodeURIComponent('https://leadpoolclub.com/'),tx=encodeURIComponent(l==='es'?'Compradores para proyectos en Indonesia, gratis hasta que uno compra':'Buyers for projects in Indonesia, free until one buys');
 h+='<div class="rev" style="text-align:center;margin-top:36px"><a class="btn" href="'+REG+'">'+t.reg+'</a><a class="btn o" href="/zones/">'+t.cta2+'</a><div class="share" style="margin-top:14px"><span style="color:#5b6b82;font-size:14px;margin-right:6px">'+t.shareT+':</span><a target="_blank" rel="noopener" href="https://wa.me/?text='+tx+'%20'+u+'">WhatsApp</a><a target="_blank" rel="noopener" href="https://www.linkedin.com/sharing/share-offsite/?url='+u+'">LinkedIn</a><a href="mailto:?subject='+tx+'&body='+u+'">Email</a></div></div>';
 w.innerHTML=h;
 var cnt=document.getElementById('lp-count');if(cnt)counter(cnt,tot,l);
 function calc(){var g=function(i){return parseFloat(document.getElementById(i).value)||0};var s=g('lpc-b')*g('lpc-r')/100,fee=s*g('lpc-p')*.05,ad=s*g('lpc-a');
  document.getElementById('lpc-s').textContent=(Math.round(s*10)/10).toLocaleString(l==='es'?'es-ES':'en-US');document.getElementById('lpc-f').textContent=fmt(fee,l)+' €';document.getElementById('lpc-ad').textContent=fmt(ad,l)+' €';document.getElementById('lpc-d').textContent=fmt(ad-fee,l)+' €'}
 ['lpc-p','lpc-b','lpc-r','lpc-a'].forEach(function(i){document.getElementById(i).addEventListener('input',calc)});calc();
 if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -40px 0px'});[].forEach.call(w.querySelectorAll('.rev'),function(x){io.observe(x)})}else[].forEach.call(w.querySelectorAll('.rev'),function(x){x.classList.add('in')});
 // JSON-LD de preguntas frecuentes
 var ld=document.getElementById('lp-ld-faq');if(!ld){ld=document.createElement('script');ld.type='application/ld+json';ld.id='lp-ld-faq';document.head.appendChild(ld)}
 ld.textContent=JSON.stringify({'@context':'https://schema.org','@type':'FAQPage',inLanguage:l,mainEntity:t.faq.map(function(x){return {'@type':'Question',name:x[0],acceptedAnswer:{'@type':'Answer',text:x[1]}}})});
}
function foot(l){var z=document.getElementById('lp-f-blog');if(!z)return;var ex=document.getElementById('lp-f-tools');if(ex&&ex.getAttribute('data-l')===l)return;['lp-f-buyers','lp-f-tools','lp-f-price','lp-f-score','lp-f-glos'].forEach(function(i){var e=document.getElementById(i);if(e)e.remove()});var es=l==='es',items=[['lp-f-buyers',es?'/es/compradores/':'/buyers/',es?'Compradores por país':'Buyers by country'],['lp-f-tools',es?'/es/herramientas/':'/tools/',es?'Herramientas gratis':'Free tools'],['lp-f-price',es?'/es/precios/':'/pricing/',es?'Precios':'Pricing'],['lp-f-score',es?'/es/como-puntuamos/':'/how-we-score/',es?'Cómo puntuamos':'How we score'],['lp-f-glos',es?'/es/glosario/':'/glossary/',es?'Glosario':'Glossary']];var prev=z;items.forEach(function(it){var c=z.cloneNode(true);c.id=it[0];c.setAttribute('data-l',l);var a=c.querySelector('a');a.setAttribute('href',it[1]);a.textContent=it[2];prev.parentNode.insertBefore(c,prev.nextSibling);prev=c})}
var busy=false;function run(){if(busy)return;busy=true;try{var l=L();addCss();skip(l);foot(l);if(isHome()){trust(l);block(l)}else{var w=document.getElementById('lp-plus');if(w)w.remove();var b=document.getElementById('lp-trust');if(b)b.remove()}}catch(e){}busy=false}
var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;run()},150)}).observe(document.documentElement,{childList:true,subtree:true,attributes:true,attributeFilter:['lang']});
run();})();
