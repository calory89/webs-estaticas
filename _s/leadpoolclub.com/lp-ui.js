/* LeadPool Club public pages (7-dic-2026): live network figure in the footer, reading progress on guides. ASCII only. */
(function(){
var K='sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz',U='https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/lp_pool_stats';
var L=(document.documentElement.lang||'en').slice(0,2),LOC={en:'en-US',es:'es-ES',pt:'pt-PT',fr:'fr-FR',de:'de-DE'}[L]||'en-US';
function put(n){[].forEach.call(document.querySelectorAll('[data-lp-total]'),function(e){e.textContent=Number(n).toLocaleString(LOC)})}
var c=null;try{c=JSON.parse(sessionStorage.getItem('lp-total')||'null')}catch(e){}
if(c&&Date.now()-c.t<600000)put(c.n);
else fetch(U,{method:'POST',headers:{apikey:K,'content-type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(d){if(d&&d.total){put(d.total);try{sessionStorage.setItem('lp-total',JSON.stringify({n:d.total,t:Date.now()}))}catch(e){}}}).catch(function(){});
var hm=document.querySelector('.lp-hero .mut');if(hm){var mm=hm.textContent.match(/(\d{4})-(\d\d)-(\d\d)/);if(mm){try{hm.textContent=hm.textContent.replace(mm[0],new Date(+mm[1],+mm[2]-1,+mm[3]).toLocaleDateString(LOC,{day:'numeric',month:'long',year:'numeric'}))}catch(e){}}}
var art=document.querySelector('.wrap.art');
if(art&&document.querySelector('script[type="application/ld+json"]')&&/"Article"/.test(document.head.innerHTML)){var b=document.createElement('div');b.className='lp-prog';document.body.appendChild(b);
 var f=function(){var h=document.documentElement,m=h.scrollHeight-h.clientHeight;b.style.width=(m>0?Math.min(100,h.scrollTop/m*100):0)+'%'};addEventListener('scroll',f,{passive:true});f()}
})();

/* tanda 134: prefetch an internal page when the pointer rests on its link (plan 1032). Skips panels, sign-in and data saver. */
(function(){var c=navigator.connection;if(c&&(c.saveData||/2g/.test(c.effectiveType||'')))return;var done={},t=null;
function go(a){if(!a||!a.href)return;var u;try{u=new URL(a.href)}catch(e){return}if(u.origin!==location.origin||u.pathname===location.pathname||done[u.pathname]||/^\/(auth|ops|my-leads|dashboard|vault|theresidence)/.test(u.pathname)||/\.(pdf|csv|xml|mp4|jpg|png)$/i.test(u.pathname))return;done[u.pathname]=1;var l=document.createElement('link');l.rel='prefetch';l.href=u.pathname;document.head.appendChild(l)}
document.addEventListener('mouseover',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(!a)return;clearTimeout(t);t=setTimeout(function(){go(a)},80)},{passive:true});
document.addEventListener('touchstart',function(e){var a=e.target.closest&&e.target.closest('a[href]');if(a)go(a)},{passive:true})})();
