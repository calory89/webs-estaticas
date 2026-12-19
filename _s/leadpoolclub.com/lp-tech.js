/* LeadPool Club: technical layer for /ops/ and /my-leads/ (tanda 90, 18-dic-2026).
   Network log, timeouts, retries, deduped reads, error log, offline and session notices,
   new-version notice, web vitals and a diagnostics panel (Ctrl+Shift+D). ASCII only. */
(function(){
'use strict';
if(window.LPT)return;
var ES=function(){try{return localStorage.getItem('lp-lang')==='es'}catch(e){return false}};
var T=function(en,es){return ES()?es:en};
var SB='gmdalfsvtfhzepyrdmjj.supabase.co';
var START=Date.now();
/* safe storage */
var LS={get:function(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},
 set:function(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};
var NET=[],ERR=LS.get('lp-errlog',[]),VIT={lcp:null,cls:0,inp:0,long:0,longMs:0};
if(!Array.isArray(ERR))ERR=[];
function logErr(kind,msg,src){msg=String(msg||'').replace(/eyJ[\w-]+\.[\w-]+\.[\w-]+/g,'[token]').replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,'[email]').slice(0,300);
 var last=ERR[ERR.length-1];if(last&&last.m===msg&&Date.now()-last.t<5000){last.n=(last.n||1)+1}else ERR.push({t:Date.now(),k:kind,m:msg,s:String(src||'').slice(0,120),p:location.pathname});
 if(ERR.length>30)ERR=ERR.slice(-30);LS.set('lp-errlog',ERR);badge()}
window.addEventListener('error',function(e){if(e&&e.target&&e.target!==window&&e.target.src){logErr('load','failed '+e.target.tagName.toLowerCase(),e.target.src);return}logErr('js',e.message,(e.filename||'')+':'+(e.lineno||''))},true);
window.addEventListener('unhandledrejection',function(e){var r=e.reason;logErr('promise',r&&r.message?r.message:r)});
/* notices */
var css='.lpt-bar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:100;display:flex;gap:10px;align-items:center;background:#0f1f3a;color:#fff;padding:8px 14px;border-radius:10px;font:600 13px Inter,system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);max-width:92vw}'+
'.lpt-bar.warn{background:#8a3b12}.lpt-bar.ok{background:#1d6b45}.lpt-bar button,.lpt-bar a{background:#fff;color:#0f1f3a;border:0;border-radius:7px;padding:4px 10px;font:600 12px inherit;cursor:pointer;text-decoration:none}'+
'.lpt-bar .x{background:transparent;color:#fff;padding:0 4px;font-size:16px}'+
'.lpt-dlg{max-width:760px;width:94vw;border:0;border-radius:14px;padding:0;font:14px Inter,system-ui,sans-serif;color:#0f1f3a}.lpt-dlg::backdrop{background:rgba(8,16,32,.5)}'+
'.lpt-dlg header{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid #e3e8ef}.lpt-dlg h3{margin:0;font-size:17px}'+
'.lpt-dlg section{padding:12px 18px;border-bottom:1px solid #eef1f5}.lpt-dlg h4{margin:0 0 6px;font-size:14px}.lpt-dlg table{width:100%;border-collapse:collapse;font-size:12.5px}.lpt-dlg td,.lpt-dlg th{padding:3px 6px;text-align:left;border-bottom:1px solid #f0f2f6}'+
'.lpt-dlg .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}.lpt-dlg .g div{background:#f4f6fa;border-radius:8px;padding:7px 9px}.lpt-dlg .g b{display:block;font-size:15px}.lpt-dlg .g span{font-size:12px;color:#4a5870}'+
'.lpt-dlg .row{display:flex;flex-wrap:wrap;gap:8px}.lpt-dlg button{border:1px solid #c9d2df;background:#fff;border-radius:8px;padding:6px 11px;font:600 13px inherit;cursor:pointer;color:#0f1f3a}.lpt-dlg .bad{color:#b3261e}.lpt-dlg .good{color:#1d6b45}'+
'html.lpx-d .lpt-dlg{background:#0f1b30;color:#e7edf7}html.lpx-d .lpt-dlg .g div{background:#16243d}html.lpx-d .lpt-dlg .g span{color:#b7c3d6}html.lpx-d .lpt-dlg button{background:#16243d;color:#e7edf7;border-color:#2b3c5a}html.lpx-d .lpt-dlg header,html.lpx-d .lpt-dlg section{border-color:#22324d}html.lpx-d .lpt-dlg .bad{color:#ff9b8f}html.lpx-d .lpt-dlg .good{color:#7fd8a8}'+
'.lpt-fab{position:fixed;right:10px;bottom:10px;z-index:60;border:0;border-radius:50%;width:12px;height:12px;background:#b3261e;cursor:pointer;display:none;padding:0}.lpt-fab.on{display:block}'+
'@media (pointer:coarse){.lpt-fab{width:24px;height:24px;right:8px;bottom:8px}}'+
'@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important;scroll-behavior:auto!important}}'+
'table.lpt-big tbody tr{content-visibility:auto;contain-intrinsic-size:auto 38px}'+
'@media print{.lpt-bar,.lpt-fab{display:none!important}}';
function addCss(){if(document.getElementById('lpt-css'))return;var s=document.createElement('style');s.id='lpt-css';s.textContent=css;(document.head||document.documentElement).appendChild(s)}
addCss();
var BARS={};
function bar(id,cls,html,ms){var b=BARS[id];if(!document.body){setTimeout(function(){bar(id,cls,html,ms)},200);return}
 if(!b){b=document.createElement('div');b.setAttribute('role','status');b.setAttribute('aria-live','polite');BARS[id]=b}
 b.className='lpt-bar '+(cls||'');b.innerHTML=html+'<button class="x" type="button" aria-label="'+T('Close','Cerrar')+'">&times;</button>';
 b.querySelector('.x').onclick=function(){unbar(id)};if(!b.parentNode)document.body.appendChild(b);
 var top=10;Object.keys(BARS).forEach(function(k){var x=BARS[k];if(x.parentNode){x.style.top=top+'px';top+=46}});
 clearTimeout(b._t);if(ms)b._t=setTimeout(function(){unbar(id)},ms)}
function unbar(id){var b=BARS[id];if(b&&b.parentNode)b.remove();var top=10;Object.keys(BARS).forEach(function(k){var x=BARS[k];if(x.parentNode){x.style.top=top+'px';top+=46}})}
/* network layer */
var WTOK={};'set,log,add,save,mark,assign,unassign,del,delete,remove,update,upd,write,create,insert,toggle,move,split,done,snooze,claim,approve,reject,send,invite,accept,track,import,pin,unpin,undo,submit,request,ack,dismiss,answer,reply,rate,vote,link,unlink,join,leave,start,stop,pause,resume,reset,clear,bump,push,post,put,patch,edit,rename,archive,restore,tag,untag,release,grant,revoke'.split(',').forEach(function(k){WTOK[k]=1});
function isWrite(n){return String(n).toLowerCase().split('_').some(function(t){return WTOK[t]})}
var INF={},lastSlow=0,authBad=false,CACHE={},VIEWT={},CACHEON=location.pathname.indexOf('/ops')===0||location.pathname.indexOf('/my-leads')===0,CALL=location.pathname.indexOf('/ops')===0,CMY={lp_my_batches:1,lp_my_batch_rows:1},CTTL=60000;
var ofetch=window.fetch.bind(window);
function nameOf(u){var m=/\/rest\/v1\/rpc\/([\w]+)/.exec(u);if(m)return m[1];m=/\/rest\/v1\/([\w]+)/.exec(u);if(m)return 'table:'+m[1];m=/\/(auth|functions|storage)\/v1\/([\w-]+)/.exec(u);return m?m[1]+':'+m[2]:u.slice(0,60)}
function wait(ms){return new Promise(function(r){setTimeout(r,ms)})}
window.fetch=function(input,init){
 var url=typeof input==='string'?input:(input&&input.url)||'';
 if(url.indexOf(SB)<0)return ofetch(input,init);
 init=init||{};var method=(init.method||(input&&input.method)||'GET').toUpperCase();
 var name=nameOf(url),isRpc=url.indexOf('/rest/v1/rpc/')>=0,isAuth=url.indexOf('/auth/v1/')>=0;
 var read=!isAuth&&(method==='GET'||(isRpc&&!isWrite(name)));
 var key=null;
 if(!read&&!isAuth)CACHE={};
 if(read&&typeof init.body!=='object'){key=method+' '+url+' '+(init.body||'');
  var cok=CACHEON&&(CALL||CMY[name]);var c=cok&&CACHE[key];if(c&&Date.now()-c.t>=CTTL){delete CACHE[key];c=null}if(c&&Date.now()-c.t<CTTL){NET.push({t:Date.now(),n:name,m:method,s:c.s,ms:0,r:0,e:'',c:1});if(NET.length>80)NET.shift();return Promise.resolve(new Response(c.b,{status:c.s,headers:c.h}))}
  if(INF[key])return INF[key].then(function(r){return r.clone()})}
 var t0=performance.now(),tries=0;
 function once(){var ctl=null,tm=null,i2=init;
  if(!init.signal&&typeof AbortController!=='undefined'&&!isAuth){ctl=new AbortController();i2=Object.assign({},init,{signal:ctl.signal});tm=setTimeout(function(){ctl.abort()},read?25000:40000)}
  return ofetch(input,i2).then(function(r){clearTimeout(tm);return r},function(e){clearTimeout(tm);
   if(read&&tries<2&&(e&&e.name!=='AbortError'||ctl&&ctl.signal.aborted&&tries<1)&&navigator.onLine!==false){tries++;return wait(tries===1?600:1800).then(once)}
   throw e})}
 var p=once().then(function(r){rec(name,method,r.status,performance.now()-t0,tries,read);
   if(r.status===401&&!isAuth){r.clone().text().then(function(tx){if(/jwt|expired|token/i.test(tx))sessionGone()}).catch(function(){})}
   if(CACHEON&&(CALL||CMY[name])&&key&&r.ok){var hh={};['content-type','content-range'].forEach(function(k){var v=r.headers.get(k);if(v)hh[k]=v});var k2=key;r.clone().text().then(function(b){if(b.length<(CALL?400000:3000000)){CACHE[k2]={t:Date.now(),s:r.status,h:hh,b:b};var ks=Object.keys(CACHE),now=Date.now();ks.forEach(function(k){if(now-CACHE[k].t>CTTL)delete CACHE[k]});ks=Object.keys(CACHE);if(ks.length>60){ks.sort(function(a,b){return CACHE[a].t-CACHE[b].t});ks.slice(0,ks.length-60).forEach(function(k){delete CACHE[k]})}}}).catch(function(){})}
   return r},function(e){rec(name,method,0,performance.now()-t0,tries,read,e&&e.name==='AbortError'?'timeout':'network');throw e});
 if(key){INF[key]=p;p.then(function(){delete INF[key]},function(){delete INF[key]})}
 return key?p.then(function(r){return r.clone()}):p};
function rec(name,method,st,ms,tries,read,err){NET.push({t:Date.now(),n:name,m:method,s:st,ms:Math.round(ms),r:tries,e:err||''});if(NET.length>80)NET.shift();
 if(err)logErr('net',name+' '+err+(tries?' after '+tries+' retries':''));
 else if(st>=500)logErr('net',name+' HTTP '+st);
 if(ms>4500&&!err&&Date.now()-lastSlow>90000&&document.visibilityState==='visible'){lastSlow=Date.now();bar('slow','',T('The connection is slow right now. Your data is still loading.','La conexi\u00f3n va lenta ahora mismo. Tus datos siguen cargando.'),6000)}}
function sessionGone(){if(authBad)return;authBad=true;var nx=encodeURIComponent(location.pathname+location.search);
 bar('auth','warn',T('Your session has expired. Changes will not be saved until you sign in again.','Tu sesi\u00f3n ha caducado. Los cambios no se guardar\u00e1n hasta que vuelvas a entrar.')+' <a href="/auth?mode=login&next='+nx+'">'+T('Sign in','Entrar')+'</a>')}
/* clipboard fallback */
function copyFallback(text){var ta=document.createElement('textarea');ta.value=text;ta.setAttribute('readonly','');ta.style.position='fixed';ta.style.opacity='0';document.body.appendChild(ta);ta.select();var ok=false;try{ok=document.execCommand('copy')}catch(e){}ta.remove();return ok}
if(navigator.clipboard&&navigator.clipboard.writeText){var ow=navigator.clipboard.writeText.bind(navigator.clipboard);
 try{navigator.clipboard.writeText=function(t){return ow(t).catch(function(e){if(copyFallback(String(t)))return;throw e})}}catch(e){}}
else{try{if(!navigator.clipboard)navigator.clipboard={};navigator.clipboard.writeText=function(t){return copyFallback(String(t))?Promise.resolve():Promise.reject(new Error('copy failed'))}}catch(e){}}
/* online / offline */
function offBar(){bar('net','warn',T('You are offline. You can keep reading; changes will fail until you are back online.','Est\u00e1s sin conexi\u00f3n. Puedes seguir leyendo; los cambios fallar\u00e1n hasta que vuelva la conexi\u00f3n.'))}
window.addEventListener('offline',offBar);
window.addEventListener('online',function(){unbar('net');bar('net','ok',T('Back online.','Conexi\u00f3n recuperada.')+(window.LP_AUTOREF?'':' <button type="button" id="lpt-rl">'+T('Refresh data','Actualizar datos')+'</button>'),window.LP_AUTOREF?3000:8000);
 var b=document.getElementById('lpt-rl');if(b)b.onclick=function(){location.reload()};try{window.dispatchEvent(new CustomEvent('lp:online'))}catch(e){}});
if(navigator.onLine===false)setTimeout(offBar,500);
/* stale data after long hidden */
var hidAt=0;
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden'){hidAt=Date.now();return}
 var gone=hidAt?Date.now()-hidAt:0;hidAt=0;
if(gone>15*60000&&!window.LP_AUTOREF){var mins=Math.round(gone/60000);bar('stale','',T('This page has been open for '+mins+' min in the background. The data may be out of date.','Esta p\u00e1gina lleva '+mins+' min en segundo plano. Los datos pueden estar desactualizados.')+' <button type="button" id="lpt-st">'+T('Refresh','Actualizar')+'</button>',20000);
  var b=document.getElementById('lpt-st');if(b)b.onclick=function(){location.reload()}}
 if(gone>5*60000)checkVer();try{window.dispatchEvent(new CustomEvent('lp:wake',{detail:{ms:gone}}))}catch(e){}});
