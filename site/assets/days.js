(function(){
  var T=window.T,L=window.L,C=window.WT.countries,g=function(id){return document.getElementById(id)};
  var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
  var KEY="wt-trips",trips=[];try{trips=JSON.parse(localStorage.getItem(KEY)||"[]")}catch(e){trips=[]}
  var save=function(){try{localStorage.setItem(KEY,JSON.stringify(trips))}catch(e){}};
  var names=[["es",t("dc_home")]].concat(C.map(function(c){return[c.id,c.n]})).concat([["xx",t("dc_other")]]);
  var nm={};names.forEach(function(n){nm[n[0]]=n[1]});
  g("tCountry").innerHTML=names.map(function(n){return'<option value="'+n[0]+'">'+n[1]+'</option>'}).join("");
  var now=new Date().getFullYear();g("tYear").innerHTML=[now+1,now,now-1,now-2].map(function(y){return'<option'+(y===now?" selected":"")+'>'+y+'</option>'}).join("");
  var D=864e5,day=function(s){var p=s.split("-");return Date.UTC(+p[0],+p[1]-1,+p[2])};
  var DF=new Intl.DateTimeFormat(L.num,{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
  function daysIn(x,y){var a=Math.max(day(x.from),Date.UTC(y,0,1)),b=Math.min(day(x.to),Date.UTC(y,11,31));return b<a?0:Math.round((b-a)/D)+1}
  function draw(){var y=+g("tYear").value,tot={};trips.forEach(function(x){var n=daysIn(x,y);if(n)tot[x.c]=(tot[x.c]||0)+n});
    var keys=Object.keys(tot).sort(function(a,b){return tot[b]-tot[a]});
    g("dayBars").innerHTML=keys.length?keys.map(function(k){var n=tot[k],over=k==="es"&&n>183;
      return'<div><span>'+nm[k]+'</span><span class="bar"><i class="'+(n>=183?"over":"")+'" style="width:'+Math.min(100,n/366*100)+'%"></i></span><b class="num">'+n+'</b></div>'}).join("")+
      keys.filter(function(k){return k!=="xx"&&tot[k]>=150}).map(function(k){var n=tot[k];return'<p class="pnote'+(n>=183?' warn':'')+'">'+(n>=183?t("dc_warn",{c:nm[k],n:n}):t("dc_near",{c:nm[k],n:n,r:183-n}))+'</p>'}).join(""):'<p class="note">'+t("dc_none",{y:y})+'</p>';
    g("tripList").innerHTML=trips.slice().sort(function(a,b){return day(b.from)-day(a.from)}).map(function(x){var i=trips.indexOf(x);
      return'<div class="trip"><span>'+nm[x.c]+' · '+DF.format(day(x.from))+' '+t("dc_to_word")+' '+DF.format(day(x.to))+'</span><b class="num">'+(Math.round((day(x.to)-day(x.from))/D)+1)+'</b><button type="button" data-i="'+i+'">'+t("dc_remove")+'</button></div>'}).join("");
    g("tripList").querySelectorAll("button").forEach(function(b){b.onclick=function(){trips.splice(+b.dataset.i,1);save();draw()}})}
  g("tripForm").onsubmit=function(e){e.preventDefault();var f=g("tFrom").value,to=g("tTo").value,m=g("tMsg");
    if(!f||!to){m.textContent=t("dc_err_dates");return}if(day(to)<day(f)){m.textContent=t("dc_err_order");return}
    trips.push({c:g("tCountry").value,from:f,to:to});save();m.textContent=t("dc_added");draw()};
  g("tYear").onchange=draw;draw();
  var ib=g("tIcs");if(ib)ib.onclick=function(){if(!trips.length){g("tMsg").textContent=t("dc_none",{y:g("tYear").value});return}
    var f=function(ms){var d=new Date(ms);return d.getUTCFullYear()+String(d.getUTCMonth()+1).padStart(2,"0")+String(d.getUTCDate()).padStart(2,"0")};
    var st=f(Date.now())+"T000000Z",ev=trips.map(function(x,i){return["BEGIN:VEVENT","UID:wt-"+i+"-"+x.from+"@withouttaxes.com","DTSTAMP:"+st,"DTSTART;VALUE=DATE:"+f(day(x.from)),"DTEND;VALUE=DATE:"+f(day(x.to)+D),"SUMMARY:"+String(nm[x.c]).replace(/[,;\\]/g," "),"END:VEVENT"].join("\r\n")});
    var ics=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Without Taxes//Day counter//EN","CALSCALE:GREGORIAN"].concat(ev).concat(["END:VCALENDAR"]).join("\r\n");
    var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([ics],{type:"text/calendar"}));a.download="withouttaxes-days.ics";document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},500)};
})();
