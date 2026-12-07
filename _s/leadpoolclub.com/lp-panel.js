/* LeadPool Club panels (/my-leads/, /ops/): tanda 5 de las 1.000 mejoras (7-dic-2026).
   Every table: click a header to sort, quick filter (ops), CSV of what you see, tap an email to copy it,
   cards on mobile. Dark mode toggle. "/" focuses the search. Works on top of the existing panels, touches no RPC. */
(function(){
var es=(navigator.language||'').slice(0,2)==='es'||/^es/.test(document.documentElement.lang||'');
var T=function(a,b){return es?b:a};
var css='.lpx-two{align-items:start}.lpx-set{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:18px 28px}.lpx-set label.f{margin-top:0}'+'.lp-app .card.lpx-next{background:var(--chart);color:#fff;border:0;padding:26px 28px}.lpx-next .lpx-nt{font:700 20px/1.3 "Inter Tight",Inter,system-ui,sans-serif;max-width:60ch}.lpx-next .mut{color:#c6d6ec!important}.lpx-next .lpx-tl{font-size:13.5px;color:#c6d6ec;margin:8px 0 14px}.lpx-tide{height:10px;border-radius:99px;background:rgba(255,255,255,.16);position:relative;overflow:hidden;max-width:520px;margin-top:14px}.lpx-tide i{position:absolute;left:0;top:0;bottom:0;width:var(--w,0%);border-radius:99px;background:linear-gradient(90deg,#7cc8f2,#2f8fea)}'+'.lp-app .card>p,.lp-app .card>ol,.lp-app .card>ul{max-width:88ch}'+'.lpx-seg{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}.lpx-seg button{border:0;background:var(--paper,#fff);padding:7px 12px;font:600 13px Inter,system-ui,sans-serif;cursor:pointer;color:inherit}.lpx-seg button.on{background:#0b1b33;color:#fff}'+'.lpx-board{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 12px;align-items:flex-start}.lpx-col{flex:0 0 232px;background:#eaf0f7;border-radius:14px;padding:10px;border-top:4px solid #9fb3cc}'+'.lpx-col[data-s=contacted]{border-top-color:#2563c9}.lpx-col[data-s=replied],.lpx-col[data-s=call],.lpx-col[data-s=visit]{border-top-color:#0f7a55}.lpx-col[data-s=reserved],.lpx-col[data-s=bought]{border-top-color:#f2661b}.lpx-col.over{outline:2px dashed #2563c9;outline-offset:2px}'+'.lpx-col h4{display:flex;justify-content:space-between;align-items:center;margin:2px 4px 10px;font:700 14px Inter,system-ui,sans-serif;letter-spacing:0}.lpx-col h4 b{background:#fff;border-radius:99px;padding:1px 9px;font-size:12.5px}'+'.lpx-drop{display:flex;flex-direction:column;gap:8px;min-height:44px;max-height:62vh;overflow:auto}.lpx-kc{background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:grab;display:grid;gap:6px}.lpx-kc.dg{opacity:.45}.lpx-kc strong{font-size:14.5px}.lpx-km{font-size:12.5px;color:var(--mut)}.lpx-kc select{padding:4px 8px;font-size:12.5px;border-radius:8px}'+'html.lpx-d .lpx-col{background:#0f1b30}html.lpx-d .lpx-kc,html.lpx-d .lpx-col h4 b,html.lpx-d .lpx-seg button{background:#13203a}html.lpx-d .lpx-seg button.on{background:#2563c9}'+
'.lpx-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 8px}.lpx-bar input{max-width:240px;padding:7px 10px;font-size:14px}.lpx-bar .btn{padding:6px 10px;font-size:13px;border-radius:8px}'+
'th.lpx-s{cursor:pointer;user-select:none;white-space:nowrap}th.lpx-s:after{content:" \u2195";opacity:.35}th.lpx-s[data-d="1"]:after{content:" \u2191";opacity:1}th.lpx-s[data-d="-1"]:after{content:" \u2193";opacity:1}'+
'td.lpx-em{cursor:copy}td.lpx-em:hover{text-decoration:underline}.lpx-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0f1f3a;color:#fff;padding:9px 14px;border-radius:10px;font:600 14px Inter,system-ui,sans-serif;z-index:99}'+
'@media(max-width:640px){.lpx-cards table,.lpx-cards tbody,.lpx-cards tr,.lpx-cards td{display:block;width:100%}.lpx-cards thead{display:none}.lpx-cards tr{border:1px solid var(--line);border-radius:12px;margin:0 0 10px;padding:6px 10px;background:#fff}.lpx-cards td{border:0;padding:4px 0;display:flex;justify-content:space-between;gap:10px}.lpx-cards td:before{content:attr(data-l);font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.03em}}'+
'#lpx-dark{position:fixed;right:14px;top:11px;z-index:50;border:1px solid rgba(255,255,255,.35);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;width:36px;height:36px;cursor:pointer;font-size:15px}body:not(.lp-app) #lpx-dark{background:#fff;color:#0b1b33;border-color:#dbe4ef}'+
'html.lpx-d{--ink:#e6edf7;--mut:#9fb0c6;--line:#2a3a55;--bg:#0c1626}html.lpx-d body{background:var(--bg);color:var(--ink)}html.lpx-d{--paper:#13203a}html.lpx-d .card,html.lpx-d .kpi,html.lpx-d input,html.lpx-d select,html.lpx-d textarea,html.lpx-d #body .btn:not(.acc):not(.blue),html.lpx-d .lpx-cards tr,html.lpx-d .chip{background:#13203a;color:var(--ink);border-color:var(--line)}html.lpx-d .brand{color:var(--ink)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function toast(m){var d=document.createElement('div');d.className='lpx-toast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},1400)}
function val(td){var s=td.querySelector('select');var t=(s?s.value:td.textContent).trim();var n=t.replace(/[\s.,%\u20ac]/g,'');return /^-?\d+$/.test(n)&&t!==''?Number(n):t.toLowerCase()}
function rowsOf(tb){return [].slice.call(tb.tBodies[0]?tb.tBodies[0].rows:[])}
function csvOf(tb){var hs=[].map.call(tb.tHead?tb.tHead.rows[0].cells:[],function(c){return c.textContent.replace(/[\u2195\u2191\u2193]/g,'').trim()});
 var q=function(v){v=String(v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 var out=[hs.map(q).join(',')].concat(rowsOf(tb).filter(function(r){return r.style.display!=='none'}).map(function(r){return [].map.call(r.cells,function(c){var s=c.querySelector('select');return q(s?s.value:c.textContent.trim())}).join(',')}));
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out.join('\n')],{type:'text/csv;charset=utf-8'}));a.download='leadpool-'+(location.pathname.replace(/\W+/g,'')||'table')+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click()}

