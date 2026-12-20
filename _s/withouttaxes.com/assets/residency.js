(function(){
"use strict";
var T=window.T,L=window.L,O=window.WO||{tx:{},src:{}};
var g=function(id){return document.getElementById(id)};
var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var from=g("rFrom");if(!from)return;
var DEF={es:"es",de:"de",fr:"fr",it:"it",pt:"pt"};
try{var P=JSON.parse(localStorage.getItem("wtp")||"null");if(P&&O.tx[P.res])from.value=P.res;else from.value=DEF[L.lang]||(L.lang==="en"?"uk":"es")}catch(e){from.value=DEF[L.lang]||"uk"}
try{var q=new URLSearchParams(location.search).get("from");if(q&&O.tx[q])from.value=q}catch(e){}
function yes(id){return g(id).value==="1"}
function labels(c){document.querySelectorAll("[data-k]").forEach(function(el){el.textContent=t(el.dataset.k,{c:c})});g("fUs").hidden=from.value!=="us"}
var TR={};function run(){var o=from.value;if(!TR[o]){TR[o]=1;window.WTtrack&&WTtrack("tool_use",{tool:"residency",from:o});}var c=from.options[from.selectedIndex].text;labels(c);
  var d=Math.max(0,+g("rDays").value||0),home=yes("rHome"),fam=yes("rFam"),biz=yes("rBiz"),low=yes("rLow"),cert=yes("rCert"),us=o==="us"&&yes("rUs");
  var why=[],hard=false,soft=0;
  var add=function(k,p,isHard){why.push(t(k,p));if(isHard)hard=true;else soft++};
  if(o==="uk"){
    if(d>=183)add("w2_days",{d:d,c:c,n:183},1);
    else if(d>=16){why.push(t("w2_uk_mid"));soft++;if(home)add("w2_home",{c:c});if(fam)add("w2_fam",{c:c});if(biz)add("w2_biz",{c:c})}
  }else if(o==="nl"){
    var n=(home?1:0)+(fam?1:0)+(biz?1:0)+(d>=183?1:0);
    if(home)add("w2_home",{c:c});if(fam)add("w2_fam",{c:c});if(biz)add("w2_biz",{c:c});if(d>=183)add("w2_days",{d:d,c:c,n:183});
    if(n>=2)hard=true;
  }else{
    var thr=183;
    if(o==="es"?d>thr:d>=thr)add("w2_days",{d:d,c:c,n:thr},1);
    else if(o==="es"&&!cert&&d>90){why.push(t("res_w_spor"));soft++}
    if(us)add("w2_us",{},1);
    if(biz)add("w2_biz",{c:c},o==="es"||o==="fr");
    if(fam)add("w2_fam",{c:c},(o==="fr"||o==="it")||(o==="es"&&!cert));
    if(home)add("w2_home",{c:c},o==="de"||o==="pt"||o==="it");
  }
  if(low&&(o==="es"||o==="it"||o==="pt"||o==="de"))add("w2_low",{c:c},o!=="de");
  if(cert&&!hard&&soft)why.push(t("w2_cert"));
  var out=g("resOut"),ul=why.length?'<ul>'+why.map(function(w){return"<li>"+esc(w)+"</li>"}).join("")+'</ul>':"",hd='<p class="eyebrow">'+t("result")+'</p>';
  if(hard){out.className="verdict bad";out.innerHTML=hd+'<h2>'+esc(t("r2_yes",{c:c}))+'</h2>'+ul+'<p>'+esc(t("r2_yes_p",{c:c}))+'</p>'}
  else if(soft){out.className="verdict";out.innerHTML=hd+'<h2>'+esc(t("r2_grey",{c:c}))+'</h2>'+ul+'<p>'+esc(t("res_r_grey_p"))+'</p>'}
  else{out.className="verdict good";out.innerHTML=hd+'<h2>'+esc(t("r2_no",{c:c}))+'</h2><p>'+esc(t("w2_none"))+'</p>'}
  var X=O.tx[o]||{tests:[],ext:[]},S=(O.src||{})[o]||[];
  g("rRules").innerHTML='<h2>'+esc(t("r2_rules_h",{c:c}))+'</h2>'+X.tests.map(function(r){return'<p><b>'+esc(r.t)+'.</b> '+esc(r.x)+'</p>'}).join("")+
    (X.ext&&X.ext.length?'<h3>'+esc(t("r2_ext_h"))+'</h3>'+X.ext.map(function(r){return'<p><b>'+esc(r.t)+'.</b> '+esc(r.x)+'</p>'}).join(""):"")+
    (S.length?'<p class="eyebrow" style="margin-top:20px">'+esc(t("r2_src"))+'</p><ul class="srcs">'+S.map(function(s){return'<li><a href="'+esc(s.u)+'" rel="noopener" target="_blank">'+esc(s.t)+'</a></li>'}).join("")+'</ul>':"")+
    '<p class="muted">'+esc(t("res_note"))+'</p>';
}
["rFrom","rDays","rHome","rFam","rBiz","rLow","rCert","rUs"].forEach(function(id){var el=g(id);if(el){el.addEventListener("input",run);el.addEventListener("change",run)}});run();
})();
