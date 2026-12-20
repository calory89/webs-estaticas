(function(){
"use strict";
function near(el,fn){if(!el||!("IntersectionObserver" in window)){fn();return}var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();fn()}},{rootMargin:"900px 0px"});io.observe(el)}
function mapSvg(){return window.__wtMap||(window.__wtMap=fetch("/assets/map.svg").then(function(r){return r.text()}))}

var T=window.T,L=window.L,DATA=window.WT;
function t(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s}
var NUM=new Intl.NumberFormat(L.num,{maximumFractionDigits:0}),eur=function(v){return"€"+NUM.format(Math.round(v))};
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
var clamp=function(x){return x<0?0:x>1?1:x};
document.documentElement.classList.add("js-scrolly");
if(RM)document.documentElement.classList.add("rm");
function prog(el){var r=el.getBoundingClientRect(),h=el.offsetHeight-innerHeight;return h>0?clamp(-r.top/h):(r.top<innerHeight/2?1:0)}

// ---------- manifesto: words light up ----------
var mani=document.getElementById("mani"),words=[];
if(mani){var txt=mani.textContent.trim();mani.innerHTML=txt.split(/\s+/).map(function(w){return'<span class="w">'+esc(w)+'</span>'}).join(" ");words=[].slice.call(mani.querySelectorAll(".w"))}
function drawMani(){if(!words.length)return;var p=prog(document.getElementById("manifiesto"));var n=Math.round(clamp(p*1.25)*words.length);
  for(var i=0;i<words.length;i++)words[i].classList.toggle("on",RM||i<n)}

// ---------- ten years, two countries ----------
var svEl=document.getElementById("diez");
function drawSv(){var S=window.WTS;if(!svEl||!S||!S.best)return;var p=RM?1:prog(svEl);
  var y=Math.max(1,Math.min(10,Math.ceil(p*10)||1)),fy=Math.max(.1,p*10);
  var home=S.home,dest=Math.max(0,S.save!=null?home-S.save:S.best.calc(S.v));
  document.getElementById("svInc").textContent=t("sv_income",{s:eur(S.v)});
  document.getElementById("svYear").textContent=t("sv_year",{y:y});
  document.getElementById("svHomeL").textContent=t("sv_home",{c:S.fromName});
  document.getElementById("svDestL").textContent=t("sv_dest",{c:S.best.n});
  var max=Math.max(home*10,1);
  document.getElementById("svHomeB").style.width=(home*fy/max*100)+"%";
  document.getElementById("svDestB").style.width=(dest*fy/max*100)+"%";
  document.getElementById("svHomeV").textContent=eur(home*y);
  document.getElementById("svDestV").textContent=eur(dest*y);
  document.getElementById("svTotal").textContent=t("sv_total",{s:eur((home-dest)*y)});
  var pts=[];for(var i=0;i<=10;i++){var yy=Math.min(i,fy);pts.push([i*40,120-((home-dest)*yy)/Math.max((home-dest)*10,1)*110])}
  var line="M"+pts.map(function(q){return q[0]+","+q[1].toFixed(1)}).join("L");
  document.getElementById("svLine").setAttribute("d",line);document.getElementById("svArea").setAttribute("d",line+"L400,120L0,120Z")}
document.addEventListener("wt:calc",function(){drawSv();drawMbar()});

// ---------- tour through the top 10 ----------
var tourEl=document.getElementById("ruta"),tourMap=document.getElementById("tourMap"),TOP=[],tourIdx=-1;
function score(c){return(.30*c.p+.30*c.c+.13*c.cost+.14*c.ease+.13*c.life)*10-(c.list?15:0)}
if(tourEl){TOP=DATA.countries.filter(function(c){return !c.list}).sort(function(a,b){return score(b)-score(a)}).slice(0,10);
  document.getElementById("tourDots").innerHTML=TOP.map(function(c,i){return'<button type="button" data-i="'+i+'" aria-label="'+esc(c.n)+'"><img loading="lazy" src="/assets/flags/'+c.id+'.svg" alt="" width="22" height="16"></button>'}).join("");
  document.getElementById("tourDots").querySelectorAll("button").forEach(function(b){b.onclick=function(){var i=+b.dataset.i,top=tourEl.offsetTop+(i+.5)/TOP.length*(tourEl.offsetHeight-innerHeight);window.scrollTo({top:top,behavior:RM?"auto":"smooth"})}});
  near(tourEl,function(){mapSvg().then(function(svg){tourMap.innerHTML=svg;tourIdx=-1;drawTour()}).catch(function(){})})}