/* signed out in another tab */
window.addEventListener('storage',function(e){if(e.key&&/^sb-.*-auth-token$/.test(e.key)&&e.oldValue&&!e.newValue){bar('auth','warn',T('You signed out in another tab.','Has cerrado sesi\u00f3n en otra pesta\u00f1a.')+' <a href="/auth?mode=login&next='+encodeURIComponent(location.pathname)+'">'+T('Sign in','Entrar')+'</a>')}});
/* new version check */
function vers(doc){var o={};[].forEach.call(doc.querySelectorAll('script[src],link[rel=stylesheet]'),function(s){var u=s.getAttribute('src')||s.getAttribute('href');var m=/^(\/[^?]+)\?v=(\w+)/.exec(u||'');if(m)o[m[1]]=m[2]});return o}
var LOADED=null,lastVer=0,verShown=false;
function checkVer(){if(verShown||Date.now()-lastVer<120000||navigator.onLine===false)return;lastVer=Date.now();if(!LOADED)LOADED=vers(document);
 ofetch(location.pathname+'?lptv='+Date.now(),{cache:'no-store',credentials:'same-origin'}).then(function(r){return r.ok?r.text():''}).then(function(h){if(!h)return;
  var d=new DOMParser().parseFromString(h,'text/html'),now=vers(d),diff=Object.keys(now).filter(function(k){return LOADED[k]&&LOADED[k]!==now[k]});
  if(diff.length){verShown=true;bar('ver','ok',T('A new version of this panel is ready.','Hay una versi\u00f3n nueva de este panel.')+' <button type="button" id="lpt-nv">'+T('Reload','Recargar')+'</button>');
   var b=document.getElementById('lpt-nv');if(b)b.onclick=function(){location.reload()}}}).catch(function(){})}