// tanda de dise\u00f1o: tide bars for scores, flags, initials, coloured status
function flag(cc){return String.fromCodePoint(0x1F1E6+cc.charCodeAt(0)-65,0x1F1E6+cc.charCodeAt(1)-65)}
function deco(c,h){var t=c.textContent.trim();
 if(/^(score|ready|intent score|ready score|ready to buy)$/.test(h)&&/^\d{1,3}$/.test(t)&&+t<=100&&!c.querySelector('select,input,button')){c.innerHTML='<span class="lpx-sc"'+(/ready/.test(h)?' data-h="1"':'')+'><i style="--w:'+t+'%"></i><b>'+t+'</b></span>';return}
 if(h==='country'&&/^[A-Z]{2}$/.test(t)){try{c.setAttribute('data-flag',flag(t))}catch(e){}return}
 if(/^(full name|name)$/.test(h)&&t&&t!=='-'&&!c.querySelector('select,input,button')){var w=t.replace(/[^A-Za-z\u00c0-\u024f ]/g,' ').trim().split(/\s+/);var ini=((w[0]||'')[0]||'')+((w[1]||'')[0]||'');if(ini)c.setAttribute('data-ini',ini.toUpperCase());return}
 var sel=c.querySelector('select[data-tok]');if(sel){sel.setAttribute('data-v',sel.value);sel.addEventListener('change',function(){sel.setAttribute('data-v',sel.value)});return}
 if(h==='status'&&t&&!c.children.length){var k=/^(approved|active|paid|ok)$/i.test(t)?' g':/^(pending|invited|trial|due)$/i.test(t)?' o':/^(rejected|suspended|blocked|overdue)$/i.test(t)?' r':'';c.innerHTML='<span class="pill'+k+'">'+t.replace(/[<>&]/g,'')+'</span>'}
}

