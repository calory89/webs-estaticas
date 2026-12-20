(function(){
"use strict";
var T=window.T,L=window.L,box=document.getElementById("cpCalc");if(!box)return;
var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
var NUM=new Intl.NumberFormat(L.num,{maximumFractionDigits:0}),eur=function(v){return"€"+NUM.format(Math.round(v))};
var id=box.dataset.id,name=box.dataset.name,spec=JSON.parse(box.dataset.calc);
var dest=spec.k==="zero"?function(){return 0}:spec.k==="rate"?function(i){return Math.max(0,i-(spec.exempt||0))*spec.r}:spec.k==="cap"?function(i){return Math.min(i,spec.cap)*spec.r}:function(){return spec.v};
function bands(x,b){var s=0,p=0;for(var i=0;i<b.length;i++){if(x>p)s+=(Math.min(x,b[i][0])-p)*b[i][1];p=b[i][0]}return s}
var HOME=window.WTX.HOME;
var inc=document.getElementById("cpInc"),from=document.getElementById("cpFrom"),out=document.getElementById("cpOut");
var P=null;try{P=JSON.parse(localStorage.getItem("wtp")||"null")}catch(e){}
if(P){inc.value=P.income||150000;var m={es:"es",uk:"uk",us:"us",de:"de",fr:"fr",it:"it",pt:"pt",nl:"nl"};from.value=m[P.res]||"other"}
else{var g={es:"es",de:"de",fr:"fr",it:"it",pt:"pt"};from.value=g[L.lang]||(L.lang==="en"?"uk":"other")}
var Y=new Date().getFullYear(),DF=new Intl.DateTimeFormat(L.num,{day:"numeric",month:"long",timeZone:"UTC"});
function run(){var v=Math.max(0,+inc.value||0),h=(HOME[from.value]||HOME.other)(v),d=dest(v),diff=h-d;
  var day=Math.round((v?d/v:0)*365);
  out.innerHTML='<div class="cp-row"><span>'+from.options[from.selectedIndex].text+'</span><b class="num">'+eur(h)+'</b></div><div class="cp-row"><span>'+t("cp_calc_here",{c:name})+'</span><b class="num">'+eur(d)+'</b></div>'+
   '<div class="cp-row big"><span>'+t("cp_calc_save")+'</span><b class="num" style="color:'+(diff<0?"var(--warn)":"var(--accent)")+'">'+(diff<0?"−":"+")+eur(Math.abs(diff))+'</b></div><p class="note">'+t("cp_tfd",{d:DF.format(new Date(Date.UTC(Y,0,1+day)))})+'</p>'}
inc.oninput=run;from.onchange=run;run();

// favourite + share + recently viewed
var fb=document.getElementById("cpFav");
function drawFav(){var on=window.WTF&&window.WTF.has(id);fb.setAttribute("aria-pressed",!!on);fb.textContent=(on?"♥ ":"♡ ")+(on?t("fav_in"):t("fav_add"))}
if(fb&&window.WTF){fb.onclick=function(){window.WTF.toggle(id);drawFav()};drawFav()}
var sh=document.getElementById("cpShare");
if(sh)sh.onclick=function(){var u=location.href.split("#")[0];
  if(navigator.share){navigator.share({title:document.title,url:u}).catch(function(){});return}
  var done=function(){sh.textContent=t("cp_shared");setTimeout(function(){sh.textContent=t("cp_share")},1800)};(window.WTcopy?window.WTcopy(u):Promise.reject()).then(done,function(){window.prompt(t("cp_share"),u)})};
try{var r=JSON.parse(localStorage.getItem("wt-recent")||"[]").filter(function(x){return x!==id});r.unshift(id);localStorage.setItem("wt-recent",JSON.stringify(r.slice(0,6)))}catch(e){}

// moving plan checklist (stored in this browser)
var pl=document.getElementById("plan");
if(pl){var K="wt-plan-"+pl.dataset.id,st={};try{st=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
  var boxes=pl.querySelectorAll("input[type=checkbox]"),bar=pl.querySelector(".plan-bar i");
  var upd=function(){var n=0;boxes.forEach(function(b){if(b.checked)n++;b.closest("li").classList.toggle("done",b.checked)});bar.style.width=(boxes.length?n/boxes.length*100:0)+"%"};
  boxes.forEach(function(b){b.checked=!!st[b.dataset.i];b.onchange=function(){st[b.dataset.i]=b.checked;try{localStorage.setItem(K,JSON.stringify(st))}catch(e){}upd();if(b.checked)window.WTtrack&&WTtrack("plan_step",{id:pl.dataset.id})}});upd()}
// alert and error forms
document.querySelectorAll("form.mini-lead").forEach(function(f){f.onsubmit=function(e){e.preventDefault();
  var em=f.querySelector("input[type=email]").value.trim(),ok=f.querySelector(".lead-ok input").checked,msg=f.querySelector(".lead-msg"),ta=f.querySelector("textarea");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msg.textContent=t("lead_err_email");return}
  if(!ok){msg.textContent=t("lead_err_consent");return}
  if(ta&&ta.value.trim().length<5){msg.textContent=t("err_short");return}
  msg.textContent=t("lead_sending");
  fetch("/api/lead.php",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:em,website:f.querySelector(".hp").value,source:f.dataset.src,msg:ta?ta.value.trim():"",top:[id]})})
   .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(r.ok&&j.ok){msg.textContent=t(ta?"err_ok":"alert_ok");f.querySelector(".lead-row").hidden=true;if(ta)ta.hidden=true;window.WTtrack&&WTtrack("lead",{source:f.dataset.src})}else msg.textContent=t("lead_fail")})}).catch(function(){msg.textContent=t("lead_offline")})}});
})();
