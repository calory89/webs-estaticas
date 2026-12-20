/* Without Taxes: dividend tax for a resident of each origin country (EUR, 2026, simplified).
   Sources: AEAT, gov.uk, BMF, impots.gouv, PwC tax summaries, IRS Rev. Proc. 2025-32, Belastingdienst. */
(function(){
function bands(x,b){var s=0,p=0;for(var i=0;i<b.length;i++){var top=b[i][0]==null?Infinity:b[i][0];if(x>p)s+=(Math.min(x,top)-p)*b[i][1];p=top}return s}
var B={
 es:[[6000,.19],[50000,.21],[200000,.23],[300000,.27],[null,.30]],
 uk:[[15031,0],[57811,.1075],[143911,.3575],[null,.3935]],
 us:[[56373,0],[172000,.15],[482976,.188],[null,.238]],
 de:[[1000,0],[null,.26375]],
 fr:[[null,.314]],it:[[null,.26]],pt:[[null,.28]],
 nl:[[68843,.245],[null,.31]],
 other:[[null,.25]]};
var H={};Object.keys(B).forEach(function(k){H[k]=function(x){return bands(Math.max(0,x),B[k])}});
window.WTX={HOME:H,bands:bands,B:B,ORIGINS:["es","uk","de","fr","it","us","pt","nl"]};
})();
