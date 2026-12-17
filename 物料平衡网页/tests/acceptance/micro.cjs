const normalize151=s=>s.replace(/ data-trace151="r\d+" tabindex="0" role="button" (?:title="点击追踪此数字的来源和去向"|aria-label="追踪此数值")/g,'').replace(/<button type="button" class="ghost" data-do="atom151" data-a="(?:library|device)" >统一原子量核查<\/button>/g,'');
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






const a=launch(process.argv[2]),E=a.ctx.EIA,C=a.ctx.EIACompute,near=(x,y)=>assert(Math.abs(x-y)<1e-14,x+' != '+y);
const w=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),p=JSON.parse(JSON.stringify(w.ds.find(d=>d.example==='trial0'))),u=p.units[0],x=u.mx;
p.units=[u];x.cols=[];x.rx=[];x.reactionMode='normal';x.originalGas=[];x.sourceGas=[];x.arrivalGas={};x.post=[];x.groups=[];x.exclude={};x.naturalLoss={g:0,l:0,s:0};x.supp=[{id:'testMicro',title:'实际微量水',sid:'s0',qty:.000023,parts:[{sid:'s0',pct:100,loss:20}]}];
x.alloc={s0:[30,20]};x.three.forEach((o,i)=>{o.dest='cat:product';o.name='out'+i;delete o.routes});
const r=C.solveProject(p).result,v=r.ev[u.id];assert(!r.blocked,JSON.stringify(v.faults));near(r.totalIn,.000023);near(v.preGas.s0,.0000046);near(v.pre.s0,.0000184);near(v.outs[0].s0,.00000552);near(v.outs[1].s0,.00000368);near(v.outs[2].s0,.0000092);near(r.totalOut,.000023);
assert.equal(E.formatQuantity(.000023),'＜0.0001');assert.equal(E.formatQuantity(0),'0');
console.log('PASS real 0.000023 input: pre-gas 0.0000046, net 0.0000184, G/S/L 0.00000552/0.00000368/0.0000092, total 0.000023; no false minimum');
