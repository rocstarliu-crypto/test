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

const a=launch(process.argv[2]),U=a.ctx.EIAUI, D=a.ctx.D13;const before=D.archiveState151().enterprise;
const current=U.P.id,unit=U.P.units[0].id,connections=()=>U.P.units.flatMap(u=>[...u.mx.three.filter(o=>o.dest==='next'||o.dest.startsWith('unit:')),...Object.keys(u.mx.emisLinks||{})]);
assert(connections().length>0);
a.click('r160Order','');a.click('r160Remove','0');a.submit({});assert(U.P.units.some(u=>u.id===unit),'ordinary deletion must be blocked');
a.click('r160Order','');a.click('r160UnlinkAll','');assert(a.el('#modal').innerHTML.includes('确认解除'));a.click('r160UnlinkCancel','');assert.equal(JSON.stringify(D.archiveState151().enterprise),JSON.stringify(before),'cancel must not mutate');
a.click('r160UnlinkAll','');a.click('r160UnlinkConfirm','');assert(connections().length>0,'draft must not mutate');a.submit({});assert.equal(connections().length,0,'all routes detached');
const after=D.archiveState151().enterprise;for(const d of before.ds.filter(d=>d.id!==current))assert.equal(JSON.stringify(d),JSON.stringify(after.ds.find(x=>x.id===d.id)));
D.undoGlobal161();assert.equal(JSON.stringify(D.archiveState151().enterprise),JSON.stringify(before),'one undo restores original');
console.log('PASS A08 ordinary delete blocked, preview cancel, staged apply, no cross-device mutation, one undo');
