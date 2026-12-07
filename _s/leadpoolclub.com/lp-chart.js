/* LeadPool Club: schematic chart of the archipelago with live buyers per zone, for static pages. Use <div class="lp-map" data-lp-chart="zone"></div>. */
(function(){var els=document.querySelectorAll('[data-lp-chart]');var LAST={};
var ZP={karimunjawa:[110.43,-5.85,'Karimunjawa',12,4,'start'],bali:[115.09,-8.34,'Bali',-9,-11,'end'],gili:[116.05,-8.35,'Gili',3,-13,'middle'],lombok:[116.32,-8.65,'Lombok',9,17,'start'],sumba:[119.97,-9.7,'Sumba',0,0,'middle'],flores:[121.08,-8.66,'Flores',8,-11,'start']};
var LAND=[[[108,-6.75],[108.6,-6.75],[110,-6.9],[110.7,-6.4],[111.5,-6.65],[112.6,-6.9],[112.8,-7.2],[113.9,-7.7],[114.4,-7.75],[114.45,-8.2],[114.6,-8.75],[114.3,-8.6],[113.2,-8.3],[112,-8.3],[110.7,-8.2],[109.4,-7.75],[108.5,-7.8],[108,-7.75]],
[[112.7,-7.05],[113.9,-6.9],[114.1,-7],[113.9,-7.2],[112.8,-7.2]],
[[114.45,-8.1],[115.2,-8.05],[115.7,-8.35],[115.6,-8.5],[115.25,-8.75],[115.1,-8.85],[114.95,-8.6],[114.5,-8.4]],
[[115.85,-8.75],[116.05,-8.4],[116.4,-8.2],[116.7,-8.35],[116.65,-8.85],[116.3,-8.95],[115.95,-8.9]],
[[116.75,-8.6],[117,-8.4],[117.6,-8.4],[117.9,-8.1],[118.3,-8.3],[118.7,-8.3],[119.15,-8.45],[119,-8.75],[118.4,-8.85],[117.9,-8.9],[117.2,-9.1],[116.8,-9.05]],
[[119.8,-8.45],[120.5,-8.25],[121.3,-8.45],[122.3,-8.6],[122.85,-8.1],[123,-8.3],[122.8,-8.6],[122,-8.75],[121.5,-8.85],[120.9,-8.9],[120.1,-8.8],[119.8,-8.75]],
[[118.95,-9.55],[119.2,-9.38],[119.95,-9.3],[120.45,-9.6],[120.85,-10],[120.7,-10.25],[120.2,-10.25],[119.6,-9.8],[119,-9.75]]];
function px(lon){return (lon-108)/15*600}function py(lat){return (-lat-4)/7*280}
var L='en',LOC='en-US';function lang(){L=(document.documentElement.lang||'en').slice(0,2);LOC={en:'en-US',es:'es-ES',pt:'pt-PT',fr:'fr-FR',de:'de-DE'}[L]||'en-US'}
var NOTES={en:'Schematic chart, positions approximate. Buyers with a score of 30 or more.',es:'Carta esquem\u00e1tica, posiciones aproximadas. Compradores con nota 30 o m\u00e1s.',pt:'Carta esquem\u00e1tica, posi\u00e7\u00f5es aproximadas.',fr:'Carte sch\u00e9matique, positions approximatives.',de:'Schematische Karte, Positionen ungef\u00e4hr.'};
function fmt(n){return Number(n).toLocaleString(LOC)}
function svg(zs,hl){var mx=0,k,s='<svg viewBox="0 0 600 280" aria-label="Indonesia">';for(k in ZP){if((zs[k]||0)>mx)mx=zs[k]}
 [110,115,120].forEach(function(g){s+='<line class="g" x1="'+px(g)+'" y1="0" x2="'+px(g)+'" y2="280"/><text class="gl" x="'+(px(g)+4)+'" y="274">'+g+'\u00b0E</text>'});
 [-5,-10].forEach(function(g){s+='<line class="g" x1="0" y1="'+py(g)+'" x2="600" y2="'+py(g)+'"/><text class="gl" x="5" y="'+(py(g)-5)+'">'+(-g)+'\u00b0S</text>'});
 LAND.forEach(function(p){s+='<polygon class="land" points="'+p.map(function(c){return px(c[0]).toFixed(1)+','+py(c[1]).toFixed(1)}).join(' ')+'"/>'});
 Object.keys(ZP).forEach(function(k){var z=ZP[k],v=zs[k]||0,x=px(z[0]),y=py(z[1]),r=v&&mx?5+17*Math.sqrt(v/mx):0,dx=z[3],dy=z[4];if(k==='sumba')dy=Math.max(r,hl===k?13:6)+14;
  s+='<a href="/zones/'+k+'/">'+(v?'<circle class="halo" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+r.toFixed(1)+'"/>':'')+(hl===k?'<circle class="ring" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+Math.max(r+4,12).toFixed(1)+'"/>':'')+'<circle class="'+(v||hl===k?'dot':'dot0')+'" cx="'+x.toFixed(1)+'" cy="'+y.toFixed(1)+'" r="'+(v?4:3.2)+'"/><text class="lb'+(hl&&hl!==k?' dim':'')+'" x="'+(x+dx).toFixed(1)+'" y="'+(y+dy).toFixed(1)+'" text-anchor="'+z[5]+'">'+z[2]+(v?' <tspan class="lv">'+fmt(v)+'</tspan>':'')+'</text></a>'});
 return s+'</svg>'}
function draw(zs){LAST=zs;lang();var NOTE=NOTES[L]||NOTES.en;els=document.querySelectorAll('[data-lp-chart]');[].forEach.call(els,function(e){e.innerHTML=svg(zs,e.getAttribute('data-lp-chart')||'')+'<p class="lp-map-note">'+NOTE+'</p>'})}
window.lpChartDraw=function(zs){draw(zs||LAST)};if(!els.length)return;
draw({});
fetch('https://gmdalfsvtfhzepyrdmjj.supabase.co/rest/v1/rpc/lp_zone_stats',{method:'POST',headers:{apikey:'sb_publishable_Eh-sCyaGiw6AVE910v_mqA_WsW63Bdz','content-type':'application/json'},body:'{}'}).then(function(r){return r.json()}).then(function(d){draw((d&&d.zones)||{})}).catch(function(){});
})();