// board view (kanban) for tables of leads with a status: drag a card to another column, or use the small menu on the card
var VIEW='table';try{VIEW=localStorage.getItem('lpx-view')||'table'}catch(e){}
function board(tw,tb){var old=tw.parentNode.querySelector('.lpx-board');if(old)old.remove();
 var first=tb.querySelector('select[data-tok]');if(VIEW!=='board'||!first){tw.style.display='';return}
 var hs=[].map.call(tb.tHead.rows[0].cells,function(c){return c.textContent.trim().toLowerCase()});
 var iN=hs.indexOf('full name'),iS=hs.indexOf('score'),iC=hs.indexOf('country'),iZ=hs.indexOf('zone');
 var cols={},bd=document.createElement('div');bd.className='lpx-board';var opts='';
 [].forEach.call(first.options,function(o){opts+='<option value="'+o.value+'">'+o.textContent.replace(/[<>&]/g,'')+'</option>';var c=document.createElement('div');c.className='lpx-col';c.setAttribute('data-s',o.value);c.innerHTML='<h4><span></span><b>0</b></h4><div class="lpx-drop"></div>';c.querySelector('span').textContent=o.textContent;bd.appendChild(c);cols[o.value]=c});
 function counts(){for(var k in cols){cols[k].querySelector('h4 b').textContent=cols[k].querySelectorAll('.lpx-kc').length}}
 function move(card,st){var tok=card.getAttribute('data-tok'),c=cols[st];if(!c)return;
  var sel=[].filter.call(tb.querySelectorAll('select[data-tok]'),function(x){return x.getAttribute('data-tok')===tok})[0];
  if(!sel||sel.value===st)return;sel.value=st;sel.setAttribute('data-v',st);sel.dispatchEvent(new Event('change',{bubbles:true}));
  c.querySelector('.lpx-drop').appendChild(card);var m=card.querySelector('select');if(m)m.value=st;counts();toast(T('Status changed','Estado cambiado'))}
 rowsOf(tb).forEach(function(r){var sel=r.querySelector('select[data-tok]');if(!sel||r.style.display==='none')return;var col=cols[sel.value];if(!col)return;
  var card=document.createElement('div');card.className='lpx-kc';card.draggable=true;card.setAttribute('data-tok',sel.getAttribute('data-tok'));
  var nm=iN>=0?r.cells[iN].textContent.trim():'',sc=iS>=0?r.cells[iS].textContent.trim():'',cc=iC>=0?r.cells[iC]:null,zn=iZ>=0?r.cells[iZ].textContent.trim():'';
  card.innerHTML='<strong></strong><span class="lpx-km"></span>'+(/^\d+$/.test(sc)?'<span class="lpx-sc"><i style="--w:'+sc+'%"></i><b>'+sc+'</b></span>':'')+'<select aria-label="'+T('Move to','Mover a')+'">'+opts+'</select>';
  card.querySelector('strong').textContent=nm||'-';card.querySelector('.lpx-km').textContent=((cc&&cc.getAttribute('data-flag'))?cc.getAttribute('data-flag')+' ':'')+(cc?cc.textContent.trim():'')+(zn?' \u00b7 '+zn:'');
  card.querySelector('select').value=sel.value;col.querySelector('.lpx-drop').appendChild(card)});
 counts();var drag=null;
 bd.addEventListener('change',function(e){var m=e.target.closest&&e.target.closest('.lpx-kc select');if(m){e.stopPropagation();move(m.closest('.lpx-kc'),m.value)}});
 bd.addEventListener('dragstart',function(e){var c=e.target.closest&&e.target.closest('.lpx-kc');if(!c)return;drag=c;c.classList.add('dg');try{e.dataTransfer.setData('text/plain',c.getAttribute('data-tok'));e.dataTransfer.effectAllowed='move'}catch(x){}});
 bd.addEventListener('dragend',function(){if(drag)drag.classList.remove('dg');drag=null;[].forEach.call(bd.querySelectorAll('.over'),function(x){x.classList.remove('over')})});
 bd.addEventListener('dragover',function(e){var c=e.target.closest&&e.target.closest('.lpx-col');if(!c||!drag)return;e.preventDefault();[].forEach.call(bd.querySelectorAll('.over'),function(x){if(x!==c)x.classList.remove('over')});c.classList.add('over')});
 bd.addEventListener('drop',function(e){var c=e.target.closest&&e.target.closest('.lpx-col');if(!c||!drag)return;e.preventDefault();move(drag,c.getAttribute('data-s'))});
 tw.style.display='none';tw.parentNode.insertBefore(bd,tw.nextSibling)}
