const normalize151=s=>s.replace(/ data-trace151="r\d+" tabindex="0" role="button" title="点击追踪此数字的来源和去向"/g,'').replace(/<button type="button" class="ghost" data-do="atom151" data-a="(?:library|device)" >统一原子量核查<\/button>/g,'');
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert');
function launch(file,storage=new Map()){
 const html=fs.readFileSync(file,'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]),events={},elements={},captures={};
 function el(id){return elements[id]??=({id,dataset:{},innerHTML:'',textContent:'',style:{},open:false,addEventListener:(ev,f)=>((events[id+':'+ev]??=[]).push(f)),querySelector:()=>null,querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},focus(){},click(){},classList:{add(){}}})}
 const ctx={console,TextEncoder,TextDecoder,crypto:crypto.webcrypto,Blob,URL,location:{hash:''},navigator:{clipboard:{write:async items=>{captures.clip=items[0].parts},writeText:async t=>{captures.text=t}}},ClipboardItem:class{constructor(parts){this.parts=parts}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},scrollY:0,scrollTo(){},setTimeout(){return 0},clearTimeout(){},addEventListener(){},FormData:class{constructor(t){this.t=t}*[Symbol.iterator](){yield*Object.entries(this.t.fields||{})}},document:{documentElement:{dataset:{},outerHTML:html},querySelector:s=>['#app','#modal','#backup','#upl','#invalid','#toast'].includes(s)?el(s):null,querySelectorAll:()=>[],activeElement:null,addEventListener:(ev,f)=>((events['document:'+ev]??=[]).push(f))}};
 ctx.window=ctx;vm.createContext(ctx);scripts.forEach((s,i)=>vm.runInContext(s,ctx,{filename:'script'+i}));
 function click(a,b){const item={dataset:{do:a,a:b},disabled:false};for(const f of events['document:click'])f({target:{closest:s=>s==='[data-do]'?item:null}});ctx.EIAUI.render()}
 function submit(fields){for(const f of events['#modal:submit'])f({preventDefault(){},target:{fields}});ctx.EIAUI.render()}
 function change(dataset,value,type='text'){const target={dataset,type,value:String(value),checked:!!value,closest:()=>null};for(const f of events['document:change'])f({target});ctx.EIAUI.render()}
 async function act(a,m){const item={dataset:{act:a,m},disabled:false};for(const f of events['document:click'])await f({target:{closest:s=>s==='[data-act]'?item:null}});await Promise.resolve();await Promise.resolve()}
 return {ctx,el,events,storage,captures,click,submit,change,act}
}


const a=launch(process.argv[2]),U=a.ctx.EIAUI,E=a.ctx.EIA,C=a.ctx.EIACompute;
const cp=x=>JSON.parse(JSON.stringify(x));const p=cp(U.P),unit=cp(p.units[0]);
unit.id='test-step';unit.name='三步计量';p.units=[unit];unit.mx={...unit.mx,cols:[],rx:[],basis:'',base:0,post:[],groups:[],originalGas:[],sourceGas:[],arrivalGas:{},exclude:{},alloc:{},phaseWeights:{},modules:[1,2,3,4],hiddenModules:[],reactionMode:'step',supp:[{id:'fdi',title:'二氯苄',qty:4351.6,sid:'di'},{id:'ftri',title:'三氯苄',qty:8,sid:'tri'},{id:'fwater',title:'水',qty:500,sid:'wat'}],three:[{id:'outg',name:'气',phase:'g',dest:'cat:wastegas'},{id:'outs',name:'固',phase:'s',dest:'cat:solid'},{id:'outl',name:'液',phase:'l',dest:'cat:product'}],step:{raw:{},steps:[{id:'r1',name:'水解一',basis:'di',X:100,source:'stock',re:{di:2,soda:1,wat:1},pr:{ald:2,salt:2,hcl:2,co2:1}},{id:'r2',name:'水解二',basis:'tri',X:100,source:'stock',re:{tri:2,soda:4,wat:4},pr:{sba:2,salt:6,wat:4,co2:4}},{id:'r3',name:'中和',basis:'hcl',X:100,source:'manual',manual:804.45,re:{hcl:2,soda:1},pr:{salt:2,wat:1,co2:1}}],doses:[{id:'auto',title:'14%碳酸钠溶液',sid:'soda',parts:[{sid:'soda',pct:14,loss:0},{sid:'wat',pct:86,loss:0}],k:1,qty:0,authority:'coefficient',timing:'once',stepK:{}}]}};
let q=C.solveProject(p);let r=q.result;console.log('once',r.totalIn,r.totalOut,r.blocked,r.ev[unit.id].faults,q.stats.get(unit.id).stepPlan.details,r.rlogs.map(x=>({name:x.name,used:x.used,made:x.made})));assert(!r.blocked);assert(Math.abs(r.totalIn-r.totalOut)<1e-7);assert.equal(r.rlogs.length,3);
const near=(x,y)=>assert(Math.abs(x-y)<1e-6,x+' != '+y);
near(r.rlogs[0].used.di,4351.6);near(r.rlogs[1].used.tri,8);near(r.rlogs[2].used.hcl,804.45);
const gross=q.stats.get(unit.id).stepPlan.details.auto.gross;
// Enough reagent already present: do not top up again merely because excess exceeds consumption.
unit.mx.supp.push({id:'existing-soda',title:'已带入碳酸钠',qty:2500,sid:'soda'});
unit.mx.step.doses[0].k=1.05;q=C.solveProject(p);assert(!q.result.blocked);near(q.stats.get(unit.id).stepPlan.details.auto.gross,0);
assert(q.stats.get(unit.id).stepPlan.details.auto.actualK>1.05);
unit.mx.supp.pop();unit.mx.step.doses[0].k=1;