setInterval(function(){if(document.visibilityState==='visible')checkVer()},10*60000);
/* vitals */
try{new PerformanceObserver(function(l){var e=l.getEntries();if(e.length)VIT.lcp=Math.round(e[e.length-1].startTime)}).observe({type:'largest-contentful-paint',buffered:true})}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(!e.hadRecentInput)VIT.cls+=e.value})}).observe({type:'layout-shift',buffered:true})}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){if(e.duration>VIT.inp)VIT.inp=Math.round(e.duration)})}).observe({type:'event',buffered:true,durationThreshold:40})}catch(e){}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){VIT.long++;VIT.longMs+=e.duration})}).observe({type:'longtask',buffered:true})}catch(e){}
/* idle helper and big tables */
window.lpIdle=window.requestIdleCallback?function(f){return requestIdleCallback(f,{timeout:800})}:function(f){return setTimeout(function(){f({timeRemaining:function(){return 8},didTimeout:true})},30)};
function markBig(){[].forEach.call(document.querySelectorAll('table'),function(t){var b=t.tBodies[0];var big=b&&b.rows.length>300;if(big!==t.classList.contains('lpt-big'))t.classList.toggle('lpt-big',big)})}
setInterval(function(){if(document.visibilityState==='visible')markBig()},3000);
/* diagnostics */
function hx(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lsUse(){var tot=0,by={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i),v=localStorage.getItem(k)||'',n=(k.length+v.length)*2;tot+=n;var p=/^sb-/.test(k)?'session':(k.split(/[-:_]/).slice(0,2).join('-'));by[p]=(by[p]||0)+n}}catch(e){}return{tot:tot,by:by}}
function kb(n){return n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'}
function navT(){var n=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(!n)return{};return{ttfb:Math.round(n.responseStart),dom:Math.round(n.domContentLoadedEventEnd),load:Math.round(n.loadEventEnd)}}
function stats(){var ok=NET.filter(function(x){return x.s&&x.s<400}),ms=ok.map(function(x){return x.ms}).sort(function(a,b){return a-b});
 return{n:NET.length,fail:NET.filter(function(x){return!x.s||x.s>=400}).length,p50:ms.length?ms[Math.floor(ms.length*.5)]:null,p95:ms.length?ms[Math.min(ms.length-1,Math.floor(ms.length*.95))]:null,retries:NET.reduce(function(a,x){return a+x.r},0)}}
function info(){var v=LOADED||vers(document),st=stats(),nt=navT(),u=lsUse(),mem=performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576)+' MB':'-';
 return{page:location.pathname,files:v,net:st,nav:nt,vit:{lcp:VIT.lcp,cls:Math.round(VIT.cls*1000)/1000,inp:VIT.inp,long:VIT.long,longMs:Math.round(VIT.longMs)},mem:mem,ls:u,online:navigator.onLine,tz:(Intl.DateTimeFormat().resolvedOptions().timeZone||''),lang:navigator.language,ua:navigator.userAgent.replace(/\([^)]*\)/,'').slice(0,90),up:Math.round((Date.now()-START)/1000),sw:navigator.serviceWorker&&navigator.serviceWorker.controller?'on':'off',errors:ERR.length}}
