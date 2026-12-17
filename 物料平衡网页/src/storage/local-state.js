let undo161History=[],undo161Last=null,undo161Restoring=false;
function undoKey161(w){const z=copy(w);delete z.active;delete z.theme;delete z.form;for(const d of z.ds||[])for(const u of d.units||[]){for(const k of ['feeds','reactions','emis','outlets','split'])delete u[k];if(u.mx)delete u.mx.faults;}return JSON.stringify(z)}
function captureUndo161(){
 if(holdArchive151)return;
 const now=JSON.stringify(W),key=undoKey161(W);
 if(!undo161Restoring&&undo161Last&&undo161Last.key!==key){undo161History.push(undo161Last.state);if(undo161History.length>40)undo161History.shift()}
 undo161Last={key,state:now};
}
function undoGlobal161(){
 if(!undo161History.length||holdArchive151)return;
 const state=undo161History.pop();undo161Restoring=true;
 try{W=JSON.parse(state);if(!W.ds.some(d=>d.id===W.active))W.active=W.ds[0]?.id;
 U.P=D()||W.ds[0]||blank('空装置');UI.unit=U.P.units.some(u=>u.id===UI.unit)?UI.unit:U.P.units[0]?.id;UI.yr=U.P.basis.period==='year';if(!U.P.units.length&&UI.tab==='proc')UI.tab='subs';if(!W.ds.length)lib=true;target=W.active;branch=0;selectionDrafts.clear();chosen.clear();if(typeof tdClose==='function'&&document.getElementById?.('traceDemoPane'))tdClose();U.recalc();save();render();toast('已撤销上一步修改');}finally{undo161Restoring=false;}
}
function initial(){
 const packaged=migratedExamples.some(d=>d.id==='d1zrf'&&!d.example&&d.units.length);
 if(migratedExamples[0]?.example==='shared')U.KEY='eia-v168-shared-'+migratedExamples[0].id;
 else if(packaged)U.KEY='eia-v168-case-d1zrf-20261216';else U.KEY='eia-v168-20261216';
 W=archiveInit151();if(!W)W=archiveRead151(U.KEY);if(!W&&!embeddedEnterprise151)W=archiveRead151(U.KEY.replace('v168','v166'))||archiveRead151(U.KEY.replace('v168','v165'))||archiveRead151(U.KEY.replace('v168','v164'))||archiveRead151(U.KEY.replace('v168','v163'))||archiveRead151(U.KEY.replace('v168','v162'))||archiveRead151(U.KEY.replace('v168','v161'))||archiveRead151(U.KEY.replace('v168','v160'))||archiveRead151(U.KEY.replace('v168','v151-library-r1'))||archiveRead151(U.KEY.replace('v168','v151'))||archiveRead151(U.KEY.replace('v168','v150'));archiveLoadCache151();
 if(!W){W={company:'示例企业',v:'14.0',pool:baseLib(),ds:[],theme:'light'};W.ds=migratedExamples[0]?.example==='shared'||packaged?examples():[...examples(),...['A','B'].map(a=>blank(a+'装置'))];W.sample=W.ds[0].id;W.active=packaged?'d1zrf':W.sample;if(packaged&&!location.hash)location.hash='#process'}
 if(W)for(const d of W.ds){window.EIACompute.migrateOutlets161(d);for(const u of d.units||[])if(u.mx){const one=enabled(u,1),three=enabled(u,3);if(one!==three){const m=u.mx; m.modules=[...new Set([...(m.modules||[1,2,3,4]),1,3])];m.hiddenModules=(m.hiddenModules||[]).filter(n=>n!==1&&n!==3)}}}
 if(embeddedEnterprise151&&!location.hash)location.hash='#process';
 document.documentElement.dataset.theme=W.theme||'light';if(!D())W.active=W.ds[0]?.id
 lib=location.hash!=='#process'||!D();target=W.ds.find(d=>!d.units.length)?.id||W.ds[0]?.id||'';UI.tab=D()?.units.length?'proc':'subs'
 return D()||blank('空装置')
}
function save(){
 if(D()&&U.P?.id===W.active)W.ds[W.ds.indexOf(D())]=U.P
 if(holdArchive151)return;
 captureUndo161();
 try{localStorage.setItem(U.KEY,JSON.stringify(W));storageOK=true}catch{storageOK=false}
 archiveCacheActive151();
}
function scale(f){for(const u of P().units)if(u.mx){u.mx.base*=f;if(u.mx.step){for(const id of Object.keys(u.mx.step.raw||{}))u.mx.step.raw[id]*=f;for(const r of u.mx.step.steps)if(r.manual!=='')r.manual*=f;for(const d of u.mx.step.doses)d.qty*=f;}for(let c of u.mx.supp||[])c.qty*=f;for(let c of u.mx.cols){if(c.actual!=='')c.actual*=f;c.qty*=f}}}
function used(id){return P().units.some(u=>u.mx?.cols.some(c=>c.sid===id||c.carry===id||c.others?.some(e=>e.sid===id))||u.mx?.supp?.some(e=>e.sid===id||e.parts?.some(p=>p.sid===id))||u.mx?.step?.steps?.some(e=>id in e.re||id in e.pr)||u.mx?.step?.doses?.some(e=>e.parts.some(p=>p.sid===id))||u.mx?.post.some(e=>e.sid===id)||u.feeds.some(f=>f.comp.some(c=>c.sid===id)))}
