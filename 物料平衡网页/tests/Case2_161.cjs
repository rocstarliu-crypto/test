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


const f=process.argv[2],prior=process.argv[3],old=launch(prior),app=launch(f),base=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
const near=(a,b)=>assert(Math.abs(a-b)<1e-7, a+' != '+b);
for(const d of base.ds){if(!d.units.length)continue;const a=old.ctx.EIACompute.solveProject(d).result;const b=app.ctx.EIACompute.solveProject(d).result;assert(!b.blocked);near(a.totalIn,b.totalIn);near(a.totalOut,b.totalOut);console.log(d.name,b.totalIn,b.totalOut);for(const s of a.streams.filter(s=>Object.values(s.comp||{}).some(x=>x>1e-10))){const t=b.streams.find(x=>x.key===s.key);assert(t,s.key);assert.equal(JSON.stringify(s.dest),JSON.stringify(t.dest));for(const k of new Set([...Object.keys(s.comp),...Object.keys(t.comp)]))near(s.comp[k]||0,t.comp[k]||0);}}
for(const d of base.ds)app.ctx.EIACompute.migrateOutlets161(d);
if(process.argv[5])fs.writeFileSync(process.argv[5],JSON.stringify(base,null,2)+'\n');
console.log('PASS multi-product case 2 preserved');