function txt(){var i=info();return['LeadPool diagnostics '+new Date().toISOString(),'page '+i.page,'files '+Object.keys(i.files).map(function(k){return k+'@'+i.files[k]}).join(' '),
 'net calls '+i.net.n+' fail '+i.net.fail+' retries '+i.net.retries+' p50 '+i.net.p50+'ms p95 '+i.net.p95+'ms','nav ttfb '+i.nav.ttfb+' dom '+i.nav.dom+' load '+i.nav.load,
 'vitals lcp '+i.vit.lcp+' cls '+i.vit.cls+' inp '+i.vit.inp+' longtasks '+i.vit.long+' ('+i.vit.longMs+'ms)','memory '+i.mem+' storage '+kb(i.ls.tot)+' sw '+i.sw+' online '+i.online,'tz '+i.tz+' lang '+i.lang+' '+i.ua,
 'views '+Object.keys(VIEWT).map(function(k){return k+' '+VIEWT[k].last+'ms/'+VIEWT[k].n}).join(' '),'errors:'].concat(ERR.slice(-10).map(function(e){return new Date(e.t).toISOString().slice(5,19)+' '+e.k+' '+e.m+(e.n>1?' x'+e.n:'')})).join('\n')}
function isOps(){return location.pathname.indexOf('/ops')===0}
function tokn(){try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^sb-.*-auth-token$/.test(k)){var o=JSON.parse(localStorage.getItem(k));return o&&(o.access_token||(o.currentSession&&o.currentSession.access_token))}}}catch(e){}return null}
function call(fn,body){var t=tokn(),h={apikey:'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz','content-type':'application/json'};if(t)h.authorization='Bearer '+t;
 var t0=performance.now();return window.fetch('https://'+SB+'/rest/v1/rpc/'+fn,{method:'POST',headers:h,body:JSON.stringify(body||{})}).then(function(r){return r.text().then(function(x){return{ok:r.ok,s:r.status,ms:Math.round(performance.now()-t0),body:x}})},function(e){return{ok:false,s:0,ms:Math.round(performance.now()-t0),body:String(e)}})}
