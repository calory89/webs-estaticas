(function(){
  window.__li=1;
  var $=function(id){return document.getElementById(id)};
  var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  var LANGS=['en','es','de','nl','fr','it','pt'],FLAG={en:'🇬🇧 EN',es:'🇪🇸 ES',de:'🇩🇪 DE',nl:'🇳🇱 NL',fr:'🇫🇷 FR',it:'🇮🇹 IT',pt:'🇵🇹 PT'};
  var D={};
  // ---------- currency ----------
  var RATES={USD:1,EUR:0.86,GBP:0.75,AUD:1.52,SGD:1.30,CHF:0.80},SYM={USD:'$',EUR:'€',GBP:'£',AUD:'A$',SGD:'S$',CHF:'CHF '},CUR='USD';
  var LOC={en:'en-US',es:'es-ES',de:'de-DE',nl:'nl-NL',fr:'fr-FR',it:'it-IT',pt:'pt-PT'};
  function money(v){var r=v*RATES[CUR];if(CUR!=='USD')r=r>=1000?Math.round(r/100)*100:Math.round(r);r=Math.round(r);var t;try{t=new Intl.NumberFormat(LOC[LANG]||'en-US',{style:'currency',currency:CUR,maximumFractionDigits:0,minimumFractionDigits:0}).format(r)}catch(e){t=SYM[CUR]+r.toLocaleString('en-GB')}return (CUR==='USD'?'':'≈ ')+t}
  function paint(){document.querySelectorAll('.m[data-usd]').forEach(function(e){e.textContent=money(+e.getAttribute('data-usd'))});var n=$('curnote');if(n)n.hidden=CUR==='USD';calc()}
  function setCur(c,save){if(!RATES[c])c='USD';CUR=c;if(save)LS.set('li_cur',c);$('cur').value=c;paint()}
  // ---------- language ----------
  function T(k,f){return (D[k]!=null?D[k]:f)}
  function applyLang(L){
    document.documentElement.lang=L;$('langb').textContent=FLAG[L];
    document.querySelectorAll('#langm a').forEach(function(a){if(a.getAttribute('data-l')===L)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current')});
    if(L==='en'){heroIn();paint();return}
    fetch('/i18n/'+L+'.json?v=18').then(function(r){return r.json()}).then(function(d){D=d;
      document.querySelectorAll('[data-t]').forEach(function(e){var k=e.getAttribute('data-t');if(d[k]!=null)e.innerHTML=d[k].replace(/\{(\d+)\}/g,function(_,v){return '<span class="m" data-usd="'+v+'"></span>'})});
      if(d._title)document.title=d._title;done()}).catch(done)
    function done(){document.documentElement.classList.remove('tl');heroIn();paint()}
  }
  function pickLang(){
    var q=null;try{q=new URLSearchParams(location.search).get('lang')}catch(e){}
    if(LANGS.indexOf(q)>-1){LS.set('li_lang',q);return q}
    var s=LS.get('li_lang');if(LANGS.indexOf(s)>-1)return s;
    var nav=(navigator.languages||[navigator.language||'en']);for(var i=0;i<nav.length;i++){var b=(nav[i]||'').slice(0,2).toLowerCase();if(LANGS.indexOf(b)>-1)return b}
    return 'en'}
  function pickCur(L){
    var s=LS.get('li_cur');if(s&&RATES[s])return s;
    var loc=(navigator.language||'').toLowerCase();
    if(/-gb$/.test(loc))return 'GBP';if(/-au$/.test(loc))return 'AUD';if(/-sg$/.test(loc))return 'SGD';if(/-ch$/.test(loc))return 'CHF';
    if(['es','de','nl','fr','it','pt'].indexOf(L)>-1&&!/-(us|mx|ar|co|cl|pe|br)$/.test(loc))return 'EUR';
    return 'USD'}
  var LANG=window.__L||pickLang();
  $('langb').addEventListener('click',function(e){e.stopPropagation();var m=$('langm');m.classList.toggle('open');this.setAttribute('aria-expanded',m.classList.contains('open'))});
  document.addEventListener('click',function(){$('langm').classList.remove('open')});
  document.querySelectorAll('#langm a').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var l=a.getAttribute('data-l');LS.set('li_lang',l);var u=new URL(location.href);u.searchParams.set('lang',l);history.replaceState(null,'',u);location.reload()})});
  $('cur').addEventListener('change',function(){setCur(this.value,true)});
  // ---------- calculator ----------
  var yr=$('yrs');function calc(){if(!yr)return;var w=+yr.value,n=w*7*70,p=69500/n;$('yrsn').textContent=w;$('nights').textContent=n.toLocaleString(LOC[LANG]||'en-US');$('ppn').textContent=money(p)}
  if(yr)yr.addEventListener('input',calc);
  // ---------- hero title split ----------
  function splitH1(){var h=$('h1');if(!h||h.querySelector('.w'))return;var walk=function(node){[].slice.call(node.childNodes).forEach(function(c){if(c.nodeType===3){var f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(function(w){if(!w)return;if(/^\s+$/.test(w)){f.appendChild(document.createTextNode(w))}else{var s=document.createElement('span');s.className='w';s.textContent=w;f.appendChild(s)}});node.replaceChild(f,c)}else if(c.nodeType===1&&c.tagName!=='BR')walk(c)})};walk(h);h.querySelectorAll('.w').forEach(function(w,i){w.style.transitionDelay=(i*60)+'ms'})}
  function heroIn(){splitH1();requestAnimationFrame(function(){setTimeout(function(){document.querySelector('.hero').classList.add('in')},80)})}
  // ---------- init language and currency ----------
  setCur(pickCur(LANG),false);applyLang(LANG);
  try{fetch('https://open.er-api.com/v6/latest/USD').then(function(r){return r.json()}).then(function(j){if(j&&j.rates){for(var k in RATES)if(j.rates[k])RATES[k]=j.rates[k];paint()}}).catch(function(){})}catch(e){}
  // ---------- marquee duplicate ----------
  var mq=$('marq');if(mq)mq.innerHTML+=mq.innerHTML;
  // ---------- scroll: nav, bar, parallax, sticky ----------
  var nav=$('nav'),bar=$('bar'),st=$('sticky'),hb=$('herobg'),isle=$('isle');
  var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  function onScroll(){var y=scrollY,h=document.documentElement.scrollHeight-innerHeight;nav.classList.toggle('solid',y>60);bar.style.transform='scaleX('+(h>0?y/h:0)+')';
    var r=$('reserve').getBoundingClientRect();st.classList.toggle('on',y>innerHeight*.8&&!(r.top<innerHeight&&r.bottom>0));
    if(!RM&&hb&&y<innerHeight*1.2)hb.style.transform='translate3d(0,'+(y*.28)+'px,0)';
    if(!RM&&isle){var b=isle.getBoundingClientRect();if(b.top<innerHeight&&b.bottom>0){var p=(b.top+b.height/2-innerHeight/2)/innerHeight;isle.querySelector('img').style.translate='0 '+(p*-40)+'px'}}}
  var dw=document.querySelector('.dwrap'),df=$('dfill');function dayFill(){if(!dw||!df)return;if(RM){df.style.transform='none';return}var b=dw.getBoundingClientRect(),p=(innerHeight*.65-b.top)/b.height;df.style.transform='scaleY('+Math.max(0,Math.min(1,p))+')'}
  addEventListener('scroll',function(){onScroll();dayFill()},{passive:true});onScroll();dayFill();
  // ---------- reveal + counters ----------
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);var c=e.target.querySelectorAll('[data-count]');c.forEach(count)}})},{rootMargin:'0px 0px -8% 0px'}):null;
  document.querySelectorAll('.rv,.clip').forEach(function(el,i){if(io){var sib=el.parentElement?[].indexOf.call(el.parentElement.children,el):0;el.style.transitionDelay=Math.min(sib,6)*70+'ms';io.observe(el)}else el.classList.add('in')});
  function count(el){if(RM||el.__c)return;el.__c=1;var to=+el.getAttribute('data-count'),t0=null;function f(t){if(!t0)t0=t;var k=Math.min(1,(t-t0)/1400);el.textContent=Math.round(to*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)}requestAnimationFrame(f)}
  // ---------- card tilt + glare ----------
  if(!RM&&matchMedia('(hover:hover)').matches){document.querySelectorAll('.tilt').forEach(function(c){c.addEventListener('mousemove',function(e){var b=c.getBoundingClientRect(),x=(e.clientX-b.left)/b.width,y=(e.clientY-b.top)/b.height;c.style.transform='perspective(900px) rotateX('+((.5-y)*6)+'deg) rotateY('+((x-.5)*8)+'deg) translateY(-4px)';c.style.setProperty('--mx',x*100+'%');c.style.setProperty('--my',y*100+'%')});c.addEventListener('mouseleave',function(){c.style.transform=''})})}
  // ---------- lightbox ----------
  var lb=$('lb'),lbFrom=null;function lbOpen(i){lbFrom=i;lb.querySelector('img').src=i.currentSrc||i.src;lb.querySelector('img').alt=i.alt;lb.hidden=false;lb.querySelector('button').focus()}function lbClose(){if(lb.hidden)return;lb.hidden=true;if(lbFrom)lbFrom.focus()}
  document.querySelectorAll('.photos img,.mosaic img,img.zoom').forEach(function(i){i.tabIndex=0;i.addEventListener('click',function(){lbOpen(i)});i.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();lbOpen(i)}})});
  lb.addEventListener('click',lbClose);addEventListener('keydown',function(e){if(e.key==='Escape'){lbClose();$('langm').classList.remove('open')}});
  // ---------- active nav ----------
  var links=[].slice.call(document.querySelectorAll('.nav ul.links a')),secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});
  addEventListener('scroll',function(){var y=scrollY+140,cur=-1;secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i});links.forEach(function(a,i){a.classList.toggle('on',i===cur)})},{passive:true});
  // ---------- video ----------
  var v=$('video');if(v)v.addEventListener('click',function(){v.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/b6SvJJgZedk?autoplay=1&rel=0" title="Karimunjawa drone video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>'});
  // ---------- print ----------
  $('print').addEventListener('click',function(){document.querySelectorAll('details').forEach(function(d){d.open=true});document.querySelectorAll('.rv,.clip').forEach(function(e){e.classList.add('in')});setTimeout(function(){print()},60)});
  // ---------- attribution ----------
  var a={};try{var q=new URLSearchParams(location.search);a=JSON.parse(LS.get('lik_attr')||'null');if(q.get('utm_source')||q.get('fbclid')||!a){a={utm_source:q.get('utm_source'),utm_campaign:q.get('utm_campaign'),utm_content:q.get('utm_content'),fbclid:q.get('fbclid'),ref:document.referrer||null,landed_at:new Date().toISOString()};LS.set('lik_attr',JSON.stringify(a))}}catch(e){a={}}
  // ---------- form ----------
  var C=['United Kingdom','Australia','Singapore','Netherlands','Germany','Switzerland','Austria','Ireland','United States','Canada','New Zealand','Hong Kong','United Arab Emirates','Saudi Arabia','Qatar','South Korea','Japan','Taiwan','China','Malaysia','Indonesia','Thailand','Philippines','India','France','Belgium','Luxembourg','Denmark','Sweden','Norway','Finland','Spain','Portugal','Italy','Poland','Czechia','Greece','Israel','Turkey','Mexico','Brazil','Argentina','Chile','Colombia','Other'];
  var co=$('co');co.innerHTML='<option value="">—</option>'.replace('—','…')+C.map(function(x){return '<option>'+x+'</option>'}).join('');
  try{var lm={'en-gb':'United Kingdom','en-au':'Australia','en-sg':'Singapore','nl':'Netherlands','nl-nl':'Netherlands','de':'Germany','de-de':'Germany','de-ch':'Switzerland','de-at':'Austria','en-ie':'Ireland','en-us':'United States','en-ca':'Canada','en-nz':'New Zealand','es':'Spain','es-es':'Spain','fr':'France','fr-fr':'France','it':'Italy','pt':'Portugal','pt-pt':'Portugal','pt-br':'Brazil','id':'Indonesia','ja':'Japan'};var g=lm[(navigator.language||'').toLowerCase()];if(g)co.value=g}catch(e){}
  var F=['fn','em','co','wa'];try{var dd=JSON.parse(LS.get('lik_draft')||'null');if(dd)F.forEach(function(k){if(dd[k])$(k).value=dd[k]})}catch(e){}
  $('rf').addEventListener('input',function(e){if(e.target&&e.target.classList){e.target.classList.remove('bad');e.target.removeAttribute('aria-invalid')}var d={};F.forEach(function(k){d[k]=$(k).value});LS.set('lik_draft',JSON.stringify(d))});
  function err(t,f){var o=$('out');o.hidden=false;o.className='msg err';o.textContent=t;if(f){var el=$(f);el.classList.add('bad');el.setAttribute('aria-invalid','true');el.focus()}}
  $('copy').addEventListener('click',function(){try{navigator.clipboard.writeText($('refno').textContent);this.textContent=T('dn_cd','Copied')}catch(e){}});
  var LIVE=/(^|\.)longevityisland\.(org|com)$/.test(location.hostname);
  var SB={url:location.origin+'/__sb/lacliniqueswiss',key:'sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X'};
  $('rf').addEventListener('submit',function(e){
    e.preventDefault();$('out').hidden=true;
    var name=$('fn').value.trim(),em=$('em').value.trim(),c=co.value;
    if(name.length<2)return err(T('e_name','Please add your full name.'),'fn');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return err(T('e_mail','Please check your email, it should look like name@example.com.'),'em');
    if(!c)return err(T('e_co','Please choose your country.'),'co');
    var wv=$('wa').value.trim();if(wv&&!/^\+?[0-9][0-9 ()-]{6,18}$/.test(wv))return err(T('e_wa','Please check your WhatsApp number, with country code, for example +44 7700 900123. Or leave it empty.'),'wa');
    if(!$('ok').checked)return err(T('e_ok','Please tick the box so we can email you about your reservation.'),'ok');
    if($('website').value)return;
    var ref='LI-K-'+Math.random().toString(36).slice(2,6).toUpperCase();
    var row={name:name,email:em,phone:wv||null,consent:true,source:'karimunjawa/reserve',message:JSON.stringify({ref:ref,country:c,plan:'cabin-all-year-70y',phase:1,lang:LANG,currency_shown:CUR,price_usd:69500,payment:'50/50',attr:a||{}})};
    var b=$('sb'),bt=b.innerHTML;b.disabled=true;b.textContent=T('fm_bw','Reserving your cabin…');
    (LIVE?fetch(SB.url+'/rest/v1/dossier_leads',{method:'POST',headers:{apikey:SB.key,Authorization:'Bearer '+SB.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)}).then(function(r){if(!r.ok)throw 0}):Promise.resolve()).then(function(){
      $('rf').hidden=true;$('done').hidden=false;$('refno').textContent=ref;LS.set('lik_ref',ref);LS.set('lik_draft','');
      $('share').href='https://wa.me/?text='+encodeURIComponent(T('dn_wa','I just reserved a cabin at Longevity Island in Karimunjawa: our own beach cabin for 70 years. Take a look:')+' '+location.origin+location.pathname);
      try{if(window.fbq)fbq('track','Lead')}catch(e){}
    }).catch(function(){b.disabled=false;b.innerHTML=bt;err(T('e_net','Something went wrong. Please try again in a minute.'))});
  });
})();
