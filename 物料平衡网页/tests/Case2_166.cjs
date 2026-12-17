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






const a=launch(process.argv[2]),b=launch(process.argv[3]);
const fixture=process.argv[4]?JSON.parse(fs.readFileSync(process.argv[4],'utf8')):a.ctx.D13.archiveState151().enterprise;
for(const d of fixture.ds.filter(d=>d.units.length)){
 const x=a.ctx.EIACompute.solveProject(d).result,y=b.ctx.EIACompute.solveProject(d).result;
 assert(!y.blocked);assert(Math.abs(y.totalIn-y.totalOut)<1e-7);assert(Math.abs(x.totalIn-y.totalIn)<1e-7);
 const delta=[];
 for(const st of x.streams){const t=y.streams.find(s=>s.key===st.key);if(!t){assert(Object.values(st.comp||{}).every(q=>q<.0001));continue}assert.equal(JSON.stringify(st.dest),JSON.stringify(t.dest));for(const k of new Set([...Object.keys(st.comp),...Object.keys(t.comp)])){let before=st.comp[k]||0,after=t.comp[k]||0;if(Math.abs(before-after)>1e-9)delta.push({stream:st.name,sid:k,before,after,diff:after-before})}}
 console.log(JSON.stringify({device:d.name,total:y.totalIn,diffs:delta,oldFloor:Object.entries(x.ev).flatMap(([id,r])=>r.microAdjust.map(m=>({id,...m})))}));
}
