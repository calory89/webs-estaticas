(function(){
  var T=window.T,L=window.L,C=window.WT.countries,by={};C.forEach(function(c){by[c.id]=c});
  var t=function(k,p){var s=T[k]||k;if(p)for(var x in p)s=s.split("{"+x+"}").join(p[x]);return s};
  var sel=[document.getElementById("c1"),document.getElementById("c2"),document.getElementById("c3")];
  var esc=function(s){return String(s).replace(/[&<>"]/g,function(m){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]})};
  var lab=function(v){return v>=8?t("c_cheap"):v>=5?t("c_mid"):t("c_dear")};
  var ROWS=[["cmp_zone",function(c){return t("z_"+c.z)}],["cp_inc",function(c){return c.pr}],["cp_co",function(c){return c.cr}],
    ["cp_days",function(c){return c.md?String(c.md):t("cp_nomin")}],["cp_cost",function(c){return lab(c.cost)}],
    ["cmp_eu",function(c){return c.eu?t("cmp_yes"):t("cmp_no")}],["cmp_list",function(c){return c.list?t("cmp_list_y"):t("cmp_no")}],
    ["cp_how",function(c){return c.how}],["cp_stay",function(c){return c.days}],["cp_fine",function(c){return c.fine}]];
  function ids(){return sel.map(function(s){return s.value}).filter(Boolean)}
  function draw(){var Ls=ids().map(function(i){return by[i]});var Tb=document.getElementById("cmpTable");
    if(!Ls.length){Tb.innerHTML='<tbody><tr><td style="padding:24px">'+t("cmp_empty")+'</td></tr></tbody>';return}
    var h='<thead><tr><th></th>'+Ls.map(function(c){return '<th scope="col"><a href="'+L.base+'country/'+c.slug+'/" style="color:inherit;text-decoration:none"><img class="flag" src="/assets/flags/'+c.id+'.svg" alt="" width="22" height="16">'+esc(c.n)+'</a></th>'}).join("")+'</tr></thead><tbody>';
    ROWS.forEach(function(r){h+='<tr><th scope="row">'+t(r[0])+'</th>'+Ls.map(function(c){return '<td>'+esc(r[1](c))+'</td>'}).join("")+'</tr>'});
    Tb.innerHTML=h+'</tbody>';
    var hs=ids().join("-");if(location.hash.slice(1)!==hs)history.replaceState(null,"",hs?"#"+hs:location.pathname)}
  function load(){var h=location.hash.slice(1).split("-").filter(function(i){return by[i]});
    if(!h.length)h=["ae","ge","bg"];sel.forEach(function(s,i){s.value=h[i]||""});draw()}
  sel.forEach(function(s){s.onchange=draw});window.addEventListener("hashchange",load);load();
})();
