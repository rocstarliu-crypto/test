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





const old=launch(process.argv[2]),next=launch(process.argv[3]),A=old.ctx.D13.archiveState151(),B=next.ctx.D13.archiveState151();
assert.equal(JSON.stringify(A.enterprise),JSON.stringify(B.enterprise));
for(const d of B.enterprise.ds.filter(d=>d.units.length)){
const a=A.results[d.id].calculation,b=B.results[d.id].calculation;
assert(!b.blocked,d.name+' '+JSON.stringify(b.problems));
console.log(d.name,'total',a.totalIn,b.totalIn,a.totalOut,b.totalOut, 'exact result',JSON.stringify(a)===JSON.stringify(b));
assert(Math.abs(b.totalIn-b.totalOut)<1e-6*Math.max(1,b.totalIn));
for(const f of [1e-3,1e-5,1e-6,1e-8]){
const p=JSON.parse(JSON.stringify(d));p.units.forEach(u=>{if(!u.mx)return;u.mx.base*=f;for(const c of u.mx.cols||[]){if(c.qty)c.qty*=f;if(c.actual!==''&&c.actual!=null)c.actual*=f;}for(const c of u.mx.supp||[])c.qty*=f;if(u.mx.step){for(const k in u.mx.step.raw)u.mx.step.raw[k]*=f;for(const s of u.mx.step.steps)if(s.source==='manual'&&s.manual!=='')s.manual*=f;for(const dose of u.mx.step.doses)if(dose.authority==='amount')dose.qty*=f;}});
const r=next.ctx.D13.solve(p);console.log('micro',f,r.blocked,r.totalIn,r.totalOut);
assert(!r.blocked,d.name+' micro '+f+' '+JSON.stringify(r.problems));
assert(Math.abs(r.totalIn-r.totalOut)<1e-8);
}
}
console.log('PASS source exact; all scales mass closed');
