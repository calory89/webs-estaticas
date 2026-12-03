(function(){
  window.__li=1;
  var $=function(id){return document.getElementById(id)};
  var LS={get:function(k){try{return localStorage.getItem(k)}catch(e){return null}},set:function(k,v){try{localStorage.setItem(k,v)}catch(e){}}};
  // nav + sticky
  var nav=$('nav'),st=$('sticky');
  function onScroll(){var y=window.scrollY;nav.classList.toggle('solid',y>60);var r=$('reserve').getBoundingClientRect();st.classList.toggle('on',y>innerHeight*0.8&&!(r.top<innerHeight&&r.bottom>0));}
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  // reveal
  var io='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'}):null;
  document.querySelectorAll('.rv').forEach(function(el){io?io.observe(el):el.classList.add('in')});
  // attribution
  try{var q=new URLSearchParams(location.search),a=JSON.parse(LS.get('lik_attr')||'null');if(q.get('utm_source')||q.get('fbclid')||!a){a={utm_source:q.get('utm_source'),utm_campaign:q.get('utm_campaign'),utm_content:q.get('utm_content'),fbclid:q.get('fbclid'),ref:document.referrer||null,landed_at:new Date().toISOString()};LS.set('lik_attr',JSON.stringify(a))}}catch(e){var a={}}
  // currency (prices set in USD)
  var RATES={USD:1,EUR:0.86,GBP:0.75,AUD:1.52,SGD:1.30,CHF:0.80},SYM={USD:'$',EUR:'€',GBP:'£',AUD:'A$',SGD:'S$',CHF:'CHF '},CUR='USD';
  function money(v){var r=v*RATES[CUR];if(CUR!=='USD')r=r>=1000?Math.round(r/100)*100:Math.round(r);return (CUR==='USD'?'':'≈ ')+SYM[CUR]+Math.round(r).toLocaleString('en-GB')}
  function paint(){document.querySelectorAll('.m[data-usd]').forEach(function(e){var t=e.textContent,pre=/^\s/.test(t)?' ':'',post=/\s$/.test(t)?' ':'',plus=/\+\s*$/.test(t)?'+':'';e.textContent=pre+money(+e.getAttribute('data-usd'))+plus+post});var n=$('curnote');if(n)n.hidden=CUR==='USD';if(window.__calc)window.__calc()}
  function setCur(c){if(!RATES[c])c='USD';CUR=c;LS.set('li_cur',c);var sel=$('cur');if(sel)sel.value=c;paint()}
  try{fetch('https://open.er-api.com/v6/latest/USD').then(function(r){return r.json()}).then(function(j){if(j&&j.rates){for(var k in RATES)if(j.rates[k])RATES[k]=j.rates[k];paint()}}).catch(function(){})}catch(e){}
  $('cur').addEventListener('change',function(){setCur(this.value)});
  setCur(LS.get('li_cur')||'USD');
  // language (Google Translate, loaded only when a language is chosen)
  function gtCookie(v){var c='googtrans='+v+';path=/';document.cookie=c;document.cookie=c+';domain='+location.hostname;document.cookie=c+';domain=.'+location.hostname.replace(/^www\./,'')}
  var gm=document.cookie.match(/googtrans=\/en\/([A-Za-z-]+)/),GL=gm?gm[1]:'en';$('lang').value=GL;
  $('lang').addEventListener('change',function(){gtCookie(this.value==='en'?'/en/en':'/en/'+this.value);location.reload()});
  if(GL!=='en'){window.googleTranslateElementInit=function(){new google.translate.TranslateElement({pageLanguage:'en',autoDisplay:false},'gt')};var gs=document.createElement('script');gs.src='https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';document.body.appendChild(gs)}
  // countries
  var C=['United Kingdom','Australia','Singapore','Netherlands','Germany','Switzerland','Austria','Ireland','United States','Canada','New Zealand','Hong Kong','United Arab Emirates','Saudi Arabia','Qatar','South Korea','Japan','Taiwan','China','Malaysia','Indonesia','Thailand','Philippines','India','France','Belgium','Luxembourg','Denmark','Sweden','Norway','Finland','Spain','Portugal','Italy','Poland','Czechia','Greece','Israel','Turkey','Mexico','Brazil','Argentina','Chile','Colombia','Other'];
  var co=$('co');co.innerHTML='<option value="">Select</option>'+C.map(function(x){return '<option>'+x+'</option>'}).join('');
  try{var lm={'en-gb':'United Kingdom','en-au':'Australia','en-sg':'Singapore','nl':'Netherlands','nl-nl':'Netherlands','de':'Germany','de-de':'Germany','de-ch':'Switzerland','de-at':'Austria','en-ie':'Ireland','en-us':'United States','en-ca':'Canada','en-nz':'New Zealand','es':'Spain','es-es':'Spain','fr':'France','fr-fr':'France','it':'Italy','id':'Indonesia','ja':'Japan','ko':'South Korea','zh-hk':'Hong Kong','zh-tw':'Taiwan'};var g=lm[(navigator.language||'').toLowerCase()];if(g)co.value=g}catch(e){}
  // email language from browser
  try{var bl=(navigator.language||'en').slice(0,2).toLowerCase();if(['es','de','nl','fr','it'].indexOf(bl)>-1)$('lg').value=bl}catch(e){}
  // total
  function radio(n){var x=document.querySelector('input[name="'+n+'"]:checked');return x?x.value:''}
  // calculator
  var yr=$('yrs');window.__calc=function(){if(!yr)return;var w=+yr.value,n=w*7*80,p=69500/n;$('yrsn').textContent=w;$('nights').textContent=n.toLocaleString('en-GB');$('ppn').textContent=money(p);$('pppn').textContent=money(p/2)};var calc=window.__calc;
  if(yr){yr.addEventListener('input',calc);calc()}
  // summary
  // draft
  var F=['fn','em','co','wa'];try{var d=JSON.parse(LS.get('lik_draft')||'null');if(d)F.forEach(function(k){if(d[k])$(k).value=d[k]})}catch(e){}
  $('rf').addEventListener('input',function(e){if(e.target&&e.target.classList){e.target.classList.remove('bad');e.target.removeAttribute('aria-invalid')}var d={};F.forEach(function(k){d[k]=$(k).value});LS.set('lik_draft',JSON.stringify(d))});
  // inline validation
  $('em').addEventListener('blur',function(){this.classList.toggle('bad',!!this.value&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(this.value))});
  $('fn').addEventListener('blur',function(){this.classList.toggle('bad',!!this.value&&this.value.trim().length<2)});
  // lightbox
  var lb=$('lb'),lbFrom=null;function lbOpen(i){lbFrom=i;lb.querySelector('img').src=i.src;lb.querySelector('img').alt=i.alt;lb.hidden=false;lb.querySelector('button').focus()}function lbClose(){if(lb.hidden)return;lb.hidden=true;if(lbFrom)lbFrom.focus()}
  document.querySelectorAll('#gal img,img.zoom,.realgal img,.built img').forEach(function(i){i.tabIndex=0;i.addEventListener('click',function(){lbOpen(i)});i.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();lbOpen(i)}})});
  lb.addEventListener('click',lbClose);addEventListener('keydown',function(e){if(e.key==='Escape')lbClose()});
  // active nav
  var links=[].slice.call(document.querySelectorAll('.nav ul a'));var secs=links.map(function(a){return document.querySelector(a.getAttribute('href'))});
  addEventListener('scroll',function(){var y=scrollY+120,cur=-1;secs.forEach(function(s,i){if(s&&s.offsetTop<=y)cur=i});links.forEach(function(a,i){a.classList.toggle('on',i===cur)})},{passive:true});
  // real drone video, loads only on click
  var v=$('video');if(v)v.addEventListener('click',function(){v.outerHTML='<div class="video"><iframe src="https://www.youtube-nocookie.com/embed/b6SvJJgZedk?autoplay=1&rel=0" title="Karimunjawa drone video" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe></div>'});
  // print / save as PDF: open all answers first
  var pr=$('print');if(pr)pr.addEventListener('click',function(){document.querySelectorAll('details').forEach(function(d){d.open=true});document.querySelectorAll('.rv').forEach(function(e){e.classList.add('in')});setTimeout(function(){window.print()},50)});
  // copy ref
  $('copy').addEventListener('click',function(){try{navigator.clipboard.writeText($('refno').textContent);this.textContent='Copied'}catch(e){}});
  // submit
  var LIVE=/(^|\.)longevityisland\.(org|com)$/.test(location.hostname);
  var SB={url:location.origin+'/__sb/lacliniqueswiss',key:'sb_publishable_WWMM9pbZfP4hJosLJlTobg_lWFGoJ3X'};
  function err(t,f){var o=$('out');o.hidden=false;o.className='msg err';o.textContent=t;if(f){var el=$(f);el.classList.add('bad');el.setAttribute('aria-invalid','true');el.focus()}}
  $('rf').addEventListener('submit',function(e){
    e.preventDefault();$('out').hidden=true;
    var name=$('fn').value.trim(),em=$('em').value.trim(),c=co.value;
    if(name.length<2)return err('Please add your full name.','fn');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return err('Please check your email, it should look like name@example.com.','em');
    if(!c)return err('Please choose your country.','co');
    var wv=$('wa').value.trim();if(wv&&!/^\+?[0-9][0-9 ()-]{6,18}$/.test(wv))return err('Please check your WhatsApp number, with country code, for example +44 7700 900123. Or leave it empty.','wa');
    if(!$('ok').checked)return err('Please tick the box so we can email you about your reservation.','ok');
    if($('website').value)return;
    var ref='LI-K-'+Math.random().toString(36).slice(2,6).toUpperCase();
    var row={name:name,email:em,phone:$('wa').value.trim()||null,consent:true,source:'karimunjawa/reserve',message:JSON.stringify({ref:ref,country:c,plan:'cabin-all-year-80y',phase:1,lang:$('lg').value,price_usd:69500,currency_shown:CUR,payment:'50/50',attr:a||{}})};
    var b=$('sb');b.disabled=true;b.textContent='Reserving your cabin…';
    (LIVE?fetch(SB.url+'/rest/v1/dossier_leads',{method:'POST',headers:{apikey:SB.key,Authorization:'Bearer '+SB.key,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify(row)}).then(function(r){if(!r.ok)throw 0}):Promise.resolve()).then(function(){
      $('rf').hidden=true;$('done').hidden=false;$('refno').textContent=ref;LS.set('lik_ref',ref);LS.set('lik_draft','');var ce=new Date(Date.now()+14*864e5);$('coolend').textContent=ce.toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
      $('share').href='https://wa.me/?text='+encodeURIComponent('I just reserved a cabin at Longevity Island in Karimunjawa: our own beach cabin for 80 years, founder price $69,500. Take a look: '+location.origin+location.pathname);
      try{if(window.fbq)fbq('track','Lead')}catch(e){}
    }).catch(function(){b.disabled=false;b.textContent='Reserve my cabin, free →';err('Something went wrong. Please try again in a minute.')});
  });
})();
