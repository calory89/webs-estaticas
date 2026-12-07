/* LeadPool Club panels (/my-leads/, /ops/): tanda 5 de las 1.000 mejoras (7-dic-2026).
   Every table: click a header to sort, quick filter (ops), CSV of what you see, tap an email to copy it,
   cards on mobile. Dark mode toggle. "/" focuses the search. Works on top of the existing panels, touches no RPC. */
(function(){
var es=(navigator.language||'').slice(0,2)==='es'||/^es/.test(document.documentElement.lang||'');
var T=function(a,b){return es?b:a};
var css='.lpx-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:0 0 8px}.lpx-bar input{max-width:240px;padding:7px 10px;font-size:14px}.lpx-bar .btn{padding:6px 10px;font-size:13px;border-radius:8px}'+
'th.lpx-s{cursor:pointer;user-select:none;white-space:nowrap}th.lpx-s:after{content:" \u2195";opacity:.35}th.lpx-s[data-d="1"]:after{content:" \u2191";opacity:1}th.lpx-s[data-d="-1"]:after{content:" \u2193";opacity:1}'+
'td.lpx-em{cursor:copy}td.lpx-em:hover{text-decoration:underline}.lpx-toast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#0f1f3a;color:#fff;padding:9px 14px;border-radius:10px;font:600 14px Inter,system-ui,sans-serif;z-index:99}'+
'@media(max-width:640px){.lpx-cards table,.lpx-cards tbody,.lpx-cards tr,.lpx-cards td{display:block;width:100%}.lpx-cards thead{display:none}.lpx-cards tr{border:1px solid var(--line);border-radius:12px;margin:0 0 10px;padding:6px 10px;background:#fff}.lpx-cards td{border:0;padding:4px 0;display:flex;justify-content:space-between;gap:10px}.lpx-cards td:before{content:attr(data-l);font-size:12px;color:var(--mut);text-transform:uppercase;letter-spacing:.03em}}'+
'#lpx-dark{position:fixed;right:14px;top:14px;z-index:50;border:1px solid var(--line);background:#fff;border-radius:999px;padding:6px 10px;cursor:pointer;font-size:14px}'+
'html.lpx-d{--ink:#e6edf7;--mut:#9fb0c6;--line:#2a3a55;--bg:#0c1626}html.lpx-d body{background:var(--bg);color:var(--ink)}html.lpx-d .card,html.lpx-d .kpi,html.lpx-d input,html.lpx-d select,html.lpx-d textarea,html.lpx-d .btn,html.lpx-d #lpx-dark,html.lpx-d .lpx-cards tr,html.lpx-d .chip{background:#13203a;color:var(--ink);border-color:var(--line)}html.lpx-d .brand{color:var(--ink)}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function toast(m){var d=document.createElement('div');d.className='lpx-toast';d.textContent=m;document.body.appendChild(d);setTimeout(function(){d.remove()},1400)}
function val(td){var s=td.querySelector('select');var t=(s?s.value:td.textContent).trim();var n=t.replace(/[\s.,%\u20ac]/g,'');return /^-?\d+$/.test(n)&&t!==''?Number(n):t.toLowerCase()}
function rowsOf(tb){return [].slice.call(tb.tBodies[0]?tb.tBodies[0].rows:[])}
function csvOf(tb){var hs=[].map.call(tb.tHead?tb.tHead.rows[0].cells:[],function(c){return c.textContent.replace(/[\u2195\u2191\u2193]/g,'').trim()});
 var q=function(v){v=String(v);return /[",\n;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
 var out=[hs.map(q).join(',')].concat(rowsOf(tb).filter(function(r){return r.style.display!=='none'}).map(function(r){return [].map.call(r.cells,function(c){var s=c.querySelector('select');return q(s?s.value:c.textContent.trim())}).join(',')}));
 var a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+out.join('\n')],{type:'text/csv;charset=utf-8'}));a.download='leadpool-'+(location.pathname.replace(/\W+/g,'')||'table')+'-'+new Date().toISOString().slice(0,10)+'.csv';a.click()}
function enhance(tw){var tb=tw.querySelector('table');if(!tb||tb.getAttribute('data-lpx'))return;tb.setAttribute('data-lpx','1');tw.classList.add('lpx-cards');
 var hs=tb.tHead?[].slice.call(tb.tHead.rows[0].cells):[];
 rowsOf(tb).forEach(function(r){[].forEach.call(r.cells,function(c,i){if(hs[i])c.setAttribute('data-l',hs[i].textContent.trim());if(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(c.textContent.trim())&&!c.querySelector('select,a,input'))c.classList.add('lpx-em')})});
 hs.forEach(function(h,i){h.classList.add('lpx-s');h.title=T('Sort','Ordenar');h.addEventListener('click',function(){var d=h.getAttribute('data-d')==='1'?-1:1;hs.forEach(function(x){x.removeAttribute('data-d')});h.setAttribute('data-d',d);
  var rs=rowsOf(tb);rs.sort(function(a,b){var x=val(a.cells[i]),y=val(b.cells[i]);if(typeof x==='number'&&typeof y==='number')return (x-y)*d;return String(x).localeCompare(String(y))*d});var body=tb.tBodies[0];rs.forEach(function(r){body.appendChild(r)})})});
 var bar=document.createElement('div');bar.className='lpx-bar';var own=document.getElementById('flt')&&tw.closest('.card')&&tw.closest('.card').contains(document.getElementById('flt'));
 bar.innerHTML=(own?'':'<input type="search" class="lpx-q" placeholder="'+T('Search this table','Buscar en esta tabla')+'">')+'<select class="lpx-sort" style="max-width:180px;padding:6px 8px;font-size:13px" aria-label="'+T('Sort by','Ordenar por')+'"><option value="">'+T('Sort by\u2026','Ordenar por\u2026')+'</option>'+hs.map(function(h,i){return '<option value="'+i+'">'+h.textContent.trim().replace(/[<>&]/g,'')+'</option>'}).join('')+'</select><button class="btn lpx-csv" type="button">CSV</button><span class="mut lpx-n" style="font-size:13px"></span>';
 tw.parentNode.insertBefore(bar,tw);var cnt=function(){var n=rowsOf(tb).filter(function(r){return r.style.display!=='none'}).length;bar.querySelector('.lpx-n').textContent=n+' '+T('rows','filas')};cnt();
 bar.querySelector('.lpx-csv').onclick=function(){csvOf(tb)};var so=bar.querySelector('.lpx-sort');so.onchange=function(){if(so.value!=='')hs[+so.value].click()};
 var q=bar.querySelector('.lpx-q');if(q)q.addEventListener('input',function(){var v=q.value.toLowerCase();rowsOf(tb).forEach(function(r){r.style.display=!v||r.textContent.toLowerCase().indexOf(v)>=0?'':'none'});cnt()});
}
document.addEventListener('click',function(e){var td=e.target.closest&&e.target.closest('td.lpx-em');if(!td)return;var t=td.textContent.trim();if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){toast(T('Email copied','Email copiado'))})});
document.addEventListener('keydown',function(e){if(e.key!=='/'||/input|textarea|select/i.test((document.activeElement||{}).tagName||''))return;var i=document.querySelector('#flt,.lpx-q');if(i){e.preventDefault();i.focus()}});
var dk=false;try{dk=localStorage.getItem('lpx-dark')==='1'}catch(e){}
function setDark(v){dk=v;document.documentElement.classList.toggle('lpx-d',v);try{localStorage.setItem('lpx-dark',v?'1':'0')}catch(e){}var b=document.getElementById('lpx-dark');if(b)b.textContent=v?'\u2600':'\u263e'}
var b=document.createElement('button');b.id='lpx-dark';b.type='button';b.title=T('Dark mode','Modo oscuro');b.onclick=function(){setDark(!dk)};document.body.appendChild(b);setDark(dk);
function scan(){[].forEach.call(document.querySelectorAll('.tw'),enhance)}
var tm=null;new MutationObserver(function(){if(tm)return;tm=setTimeout(function(){tm=null;scan()},100)}).observe(document.body,{childList:true,subtree:true});scan();
})();
