(function(){
"use strict";
var AB="a";try{AB=localStorage.getItem("wt-ab-hero")||(Math.random()<.5?"a":"b");localStorage.setItem("wt-ab-hero",AB)}catch(e){}
(function(){var h1=document.querySelector(".hero h1, .hero-grid h1");if(AB==="b"&&h1&&window.T&&window.T.rk_h2){h1.textContent=window.T.rk_h2+" "+new Date().getFullYear()}setTimeout(function(){window.WTtrack&&WTtrack("ab_view",{exp:"hero1",v:AB})},50)})();
function near(el,fn){if(!el||!("IntersectionObserver" in window)){fn();return}var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();fn()}},{rootMargin:"900px 0px"});io.observe(el)}
function mapSvg(){return window.__wtMap||(window.__wtMap=fetch("/assets/map.svg").then(function(r){return r.text()}))}

var T=window.T,L=window.L,DATA=window.WT;
function t(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s}
var NUM=new Intl.NumberFormat(L.num,{maximumFractionDigits:0});
var eur=function(v){return "€"+NUM.format(Math.round(v))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var CALC={zero:function(){return function(){return 0}},rate:function(s){return function(i){return Math.max(0,i-(s.exempt||0))*s.r}},cap:function(s){return function(i){return Math.min(i,s.cap)*s.r}},fixed:function(s){return function(){return s.v}}};
var C=DATA.countries.map(function(c){var o=Object.assign({},c);o.calc=CALC[c.calc.k](c.calc);return o});
var byId={};C.forEach(function(c){byId[c.id]=c});
var W={ambos:{p:.30,c:.30,cost:.13,ease:.14,life:.13},vivir:{p:.45,c:0,cost:.15,ease:.20,life:.20},empresa:{p:.15,c:.50,cost:.15,ease:.20,life:0}};
var WL={p:t("w_p"),c:t("w_c"),cost:t("w_cost"),ease:t("w_ease"),life:t("w_life")};
var NEAR={ad:1,mc:1,pt:1,cy:1,mt:1,bg:1,hu:1,gr:1,it:1,me:1,ge:1};
var ls=null;try{ls=window.localStorage}catch(e){}
var get=function(k,d){try{var v=ls&&ls.getItem(k);return v?JSON.parse(v):d}catch(e){return d}};
var put=function(k,v){try{ls&&ls.setItem(k,JSON.stringify(v))}catch(e){}};
var st=Object.assign({goal:"ambos",zone:"all",cheap:false,eu:false,nolist:true},get("wt",{}));st.open=null;st.all=false;
var P=get("wtp",null);
var cmpSel=[];
var FAV=window.WTF||{has:function(){return false},toggle:function(){},list:function(){return[]},clear:function(){}};
function drawFav(){var box=document.getElementById("shortlist"),ids=FAV.list().filter(function(i){return byId[i]});box.hidden=!ids.length;if(!ids.length)return;
  document.getElementById("favList").innerHTML=ids.map(function(i){var c=byId[i];return'<a class="chip fav-chip" href="'+L.base+'country/'+c.slug+'/"><img loading="lazy" class="flag" src="/assets/flags/'+c.id+'.svg" alt="" width="18" height="13">'+esc(c.n)+'</a>'}).join("")+
   (ids.length>1?'<a class="btn solid" href="'+L.base+'compare/#'+ids.slice(0,3).join("-")+'">'+t("fav_compare")+'</a>':"")+'<button type="button" class="link" id="favClear">'+t("fav_clear")+'</button>';
  document.getElementById("favClear").onclick=function(){FAV.clear();render()}}
var save=function(){put("wt",{goal:st.goal,zone:st.zone,cheap:st.cheap,eu:st.eu,nolist:st.nolist})};
var nonEU=function(){return P&&["uk","us","ru","cn","in","latam","other"].indexOf(P.nat)>=0};
var rich=function(){return P&&(P.wealth==="1-4"||P.wealth==="4+")};

function adj(c){var r={a:0,notes:[],out:null};if(!P)return r;
  if(P.res===c.id)r.out=t("x_res");
  if(P.nat==="fr"&&c.id==="mc")r.out=t("x_fr_mc");
  if(nonEU()&&c.eu){r.a-=8;r.notes.push(t("n_visa"))}
  var need=c.md;if(rich()&&c.id==="ge")need=0;if(rich()&&c.id==="ad")need=90;
  var can=P.days==="183"?365:P.days==="90"?182:89;
  if(need>can){r.a-=need>=183?16:10;r.notes.push(t("n_days",{d:need}))}
  if(c.id==="it"){if(P.income<1100000){r.a-=12;r.notes.push(t("n_it"))}else r.a+=10}
  if(c.id==="gr"){if(P.income<380000){r.a-=8;r.notes.push(t("n_gr"))}else r.a+=8}
  if(c.id==="mt"&&P.income<80000){r.a-=5;r.notes.push(t("n_mt"))}
  if(c.cost<=2&&P.wealth==="lt1"){r.a-=8;r.notes.push(t("n_cost"))}
  if(P.prio==="near"&&NEAR[c.id])r.a+=6;
  if(P.prio==="cheap")r.a+=(c.cost-5)*1.2;
  if(P.prio==="life")r.a+=(c.life-5)*1.2;
  if(P.prio==="tax")r.a+=((c.p+c.c)/2-5)*1.2;
  return r}
var listPen=function(){return !P||P.nat==="es"};
function score(c){var w=W[st.goal],s=0;for(var k in w)s+=w[k]*c[k];s*=10;if(c.list&&listPen())s-=15;s+=adj(c).a;return Math.max(0,Math.min(100,Math.round(s)))}

// ---------- filters ----------
function seg(id,key){var el=document.getElementById(id);
  el.querySelectorAll("button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===st[key]);
    b.onclick=function(){st[key]=b.dataset.v;save();render();drawMap()}})}
