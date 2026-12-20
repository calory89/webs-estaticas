/* Without Taxes: cookie consent. Nothing that sets cookies loads until the visitor accepts. */
(function(){
"use strict";
var T=window.T||{},L=window.L||{base:"/"};
var t=function(k){return T[k]||k};
var KEY="wt-consent",GA2="G-FJKJE77K4V",CL2="z4eqcmaic7";
function get(){try{return localStorage.getItem(KEY)}catch(e){return null}}
function set(v){try{localStorage.setItem(KEY,v);localStorage.setItem(KEY+"-at",new Date().toISOString())}catch(e){}}
var loaded=false;
function loadAll(){if(loaded)return;loaded=true;
  document.dispatchEvent(new Event("wt:consent")); // Zaraz tools (GA4 + Clarity of this site) wait for this
  window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){dataLayer.push(arguments)};
  gtag("consent","update",{analytics_storage:"granted",ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied"});
  var s=document.createElement("script");s.async=true;s.src="https://www.googletagmanager.com/gtag/js?id="+GA2;document.head.appendChild(s);
  gtag("js",new Date());gtag("config",GA2,{anonymize_ip:true});
  (function(c,l,a,r,i,tt,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};tt=l.createElement(r);tt.async=1;tt.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(tt,y)})(window,document,"clarity","script",CL2);
  try{window.clarity("consentv2",{ad_Storage:"denied",analytics_Storage:"granted"});window.clarity("set","site","withouttaxes")}catch(e){}
  flush()}
// event tracking: queued until consent, dropped if refused
var Q=[];
window.WTtrack=function(name,params){params=params||{};params.lang=L.lang;if(get()!=="all"){if(get()!=="none")Q.push([name,params]);return}
  try{if(window.gtag)gtag("event",name,params)}catch(e){}try{if(window.zaraz&&zaraz.track)zaraz.track(name,params)}catch(e){}try{if(window.clarity)clarity("event",name)}catch(e){}};
function flush(){var q=Q;Q=[];q.forEach(function(x){window.WTtrack(x[0],x[1])})}
function banner(){var old=document.getElementById("ckBar");if(old){old.hidden=false;return}
  var d=document.createElement("div");d.className="ckbar";d.id="ckBar";d.setAttribute("role","dialog");d.setAttribute("aria-live","polite");d.setAttribute("aria-label",t("ck_title"));
  d.innerHTML='<div class="ck-in"><p><b>'+t("ck_title")+'</b> '+t("ck_text")+' <a href="'+L.base+'privacy/">'+t("ck_more")+'</a></p><div class="ck-b"><button type="button" class="btn" id="ckNo">'+t("ck_reject")+'</button><button type="button" class="btn solid" id="ckYes">'+t("ck_accept")+'</button></div></div>';
  document.body.appendChild(d);
  document.getElementById("ckYes").onclick=function(){set("all");d.hidden=true;loadAll()};
  document.getElementById("ckNo").onclick=function(){set("none");d.hidden=true;Q=[]}}
var c=get();
if(c==="all"){var go=function(){loadAll()};["pointerdown","keydown","touchstart","scroll"].forEach(function(e){addEventListener(e,go,{once:true,passive:true})});setTimeout(go,3500)}
else if(c!=="none"){if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",banner);else banner()}
document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("[data-ck]");if(a){e.preventDefault();banner()}});
})();
