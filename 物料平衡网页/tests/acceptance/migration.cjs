// 永久验收：加载完整 HTML 真实脚本，严禁自行模拟求解公式。
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
function launch(file,storage=new Map()){
 const html=fs.readFileSync(file,'utf8'),scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]),events={},elements={},captures={};
 function el(id){return elements[id]??=({id,dataset:{},innerHTML:'',textContent:'',style:{},open:false,addEventListener:(ev,f)=>((events[id+':'+ev]??=[]).push(f)),querySelector:()=>null,querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},focus(){},click(){},classList:{add(){}}})}
 const ctx={console,TextEncoder,TextDecoder,crypto:crypto.webcrypto,Blob,URL,location:{hash:storage.size?'#process':''},navigator:{clipboard:{write:async items=>{captures.clip=items[0].parts},writeText:async t=>{captures.text=t}}},ClipboardItem:class{constructor(parts){this.parts=parts}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},scrollY:0,scrollTo(){},setTimeout(){return 0},clearTimeout(){},addEventListener(){},FormData:class{constructor(t){this.t=t}*[Symbol.iterator](){yield*Object.entries(this.t.fields||{})}},document:{documentElement:{dataset:{},outerHTML:html},querySelector:s=>['#app','#modal','#backup','#upl','#invalid','#toast'].includes(s)?el(s):null,querySelectorAll:()=>[],activeElement:null,addEventListener:(ev,f)=>((events['document:'+ev]??=[]).push(f))}};
 ctx.window=ctx;vm.createContext(ctx);scripts.forEach((s,i)=>vm.runInContext(s,ctx,{filename:'script'+i}));
 function click(a,b){const item={dataset:{do:a,a:b},disabled:false};for(const f of events['document:click'])f({target:{closest:s=>s==='[data-do]'?item:null}});ctx.EIAUI.render()}
 function submit(fields){for(const f of events['#modal:submit'])f({preventDefault(){},target:{fields}});ctx.EIAUI.render()}
 function change(dataset,value,type='text'){const target={dataset,type,value:String(value),checked:!!value,closest:()=>null};for(const f of events['document:change'])f({target});ctx.EIAUI.render()}
 async function act(a,m){const item={dataset:{act:a,m},disabled:false};for(const f of events['document:click'])await f({target:{closest:s=>s==='[data-act]'?item:null}});await Promise.resolve();await Promise.resolve()}
 return {ctx,el,events,storage,captures,click,submit,change,act}
}

const A=launch(process.argv[2]),B=launch(process.argv[3]),a=A.ctx.D13.archiveState151(),b=B.ctx.D13.archiveState151();
for(const d of b.enterprise.ds){const old=a.enterprise.ds.find(x=>x.id===d.id);assert(old);
assert.equal(JSON.stringify(d),JSON.stringify(old),d.name+' source');
assert.equal(JSON.stringify(a.results[d.id].calculation),JSON.stringify(b.results[d.id].calculation),d.name+' result');
console.log('PASS unchanged source and complete result',d.id,b.results[d.id].calculation.totalIn,b.results[d.id].calculation.totalOut)}
const html=()=>B.el('#app').innerHTML;let visits=0;
for(const d of b.enterprise.ds.filter(d=>!d.example&&d.units.length)){B.click('device',d.id);for(const u of d.units){B.click('unit',u.id);for(const t of [1,3]){B.click('jump',String(t));assert(html().includes('r160top'),d.id+' '+u.id);assert(html().includes('layout168'));assert.equal((html().match(/class="r160phase"/g)||[]).length,3);visits++}}}
console.log('PASS all production units, feed/distribution page routes:',visits);