seg("goal","goal");seg("zone","zone");
[["fCheap","cheap"],["fEu","eu"],["fList","nolist"]].forEach(function(p){var el=document.getElementById(p[0]);el.checked=!!st[p[1]];el.onchange=function(){st[p[1]]=el.checked;save();render()}});

function cmpBar(){var bar=document.getElementById("cmpbar");bar.hidden=!cmpSel.length;
  bar.querySelector("span").textContent=cmpSel.map(function(id){return byId[id].n}).join(" · ");
  bar.querySelector("a").href=L.base+"compare/#"+cmpSel.join("-")}

function render(){
  var outs=C.filter(function(c){return adj(c).out});
  var rows=C.filter(function(c){return !adj(c).out&&(st.zone==="all"||c.z===st.zone)&&(!st.cheap||c.cheap)&&(!st.eu||c.eu)&&(!st.nolist||!c.list)})
    .map(function(c){return{c:c,s:score(c)}}).sort(function(a,b){return b.s-a.s});
  document.getElementById("count").textContent=t("count",{a:rows.length,b:C.length});
  document.getElementById("rkEyebrow").textContent=P?t("rk_eyebrow_p"):t("rk_eyebrow");
  document.getElementById("rkTitle").textContent=P?t("rk_h2_p"):t("rk_h2");
  document.querySelectorAll("#goal button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===st.goal)});
  var Lst=document.getElementById("list");
  if(!rows.length){Lst.innerHTML='<p class="empty">'+t("empty")+'</p>';return}
  var LIM=(st.all||rows.length<=12)?rows.length:10;Lst.innerHTML=rows.slice(0,LIM).map(function(r,i){var c=r.c,open=st.open===c.id,a=adj(c);
    var lab=c.cost>=8?t("c_cheap"):c.cost>=5?t("c_mid"):t("c_dear");
    var cells='<div class="cell"><small>'+t("c_income")+'</small><b>'+esc(c.pr)+'</b></div><div class="cell"><small>'+t("c_company")+'</small><b>'+esc(c.cr)+'</b></div><div class="cell"><small>'+t("c_res")+'</small><b>'+lab+'</b></div>';
    var tags=(c.eu?'<span class="tag">'+t("tag_eu")+'</span>':"")+c.tags.filter(function(x){return x!==t("tag_eu")}).map(function(x){return'<span class="tag">'+esc(x)+'</span>'}).join("")+(c.list?'<span class="tag warn">'+t("tag_list")+'</span>':"");
    var inC=cmpSel.indexOf(c.id)>=0;
    return '<div class="row'+(open?" open":"")+'"><button type="button" aria-expanded="'+open+'" aria-controls="d-'+c.id+'" data-id="'+c.id+'">'+
      '<span class="pos num">'+(i+1)+'</span>'+
      '<span style="min-width:0"><span class="cname"><img class="flag" src="/assets/flags/'+c.id+'.svg" alt="" width="22" height="16" loading="lazy">'+esc(c.n)+'</span><div class="csub">'+esc(c.sub)+'</div>'+a.notes.map(function(n){return'<div class="pnote">'+esc(n)+'</div>'}).join("")+'<div class="tags">'+tags+'</div></span>'+
      cells+'<span class="score"><b class="num">'+r.s+'</b><span class="bar"><i style="width:'+r.s+'%"></i></span></span><span class="chev" aria-hidden="true">›</span><span class="mcells">'+cells.split('class="cell"').join('')+'</span></button>'+
      '<div class="detail" id="d-'+c.id+'"'+(open?"":" hidden")+'><div><h4>'+t("d_how")+'</h4><p>'+esc(c.how)+'</p></div><div><h4>'+t("d_days")+'</h4><p>'+esc(c.days)+'</p></div><div><h4>'+t("d_fine")+'</h4><p>'+esc(c.fine)+'</p></div>'+
      '<div class="dlinks"><a class="btn solid" href="'+L.base+'country/'+c.slug+'/">'+t("d_full",{c:esc(c.n)})+' <span class="arr">→</span></a><button type="button" class="btn favbtn" data-fav="'+c.id+'" aria-pressed="'+FAV.has(c.id)+'">'+(FAV.has(c.id)?"♥ "+t("fav_in"):"♡ "+t("fav_add"))+'</button><button type="button" class="btn cmpbtn" data-cmp="'+c.id+'" aria-pressed="'+inC+'">'+(inC?t("d_cmp_in"):t("d_cmp_add"))+'</button></div></div></div>'}).join("")+
    (LIM<rows.length?'<div class="rk-more"><button type="button" class="btn" id="rkMore">'+t("rk_more",{a:rows.length})+' <span class="arr">↓</span></button></div>':"")+(outs.length?'<p class="empty" style="padding:16px 8px">'+t("out")+' '+outs.map(function(c){return'<b>'+esc(c.n)+'</b> ('+esc(adj(c).out)+')'}).join(" ")+'</p>':"");
  var rm=document.getElementById("rkMore");if(rm)rm.onclick=function(){st.all=true;render()};Lst.querySelectorAll(".row>button").forEach(function(b){b.onclick=function(){st.open=st.open===b.dataset.id?null:b.dataset.id;render()}});
  Lst.querySelectorAll(".favbtn").forEach(function(b){b.onclick=function(){FAV.toggle(b.dataset.fav);render()}});
  drawFav();
  Lst.querySelectorAll(".cmpbtn").forEach(function(b){b.onclick=function(){var id=b.dataset.cmp;cmpSel=cmpSel.indexOf(id)>=0?cmpSel.filter(function(x){return x!==id}):cmpSel.concat(id).slice(-3);render();cmpBar()}});
  var w=W[st.goal];
  document.getElementById("weights").innerHTML=Object.keys(WL).map(function(k){return'<div><span>'+WL[k]+'</span><span class="bar"><i style="width:'+w[k]*200+'%"></i></span><b class="num">'+Math.round(w[k]*100)+'%</b></div>'}).join("");
}

// ---------- quiz ----------
var Q=[
 {k:"nat",o:[["es","o_nat_es"],["uk","o_nat_uk"],["us","o_nat_us","o_nat_us_s"],["de","o_nat_de"],["fr","o_nat_fr"],["it","o_nat_it"],["eu","o_nat_eu"],["ru","o_nat_ru"],["cn","o_nat_cn"],["in","o_nat_in"],["latam","o_nat_latam"],["other","o_nat_other"]]},
 {k:"res",o:[["es","o_res_es"],["uk","o_res_uk"],["us","o_res_us"],["de","o_res_de"],["fr","o_res_fr"],["it","o_res_it"],["pt","o_res_pt"],["nl","o_res_nl"],["latam","o_res_latam"],["other","o_res_other"]]},
 {k:"work",o:[["empleado","o_work_emp","o_work_emp_s"],["autonomo","o_work_free","o_work_free_s"],["empresa","o_work_biz","o_work_biz_s"],["rentista","o_work_inv","o_work_inv_s"],["crypto","o_work_crypto","o_work_crypto_s"],["retired","o_work_ret","o_work_ret_s"]]},
 {k:"income",num:true},
 {k:"wealth",o:[["lt1","o_w_lt1"],["1-4","o_w_1_4"],["4+","o_w_4"]]},
 {k:"family",o:[["solo","o_fam_solo"],["con","o_fam_with"],["queda","o_fam_stay"]]},
 {k:"days",o:[["183","o_days_183","o_days_183_s"],["90","o_days_90","o_days_90_s"],["lt90","o_days_lt90"]]},
 {k:"prio",o:[["tax","o_prio_tax"],["near","o_prio_near"],["cheap","o_prio_cheap"],["life","o_prio_life"]]}
];
var qi=0,draft={};
function lab(k,v){var q=Q.filter(function(x){return x.k===k})[0];if(!q)return v;if(q.num)return eur(v);var o=q.o.filter(function(x){return x[0]===v})[0];return o?t(o[1]):v}
function drawQ(){var card=document.getElementById("qcard");
  if(qi>=Q.length){P=Object.assign({},draft);put("wtp",P);window.WTtrack&&WTtrack("quiz_complete",{res:draft.res,nat:draft.nat,work:draft.work,ab:AB});try{fetch("/api/lead.php",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action:"ranking"})}).catch(function(){})}catch(e){}
    st.goal={empleado:"vivir",autonomo:"ambos",empresa:"empresa",rentista:"vivir",crypto:"vivir",retired:"vivir"}[P.work]||"ambos";save();
    var fc=document.getElementById("fromC");var m={es:"es",uk:"uk",us:"us",de:"de",fr:"fr",it:"it",pt:"pt",nl:"nl"};fc.value=m[P.res]||"other";
    inc.value=Math.min(5000000,Math.max(20000,P.income||250000));calc();showP();render();drawMap();return}
  var q=Q[qi],cur=draft[q.k];
  var h='<div class="qprog">'+Q.map(function(_,i){return'<i class="'+(i<=qi?"on":"")+'"></i>'}).join("")+'</div><p class="qstep">'+t("q_of",{i:qi+1,qt:Q.length})+'</p><p class="qtitle" id="qt">'+t("q_"+q.k)+'</p><p class="qhelp">'+t("q_"+q.k+"_h")+'</p>';
  if(q.num)h+='<div class="qinput"><input id="qnum" type="number" inputmode="numeric" min="0" step="1000" value="'+(cur||120000)+'" aria-labelledby="qt"><button type="button" class="btn solid" id="qok">'+t("q_next")+'</button></div>';
  else h+='<div class="opts">'+q.o.map(function(o){return'<button type="button" class="opt" data-v="'+o[0]+'" aria-pressed="'+(cur===o[0])+'">'+t(o[1])+(o[2]?'<small>'+t(o[2])+'</small>':"")+'</button>'}).join("")+'</div>';
  h+='<div class="qnav"><button type="button" class="link" id="qback"'+(qi?"":" hidden")+'>'+t("q_back")+'</button><span></span></div>';
  card.innerHTML=h;
  if(q.num){var n=document.getElementById("qnum"),go=function(){draft[q.k]=Math.max(0,+n.value||0);qi++;drawQ()};document.getElementById("qok").onclick=go;n.onkeydown=function(e){if(e.key==="Enter")go()}}
  else card.querySelectorAll(".opt").forEach(function(b){b.onclick=function(){if(qi===0)window.WTtrack&&WTtrack("quiz_start",{ab:AB});draft[q.k]=b.dataset.v;qi++;drawQ()}});
  var bk=document.getElementById("qback");if(bk)bk.onclick=function(){qi--;drawQ()};
}
function alertsFor(){var A=[];if(!P)return A;var w=function(k){A.push({w:1,b:t(k+"_b"),t:t(k+"_t")})},g=function(k){A.push({w:0,b:t(k+"_b"),t:t(k+"_t")})};
  if(P.nat==="us")w("a_us");
  if(P.days!=="183")w("a_es183");
  if(P.res==="es"){if(P.nat==="es")w("a_eslist");if(P.wealth==="4+")w("a_esexit");if(P.wealth==="1-4")g("a_esexit2")}
  if(P.res==="fr")w("a_fr");if(P.res==="de")w("a_de");if(P.res==="uk")w("a_uk");if(P.res==="us"&&P.nat!=="us")w("a_usgc");
  if(["latam","other","nl","it","pt"].indexOf(P.res)>=0)g("a_other");
  if(P.family==="queda")w("a_fam");
  var wk={empleado:"a_emp",empresa:"a_biz",autonomo:"a_free",crypto:"a_crypto",retired:"a_ret"}[P.work];if(wk)g(wk);
  return A}