function enhance(tw){var tb=tw.querySelector('table');if(!tb||tb.getAttribute('data-lpx'))return;tb.setAttribute('data-lpx','1');tw.classList.add('lpx-cards');
 var hs=tb.tHead?[].slice.call(tb.tHead.rows[0].cells):[];
 rowsOf(tb).forEach(function(r){[].forEach.call(r.cells,function(c,i){if(hs[i])c.setAttribute('data-l',hs[i].textContent.trim());deco(c,hs[i]?hs[i].textContent.trim().toLowerCase():'');if(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(c.textContent.trim())&&!c.querySelector('select,a,input'))c.classList.add('lpx-em')})});
 hs.forEach(function(h,i){h.classList.add('lpx-s');h.title=T('Sort','Ordenar');h.addEventListener('click',function(){var d=h.getAttribute('data-d')==='1'?-1:1;hs.forEach(function(x){x.removeAttribute('data-d')});h.setAttribute('data-d',d);
  var rs=rowsOf(tb);rs.sort(function(a,b){var x=val(a.cells[i]),y=val(b.cells[i]);if(typeof x==='number'&&typeof y==='number')return (x-y)*d;return String(x).localeCompare(String(y))*d});var body=tb.tBodies[0];rs.forEach(function(r){body.appendChild(r)})})});
 var bar=document.createElement('div');bar.className='lpx-bar';var own=document.getElementById('flt')&&tw.closest('.card')&&tw.closest('.card').contains(document.getElementById('flt'));
 bar.innerHTML=(own?'':'<input type="search" class="lpx-q" placeholder="'+T('Search this table','Buscar en esta tabla')+'">')+'<select class="lpx-sort" style="max-width:180px;padding:6px 8px;font-size:13px" aria-label="'+T('Sort by','Ordenar por')+'"><option value="">'+T('Sort by\u2026','Ordenar por\u2026')+'</option>'+hs.map(function(h,i){return '<option value="'+i+'">'+h.textContent.trim().replace(/[<>&]/g,'')+'</option>'}).join('')+'</select><button class="btn lpx-csv" type="button">CSV</button><span class="mut lpx-n" style="font-size:13px"></span>';
 tw.parentNode.insertBefore(bar,tw);var cnt=function(){var n=rowsOf(tb).filter(function(r){return r.style.display!=='none'}).length;bar.querySelector('.lpx-n').textContent=n+' '+T('rows','filas')};cnt();
 bar.querySelector('.lpx-csv').onclick=function(){csvOf(tb)};var so=bar.querySelector('.lpx-sort');so.onchange=function(){if(so.value!=='')hs[+so.value].click()};
 if(tb.querySelector('select[data-tok]')){var seg=document.createElement('span');seg.className='lpx-seg';seg.innerHTML='<button type="button" data-view="table">'+T('Table','Tabla')+'</button><button type="button" data-view="board">'+T('Board','Tablero')+'</button>';bar.insertBefore(seg,bar.firstChild);var mark=function(){[].forEach.call(seg.children,function(b){b.classList.toggle('on',b.getAttribute('data-view')===VIEW)})};mark();seg.onclick=function(e){var b=e.target.closest('button');if(!b)return;VIEW=b.getAttribute('data-view');try{localStorage.setItem('lpx-view',VIEW)}catch(x){}mark();board(tw,tb)};board(tw,tb)}
 var q=bar.querySelector('.lpx-q');if(q)q.addEventListener('input',function(){var v=q.value.toLowerCase();rowsOf(tb).forEach(function(r){r.style.display=!v||r.textContent.toLowerCase().indexOf(v)>=0?'':'none'});cnt()});
}
document.addEventListener('click',function(e){var td=e.target.closest&&e.target.closest('td.lpx-em');if(!td)return;var t=td.textContent.trim();if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast(T('Email copied','Email copiado'))})});
document.addEventListener('keydown',function(e){if(e.key!=='/'||/input|textarea|select/i.test((document.activeElement||{}).tagName||''))return;var i=document.querySelector('#flt,.lpx-q');if(i){e.preventDefault();i.focus()}});
var dk=false;try{dk=localStorage.getItem('lpx-dark')==='1'}catch(e){}
function setDark(v){dk=v;document.documentElement.classList.toggle('lpx-d',v);try{localStorage.setItem('lpx-dark',v?'1':'0')}catch(e){}var b=document.getElementById('lpx-dark');if(b)b.textContent=v?'\u2600':'\u263e'}
var b=document.createElement('button');b.id='lpx-dark';b.type='button';b.title=T('Dark mode','Modo oscuro');b.onclick=function(){setDark(!dk)};document.body.appendChild(b);setDark(dk);

