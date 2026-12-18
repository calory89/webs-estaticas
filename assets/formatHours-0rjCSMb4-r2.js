const t=r=>r===null||Number.isNaN(r)?"–":r<1?`${Math.max(1,Math.round(r*60))} min`:r<48?`${r.toFixed(r<10?1:0)} h`:`${(r/24).toFixed(1)} days`;export{t as f};