function topFor(){return C.filter(function(c){return !adj(c).out&&!(c.list&&st.nolist)}).map(function(c){return{c:c,s:score(c)}}).sort(function(a,b){return b.s-a.s}).slice(0,3)}
function showP(){var out=document.getElementById("profileOut"),card=document.getElementById("qcard"),al=document.getElementById("alerts"),lf=document.getElementById("leadForm");
  if(!P){out.hidden=true;al.innerHTML="";lf.hidden=true;return}
  out.hidden=false;document.getElementById("chips").innerHTML=Q.map(function(q){return P[q.k]!=null?'<span class="chip">'+esc(lab(q.k,P[q.k]))+'</span>':""}).join("");
  var top=topFor();
  card.innerHTML='<p class="qstep">'+t("res_eyebrow")+'</p><div class="podium">'+top.map(function(x,i){return'<a class="pod p'+(i+1)+'" href="'+L.base+'country/'+x.c.slug+'/"><span class="pod-n">'+(i+1)+'</span><img loading="lazy" src="/assets/flags/'+x.c.id+'.svg" alt="" width="44" height="33"><b>'+esc(x.c.n)+'</b><em class="num">'+x.s+'</em></a>'}).join("")+'</div><p class="qhelp">'+t("res_p")+'</p><div class="qnav"><a class="btn solid" href="#ranking">'+t("res_cta")+' <span class="arr">→</span></a><button type="button" class="link" id="printR">'+t("res_pdf")+'</button></div>';
  document.getElementById("printR").onclick=function(){document.body.classList.add("print-report");window.print();setTimeout(function(){document.body.classList.remove("print-report")},500)};
  al.innerHTML=alertsFor().map(function(a){return'<div class="alert'+(a.w?" w":"")+'"><b>'+a.b+'</b>'+a.t+'</div>'}).join("");
  lf.hidden=false}