// tanda 10: private notes and a reminder date per lead (saved in this browser only), on tables with lead status selects
var DB=null,DBT=0;function tokn(){try{var v=JSON.parse(localStorage.getItem('sb-gmdalfsvtfhzepyrdmjj-auth-token')||'null');return v&&v.access_token}catch(e){return null}}
function rpcN(f,b){var t=tokn();if(!t)return Promise.reject();return fetch('https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/'+f,{method:'POST',headers:{apikey:'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz',authorization:'Bearer '+t,'content-type':'application/json'},body:JSON.stringify(b||{})}).then(function(r){if(!r.ok)throw 0;return r.json()})}
function loadDB(){if(DBT&&Date.now()-DBT<60000)return;DBT=Date.now();rpcN('lp_my_notes').then(function(d){DB=d||{};[].forEach.call(document.querySelectorAll('.lpx-nb'),function(b){b.remove()});notes()}).catch(function(){})}
function store(){if(DB)return DB;try{return JSON.parse(localStorage.getItem('lpx-notes')||'{}')}catch(e){return {}}}
function save(o,tok){if(DB&&tok){var x=o[tok]||{};rpcN('lp_set_note',{p_token:tok,p_note:x.t||'',p_remind:x.d||null,p_tags:x.g&&x.g.length?x.g:null}).catch(function(){toast(T('Not saved, try again','No guardado, prueba otra vez'))});return}try{localStorage.setItem('lpx-notes',JSON.stringify(o))}catch(e){}}
function notes(){if(document.querySelector('select[data-tok]'))loadDB();var all=store(),today=new Date().toISOString().slice(0,10),due=0;
 [].forEach.call(document.querySelectorAll('select[data-tok]'),function(sel){var tok=sel.getAttribute('data-tok'),td=sel.closest('td');var n0=all[tok];if(n0&&n0.d&&n0.d<=today)due++;if(!td||td.querySelector('.lpx-nb'))return;
  var n=all[tok]||{},b=document.createElement('button');b.type='button';b.className='btn sm lpx-nb';b.style.marginLeft='6px';
  var paint=function(){var x=all[tok]||{};b.textContent=(x.t?'\u270e ':'+ ')+T('Note','Nota')+(x.d?' \u00b7 '+x.d:'')+(x.g&&x.g.length?' \u00b7 #'+x.g.join(' #'):'');b.title=x.t||'';b.style.borderColor=x.d&&x.d<=today?'#c2392b':''};paint();
  b.onclick=function(){var x=all[tok]||{};var t=prompt(T(DB?'Team note for this lead (your company sees it):':'Private note for this lead (only in this browser):',DB?'Nota del equipo para este lead (la ve tu empresa):':'Nota privada de este lead (solo en este navegador):'),x.t||'');if(t===null)return;
   var d=prompt(T('Reminder date (YYYY-MM-DD), empty for none:','Fecha de recordatorio (AAAA-MM-DD), vac\u00edo para ninguna:'),x.d||'');if(d===null)d=x.d||'';d=/^\d{4}-\d\d-\d\d$/.test(d.trim())?d.trim():'';
   var g=prompt(T('Tags, separated by commas (optional):','Etiquetas separadas por comas (opcional):'),(x.g||[]).join(', '));g=g===null?(x.g||[]):g.split(',').map(function(v){return v.trim()}).filter(Boolean).slice(0,8);if(!t&&!d&&!g.length)delete all[tok];else all[tok]={t:t,d:d,g:g};save(all,tok);paint()};
  td.appendChild(b)});
 var bn=document.getElementById('lpx-due');if(due&&!bn){bn=document.createElement('div');bn.id='lpx-due';bn.className='card';bn.style.borderColor='#c2392b';var w=document.getElementById('body')||document.querySelector('.wrap');if(w)w.insertBefore(bn,w.firstChild)}
 if(bn)bn.textContent=due?T(due+' lead reminder(s) due today or earlier. Look for the red note buttons.',due+' recordatorio(s) de leads para hoy o antes. Busca los botones de nota en rojo.'):''}
function scan(){[].forEach.call(document.querySelectorAll('.tw'),enhance);notes()}
var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;scan()},100)}).observe(document.body,{childList:true,subtree:true});scan();
})();
