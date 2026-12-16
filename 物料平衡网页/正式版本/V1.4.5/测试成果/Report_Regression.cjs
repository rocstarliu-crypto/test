const path=require('path');
const verDir=path.resolve(__dirname,'..'),oldFile=process.argv[2]||path.join(verDir,'..','V1.4.4','EIA_Material_Balance_V1.4.4_Project_A.html'),newFile=process.argv[3]||path.join(verDir,'EIA_Material_Balance_V1.4.5_Project_A.html');
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert');
function launch(file, storage=new Map()){
 const html=fs.readFileSync(file,'utf8'), scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const events={},elements={};
 function el(id){return elements[id]??=( {id,dataset:{},innerHTML:'',textContent:'',style:{},open:false,addEventListener:(ev,f)=>((events[id+':'+ev]??=[]).push(f)),querySelector:()=>null,querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},focus(){},click(){},classList:{add(){}}})}
 const ctx={console,TextEncoder,TextDecoder,crypto:crypto.webcrypto,Blob,URL,location:{hash:''},navigator:{},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},scrollY:0,scrollTo(){},setTimeout(){return 0},clearTimeout(){},addEventListener(){},FormData:class{*[Symbol.iterator](){}},document:{documentElement:{dataset:{},outerHTML:html},querySelector:(s)=>['#app','#modal','#backup','#upl','#invalid','#toast'].includes(s)?el(s):null,querySelectorAll:()=>[],activeElement:null,addEventListener:(ev,f)=>((events['document:'+ev]??=[]).push(f))}};
 ctx.window=ctx;
 vm.createContext(ctx);
 for(const [i,s] of scripts.entries())vm.runInContext(s,ctx,{filename:'script'+i});
 function click(a,b){const item={dataset:{do:a,a:b},disabled:false};for(const f of events['document:click'])f({target:{closest:s=>s==='[data-do]'?item:null}});ctx.EIAUI.render();}
 return {ctx,el,events,storage,click};
}
const old=launch(oldFile),app=launch(newFile),U=app.ctx.EIAUI,D=app.ctx.D13;
const V=old.ctx.EIAUI;const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const oldHtml=fs.readFileSync(oldFile,'utf8'),newHtml=fs.readFileSync(newFile,'utf8');
const scripts=s=>[...s.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const a=scripts(oldHtml),b=scripts(newHtml);same(a[0],b[0]);same(a[1],b[1]);
const data=s=>s.slice(s.indexOf('const migratedExamples='),s.indexOf(';\nfunction examples()'));
same(data(a[3]),data(b[3]));b.forEach(s=>assert(newHtml.includes('sha256-'+crypto.createHash('sha256').update(s).digest('base64'))));console.log('PASS embedded original examples, project and offline Excel library byte-identical; all 4 CSP hashes valid');
for(const k of ['mat','p4','water','element','nums','batch','dest','streams']){
 old.click('result',k);app.click('result',k);
 const aa=old.el('#app').innerHTML,bb=app.el('#app').innerHTML;
 // navigation and result tabs are the intended changes; compare actual table markup only.
 const tabs=s=>[...s.matchAll(/<table\b[\s\S]*?<\/table>/g)].map(x=>x[0]);
 same(tabs(aa),tabs(bb));
}
console.log('PASS eight unaffected result views: rendered table HTML byte-identical');
const r=D.multiTrial(U.P,[{key:'u9lcxy:oawmny|cb',goal:2000},{key:'uadbe4:obtyhk|ald',goal:2500}]);
D.save();const w=JSON.parse([...app.storage.values()][0]);w.ds=w.ds.map(d=>d.id===r.candidate.id?r.candidate:d);
if(process.env.EIA_TEST_CASE_OUTPUT)fs.writeFileSync(process.env.EIA_TEST_CASE_OUTPUT,JSON.stringify(w,null,2));
const rr=D.solve(r.candidate);const units=r.candidate.units.map(u=>({name:u.name,in:rr.ev[u.id].inTot,out:rr.ev[u.id].outTot,diff:rr.ev[u.id].inTot-rr.ev[u.id].outTot}));
for(const u of units)assert(Math.abs(u.diff)<1e-8);
console.log('PASS seven recalculated case-2 individual unit balances',JSON.stringify(units));
if(process.env.EIA_TEST_RESULT_OUTPUT)fs.writeFileSync(process.env.EIA_TEST_RESULT_OUTPUT,JSON.stringify({targets:r.results,balance:r.balance,changes:r.changes,units},null,2));
U.P=r.candidate;U.recalc();app.click('result','water');
const water=U.v3.MODELS.waterTotal;console.log('Case 2 water total',water.ti,water.to);assert(Math.abs(water.ti-water.to)<1e-8);
app.click('result','element');console.log('Case 2 elements: missing composition message',app.el('#app').innerHTML.includes('元素数据不完整'));
const projectData=JSON.parse(JSON.stringify(w));const restore=new Map([['eia-v145-case-d1zrf-20261216',JSON.stringify(projectData)]]);
const reload=launch(newFile,restore);
assert(Math.abs(reload.ctx.EIAUI.R.totalIn-r.balance.input)<1e-8);assert(!reload.ctx.EIAUI.R.blocked);
console.log('PASS case-2 JSON round trip via stored project data');
old.ctx.D13.save();const ow=JSON.parse([...old.storage.values()][0]);const n=JSON.parse(JSON.stringify(ow));
for(const d of n.ds.filter(d=>d.units.length)){
 const od=ow.ds.find(x=>x.id===d.id);V.P=od;U.P=d;const rr0=old.ctx.D13.solve(od),rr1=D.solve(d);assert(Math.abs(rr0.totalIn-rr1.totalIn)<1e-8&&Math.abs(rr0.totalOut-rr1.totalOut)<1e-8);same(rr0.streams,rr1.streams);console.log('PASS unchanged original project/example',d.name,rr1.totalIn,rr1.totalOut,rr1.blocked);
}