document.getElementById("editP").onclick=function(){draft=Object.assign({},P);qi=0;P=null;put("wtp",null);showP();drawQ();render();drawMap()};

// ---------- lead ----------
var lf=document.getElementById("leadForm");
lf.onsubmit=function(e){e.preventDefault();var msg=document.getElementById("leadMsg"),em=document.getElementById("leadEmail").value.trim();
  if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){msg.textContent=t("lead_err_email");return}
  if(!document.getElementById("leadConsent").checked){msg.textContent=t("lead_err_consent");return}
  var btn=document.getElementById("leadBtn");btn.disabled=true;msg.textContent=t("lead_sending");
  var top=topFor().map(function(x){return x.c.id});
  fetch("/api/lead.php",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({email:em,website:document.getElementById("leadHp").value,profile:P,top:top,source:"perfil-"+L.lang})})
   .then(function(r){return r.json().catch(function(){return{}}).then(function(j){
     if(r.ok&&j.ok){window.WTtrack&&WTtrack("lead",{source:"perfil",ab:AB});msg.textContent=t("lead_done",{c:top.map(function(id){return byId[id].n}).join(", ")});lf.querySelector(".lead-row").hidden=true}
     else{msg.textContent=t("lead_fail");btn.disabled=false}})})
   .catch(function(){msg.textContent=t("lead_offline");btn.disabled=false})};

