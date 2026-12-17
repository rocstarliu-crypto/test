function initial(){
 const packaged=migratedExamples.some(d=>d.id==='d1zrf'&&!d.example&&d.units.length);
 if(migratedExamples[0]?.example==='shared')U.KEY='eia-v160-shared-'+migratedExamples[0].id;
 else if(packaged)U.KEY='eia-v160-case-d1zrf-20261216';else U.KEY='eia-v160-20261216';
 W=archiveInit151();if(!W)W=archiveRead151(U.KEY);if(!W&&!embeddedEnterprise151)W=archiveRead151(U.KEY.replace('v160','v151-library-r1'))||archiveRead151(U.KEY.replace('v160','v151'))||archiveRead151(U.KEY.replace('v160','v150'));archiveLoadCache151();
 if(!W){W={company:'示例企业',v:'14.0',pool:baseLib(),ds:[],theme:'light'};W.ds=migratedExamples[0]?.example==='shared'||packaged?examples():[...examples(),...['A','B'].map(a=>blank(a+'装置'))];W.sample=W.ds[0].id;W.active=packaged?'d1zrf':W.sample;if(packaged&&!location.hash)location.hash='#process'}
 if(embeddedEnterprise151&&!location.hash)location.hash='#process';
 document.documentElement.dataset.theme=W.theme||'light';if(!D())W.active=W.ds[0]?.id
 lib=location.hash!=='#process'||!D();target=W.ds.find(d=>!d.units.length)?.id||W.ds[0]?.id||'';UI.tab=D()?.units.length?'proc':'subs'
 return D()||blank('空装置')
}
function save(){
 if(D()&&U.P?.id===W.active)W.ds[W.ds.indexOf(D())]=U.P
 if(holdArchive151)return;
 try{localStorage.setItem(U.KEY,JSON.stringify(W));storageOK=true}catch{storageOK=false}
 archiveCacheActive151();
}
function scale(f){for(const u of P().units)if(u.mx){u.mx.base*=f;if(u.mx.step){for(const id of Object.keys(u.mx.step.raw||{}))u.mx.step.raw[id]*=f;for(const r of u.mx.step.steps)if(r.manual!=='')r.manual*=f;for(const d of u.mx.step.doses)d.qty*=f;}for(let c of u.mx.supp||[])c.qty*=f;for(let c of u.mx.cols){if(c.actual!=='')c.actual*=f;c.qty*=f}}}
function used(id){return P().units.some(u=>u.mx?.cols.some(c=>c.sid===id||c.carry===id||c.others?.some(e=>e.sid===id))||u.mx?.supp?.some(e=>e.sid===id||e.parts?.some(p=>p.sid===id))||u.mx?.step?.steps?.some(e=>id in e.re||id in e.pr)||u.mx?.step?.doses?.some(e=>e.parts.some(p=>p.sid===id))||u.mx?.post.some(e=>e.sid===id)||u.feeds.some(f=>f.comp.some(c=>c.sid===id)))}