function drawTour(){if(!tourEl||!TOP.length)return;var p=prog(tourEl),i=Math.min(TOP.length-1,Math.floor(p*TOP.length));if(i===tourIdx)return;tourIdx=i;var c=TOP[i];
  document.getElementById("tourCard").innerHTML='<p class="tour-rank num">'+t("tour_rank",{p:i+1})+'</p><p class="tour-name"><img loading="lazy" src="/assets/flags/'+c.id+'.svg" alt="" width="40" height="30">'+esc(c.n)+'</p><p class="tour-rates"><span>'+t("c_income")+' <b>'+esc(c.pr)+'</b></span><span>'+t("c_company")+' <b>'+esc(c.cr)+'</b></span></p><p class="tour-fine">'+esc(c.fine)+'</p><a class="btn solid" href="'+L.base+'country/'+c.slug+'/">'+t("tour_open")+' <span class="arr">→</span></a>';
  document.getElementById("tourDots").querySelectorAll("button").forEach(function(b,k){b.classList.toggle("on",k===i)});
  tourMap.querySelectorAll("[data-id]").forEach(function(el){el.classList.remove("hot","seen","x")});
  TOP.forEach(function(x,k){var el=tourMap.querySelector('[data-id="'+x.id+'"]');if(el)el.classList.add(k===i?"hot":k<i?"seen":"x")});
  var hot=tourMap.querySelector('[data-id="'+c.id+'"]'),svg=tourMap.querySelector("svg");
  if(hot&&svg&&hot.getBBox){var b=hot.getBBox(),cx=b.x+b.width/2,cy=b.y+b.height/2,w=Math.max(150,Math.min(420,Math.max(b.width,b.height*2)*5)),h=w/2;svg.setAttribute("viewBox",(cx-w/2).toFixed(1)+" "+(cy-h/2).toFixed(1)+" "+w.toFixed(1)+" "+h.toFixed(1));
    svg.querySelectorAll("circle[data-id]").forEach(function(ci){if(!ci.dataset.r)ci.dataset.r=ci.getAttribute("r")||"3";ci.setAttribute("r",Math.max(.5,ci.dataset.r*w/900).toFixed(2))});var pin=svg.querySelector(".tour-pin");if(!pin){pin=document.createElementNS("http://www.w3.org/2000/svg","g");pin.setAttribute("class","tour-pin");pin.innerHTML='<circle class="pr"/><circle class="pc"/>';svg.appendChild(pin)}
    var r=Math.max(b.width,b.height)/2+w/45;pin.querySelector(".pr").setAttribute("r",r.toFixed(1));pin.querySelector(".pc").setAttribute("r",(w/110).toFixed(2));pin.setAttribute("transform","translate("+cx.toFixed(1)+" "+cy.toFixed(1)+")");pin.style.setProperty("--sw",(w/300).toFixed(2))}}

// ---------- mobile bar ----------
var mbar=document.getElementById("mbar");
function drawMbar(){if(!mbar)return;var y=scrollY,hero=innerHeight*.9,quiz=document.getElementById("perfil").getBoundingClientRect();
  var nearQuiz=quiz.top<innerHeight&&quiz.bottom>0;var on=y>hero&&!nearQuiz;mbar.classList.toggle("show",on);document.body.classList.toggle("mbar-on",on);
  var S=window.WTS,P=null;try{P=JSON.parse(localStorage.getItem("wtp")||"null")}catch(e){}
  if(P&&S&&S.best){document.getElementById("mbarTxt").innerHTML='<small>'+t("mbar_best")+'</small><strong>'+esc(S.best.n)+' · +'+eur(Math.max(0,S.save))+'</strong>';document.getElementById("mbarBtn").href="#ranking"}}

// ---------- loop ----------
var SEEN={};function seen(){["manifiesto","diez","ruta","mapa","calculadora","juego","perfil"].forEach(function(id){if(SEEN[id])return;var el=document.getElementById(id);if(!el)return;var r=el.getBoundingClientRect();if(r.top<innerHeight*.5&&r.bottom>innerHeight*.5){SEEN[id]=1;window.WTtrack&&WTtrack("section_view",{id:id});}})}
var ticking=false;function frame(){ticking=false;seen();drawMani();drawSv();drawTour();drawMbar()}
addEventListener("scroll",function(){if(!ticking){ticking=true;requestAnimationFrame(frame)}},{passive:true});addEventListener("resize",frame);frame();