// ---------- calculator ----------
function bands(x,b){var tx=0,p=0;for(var i=0;i<b.length;i++){if(x>p)tx+=(Math.min(x,b[i][0])-p)*b[i][1];p=b[i][0]}return tx}
var HOME_TAX=window.WTX.HOME;
var inc=document.getElementById("income"),fromC=document.getElementById("fromC");
var PICK=["ae","ge","py","pa","bg","my","cy","ad","hu","mt","gr","it"];
var last={home:0,best:null,save:0,v:0};
function calc(){var v=+inc.value;document.getElementById("amt").textContent=eur(v);
  var hf=HOME_TAX[fromC.value]||HOME_TAX.other,home=hf(v);document.getElementById("esTax").textContent=eur(home);
  var data=PICK.map(function(id){var c=byId[id];return{c:c,save:home-c.calc(v)}}).sort(function(a,b){return b.save-a.save});
  var max=Math.max(home,1);
  document.getElementById("cmp").innerHTML=data.map(function(d){var w=Math.min(100,Math.abs(d.save)/max*100);
    return'<div class="cmp-row"><span><img loading="lazy" class="flag" src="/assets/flags/'+d.c.id+'.svg" alt="" width="18" height="13">'+esc(d.c.n)+'</span><span class="track"><i class="'+(d.save<0?"neg":"")+'" style="width:'+w+'%"></i></span><b class="num"'+(d.save<0?' style="color:var(--warn)"':"")+'>'+(d.save<0?"−":"+")+eur(Math.abs(d.save))+'</b></div>'}).join("");
  var best=P?topFor()[0]:null;var bc=best?best.c:data[0].c;
  last={home:home,v:v,best:bc,save:home-bc.calc(v),fromName:fromC.options[fromC.selectedIndex].text};window.WTS=last;try{localStorage.setItem("wt-last",JSON.stringify({c:bc.id,n:bc.n,s:Math.round(last.save),at:Date.now()}))}catch(e){}shareUrl=location.origin+L.base+"?d="+Math.round(Math.max(0,last.save))+"&c="+bc.id;tfd();drawCard();document.dispatchEvent(new Event("wt:calc"))}