function selfTest(out){out.innerHTML='<p>'+T('Running...','Probando...')+'</p>';
 var list=isOps()?['lp_is_admin','lp_admin_health']:['lp_my_org','lp_my_batches','lp_my_notes'];
 var t0=performance.now();var ping=ofetch('https://'+SB+'/auth/v1/health',{headers:{apikey:'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz'}}).then(function(r){return{n:'auth health',ok:r.ok,s:r.status,ms:Math.round(performance.now()-t0)}},function(){return{n:'auth health',ok:false,s:0,ms:Math.round(performance.now()-t0)}});
 Promise.all([ping].concat(list.map(function(f){return call(f).then(function(r){r.n=f;return r})}))).then(function(rs){
  out.innerHTML='<table><thead><tr><th>'+T('Check','Prueba')+'</th><th>'+T('Result','Resultado')+'</th><th>ms</th></tr></thead><tbody>'+rs.map(function(r){return'<tr><td>'+hx(r.n)+'</td><td class="'+(r.ok?'good':'bad')+'">'+(r.ok?'OK':T('Failed','Fallo')+' ('+r.s+')')+'</td><td>'+r.ms+'</td></tr>'}).join('')+'</tbody></table>';
  if(isOps()){var h=rs.filter(function(r){return r.n==='lp_admin_health'&&r.ok})[0];if(h){try{var d=JSON.parse(h.body);out.insertAdjacentHTML('beforeend',health(d))}catch(e){}}}})}
