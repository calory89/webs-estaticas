(function(){
"use strict";
var T=window.T||{},L=window.L||{base:"/"},CL=window.CL||[];
var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var get=function(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
var put=function(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};

// copy text with a fallback for browsers that block the clipboard API
window.WTcopy=function(x){return new Promise(function(res,rej){
  var fb=function(){try{var ta=document.createElement("textarea");ta.value=x;ta.setAttribute("readonly","");ta.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(ta);ta.select();ta.setSelectionRange(0,x.length);var ok=document.execCommand("copy");ta.remove();ok?res():rej()}catch(e){rej()}};
  try{if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(x).then(res,fb);else fb()}catch(e){fb()}})};

// favourites store, shared by every page
var favs=get("wt-fav",[]);
window.WTF={has:function(id){return favs.indexOf(id)>=0},list:function(){return favs.slice()},
  toggle:function(id){window.WTtrack&&WTtrack("fav",{id:id});favs=favs.indexOf(id)>=0?favs.filter(function(x){return x!==id}):favs.concat(id);put("wt-fav",favs);document.dispatchEvent(new Event("wt:fav"))},
  clear:function(){favs=[];put("wt-fav",favs);document.dispatchEvent(new Event("wt:fav"))}};

// menu
var mb=document.getElementById("menuBtn"),nav=document.getElementById("mainNav");
if(mb&&nav){var setM=function(o){nav.classList.toggle("open",o);mb.setAttribute("aria-expanded",o);document.body.classList.toggle("menu-open",o)};
  mb.onclick=function(e){e.stopPropagation();setM(!nav.classList.contains("open"))};
  nav.addEventListener("click",function(e){if(e.target.closest("a"))setM(false)});
  document.addEventListener("click",function(e){if(nav.classList.contains("open")&&!nav.contains(e.target))setM(false)});
  document.addEventListener("keydown",function(e){if(e.key==="Escape"&&nav.classList.contains("open")){setM(false);mb.focus()}})}

// copy contact email
var cm=document.getElementById("copyMail");
if(cm){cm.onclick=function(){var x=document.getElementById("mail").textContent,b=this;
  var ok=function(){b.textContent=t("copied");setTimeout(function(){b.textContent=t("copy")},1600)};
  var sel=function(){var r=document.createRange();r.selectNodeContents(document.getElementById("mail"));var s=getSelection();s.removeAllRanges();s.addRange(r)};
  window.WTcopy(x).then(ok,sel)}}

// language menu: remember choice, close on outside click or Esc
var lsw=document.querySelector(".langsw");
document.querySelectorAll(".langsw a[hreflang]").forEach(function(a){a.addEventListener("click",function(){put("wt-lang",a.getAttribute("hreflang"))})});
document.addEventListener("click",function(e){if(lsw&&lsw.open&&!lsw.contains(e.target))lsw.open=false});

// suggest the visitor's language once
try{var bar=document.getElementById("langbar");
  if(bar&&!localStorage.getItem("wt-lang")){var want=(navigator.languages||[navigator.language||""]).map(function(x){return(x||"").slice(0,2).toLowerCase()});
    var alt=document.querySelectorAll(".langsw a[hreflang]"),pick=null;
    for(var i=0;i<want.length&&!pick;i++){if(want[i]===L.lang)break;alt.forEach(function(a){if(!pick&&a.getAttribute("hreflang")===want[i])pick=a})}
    if(pick){var la=bar.querySelector("a");la.href=pick.href;la.innerHTML=pick.innerHTML;bar.hidden=false;
      bar.querySelector("button").onclick=function(){bar.hidden=true;put("wt-lang",L.lang)}}}}catch(e){}

// theme: auto, light, dark
var th=document.getElementById("themeBtn"),modes=["auto","light","dark"];
function applyTheme(m){if(m==="auto")document.documentElement.removeAttribute("data-theme");else document.documentElement.setAttribute("data-theme",m);
  if(th){th.dataset.mode=m;th.setAttribute("aria-label",t("theme_btn")+": "+t("theme_"+m));th.title=t("theme_"+m)}}
applyTheme(get("wt-theme","auto"));
if(th)th.onclick=function(){var m=modes[(modes.indexOf(th.dataset.mode||"auto")+1)%3];put("wt-theme",m);applyTheme(m)};

// reading progress, back to top, active nav
var prog=document.getElementById("prog"),top=document.getElementById("totop"),tk=false;
function onScroll(){tk=false;var h=document.documentElement.scrollHeight-innerHeight,p=h>0?scrollY/h:0;
  if(prog)prog.style.setProperty("--p",p.toFixed(4));if(top)top.classList.toggle("show",scrollY>innerHeight*1.2)}
addEventListener("scroll",function(){if(!tk){tk=true;requestAnimationFrame(onScroll)}},{passive:true});onScroll();
if(top)top.onclick=function(){scrollTo({top:0,behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"})};

// search dialog with keyboard shortcut "/"
var dlg=document.getElementById("searchDlg"),sb=document.getElementById("searchBtn");
function recent(){return get("wt-recent",[]).filter(function(id){return CL.some(function(c){return c.id===id})})}
function results(q){q=(q||"").trim().toLowerCase();var list=q?CL.filter(function(c){return(c.n+" "+c.en).toLowerCase().indexOf(q)>=0}):recent().map(function(id){return CL.filter(function(c){return c.id===id})[0]}).concat(CL.filter(function(c){return recent().indexOf(c.id)<0})).slice(0,8);
  var box=document.getElementById("searchRes");
  box.innerHTML=(!q&&recent().length?'<p class="eyebrow">'+t("recent")+'</p>':"")+(list.length?list.map(function(c){return'<a href="'+L.base+'country/'+c.s+'/"><img loading="lazy" class="flag" src="/assets/flags/'+c.id+'.svg" alt="" width="22" height="16">'+esc(c.n)+(window.WTF.has(c.id)?' <span class="fav-dot">♥</span>':"")+'</a>'}).join(""):'<p class="note">'+t("search_none")+'</p>')}
function openSearch(){if(!dlg)return;window.WTtrack&&WTtrack("search_open",{});if(dlg.showModal)dlg.showModal();else dlg.setAttribute("open","");var i=document.getElementById("searchIn");i.value="";results("");setTimeout(function(){i.focus()},30)}
if(sb)sb.onclick=openSearch;
if(dlg){document.getElementById("searchIn").oninput=function(){results(this.value)};
  document.getElementById("searchIn").onkeydown=function(e){if(e.key==="Enter"){var a=document.querySelector("#searchRes a");if(a)location.href=a.href}};
  document.getElementById("surprise").onclick=function(){var c=CL[(Math.random()*CL.length)|0];location.href=L.base+"country/"+c.s+"/"};
  dlg.addEventListener("click",function(e){if(e.target===dlg)dlg.close()});document.getElementById("searchX").onclick=function(){dlg.close()}}
document.addEventListener("keydown",function(e){var tag=(e.target.tagName||"").toLowerCase();
  if(e.key==="/"&&tag!=="input"&&tag!=="textarea"&&tag!=="select"){e.preventDefault();openSearch()}
  if(e.key==="Escape"){if(lsw)lsw.open=false;if(dlg&&dlg.open){dlg.close();if(sb)sb.focus()}}});

// footer newsletter
var nl=document.getElementById("nlForm");
if(nl)nl.onsubmit=function(e){e.preventDefault();var em=document.getElementById("nlEmail").value.trim(),msg=document.getElementById("nlMsg");
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msg.textContent=t("lead_err_email");return}
  if(!document.getElementById("nlOk").checked){msg.textContent=t("lead_err_consent");return}
  msg.textContent=t("lead_sending");
  fetch("/api/lead.php",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:em,website:document.getElementById("nlHp").value,source:"newsletter-"+(L.lang||"en")})})
   .then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(r.ok&&j.ok)window.WTtrack&&WTtrack("lead",{source:"newsletter"});msg.textContent=r.ok&&j.ok?t("nl_done"):t("lead_fail")})}).catch(function(){msg.textContent=t("lead_offline")})};