inc.oninput=calc;fromC.onchange=calc;var PB=document.querySelectorAll(".presets button");function markP(){PB.forEach(function(b){b.setAttribute("aria-pressed",String(+b.dataset.v===+inc.value))})}PB.forEach(function(b){b.onclick=function(){inc.value=b.dataset.v;calc();markP()}});inc.addEventListener("input",markP);markP();

// ---------- tax freedom day ----------
var Y=new Date().getFullYear();
var DF=new Intl.DateTimeFormat(L.num,{day:"numeric",month:"long"});
function dayOf(rate){var d=Math.max(0,Math.min(365,Math.round(rate*365)));return{d:d,date:new Date(Date.UTC(Y,0,1+d))}}
function tfd(){var v=last.v||1,a=dayOf(last.home/v),b=dayOf(Math.max(0,last.best.calc(v))/v);
  var fromName=fromC.options[fromC.selectedIndex].text;
  var row=function(name,o,cls){return'<div class="tfd-row '+cls+'"><span class="tfd-name">'+esc(name)+'</span><span class="tfd-track"><i style="width:'+(o.d/365*100)+'%"></i></span><b class="num">'+DF.format(o.date)+'</b></div>'};
  document.getElementById("tfd").innerHTML=row(fromName,a,"now")+row(t("tfd_best",{c:last.best.n}),b,"best")+'<p class="tfd-gain">'+t("tfd_gain",{d:Math.max(0,a.d-b.d)})+'</p>';
  last.tfdA=a;last.tfdB=b}

// ---------- share card ----------
var shareUrl=shareUrl||(location.origin+L.base+"?ref=share");
function drawQR(x,url,px,py,size){if(!window.qrcode)return;try{var q=qrcode(0,"M");q.addData(url);q.make();var n=q.getModuleCount(),m=size/(n+2);x.fillStyle="#FFFFFF";x.fillRect(px,py,size,size);x.fillStyle="#0B1220";for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(px+(c+1)*m,py+(r+1)*m,Math.ceil(m),Math.ceil(m))}catch(e){}}
function drawCard(){var cv=document.getElementById("card");if(!cv||!cv.getContext)return;var x=cv.getContext("2d");
  var F1='"Big Shoulders Display", "Arial Narrow", sans-serif',F2='"IBM Plex Mono", monospace',F3='"IBM Plex Sans", Arial, sans-serif';
  x.fillStyle="#0B1220";x.fillRect(0,0,1200,630);
  x.fillStyle="#162036";for(var i=0;i<14;i++){x.fillRect(60+i*78,520,70,60)}
  x.fillStyle="#8A94A8";x.font="600 26px "+F2;x.fillText("WITHOUT TAXES · "+t("card_title"),60,80);
  x.fillStyle="#8A94A8";x.font="600 24px "+F2;x.fillText(t("card_best"),60,160);
  x.fillStyle="#F2F4F7";x.font="800 110px "+F1;x.fillText(String(last.best?last.best.n:"").toUpperCase().slice(0,20),56,268);
  x.fillStyle="#8A94A8";x.font="600 24px "+F2;x.fillText(t("card_save"),60,340);
  x.fillStyle="#F2C14E";x.font="800 120px "+F1;x.fillText("+"+eur(Math.max(0,last.save||0)),56,450);
  if(last.tfdA){x.fillStyle="#8A94A8";x.font="600 22px "+F2;x.fillText(t("card_tfd")+": "+DF.format(last.tfdA.date)+" → "+DF.format(last.tfdB.date),60,500)}
  x.fillStyle="#F2C14E";x.font="600 30px "+F2;x.fillText("withouttaxes.com",64,562);drawQR(x,shareUrl,1030,440,140);
  var txt=t("share_text",{s:eur(Math.max(0,last.save||0)),c:last.best?last.best.n:""});
  var u=encodeURIComponent(shareUrl),tx=encodeURIComponent(txt);
  document.getElementById("shWa").href="https://wa.me/?text="+tx+"%20"+u;
  document.getElementById("shX").href="https://twitter.com/intent/tweet?text="+tx+"&url="+u;
  document.getElementById("shLi").href="https://www.linkedin.com/sharing/share-offsite/?url="+u;
  document.getElementById("shTg").href="https://t.me/share/url?url="+u+"&text="+tx}
