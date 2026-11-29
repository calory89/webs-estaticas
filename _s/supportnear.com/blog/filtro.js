(function(){var i=document.getElementById('bf'),n=document.getElementById('bf-n');if(!i)return;
function norm(t){return (t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')}
var li=[].slice.call(document.querySelectorAll('ul.post li'));li.forEach(function(e){e.dataset.t=norm(e.textContent)});
i.addEventListener('input',function(){var q=norm(i.value).trim().split(/\s+/).filter(Boolean),k=0;
li.forEach(function(e){var ok=q.every(function(w){return e.dataset.t.indexOf(w)>=0});e.hidden=!ok;if(ok)k++});
[].slice.call(document.querySelectorAll('main h3')).forEach(function(h){var u=h.nextElementSibling;if(u&&u.tagName=='UL')h.hidden=![].some.call(u.children,function(c){return !c.hidden})});
n.textContent=q.length?(k+' guías · guides'):''});})();
