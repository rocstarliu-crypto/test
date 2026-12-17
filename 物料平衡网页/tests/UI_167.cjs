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


const a=launch(process.argv[2]),U=a.ctx.EIAUI,D=a.ctx.D13,eq=(x,y)=>assert(Math.abs(x-y)<1e-8);
const original=U.R.totalIn;assert.equal(original,30364.7);
a.click('r160Order','');assert(a.el('#modal').innerHTML.includes('生产单元设置'));a.click('r160Insert','1');a.change({r160:'ord|2|name'},'插入测试');a.submit({});assert.equal(U.P.units.length,8);assert.equal(U.P.units[2].name,'插入测试');eq(U.R.totalIn,original);
a.click('r160Order','');a.click('r160Remove','2');a.submit({});assert.equal(U.P.units.length,7);eq(U.R.totalIn,original);
a.click('unit',U.P.units.findLast(u=>!u.mx.rx.length).id);a.click('jump','1');assert(a.el('#app').innerHTML.includes('id="area1"')&&!a.el('#app').innerHTML.includes('class="r160top"'));a.click('r160Feed','');a.change({r160:'feed|title'},'验证混合物');a.change({r160:'feed|kind'},'mix');a.change({r160:'part|0|pct'},'20');a.change({r160:'feed|qty'},'10');a.submit({});eq(U.R.totalIn,original+10);assert(U.R.feedList.some(f=>f.name==='验证混合物'&&Object.keys(f.comp).length===2));assert(!U.R.blocked);
a.click('unit',U.P.units[0].id);a.click('jump','0');a.click('r160Mode','step');assert(U.P.units[0].mx.reactionMode==='step');assert(a.el('#app').innerHTML.includes('分步计量反应'));assert(U.R.blocked);a.click('r160Mode','normal');eq(U.R.totalIn,original+10);assert(!U.R.blocked);
console.log('PASS order insert/remove; pure/mix actual interaction; exclusive mode and ordinary recovery');