function drawStory(){var cv=document.createElement("canvas");cv.width=1080;cv.height=1920;var x=cv.getContext("2d");
  var F1='"Big Shoulders Display", "Arial Narrow", sans-serif',F2='"IBM Plex Mono", monospace',F3='"IBM Plex Sans", Arial, sans-serif';
  var g=x.createLinearGradient(0,0,0,1920);g.addColorStop(0,"#0B1220");g.addColorStop(1,"#10233A");x.fillStyle=g;x.fillRect(0,0,1080,1920);
  x.fillStyle="#F2C14E";x.beginPath();x.arc(1000,120,260,0,7);x.globalAlpha=.08;x.fill();x.globalAlpha=1;
  x.fillStyle="#F2C14E";x.font="600 34px "+F2;x.fillText("WITHOUT TAXES",80,150);
  x.fillStyle="#F2F4F7";x.font="800 92px "+F1;var tt=t("sh_story_t").toUpperCase(),words=tt.split(" "),line="",y=290;
  words.forEach(function(w){var test=line?line+" "+w:w;if(x.measureText(test).width>920){x.fillText(line,80,y);y+=96;line=w}else line=test});x.fillText(line,80,y);
  var v=last.v||+inc.value||0,hf=HOME_TAX[fromC.value]||HOME_TAX.other,home=hf(v);
  var rows=C.filter(function(c){return !c.list}).map(function(c){return{c:c,s:home-c.calc(v)}}).sort(function(a,b){return b.s-a.s}).slice(0,5);
  y+=110;x.fillStyle="#8A94A8";x.font="600 30px "+F2;x.fillText(t("calc_amount").toUpperCase().slice(0,40)+": "+eur(v),80,y);
  y+=50;rows.forEach(function(r,i){y+=150;x.fillStyle="rgba(255,255,255,.06)";x.fillRect(80,y-105,920,130);
    x.fillStyle="#F2C14E";x.font="800 70px "+F1;x.fillText(String(i+1),110,y);
    x.fillStyle="#F2F4F7";var fs=64,nm=String(r.c.n).toUpperCase();x.font="800 "+fs+"px "+F1;while(x.measureText(nm).width>480&&fs>34){fs-=2;x.font="800 "+fs+"px "+F1}x.fillText(nm,190,y);
    x.fillStyle="#3DDC97";x.font="600 40px "+F2;var sv="+"+eur(Math.max(0,r.s));x.fillText(sv,1000-x.measureText(sv).width-20,y-6)});
  x.fillStyle="#8A94A8";x.font="500 30px "+F3;x.fillText(t("card_title"),80,1700);
  x.fillStyle="#F2C14E";x.font="600 46px "+F2;x.fillText("withouttaxes.com",80,1800);drawQR(x,shareUrl,800,1590,200);return cv}
var ds=document.getElementById("dlStory");if(ds)ds.onclick=function(){window.WTtrack&&WTtrack("share_image",{kind:"story"});drawStory().toBlob(function(b){if(!b)return;var f=new File([b],"withouttaxes-story.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],url:shareUrl}).catch(function(){});return}
  var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="withouttaxes-story.png";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)},"image/png")};
document.getElementById("dlCard").onclick=function(){window.WTtrack&&WTtrack("share_image",{kind:"card"});var cv=document.getElementById("card");cv.toBlob(function(b){if(!b)return;
  var f=new File([b],"withouttaxes.png",{type:"image/png"});
  if(navigator.canShare&&navigator.canShare({files:[f]})){navigator.share({files:[f],text:t("share_text",{s:eur(Math.max(0,last.save)),c:last.best.n}),url:shareUrl}).catch(function(){});return}
  var a=document.createElement("a");a.href=URL.createObjectURL(b);a.download="withouttaxes.png";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)})};
document.getElementById("shCopy").onclick=function(){var b=this;window.WTcopy(shareUrl).then(function(){b.textContent=t("share_copied");setTimeout(function(){b.textContent=t("share_copy")},1800)},function(){window.prompt(t("share_copy"),shareUrl)})};

// ---------- map ----------
var mapReady=false;
var GOAL={ambos:"f_goal_both",vivir:"f_goal_live",empresa:"f_goal_co"};
function drawMap(){var box=document.getElementById("mapbox");document.getElementById("mapP").textContent=t("map_p",{goal:t(GOAL[st.goal]).toLowerCase()});if(!mapReady)return;
  var sc={},vals=[];C.forEach(function(c){var s=adj(c).out?null:score(c);sc[c.id]=s;if(s!=null)vals.push(s)});
  var lo=Math.min.apply(null,vals),hi=Math.max.apply(null,vals);
  box.querySelectorAll("[data-id]").forEach(function(el){var s=sc[el.dataset.id];
    if(s==null){el.removeAttribute("style");el.classList.remove("on");return}
    el.classList.add("on");var pc=hi>lo?25+75*(s-lo)/(hi-lo):80;el.style.fill="color-mix(in srgb, var(--accent) "+Math.round(pc)+"%, var(--map-base))"})}