function health(d){if(!d||typeof d!=='object')return'';var t=d.tables||[];
 return'<h4 style="margin-top:10px">'+T('Database','Base de datos')+(d.db_size?' ('+hx(d.db_size)+')':'')+'</h4><table><thead><tr><th>'+T('Table','Tabla')+'</th><th>'+T('Rows (approx.)','Filas (aprox.)')+'</th><th>'+T('Size','Tama\u00f1o')+'</th><th>'+T('Last 24 h','\u00daltimas 24 h')+'</th></tr></thead><tbody>'+
 t.map(function(x){return'<tr><td>'+hx(x.name)+'</td><td>'+Number(x.rows||0).toLocaleString()+'</td><td>'+hx(x.size||'')+'</td><td>'+(x.day==null?'-':Number(x.day).toLocaleString())+'</td></tr>'}).join('')+'</tbody></table>'+
 (d.now?'<p style="font-size:12px;margin:6px 0 0">'+T('Server time','Hora del servidor')+': '+hx(new Date(d.now).toLocaleString())+(d.skew_s!=null?'':'')+'</p>':'')}
var SKIP=/^(sb-|lp-errlog$)/;
function backup(){var o={};try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^lp/.test(k)&&!SKIP.test(k))o[k]=localStorage.getItem(k)}}catch(e){}
 var blob=new Blob([JSON.stringify({kind:'leadpool-settings',v:1,at:new Date().toISOString(),data:o},null,1)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='leadpool-settings-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000);return Object.keys(o).length}
function restore(file,cb){var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(!j||j.kind!=='leadpool-settings'||typeof j.data!=='object')throw 0;var n=0;Object.keys(j.data).forEach(function(k){if(/^lp/.test(k)&&!SKIP.test(k)&&typeof j.data[k]==='string'){localStorage.setItem(k,j.data[k]);n++}});cb(n)}catch(e){cb(-1)}};r.readAsText(file)}
function clearLocal(){var ks=[];try{for(var i=0;i<localStorage.length;i++){var k=localStorage.key(i);if(/^lp/.test(k)&&!SKIP.test(k)&&!/^lp-lang$/.test(k))ks.push(k)}}catch(e){}ks.forEach(function(k){try{localStorage.removeItem(k)}catch(e){}});return ks.length}
var DLG=null;
function openDiag(){addCss();if(DLG&&DLG.open){DLG.close();return}
 var i=info(),u=i.ls,net=NET.slice(-25).reverse();
 if(!DLG){DLG=document.createElement('dialog');DLG.className='lpt-dlg';DLG.setAttribute('aria-labelledby','lpt-h');document.body.appendChild(DLG);
  DLG.addEventListener('click',function(e){if(e.target===DLG)DLG.close()})}
 var g=function(b,s){return'<div><b>'+hx(b)+'</b><span>'+hx(s)+'</span></div>'};
 DLG.innerHTML='<header><h3 id="lpt-h">'+T('Diagnostics','Diagn\u00f3stico')+'</h3><button type="button" data-x>'+T('Close','Cerrar')+'</button></header>'+
 '<section><div class="g">'+g(i.online?T('Online','Conectado'):T('Offline','Sin conexi\u00f3n'),T('Connection','Conexi\u00f3n'))+g(i.net.n+' / '+i.net.fail,T('Requests / failed','Peticiones / fallidas'))+g((i.net.p50==null?'-':i.net.p50+' ms')+' / '+(i.net.p95==null?'-':i.net.p95+' ms'),T('Response p50 / p95','Respuesta p50 / p95'))+g(i.net.retries,T('Automatic retries','Reintentos autom\u00e1ticos'))+
 g(i.vit.lcp==null?'-':(i.vit.lcp/1000).toFixed(1)+' s',T('Main content shown (LCP)','Contenido principal (LCP)'))+g(i.vit.cls,T('Layout shift (CLS)','Saltos de dise\u00f1o (CLS)'))+g(i.vit.inp+' ms',T('Slowest click response','Clic m\u00e1s lento'))+g(i.vit.long+' / '+i.vit.longMs+' ms',T('Long tasks','Tareas largas'))+
 g(i.nav.dom==null?'-':(i.nav.dom/1000).toFixed(1)+' s',T('Page ready','P\u00e1gina lista'))+g(i.mem,T('Memory in use','Memoria en uso'))+g(kb(u.tot),T('Saved in this browser','Guardado en este navegador'))+g(i.sw==='on'?T('Active','Activo'):T('Off','No'),T('Offline copy','Copia sin conexi\u00f3n'))+'</div></section>'+
 '<section><h4>'+T('Self-test','Autoprueba')+'</h4><div class="row"><button type="button" data-t>'+T('Run checks','Hacer pruebas')+'</button><button type="button" data-c>'+T('Copy report','Copiar informe')+'</button></div><div data-o style="margin-top:8px"></div></section>'+
 vtab(false)+vtab(true)+'<section><h4>'+T('Last requests','\u00daltimas peticiones')+'</h4>'+(net.length?'<table><thead><tr><th>'+T('Time','Hora')+'</th><th>'+T('Call','Llamada')+'</th><th>'+T('Status','Estado')+'</th><th>ms</th></tr></thead><tbody>'+net.map(function(x){return'<tr><td>'+new Date(x.t).toLocaleTimeString()+'</td><td>'+hx(x.n)+(x.r?' <small>('+x.r+'x)</small>':'')+(x.c?' <small>('+T('saved copy','copia guardada')+')</small>':'')+'</td><td class="'+(x.s&&x.s<400?'good':'bad')+'">'+(x.s||hx(x.e))+'</td><td>'+x.ms+'</td></tr>'}).join('')+'</tbody></table>':'<p>-</p>')+'</section>'+
 '<section><h4>'+T('Errors on this device','Errores en este dispositivo')+' ('+ERR.length+')</h4>'+(ERR.length?'<table><tbody>'+ERR.slice(-12).reverse().map(function(e){return'<tr><td>'+new Date(e.t).toLocaleString()+'</td><td>'+hx(e.k)+'</td><td>'+hx(e.m)+(e.n>1?' (x'+e.n+')':'')+'</td></tr>'}).join('')+'</tbody></table><div class="row" style="margin-top:6px"><button type="button" data-ce>'+T('Clear error list','Vaciar lista de errores')+'</button></div>':'<p class="good">'+T('No errors recorded.','Sin errores registrados.')+'</p>')+'</section>'+
 '<section><h4>'+T('Your settings in this browser','Tus ajustes en este navegador')+'</h4><p style="font-size:12.5px;margin:0 0 8px">'+T('Filters, quick notes, reminders and views are saved here. Back them up to move them to another computer.','Filtros, notas r\u00e1pidas, recordatorios y vistas se guardan aqu\u00ed. Haz una copia para pasarlos a otro ordenador.')+'</p>'+
 '<div class="row"><button type="button" data-b>'+T('Download backup','Descargar copia')+'</button><label><button type="button" data-ri>'+T('Restore backup','Restaurar copia')+'</button><input type="file" accept="application/json,.json" data-r hidden></label><button type="button" data-cl>'+T('Reset local settings','Borrar ajustes locales')+'</button>'+(navigator.serviceWorker?'<button type="button" data-sw>'+T('Refresh offline copy','Renovar copia sin conexi\u00f3n')+'</button>':'')+'</div><p data-m style="font-size:12.5px;margin:6px 0 0"></p></section>'+
 '<section><p style="font-size:12px;margin:0">'+T('Versions','Versiones')+': '+Object.keys(i.files).map(function(k){return hx(k.replace(/^\//,''))+' '+hx(i.files[k])}).join(', ')+' &middot; '+hx(i.tz)+' &middot; Ctrl+Shift+D</p></section>';
 var q=function(s){return DLG.querySelector(s)},m=q('[data-m]');
 q('[data-x]').onclick=function(){DLG.close()};
 q('[data-t]').onclick=function(){selfTest(q('[data-o]'))};
 q('[data-c]').onclick=function(){navigator.clipboard.writeText(txt()).then(function(){m.textContent='';q('[data-o]').innerHTML='<p class="good">'+T('Report copied. It has no emails, phones or keys.','Informe copiado. No lleva emails, tel\u00e9fonos ni claves.')+'</p>'},function(){})};
 var ce=q('[data-ce]');if(ce)ce.onclick=function(){ERR=[];LS.set('lp-errlog',ERR);badge();openDiag();openDiag()};
 q('[data-b]').onclick=function(){var n=backup();m.textContent=T(n+' settings saved to the file.',n+' ajustes guardados en el archivo.')};
 q('[data-ri]').onclick=function(){q('[data-r]').click()};
 q('[data-r]').onchange=function(e){var f=e.target.files[0];if(!f)return;restore(f,function(n){m.textContent=n<0?T('That file is not a LeadPool settings backup.','Ese archivo no es una copia de ajustes de LeadPool.'):T(n+' settings restored. Reload the page to use them.',n+' ajustes restaurados. Recarga la p\u00e1gina para usarlos.')})};
 q('[data-cl]').onclick=function(){if(!confirm(T('Reset filters, quick notes, reminders and views saved in this browser? Your leads and the notes saved in your account are not touched. Download a backup first if you may need them.','\u00bfBorrar los filtros, notas r\u00e1pidas, recordatorios y vistas guardados en este navegador? Tus leads y las notas guardadas en tu cuenta no se tocan. Descarga antes una copia si puedes necesitarlos.')))return;var n=clearLocal();m.textContent=T(n+' local settings reset. Reload the page.',n+' ajustes locales borrados. Recarga la p\u00e1gina.')};
 var sw=q('[data-sw]');if(sw)sw.onclick=function(){navigator.serviceWorker.getRegistrations().then(function(rs){return Promise.all(rs.map(function(r){return r.update()}))}).then(function(){m.textContent=T('Offline copy refreshed.','Copia sin conexi\u00f3n renovada.')},function(){m.textContent=T('Could not refresh the offline copy.','No se pudo renovar la copia sin conexi\u00f3n.')})};
 if(!DLG.open)DLG.showModal()}
document.addEventListener('keydown',function(e){if(e.ctrlKey&&e.shiftKey&&(e.key==='D'||e.key==='d')){e.preventDefault();openDiag()}});
var FAB=null;
function badge(){if(!document.body){setTimeout(badge,300);return}var recent=ERR.filter(function(e){return Date.now()-e.t<3600000&&e.k!=='load'}).length;
 if(!FAB){FAB=document.createElement('button');FAB.type='button';FAB.className='lpt-fab';FAB.onclick=openDiag;document.body.appendChild(FAB)}
 FAB.classList.toggle('on',recent>0);FAB.title=T(recent+' errors in the last hour. Open diagnostics','Errores en la \u00faltima hora: '+recent+'. Abrir diagn\u00f3stico');FAB.setAttribute('aria-label',FAB.title)}
if(location.search.indexOf('diag=1')>=0)window.addEventListener('load',function(){setTimeout(openDiag,600)});
window.addEventListener('load',function(){LOADED=vers(document);badge()});
function view(k,ms){var v=VIEWT[k]||(VIEWT[k]={n:0,sum:0,last:0,max:0});v.n++;v.sum+=ms;v.last=Math.round(ms);if(ms>v.max)v.max=Math.round(ms);
 if(ms>3000&&!/^paint |\(auto\)$/.test(k)&&document.visibilityState==='visible'){bar('vslow','',T('This view took '+(ms/1000).toFixed(1)+' s to load.','Esta vista ha tardado '+(ms/1000).toFixed(1).replace('.',',')+' s en cargar.')+' <button type="button" id="lpt-vs">'+T('See why','Ver por qu\u00e9')+'</button>',9000);var b=document.getElementById('lpt-vs');if(b)b.onclick=function(){unbar('vslow');openDiag()}}}
function vtab(paint){var ks=Object.keys(VIEWT).filter(function(k){return /^paint /.test(k)===paint});if(!ks.length)return'';
 return'<section><h4>'+(paint?T('Time to draw the lead table','Tiempo de pintado de la tabla de leads'):T('Time per view','Tiempo por vista'))+'</h4><table><thead><tr><th>'+(paint?T('Part','Parte'):T('View','Vista'))+'</th><th>'+T('Last','\u00daltima')+'</th><th>'+T('Average','Media')+'</th><th>'+T('Slowest','M\u00e1s lenta')+'</th><th>'+T('Times','Veces')+'</th></tr></thead><tbody>'+
 ks.map(function(k){var v=VIEWT[k];return'<tr><td>'+hx(paint?k.slice(6):k)+'</td><td>'+v.last+' ms</td><td>'+Math.round(v.sum/v.n)+' ms</td><td class="'+(v.max>(paint?100:3000)?'bad':'')+'">'+v.max+' ms</td><td>'+v.n+'</td></tr>'}).join('')+'</tbody></table></section>'}
window.LPT={csize:function(){return Object.keys(CACHE).length},fresh:function(){CACHE={}},view:view,open:openDiag,log:logErr,net:function(){return NET.slice()},errors:function(){return ERR.slice()},info:info,report:txt,bar:bar,unbar:unbar,stats:stats};
})();
