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





const old=launch(process.argv[2]),app=launch(process.argv[3]),R=app.ctx.D13;
const same=(a,b)=>assert.equal(JSON.stringify(a),JSON.stringify(b));
const d=old.ctx.D13.archiveState151().enterprise.ds.find(d=>d.id==='d1zrf');
const targets=[{key:'u9lcxy:oawmny|cb',goal:2000},{key:'uadbe4:obtyhk|ald',goal:2500}];
same(old.ctx.D13.multiTrial(d,targets),R.multiTrial(d,targets));
console.log('PASS ordinary path identical');
if(process.argv[4]){
 const fixture=JSON.parse(fs.readFileSync(process.argv[4],'utf8'));
 const p=fixture.ds.find(d=>d.id==='d1zrf');
 assert(p.units.some(u=>u.mx?.reactionMode==='step'));
 for(const t of old.ctx.D13.multiTrial(p,targets).results)assert(Math.abs(t.actual-t.goal)<1e-7);
 for(const [x,y] of [[2000,2500],[2000,3000],[2200,3300]]){
  const before=JSON.stringify(p),g=[{...targets[0],goal:x},{...targets[1],goal:y}],v=R.multiTrial(p,g);
  assert.equal(JSON.stringify(p),before);
  for(const t of v.results)assert(Math.abs(t.actual-t.goal)<1e-7);
  assert(Math.abs(v.balance.diff)<1e-7);
  assert(v.changes.some(c=>c.label.includes('分步计量')));
  console.log('PASS sequential targets',x,y,v.results.map(t=>t.actual),v.balance);
 }
 const before=JSON.stringify(p);assert.throws(()=>R.multiTrial(p,[targets[0],targets[0]]));assert.equal(JSON.stringify(p),before);
 console.log('PASS duplicate targets rejected without mutation');
}
