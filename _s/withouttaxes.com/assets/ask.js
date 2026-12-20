(function(){
"use strict";
var T=window.T||{},L=window.L||{lang:"en",base:"/"};
var t=function(k){return T[k]||k};
var API="https://gmdalfsvtfhzepyrdmjj.supabase.co/functions/v1/withouttaxes-ask";
var box=document.getElementById("askLog"),form=document.getElementById("askForm"),inp=document.getElementById("askIn"),btn=document.getElementById("askBtn");
if(!box||!form)return;
var hist=[];try{hist=JSON.parse(sessionStorage.getItem("wt-ask")||"[]")}catch(e){}
var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
// light formatting: paragraphs, bold, lists and links to this site only
function fmt(s){var h=esc(s).replace(/\*\*([^*]+)\*\*/g,"<b>$1</b>").replace(/(^|[\s(])(\/(?:[a-z]{2}\/)?(?:country|move|for|tools|compare)\/[a-z0-9\-\/]*)/g,function(m,p,u){return p+'<a href="'+u+'">'+u+'</a>'});
  return h.split(/\n{2,}/).map(function(p){if(/^\s*[-•]\s/m.test(p))return"<ul>"+p.split(/\n/).filter(Boolean).map(function(l){return"<li>"+l.replace(/^\s*[-•]\s*/,"")+"</li>"}).join("")+"</ul>";return"<p>"+p.replace(/\n/g,"<br>")+"</p>"}).join("")}
function add(r,text,cls){var d=document.createElement("div");d.className="msg "+(r==="u"?"me":"ai")+(cls?" "+cls:"");d.innerHTML=r==="u"?"<p>"+esc(text)+"</p>":fmt(text);box.appendChild(d);d.scrollIntoView({block:"nearest",behavior:"smooth"});return d}
hist.forEach(function(m){add(m.r,m.t)});
function save(){try{sessionStorage.setItem("wt-ask",JSON.stringify(hist.slice(-10)))}catch(e){}}
async function pow(q,ts){var enc=new TextEncoder();for(var n=0;n<4e6;n++){var h=new Uint8Array(await crypto.subtle.digest("SHA-256",enc.encode(ts+":"+q+":"+n)));if(h[0]===0&&h[1]===0)return String(n)}return"0"}
var busy=false;
async function ask(q){if(busy)return;q=q.trim();if(q.length<4)return;busy=true;btn.disabled=true;inp.value="";
  add("u",q);var wait=add("a",t("ask_thinking"),"wait");
  try{var j={};for(var tr=0;tr<2;tr++){if(tr)await new Promise(function(z){setTimeout(z,2000)});
      try{var ts=Date.now(),nonce=await pow(q,ts);
        var r=await fetch(API,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({q:q,lang:L.lang,ts:ts,nonce:nonce,hist:hist.slice(-4)})});
        j=await r.json().catch(function(){return{}})}catch(e2){j={}}
      if(j.ok||j.error==="rate"||j.error==="busy")break}
    wait.remove();
    if(j.ok&&j.off){add("a",t("ask_off"),"off")}
    else if(j.ok&&j.a){add("a",j.a);hist.push({r:"u",t:q},{r:"a",t:j.a});save();window.WTtrack&&WTtrack("ask",{lang:L.lang})}
    else add("a",t(j.error==="rate"?"ask_rate":j.error==="busy"?"ask_busy":"ask_err"),"off")}
  catch(e){wait.remove();add("a",t("ask_err"),"off")}
  busy=false;btn.disabled=false;inp.focus()}
form.onsubmit=function(e){e.preventDefault();ask(inp.value)};
inp.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();ask(inp.value)}});
document.querySelectorAll("[data-ask]").forEach(function(b){b.onclick=function(){ask(b.textContent)}});
var nw=document.getElementById("askNew");if(nw)nw.onclick=function(){hist=[];save();box.innerHTML=""};
try{var pq=new URLSearchParams(location.search).get("q");if(pq)ask(pq.slice(0,500))}catch(e){}
})();
