// 永久验收：加载完整 HTML 真实脚本，严禁自行模拟求解公式。
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('node:assert/strict');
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
const file=process.argv[2],fixture=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
const seed=launch(file),fixtureCopy=JSON.parse(JSON.stringify(fixture));fixtureCopy.active="d1zrf";const a=launch(file,new Map([[seed.ctx.EIAUI.KEY,JSON.stringify(fixtureCopy)]])),U=a.ctx.EIAUI;
const run=s=>vm.runInContext(s,a.ctx),html=()=>a.el('#app').innerHTML,modal=()=>a.el('#modal').innerHTML;
U.UI.tab="proc";U.render();
let failures=0;function check(id,fn){try{fn();console.log('PASS '+id)}catch(e){failures++;console.log('FAIL '+id+' '+e.message)}}
const units=U.P.units.map(u=>u.id);
check('A02 all entry routes and 6+9 panels',()=>{for(const id of units){a.click('unit',id);for(const tab of ['1','3']){a.click('jump',tab);assert(html().includes('r160top'),id+' upper top');assert(/class="[^"]*r160bottom/.test(html()),id+' bottom');assert.equal((html().match(/class="r160phase"/g)||[]).length,3);assert(html().includes('完整投料明细')||html().includes('feed13'));assert(html().includes('split13'));assert(html().includes('待分配物料名称'))}}});
check('A01 linked checks, type independent',()=>{a.click('r160Order','');a.change({r160:'ord|0|m1'},false);assert(!/data-r160="ord\|0\|m3" checked/.test(modal()));a.change({r160:'ord|0|m3'},true);assert(/data-r160="ord\|0\|m1" checked/.test(modal()));const before=modal().match(/data-r160="ord\|0\|m[1-4]"[^>]*>/g);a.change({r160:'ord|0|type'},'ratio');assert.deepEqual(modal().match(/data-r160="ord\|0\|m[1-4]"[^>]*>/g),before)});
check('A08 toolbar fixed before table',()=>{a.click('r160Order','');for(const t of ['首行插入','新增一行','一键解除全部关联'])assert(modal().indexOf(t)>=0&&modal().indexOf(t)<modal().indexOf('r160order'),t);const n=(modal().match(/data-r160="ord\|\d+\|name"/g)||[]).length;for(let k=0;k<4;k++)a.click('r160Insert',-1);assert.equal((modal().match(/data-r160="ord\|\d+\|name"/g)||[]).length,n+4);assert(modal().indexOf('首行插入')<modal().indexOf('r160order'))});
check('A04 consistent matrix toolbar',()=>{for(const u of U.P.units.filter(u=>u.mx.rx.length||u.mx.reactionMode==='step')){a.click('unit',u.id);a.click('jump','0');assert(html().includes('添加反应物'));assert(html().includes('添加生成物'));assert(html().includes('反应设置'));}});
check('A05 reaction result and no repeated mass check',()=>{for(const u of U.P.units.filter(u=>u.mx.rx.length||u.mx.reactionMode==='step')){a.click('unit',u.id);a.click('jump','2');assert(html().includes('反应后剩余或生成物的量'));assert(!html().includes('实际消耗 − 实际生成'));assert(html().includes('compact168'));}});
check('A10 no duplicate subtotal summary cards',()=>{a.click('unit',units[0]);a.click('jump','4');assert(!html().includes('keyvals endvals'))});
check('A09 default sample count',()=>{const names=seed.ctx.D13.archiveState151().enterprise.ds.filter(d=>d.example).map(d=>d.name);assert.equal(names.length,2);assert(names.some(n=>n.includes('乙酸乙酯')));assert(names.some(n=>n.includes('聚合氯化铝')))});
check('A03 visibility-independent report rows',()=>{const u=U.P.units[0],before=JSON.stringify(a.ctx.D13.stageResult146('mass'));u.mx.hiddenModules=[1,2,3,4];const after=JSON.stringify(a.ctx.D13.stageResult146('mass'));u.mx.hiddenModules=[];const x=[before,after];assert.equal(x[0],x[1])});
check('A12 frozen public fixture mass closure',()=>{for(const d of fixture.ds.filter(d=>d.units.length)){const r=a.ctx.D13.solve(d);assert(!r.blocked,d.name);assert(Math.abs(r.totalIn-r.totalOut)<1e-7*Math.max(1,r.totalIn),d.name)}});
console.log('failures='+failures);process.exitCode=failures?1:0;
