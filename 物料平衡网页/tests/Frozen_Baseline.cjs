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
const mode=process.argv[2],file=process.argv[3],fixture=process.argv[4],sourceDir=process.argv[5];
const norm=x=>JSON.stringify(x), clone=x=>JSON.parse(norm(x)), digest=x=>crypto.createHash('sha256').update(norm(x)).digest('hex'),snapshot=r=>({input:r.totalIn,output:r.totalOut,blocked:r.blocked,problems:r.problems.map(p=>p.msg),hash:digest(r)});
const saved=a=>{a.ctx.D13.save();return JSON.parse([...a.storage.values()][0])};
const start=launch(file),ids=saved(start).ds.filter(p=>p.units.length).map(p=>({id:p.id,name:p.name}));
const results={};
function box(name,app){results[name]=snapshot(app.ctx.EIAUI.R)}
function select(id){const a=launch(file);a.click('device',id);return a;}
for(const p of ids){
 const a=select(p.id),U=a.ctx.EIAUI;box('normal:'+p.name,a);
 for(const u of U.P.units){
  a.click('unit',u.id);
  for(let j=0;j<5;j++){a.click('jump',String(j));const html=normalize151(a.el('#app').innerHTML).replace(/V1\.4\.7|V1\.5\.[01]/g,'VERSION');results['UI:'+p.name+':'+u.id+':'+j]=digest(html)}
 }
 for(const k of ['overview','mat','p4','water','element','nums','batch','dest','streams']){
  a.click('result',k); results['resultUI:'+p.name+':'+k]=digest(normalize151(a.el('#app').innerHTML).replace(/V1\.4\.7|V1\.5\.[01]/g,'VERSION'))
 }
}
const regular=ids[0].id,actual=ids.at(-1).id,
trial=saved(start).ds.find(p=>p.example==='trial0').id;
for(const [id,label,q] of [[regular,'default',.0018],[regular,'default',.0002],[trial,'mother',.0002],[actual,'Project_A',.0018],[actual,'Project_A',.0002]]){
 const a=select(id),U=a.ctx.EIAUI,D=a.ctx.D13;D.scale(q/U.R.totalIn);U.recalc();box('micro:'+label+':'+q,a);assert(U.R.blocked,'micro expected blocked '+label+q)
}
for(const mode of ['amount','coefficient','shortage','zero-selection','mass-difference']){
 const a=select(actual),U=a.ctx.EIAUI,u=U.P.units[0],x=u.mx,c=x.cols.find(v=>v.sid==='cl2');
 if(mode==='amount'){c.actual=+c.actual*1.017;c.feedAuthority='amount'}
 if(mode==='coefficient'){c.excess*=1.03;c.feedAuthority='coefficient'}
 if(mode==='shortage'){c.actual=0.01;c.feedAuthority='amount'}
 if(mode==='zero-selection'){x.rx[0].S+=x.rx.at(-1).S;x.rx.at(-1).S=0}
 if(mode==='mass-difference'){U.P.substances[0].M+=.01}
 U.recalc();box('edit:'+mode,a);results['data:'+mode]=digest(U.P)
}
if(mode==='record'){
 assert(crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')==='e5521d67bead24fcb3b9c954f4ca80ea537e7f6137acc5f7880867a2d2d21191','not approved V1.4.7 bytes');
 fs.writeFileSync(fixture,JSON.stringify(results,null,2)+'\n');console.log('FROZEN',Object.keys(results).length);
}else{
 const baseline=JSON.parse(fs.readFileSync(fixture,'utf8'));
 let differences=0;for(const [k,v]of Object.entries(baseline)){if(norm(v)!==norm(results[k])){console.error('DIFFERENCE',k,typeof v==='string'?v:JSON.stringify(v).slice(0,180),typeof results[k]==='string'?results[k]:JSON.stringify(results[k]).slice(0,180));differences++}}
 assert.strictEqual(differences,0);assert.deepStrictEqual(Object.keys(results),Object.keys(baseline));console.log('PASS frozen '+Object.keys(results).length+' complete outputs/UI/state comparisons');
 // Execute the independent physical kernel and project solver without HTML, DOM, or UI.
 const ctx={console};vm.createContext(ctx);for(const n of ['physical-kernel.js','project-solver.js'])vm.runInContext(fs.readFileSync(sourceDir+'/src/engine/'+n,'utf8'),ctx,{filename:n});
 for(const {id,name} of ids){const a=select(id),p=clone(a.ctx.EIAUI.P),before=norm(p);const c=ctx.EIACompute.solveProject(p);assert.strictEqual(norm(p),before);assert.strictEqual(digest(c.result),results['normal:'+name].hash);const d=ctx.EIACompute.solveProject(p);assert.strictEqual(digest(c.result),digest(d.result));assert.notStrictEqual(c.stats,d.stats);assert.notStrictEqual(c.projection,p);console.log('PASS independent nonmutating solver',name)}
}
for(const [k,v]of Object.entries(results))if(k.startsWith('normal:')||k.startsWith('micro:')||k.startsWith('edit:'))console.log(k,JSON.stringify({input:v.input,output:v.output,blocked:v.blocked,first:v.problems[0]}))