// reveal on scroll (starts visible; only adds a gentle lift)
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){
  var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.add("in");io.unobserve(en.target)}})},{rootMargin:"0px 0px -8% 0px"});
  document.querySelectorAll(".sec-head,.rule,.card,.c-grid section,.tfd,.sharebox,.game,.panel").forEach(function(el){el.classList.add("rv");io.observe(el)})}

if("serviceWorker" in navigator&&location.protocol==="https:"){addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})}
})();
/* country of the visitor (Cloudflare trace, no cookies) used only to preselect "where you live now" */
(function(){var M={ES:"es",GB:"uk",US:"us",DE:"de",FR:"fr",IT:"it",PT:"pt",NL:"nl"};
  var has=function(){try{return !!localStorage.getItem("wtp")}catch(e){return false}};if(has())return;
  var apply=function(cc){var v=M[cc]||"other";["fromC","cpFrom","sFrom","rFrom","eFrom"].forEach(function(id){var s=document.getElementById(id);if(!s||s.dataset.touched)return;if(!s.querySelector('option[value="'+v+'"]'))return;if(s.value!==v){s.value=v;s.dispatchEvent(new Event("change",{bubbles:true}))}})};
  document.addEventListener("change",function(e){if(e.isTrusted&&e.target&&e.target.id)e.target.dataset.touched="1"},true);
  var c=null;try{c=sessionStorage.getItem("wt-geo")}catch(e){}
  var later=function(fn){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){setTimeout(fn,0)});else setTimeout(fn,0)};
  if(c){later(function(){apply(c)});return}
  fetch("/cdn-cgi/trace").then(function(r){return r.text()}).then(function(x){var m=x.match(/loc=([A-Z]{2})/);if(m){try{sessionStorage.setItem("wt-geo",m[1])}catch(e){}later(function(){apply(m[1])})}}).catch(function(){});
})();
