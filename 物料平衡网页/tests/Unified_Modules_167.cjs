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






const a=launch(process.argv[2]),U=a.ctx.EIAUI,D=a.ctx.D13,snapshot=D.archiveState151(),before=JSON.stringify(snapshot.enterprise);
let n=0,rx=0,non=0,subtotalCount=0;const recorded=new Map();
for(const dev of snapshot.enterprise.ds.filter(d=>d.units.length)){
 a.click('device',dev.id);
 const src=JSON.stringify(U.R);
 for(const u of dev.units){
  const mods=(u.mx.modules||(u.mx.rx.length||u.mx.reactionMode==='step'?[1,2,3,4]:[2,4])).filter(m=>!(u.mx.hiddenModules||[]).includes(m));
  if(u.mx.rx.length||u.mx.reactionMode==='step')rx++;else non++;
  for(const m of [...mods,5]){
   a.click('navTo',dev.id+'|module|'+u.id+'|'+(m-1));
   const s=a.el('#app').innerHTML;
   assert(s.includes('id="area'+(m-1)+'"'),dev.name+'/'+u.name+'/'+m);
   assert(!s.includes('class="r160top"')&&!s.includes('class="r160bottom"'));
   if(m===2){assert(s.includes('本工序新增投料')&&s.includes('上游转入／循环回用'));assert(!s.includes('B1 分配前工艺废气及其他损耗'));}
   if(m===4){assert(s.includes('统一分配')&&s.includes('B1 分配前工艺废气及其他损耗')&&s.includes('气固液分配 / 流股去向'));assert(!s.includes('<h3>分配小计</h3>'));assert(!s.includes('本工序新增投料'));}
   if(m===5){if(mods.includes(4)){const id='local146_'+u.id+'_deduct_split';assert(U.v3.MODELS[id]);recorded.set(dev.id+'|'+u.id,JSON.stringify(U.v3.MODELS[id]));}assert.equal((s.match(/<h3>分配小计<\/h3>/g)||[]).length,mods.includes(4)?1:0);assert(s.includes('<h3>工序小计</h3>'));}
   assert.equal(JSON.stringify(U.R),src);n++;
  }
 }
}
const old=launch(process.argv[3]);
for(const dev of snapshot.enterprise.ds.filter(d=>d.units.length)){old.click('device',dev.id);for(const u of dev.units){const mods=(u.mx.modules||(u.mx.rx.length||u.mx.reactionMode==='step'?[1,2,3,4]:[2,4])).filter(m=>!(u.mx.hiddenModules||[]).includes(m));for(const m of [...mods,5]){old.click('navTo',dev.id+'|module|'+u.id+'|'+(m-1));if(m===4){const id='local146_'+u.id+'_deduct_split';assert.equal(JSON.stringify(old.ctx.EIAUI.v3.MODELS[id]),recorded.get(dev.id+'|'+u.id),'distribution subtotal model/copy/export data '+u.name);subtotalCount++;}}}}
assert.equal(JSON.stringify(D.archiveState151().enterprise),JSON.stringify(old.ctx.D13.archiveState151().enterprise),'navigation-induced state must match baseline');
console.log('PASS',n,'actual navigation/module renders;',rx,'reactive,',non,'nonreactive; no data or result change;',subtotalCount,'distribution models exactly unchanged');