unit.mx.step.doses[0].timing='split';q=C.solveProject(p);r=q.result;console.log('split',r.totalIn,r.totalOut,r.blocked,r.ev[unit.id].faults);assert(!r.blocked);near(q.stats.get(unit.id).stepPlan.details.auto.gross,gross);near(r.totalIn,r.totalOut);assert.equal(r.feedList.filter(f=>f.id.startsWith('auto')).length,3);
// Generated basis can use only still available earlier generation.
unit.mx.step.steps[2].source='generated';q=C.solveProject(p);r=q.result;console.log('generated',r.blocked,r.ev[unit.id].faults,r.rlogs.at(-1)?.used.hcl);assert(!r.blocked);near(r.rlogs.at(-1).used.hcl,r.rlogs[0].made.hcl);near(r.totalIn,r.totalOut);
// Manual amount too low must stop, no repair.
unit.mx.step.doses[0].authority='amount';unit.mx.step.doses[0].qty=1;q=C.solveProject(p);assert(q.result.blocked);console.log('shortage',q.result.ev[unit.id].faults);
// Nonreaction B1 actual downstream receipt, fresh feed of same material permitted.
function blank(id){const v=cp(unit);v.id=id;v.name=id;v.mx={...v.mx,step:null,reactionMode:'normal',modules:[2,4],supp:[],post:[],groups:[],emisLinks:{},alloc:{},three:[{id:'g',name:'尾气',phase:'g',dest:'cat:wastegas'},{id:'s',name:'固',phase:'s',dest:'cat:solid'},{id:'l',name:'液',phase:'l',dest:'cat:product'}]};return v}
const v=blank('up'),w=blank('down');p.units=[v,w];v.mx.supp=[{id:'a',title:'混合物',sid:'wat',qty:100,parts:[{sid:'wat',pct:90,loss:0},{sid:'hcl',pct:10,loss:0}]}];v.mx.post=[{id:'b1',sid:'hcl',rate:30,lu:'pct'}];v.mx.destPost='wastegas';v.mx.postName='待处理尾气';w.mx.supp=[{id:'b',title:'新鲜水',sid:'wat',qty:5}];q=C.solveProject(p);r=q.result;let gas=r.streams.find(s=>s.isEmis&&s.name==='待处理尾气');console.log('B1',gas);assert(gas);v.mx.emisLinks[gas.key.slice((v.id+':emis:').length)]=w.id;
q=C.solveProject(p);r=q.result;console.log('routed B1',r.totalIn,r.totalOut,r.ev.down.up,r.blocked,r.ev.down.faults);assert(!r.blocked);near(r.ev.down.up.hcl,3);near(r.totalIn,105);near(r.totalOut,105);assert(!r.terminals.some(s=>s.key===gas.key));assert.equal(r.ev.down.arrivals.length,1);
console.log('TARGETED CALC PASS');
