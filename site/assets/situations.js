(function(){
"use strict";
var T=window.T,L=window.L,DATA=window.WT,S=window.WS||{d:{},r:{},col:{}};
var g=function(id){return document.getElementById(id)};
var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var NUM=new Intl.NumberFormat(L.num,{maximumFractionDigits:0}),eur=function(v){return(v<0?"−":"")+"€"+NUM.format(Math.abs(Math.round(v)))};
var B=function(x,b){return window.WTX.bands(Math.max(0,x),b)};
var CALC={zero:function(){return function(){return 0}},rate:function(s){return function(i){return Math.max(0,i-(s.exempt||0))*s.r}},cap:function(s){return function(i){return Math.min(i,s.cap)*s.r}},fixed:function(s){return function(){return s.v}}};
var C=DATA.countries.map(function(c){var o=Object.assign({},c);o.calc=(CALC[c.calc.k]||CALC.zero)(c.calc);return o});
// simplified headline rates of the country you live in now (EUR)
var CR_O={es:function(x){return B(x,window.WTX.B.es)},uk:function(x){return x*.24},de:function(x,h){return h?0:x*.443},fr:function(x){return x*.314},it:function(x){return x*.33},us:function(x,h){return x*(h?.238:.408)},pt:function(x,h){return h?0:x*.28},nl:function(){return 0},other:function(x){return x*.25}};
var CO_O={es:[.25,"es"],uk:[.25,"uk"],de:[.30,"de"],fr:[.25,"fr"],it:[.24,"it"],us:[.21,"us"],pt:[.19,"pt"],nl:[.258,"nl"],other:[.25,"other"]};
var PB={es:[[12450,.19],[20200,.24],[35200,.30],[60000,.37],[300000,.45],[null,.47]],uk:[[14456,0],[57811,.20],[143911,.40],[null,.45]],de:[[12096,0],[17443,.14],[68480,.24],[277825,.42],[null,.45]],
  fr:[[11497,.091],[29315,.201],[83823,.391],[180294,.501],[null,.541]],it:[[8500,0],[28000,.23],[50000,.35],[null,.43]],us:[[13846,0],[24510,.10],[57104,.12],[104404,.22],[178880,.24],[null,.32]],
  pt:[[8059,.125],[12160,.16],[17233,.215],[22306,.244],[28400,.314],[41629,.349],[44987,.431],[83696,.446],[null,.48]],nl:[[38441,.1792],[76817,.3748],[null,.495]],other:[[null,.20]]};
var mode=g("sMode"),from=g("sFrom");
var DEF={es:"es",de:"de",fr:"fr",it:"it",pt:"pt"};
try{var P=JSON.parse(localStorage.getItem("wtp")||"null");from.value=(P&&CO_O[P.res])?P.res:(DEF[L.lang]||(L.lang==="en"?"uk":"other"))}catch(e){}
try{var qm=new URLSearchParams(location.search).get("m");if(qm&&g("sMode").querySelector('option[value="'+qm+'"]'))mode.value=qm}catch(e){}
var dsel=g("sDest");dsel.innerHTML=C.slice().sort(function(a,b){return a.n.localeCompare(b.n)}).map(function(c){return'<option value="'+c.id+'">'+esc(c.n)+'</option>'}).join("");dsel.value="ge";
function num(id){return Math.max(0,+g(id).value||0)}
function row(c,pay,keep,rule,i){return'<div class="sx-row"><span class="pos num">'+(i+1)+'</span><img class="flag" src="/assets/flags/'+c.id+'.svg" alt="" width="22" height="16" loading="lazy"><span class="sx-n"><a href="'+L.base+'country/'+c.slug+'/">'+esc(c.n)+'</a>'+(rule?'<small>'+esc(rule)+'</small>':"")+'</span><span class="num sx-p">'+eur(pay)+'</span><b class="num sx-k">'+keep+'</b></div>'}
function list(items,head){return'<div class="sx-head"><span></span><span></span><span>'+esc(t("sx_rank_h"))+'</span><span>'+esc(t("sx_pay"))+'</span><span>'+esc(head)+'</span></div>'+items.map(function(x,i){return row(x.c,x.pay,x.k,x.rule,i)}).join("")}
function show(){var m=mode.value;document.querySelectorAll("[data-m]").forEach(function(el){el.hidden=el.dataset.m.split(" ").indexOf(m)<0})}
function run(){show();var m=mode.value,o=from.value,out=g("sxOut"),R=S.r||{},sum="",body="";
  if(m==="crypto"){var gain=num("sGain"),held=g("sHeld").value==="1",home=(CR_O[o]||CR_O.other)(gain,held);
    var it=C.filter(function(c){return S.d[c.id]}).map(function(c){var pay=gain*S.d[c.id].cr;return{c:c,pay:pay,v:home-pay,k:(home-pay>=0?"+":"")+eur(home-pay),rule:(R[c.id]||{}).crr}}).sort(function(a,b){return b.v-a.v});
    sum=[t("sx_today"),eur(home)];body=list(it,t("sx_save"))}
  else if(m==="company"){var pr=num("sProfit"),oc=CO_O[o]||CO_O.other,homeKeep=pr*(1-oc[0])-window.WTX.HOME[oc[1]](pr*(1-oc[0]));
    var it2=C.filter(function(c){return S.d[c.id]}).map(function(c){var d=S.d[c.id].co,keep=pr*(1-d[0])*(1-d[1]);return{c:c,pay:pr-keep,v:keep,k:eur(keep)+' <em>('+(keep-homeKeep>=0?"+":"")+eur(keep-homeKeep)+')</em>',rule:(R[c.id]||{}).cor}}).sort(function(a,b){return b.v-a.v});
    sum=[t("sx_today")+" · "+t("sx_keep"),eur(homeKeep)];body=list(it2,t("sx_keep"))}
  else if(m==="pension"){var pe=num("sPension"),hp=B(pe,PB[o]||PB.other);
    var it3=C.filter(function(c){return S.d[c.id]}).map(function(c){var pay=pe*S.d[c.id].pe;return{c:c,pay:pay,v:hp-pay,k:(hp-pay>=0?"+":"")+eur(hp-pay),rule:(R[c.id]||{}).per}}).sort(function(a,b){return b.v-a.v});
    sum=[t("sx_today"),eur(hp)];body=list(it3,t("sx_save"))}
  else if(m==="couple"){var a=num("sInc1"),b=num("sInc2"),H=window.WTX.HOME[o]||window.WTX.HOME.other,hc=H(a)+H(b);
    var it4=C.filter(function(c){return !c.list}).map(function(c){var pay=c.calc(a)+c.calc(b);return{c:c,pay:pay,v:hc-pay,k:(hc-pay>=0?"+":"")+eur(hc-pay),rule:c.pr}}).sort(function(a,b){return b.v-a.v});
    sum=[t("sx_today"),eur(hc)];body=list(it4,t("sx_save"))}
  else{var c=C.filter(function(x){return x.id===dsel.value})[0],ppl=Math.max(1,num("sPeople")),col=(S.col||{})[c.id]||2500;
    var rent=Math.round(col*.45*ppl/1.6)*3,parts=[[t("sx_flights"),num("sFlights")*ppl],[t("sx_ship"),num("sShip")],[t("sx_fees"),num("sFees")],[t("sx_setup"),num("sSetup")],[t("sx_rent"),rent]];
    var total=parts.reduce(function(s,p){return s+p[1]},0),inc=num("sAmount"),H2=window.WTX.HOME[o]||window.WTX.HOME.other,save=H2(inc)-c.calc(inc),months=save>0?Math.ceil(total/(save/12)):0;
    sum=[t("sx_total"),eur(total)];
    body='<div class="sx-parts">'+parts.map(function(p){return'<div><span>'+esc(p[0])+'</span><b class="num">'+eur(p[1])+'</b></div>'}).join("")+'<div class="sx-tot"><span>'+esc(t("sx_save"))+'</span><b class="num">'+(save>=0?"+":"")+eur(save)+'</b></div></div><p class="sx-pb">'+esc(save>0?t("sx_payback",{n:months}):t("sx_nopay"))+'</p>'}
  out.innerHTML='<div class="sx-sum"><span>'+esc(sum[0])+'</span><b class="num">'+sum[1]+'</b></div>'+body+'<p class="muted">'+esc(t("sx_origin_note"))+' '+esc(t("sx_note"))+'</p>';
  if(!run.done){run.done=1;window.WTtrack&&WTtrack("tool_use",{tool:"situations",mode:m})}}
document.querySelectorAll("#sxForm input,#sxForm select").forEach(function(el){el.addEventListener("input",run);el.addEventListener("change",run)});run();
})();