near(document.getElementById("mapbox"),function(){mapSvg().then(function(svg){var box=document.getElementById("mapbox");box.innerHTML=svg;mapReady=true;drawMap();
  var tip=document.getElementById("maptip");
  box.querySelectorAll("[data-id]").forEach(function(el){var c=byId[el.dataset.id];if(!c)return;
    el.setAttribute("tabindex","0");el.setAttribute("role","link");el.setAttribute("aria-label",c.n);
    var show=function(ev){tip.hidden=false;tip.innerHTML='<b>'+esc(c.n)+'</b><span>'+t("c_income")+' '+esc(c.pr)+' · '+t("c_company")+' '+esc(c.cr)+'</span><em class="num">'+score(c)+'</em>';
      var r=box.getBoundingClientRect(),e=ev.touches?ev.touches[0]:ev;tip.style.left=Math.min(r.width-200,Math.max(0,(e.clientX||r.left+r.width/2)-r.left+12))+"px";tip.style.top=((e.clientY||r.top+40)-r.top+12)+"px"};
    el.addEventListener("mousemove",show);el.addEventListener("focus",show);el.addEventListener("mouseleave",function(){tip.hidden=true});el.addEventListener("blur",function(){tip.hidden=true});
    var go=function(){location.href=L.base+"country/"+c.slug+"/"};el.addEventListener("click",go);el.addEventListener("keydown",function(e){if(e.key==="Enter")go()})})
}).catch(function(){document.getElementById("mapbox").innerHTML=""})});
try{drawMap()}catch(e){}

// ---------- board animation ----------
if(!matchMedia("(prefers-reduced-motion: reduce)").matches){var A="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789%";
  document.querySelectorAll("#boardRows .flaps").forEach(function(f,fi){f.querySelectorAll("i").forEach(function(cell,ci){var fin=cell.textContent;if(!fin.trim())return;var k=0,steps=6+((fi*3+ci)%9);
    var iv=setInterval(function(){k++;cell.textContent=k>=steps?fin:A[(Math.random()*A.length)|0];if(k>=steps)clearInterval(iv)},55)})})}

if(P){inc.value=Math.min(5000000,Math.max(20000,P.income||250000));var m={es:"es",uk:"uk",us:"us",de:"de",fr:"fr",it:"it",pt:"pt",nl:"nl"};fromC.value=m[P.res]||"other"}
else{var g={es:"es",de:"de",fr:"fr",it:"it",pt:"pt"};fromC.value=g[L.lang]||(L.lang==="en"?"uk":"other")}
render();calc();if(P)showP();else drawQ();
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(drawCard);

// ---------- wow: welcome back, duel links, live tax counter, weekly rankings ----------
(function(){var hero=document.querySelector(".hero-cta");if(!hero)return;
  var q=null;try{q=new URLSearchParams(location.search)}catch(e){}
  var note=function(html,cls){var d=document.createElement("p");d.className="wow-note "+(cls||"");d.innerHTML=html;hero.parentNode.insertBefore(d,hero);return d};
  var d=q&&+q.get("d"),dc=q&&q.get("c"),dcn=dc&&byId[dc];
  if(d>0&&dcn){note('<b>'+esc(t("duel_t",{s:eur(d),c:dcn.n}))+'</b> <a href="#perfil">'+esc(t("duel_cta"))+' →</a>',"duel");window.WTtrack&&WTtrack("duel_open",{c:dc})}
  else{try{var W=JSON.parse(localStorage.getItem("wt-last")||"null");if(W&&W.s>0&&byId[W.c])note(esc(t("wb_t",{c:byId[W.c].n,s:eur(W.s)}))+' <a href="'+L.base+'country/'+byId[W.c].slug+'/">'+esc(t("wb_cta"))+' →</a>',"back")}catch(e){}}
  var lv=document.createElement("p");lv.className="live-tax";lv.setAttribute("aria-live","off");hero.parentNode.insertBefore(lv,hero.nextSibling);
  var t0=Date.now();function tick(){var v=(P&&P.income)||+inc.value||120000,hf=HOME_TAX[fromC.value]||HOME_TAX.other,per=hf(v)/(365*24*3600*1000);lv.innerHTML=esc(t("live_tax")).replace("{s}",'<b class="num">€'+(function(v){return v<1?v.toFixed(3):v.toFixed(2)})(per*(Date.now()-t0))+'</b>')}
  tick();setInterval(tick,250);
  fetch("/api/lead.php?stats=1").then(function(r){return r.json()}).then(function(j){if(j&&j.week>=25){var w=document.createElement("p");w.className="wow-week";w.textContent=t("week_n").replace("{n}",NUM.format(j.week));lv.parentNode.insertBefore(w,lv.nextSibling)}}).catch(function(){});
})();
})();
