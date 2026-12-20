(function(){
"use strict";
var T=window.T,L=window.L,O=window.WO||{tx:{},src:{}};
var g=function(id){return document.getElementById(id)};
var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var NUM=new Intl.NumberFormat(L.num,{maximumFractionDigits:0}),eur=function(v){return"€"+NUM.format(Math.round(v))};
var from=g("eFrom");if(!from)return;
var DEF={es:"es",de:"de",fr:"fr",it:"it",pt:"pt"};
try{var P=JSON.parse(localStorage.getItem("wtp")||"null");from.value=(P&&O.tx[P.res])?P.res:(DEF[L.lang]||(L.lang==="en"?"uk":"es"))}catch(e){from.value="uk"}
try{var q=new URLSearchParams(location.search).get("from");if(q&&O.tx[q])from.value=q}catch(e){}
function bands(x,b){return window.WTX?window.WTX.bands(x,b):x*.25}
// rough rules per origin: does it apply, and an estimate of the tax on the gain
var R={
 es:function(v,c,big,pct,yrs){if(!yrs||!(v>4e6||(pct>25&&big>1e6)))return null;return bands(Math.max(0,v-c),[[6000,.19],[50000,.21],[200000,.23],[300000,.27],[null,.30]])},
 de:function(v,c,big,pct,yrs){if(!yrs||!(pct>=1||v>=5e5))return null;return Math.max(0,v-c)*0.6*0.45*1.055},
 fr:function(v,c,big,pct,yrs){if(!yrs||!(v>=8e5||pct>=50))return null;return Math.max(0,v-c)*0.314},
 nl:function(v,c,big,pct){if(pct<5)return null;return bands(Math.max(0,v-c),[[68843,.245],[null,.31]])},
 us:function(v,c){if(v<2e6/1.163)return null;return Math.max(0,v-c-910000*0.86)*0.238},
 uk:function(){return false},it:function(){return false},pt:function(){return false}};
function labels(c){document.querySelectorAll("[data-k]").forEach(function(el){el.textContent=t(el.dataset.k,{c:c})});g("eUsNote").hidden=from.value!=="us"}
var TR={};function run(){var o=from.value;if(!TR[o]){TR[o]=1;window.WTtrack&&WTtrack("tool_use",{tool:"exit",from:o});}var c=from.options[from.selectedIndex].text;labels(c);
  var v=+g("eVal").value||0,cost=+g("eCost").value||0,big=+g("eBig").value||0,pct=+g("ePct").value||0,yrs=g("eYears").value==="1",eu=g("eDest").value==="eu";
  var X=(O.tx[o]||{}).exit||{cond:[]},r=R[o](v,cost,big,pct,yrs),out=g("exOut"),hd='<p class="eyebrow">'+t("result")+'</p>';
  if(r===false){out.className="verdict good";out.innerHTML=hd+'<h2>'+esc(t("x2_none",{c:c}))+'</h2><p>'+esc(X.how||"")+'</p>'}
  else if(r===null){out.className="verdict good";out.innerHTML=hd+'<h2>'+esc(t("x2_no"))+'</h2>'+(X.cond.length?'<ul>'+X.cond.map(function(x){return'<li>'+esc(x)+'</li>'}).join("")+'</ul>':"")}
  else{out.className="verdict bad";out.innerHTML=hd+'<h2>'+esc(t("x2_yes",{c:c}))+'</h2><p>'+esc(t("x2_gain"))+' <b class="num">'+eur(Math.max(0,v-cost))+'</b></p><p class="big num">'+eur(r)+'</p><p>'+esc(t("x2_est"))+'</p>'+
    (o==="es"?'<p>'+esc(eu?t("ex_eu_t"):t("ex_out_t"))+'</p>':(X.defer?'<p>'+esc(X.defer)+'</p>':""))}
  var S=(O.src||{})[o]||[],sec=function(h,x){return x?'<h3>'+esc(t(h))+'</h3><p>'+esc(x)+'</p>':""};
  g("eRules").innerHTML='<h2>'+esc(X.t||"")+'</h2>'+(X.cond.length?'<h3>'+esc(t("x2_cond_h"))+'</h3><ul>'+X.cond.map(function(x){return'<li>'+esc(x)+'</li>'}).join("")+'</ul>':"")+
    sec("x2_how_h",X.how)+sec("x2_defer_h",X.defer)+sec("x2_ret_h",X.ret)+
    (S.length?'<p class="eyebrow" style="margin-top:20px">'+esc(t("r2_src"))+'</p><ul class="srcs">'+S.map(function(s){return'<li><a href="'+esc(s.u)+'" rel="noopener" target="_blank">'+esc(s.t)+'</a></li>'}).join("")+'</ul>':"")+
    '<p class="muted">'+esc(t("ex_note"))+'</p>';
}
["eFrom","eVal","eCost","eBig","ePct","eYears","eDest"].forEach(function(id){g(id).addEventListener("input",run);g(id).addEventListener("change",run)});run();
})();
