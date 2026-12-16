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
const eq=(a,b)=>assert(Math.abs(a-b)<1e-8, a+' != '+b);
const clone=x=>JSON.parse(JSON.stringify(x));
function test(label,fn){fn();console.log('PASS '+label)}
function change(k,v,mt=false,i=0){const target={dataset:mt?{mt:k,i:String(i)}:{k},type:'number',value:String(v),closest:()=>null};for(const f of app.events['document:change'])f({target});U.render()}
function act(a,v){let item={dataset:{act:a,v},disabled:false};for(const f of app.events['document:click'])f({target:{closest:s=>s==='[data-act]'?item:null}});U.render()}
function submit(){for(const f of app.events['#modal:submit'])f({preventDefault(){},target:{}});U.render()}
function comparison(r){const v=clone(r);for(const e of Object.values(v.ev))delete e.shortages;for(const u of v.units)for(const c of u.mx?.cols||[]){delete c.excess;delete c.feedAuthority;}return v}
test('Same-data full numerical and flow ledger: exact V1.4.4 comparison',()=>assert.deepStrictEqual(comparison(U.R),comparison(old.ctx.EIAUI.R)));
test('All 7 unit balances original and 30364.7 terminal mass',()=>{eq(U.R.totalIn,30364.7);eq(U.R.totalOut,30364.7);assert(!U.R.blocked);U.P.units.forEach(u=>{const e=U.R.ev[u.id];eq(e.inTot,e.outTot)})});
const sig=JSON.stringify(U.P),target=[{key:'u9lcxy:oawmny|cb',goal:2000},{key:'uadbe4:obtyhk|ald',goal:2500}];
let result;
test('Case 2 2000 / 2500, actual forward run, source untouched',()=>{result=D.multiTrial(U.P,target);eq(result.results[0].actual,2000);eq(result.results[1].actual,2500);eq(result.balance.input,result.balance.output);assert.equal(JSON.stringify(U.P),sig);console.log(JSON.stringify(result.results),JSON.stringify(result.balance));});
test('Independent inverse case 1: 2000 / 3000',()=>{let x=D.multiTrial(U.P,[target[0],{...target[1],goal:3000}]);eq(x.results[1].actual,3000);eq(x.balance.input,x.balance.output);console.log(JSON.stringify(x.balance))});
test('Invalid conflicting duplicate target rejected, source unchanged',()=>{assert.throws(()=>D.multiTrial(U.P,[target[0],target[0]]));assert.equal(JSON.stringify(U.P),sig)});
test('Event-driven result default, prefill, preview not applied',()=>{app.click('tab','res');assert(U.UI.rtab==='overview');assert(app.el('#app').innerHTML.includes('多产品联合折算'));change('goal',2000,true,0);change('goal',2500,true,1);app.click('mtPreview','');assert(app.el('#modal').innerHTML.includes('应用全部建议'));assert.equal(JSON.stringify(U.P),sig)});
test('Apply from preview modal atomically; undo returns exact original ledger',()=>{submit();eq(U.R.totalIn,26798.72032908582);eq(U.R.totalOut,U.R.totalIn);assert(!U.R.blocked);act('undo');eq(U.R.totalIn,30364.7);assert.deepStrictEqual(comparison(U.R),comparison(old.ctx.EIAUI.R))});
app.click('tab','proc');app.click('unit',U.P.units[0].id);app.click('jump','0');
test('Selection draft permits main-first edit without clipping or changing actual data',()=>{const orig=clone(U.curUnit().mx.rx.map(r=>r.S));change('S',39.72454523350835);assert(app.el('#app').innerHTML.includes('选择性编辑中'));assert.deepStrictEqual(clone(U.curUnit().mx.rx.map(r=>r.S)),orig);app.click('branch','1');change('S',60.175354666391534);const v=U.curUnit().mx.rx.map(r=>r.S);eq(v[0],39.72454523350835);eq(v[1],60.175354666391534);eq(v[2],100-v[0]-v[1]);app.click('branch','2');assert(app.el('#app').innerHTML.includes('readonly title="末项自动补足"'));act('undo');});
const i=U.curUnit().mx.cols.findIndex(c=>c.title==='液氯');assert(i>=0);
test('K change controls actual gross; manual changes reverse K',()=>{app.click('branch','0');change('c.'+i+'.excess',1.05);let c=U.curUnit().mx.cols[i];eq(c.actual,4267.975848244866);eq(c.excess,1.05);assert(c.feedAuthority==='coefficient');app.click('jump','1');change('c.'+i+'.actual',3500);c=U.curUnit().mx.cols[i];eq(c.actual,3500);assert(c.excess<1&&c.feedAuthority==='amount');console.log('K changed',c.excess,'gross',c.actual);});
test('Shortage numeric diagnostics / downstream block / not incorrectly stoich imbalance',()=>{const ev=U.R.ev[U.curUnit().id];assert(U.R.blocked&&ev.shortages.length);for(const t of ev.shortages){eq(t.need-t.available,t.gap);assert(t.gap>0)}app.click('jump','2');const html=app.el('#app').innerHTML;assert(html.includes('已配平 · 原料不足')&&html.includes('不足量')&&html.includes('未执行'));console.log('shortages',JSON.stringify(ev.shortages));});
test('Restore automatic and inverse pure quantity update',()=>{act('undo');act('undo');app.click('jump','0');change('c.'+i+'.pureInput',4000);eq(U.curUnit().mx.cols[i].actual,4000);assert(U.curUnit().mx.cols[i].overridePure);app.click('restoreFeed',String(i));assert.equal(U.curUnit().mx.cols[i].actual,'');assert(Math.abs(U.curUnit().mx.cols[i].excess-4000/4056.613134874)<1e-8);});
console.log('ALL PASS');
