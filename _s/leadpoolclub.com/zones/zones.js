/* LeadPool zone pages: live counts (no personal data) from lp_zone_stats. 5-dec-2026 */
(function(){var es=(navigator.language||'en').slice(0,2)==='es';if(es){document.documentElement.lang='es';[].forEach.call(document.querySelectorAll('[data-es]'),function(e){e.textContent=e.getAttribute('data-es')})}
var K='sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz',U='https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/';
function call(f){return fetch(U+f,{method:'POST',headers:{apikey:K,'content-type':'application/json'},body:'{}'}).then(function(r){return r.json()})}
var z=document.body.getAttribute('data-zone');var nf=function(n){return Number(n||0).toLocaleString(es?'es-ES':'en-US')};
Promise.all([call('lp_zone_stats'),call('lp_pool_stats')]).then(function(r){var zs=(r[0]&&r[0].zones)||{},tot=r[1]&&r[1].total;
 var n=document.getElementById('n');if(n)n.textContent=nf(zs[z]||0);var t=document.getElementById('t');if(t)t.textContent=nf(tot);
 [].forEach.call(document.querySelectorAll('[data-z]'),function(e){e.textContent=nf(zs[e.getAttribute('data-z')]||0)});
 var u=document.getElementById('upd');if(u&&r[0]&&r[0].at)u.textContent=(es?'Actualizado: ':'Updated: ')+new Date(r[0].at).toLocaleString(es?'es-ES':'en-US')}).catch(function(){})})();

/* tanda 112: share button (native share on phones, copy the link elsewhere) */
(function(){var b=document.getElementById('lp-zshare'),m=document.getElementById('lp-zsh');if(!b)return;var es=(navigator.language||'en').slice(0,2)==='es';
 b.onclick=function(){var u=location.origin+location.pathname,t=document.title;if(navigator.share){navigator.share({title:t,url:u}).catch(function(){});return}
  (navigator.clipboard?navigator.clipboard.writeText(u):Promise.reject()).then(function(){m.textContent=es?'Enlace copiado':'Link copied'},function(){m.textContent=u})}})();
