/* LeadPool Club brand mark (4-dec-2026): swaps the header/footer logo icon for the new mark. */
(function(){var S='<svg class="lpmark" viewBox="0 0 32 32" aria-hidden="true"><defs><linearGradient id="lpg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0ea5e9"/><stop offset="1" stop-color="#0b6bd3"/></linearGradient></defs><rect width="32" height="32" rx="9" fill="url(#lpg)"/><path d="M6.5 17c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.2 0" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round"/><path d="M6.5 23c2.4-2.4 4.8-2.4 7.2 0s4.8 2.4 7.2 0 3.6-1.8 4.6-.6" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="2.8" stroke-linecap="round"/><circle cx="23.8" cy="9.6" r="3.4" fill="#ff7a2e"/></svg>',n=0;
function fix(){document.querySelectorAll('span.bg-gradient-to-br.from-sky-500').forEach(function(s){if(s.getAttribute('data-lpb'))return;s.setAttribute('data-lpb','1');n++;var id='lpgb'+n;s.style.background='none';s.style.boxShadow='none';
 s.innerHTML=S.replace('class="lpmark"','class="lpmark" style="width:100%;height:100%"').replace('id="lpg"','id="'+id+'"').replace('url(#lpg)','url(#'+id+')')})}
fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true});})();
/* 4-dec-2026: the hero buyer cards are examples, so their badge says "Example" (not "Live") */
(function(){var W={en:'Example',es:'Ejemplo',pt:'Exemplo',fr:'Exemple',de:'Beispiel'};
function fix(){var l=(document.documentElement.lang||'en').slice(0,2);document.querySelectorAll('span.text-emerald-300').forEach(function(s){var t=s.lastChild;if(t&&t.nodeType===3&&/^\s*Live\s*$/.test(t.nodeValue)){t.nodeValue=W[l]||W.en;s.setAttribute('data-lpx','1')}else if(s.getAttribute('data-lpx')&&t&&t.nodeType===3&&t.nodeValue!==(W[l]||W.en)){t.nodeValue=W[l]||W.en}})}
fix();new MutationObserver(fix).observe(document.documentElement,{childList:true,subtree:true,characterData:true});})();
/* 5-dec-2026: inside the dashboard, quick links to the new panels (My leads for companies, Admin console for admins) */
(function(){var ADM=['carlos@ecobeachcity.com','carlos@equinoxinvestmentgroup.com','rrppspain@gmail.com'];
function email(){try{var v=JSON.parse(localStorage.getItem('sb-gmdalfsvtfhzepyrdmjj-auth-token')||'null');return ((v&&v.user&&v.user.email)||'').toLowerCase()}catch(e){return ''}}
function bar(){var on=/^\/dashboard/.test(location.pathname),b=document.getElementById('lp-qbar');
 if(!on){if(b)b.remove();return}
 if(b)return;var es=(document.documentElement.lang||'en').slice(0,2)==='es';
 b=document.createElement('div');b.id='lp-qbar';
 b.setAttribute('style','position:fixed;right:16px;bottom:16px;z-index:60;display:flex;gap:8px;font:600 13px Inter,system-ui,sans-serif');
 var s='background:#fff;color:#0f1f3a;border:1px solid #e3e9f2;border-radius:999px;padding:9px 14px;text-decoration:none;box-shadow:0 4px 14px rgba(15,31,58,.12)';
 b.innerHTML='<a href="/my-leads/" style="'+s+'">'+(es?'Mis tandas de leads':'My lead batches')+'</a>'+(ADM.indexOf(email())>=0?'<a href="/ops/" style="'+s+';background:#0f1f3a;color:#fff;border-color:#0f1f3a">Admin console</a>':'');
 document.body.appendChild(b)}
bar();setInterval(bar,1500);})();