// ---------- game: where do you pay less? ----------
var gbox=document.getElementById("game");
var RND=Math.random;function seeded(n){return function(){n=(n*1664525+1013904223)%4294967296;return n/4294967296}}
var TODAY=new Date().toISOString().slice(0,10),DAYN=Math.floor(Date.now()/864e5),daily=false;
function pairs(){var cs=DATA.countries.slice(),out=[],guard=0;while(out.length<5&&guard++<200){var a=cs[(RND()*cs.length)|0],b=cs[(RND()*cs.length)|0];
  if(a.id===b.id||Math.abs(a.p-b.p)<2||out.some(function(o){return o[0].id===a.id||o[1].id===a.id||o[0].id===b.id||o[1].id===b.id}))continue;out.push([a,b])}return out}
function game(isDaily){daily=!!isDaily;RND=daily?seeded(DAYN*7919):Math.random;var R=pairs(),i=0,sc=0;
  function round(){if(i>=R.length){end();return}var a=R[i][0],b=R[i][1];
    gbox.innerHTML='<p class="g-q">'+t("game_q",{i:i+1})+'</p><div class="g-opts">'+[a,b].map(function(c){return'<button type="button" class="g-opt" data-id="'+c.id+'"><img loading="lazy" src="/assets/flags/'+c.id+'.svg" alt="" width="64" height="48"><b>'+esc(c.n)+'</b><span class="g-rate"></span></button>'}).join("")+'</div><p class="g-msg" role="status"></p>';
    gbox.querySelectorAll(".g-opt").forEach(function(btn){btn.onclick=function(){var win=a.p>=b.p?a:b,ok=btn.dataset.id===win.id;if(ok)sc++;
      gbox.querySelectorAll(".g-opt").forEach(function(x){var c=x.dataset.id===a.id?a:b;x.disabled=true;x.classList.add(c===win?"win":"lose");x.querySelector(".g-rate").textContent=c.pr});
      gbox.querySelector(".g-msg").innerHTML=(ok?t("game_right"):t("game_wrong"))+' <button type="button" class="btn solid" id="gNext">'+t("game_next")+'</button>';
      document.getElementById("gNext").onclick=function(){i++;round()}}})}
  function end(){window.WTtrack&&WTtrack("game_end",{score:sc,daily:daily});var txt=t("game_share_text",{s:sc})+(daily?" · "+t("game_daily")+" "+TODAY:""),u=location.origin+L.base+"#juego";
    var st=null;if(daily){try{var D=JSON.parse(localStorage.getItem("wt-daily")||"{}");if(D.last!==TODAY){D.streak=(D.last===new Date(Date.now()-864e5).toISOString().slice(0,10))?(D.streak||0)+1:1;D.last=TODAY;D.score=sc;localStorage.setItem("wt-daily",JSON.stringify(D))}st=D.streak}catch(e){}}
    gbox.innerHTML='<p class="g-score num">'+t("game_score",{s:sc})+'</p>'+(st?'<p class="g-streak">🔥 '+t("game_streak",{n:st})+' · '+t("game_daily_done")+'</p>':"")+'<div class="share-btns"><button type="button" class="btn solid" id="gAgain">'+t(daily?"game_free":"game_again")+'</button><a class="sbtn" target="_blank" rel="noopener" href="https://wa.me/?text='+encodeURIComponent(txt+" "+u)+'">WhatsApp</a><a class="sbtn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text='+encodeURIComponent(txt)+'&url='+encodeURIComponent(u)+'">X</a><a class="sbtn" target="_blank" rel="noopener" href="https://t.me/share/url?url='+encodeURIComponent(u)+'&text='+encodeURIComponent(txt)+'">Telegram</a></div>';
    document.getElementById("gAgain").onclick=function(){game(false)}}
  round()}
if(gbox){document.getElementById("gStart").onclick=function(){game(true)};var gf=document.getElementById("gFree");if(gf)gf.onclick=function(){game(false)};
  try{var DD=JSON.parse(localStorage.getItem("wt-daily")||"{}");if(DD.last===TODAY){var gs=document.getElementById("gStreak");if(gs){gs.hidden=false;gs.textContent="🔥 "+t("game_streak",{n:DD.streak})+" · "+t("game_daily_done")}}}catch(e){}}

// ---------- FAQ search ----------
var fs=document.getElementById("faqSearch");
if(fs)fs.oninput=function(){var q=fs.value.trim().toLowerCase();document.querySelectorAll("#faqList details").forEach(function(d){var m=!q||d.textContent.toLowerCase().indexOf(q)>=0;d.hidden=!m;if(q&&m)d.open=true})};
})();
