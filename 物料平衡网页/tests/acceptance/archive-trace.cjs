const normalize151=s=>s.replace(/ data-trace151="r\d+" tabindex="0" role="button" title="点击追踪此数字的来源和去向"/g,'').replace(/<button type="button" class="ghost" data-do="atom151" data-a="(?:library|device)" >统一原子量核查<\/button>/g,'');
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert');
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
const file=process.argv[2],fixture=JSON.parse(fs.readFileSync(process.argv[3],'utf8')),seed=launch(file),a=launch(file,new Map([[seed.ctx.EIAUI.KEY,JSON.stringify(fixture)]])),U=a.ctx.EIAUI,D=a.ctx.D13,assertEqual=(a,b)=>assert.strictEqual(JSON.stringify(a),JSON.stringify(b));
const original=JSON.stringify(U.P),oldResults=JSON.stringify(U.R),snapshot=D.archiveState151(),backup=JSON.parse(D.archiveJSON151());
assert(snapshot.enterprise.ds.length>=6);assert(snapshot.results[U.P.id].calculation.totalIn===U.R.totalIn);assert.equal(backup._eia151.results[U.P.id].calculation.totalOut,U.R.totalOut);
assert.equal(JSON.stringify(U.P),original);assert.equal(JSON.stringify(U.R),oldResults);
assert(a.storage.has([...a.storage.keys()][0]+'-results'));assert.equal(D.replaceEmbedded151('const embeddedEnterprise151=null;\nconst archiveBase151=',{x:'</script>'}).includes('</script>'),false);
console.log('PASS 07 entire enterprise and actual result snapshots, JSON and local cache, no source mutation, safe HTML marker');
const os=require('node:os'),path=require('node:path'),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'eia151-'));
try{
 const embedded=path.join(tmp,'archive.html');
 fs.writeFileSync(embedded,D.replaceEmbedded151(fs.readFileSync(file,'utf8'),snapshot));
 const fresh=launch(embedded);assert.equal(fresh.ctx.EIAUI.R.totalIn,U.R.totalIn);
 const key=a.ctx.EIAUI.KEY,base=JSON.parse(a.storage.get(key));base.ds.find(d=>d.id===base.active).units[0].mx.base*=1.02;
 const previous=new Map([[key.replace('v168','v166'),JSON.stringify(base)]]),migration=launch(file,previous);assert.notEqual(migration.ctx.EIAUI.R.totalIn,U.R.totalIn);assert.equal(previous.get(key.replace('v168','v166')),JSON.stringify(base));
 const existing=new Map([[key,JSON.stringify(base)]]),conflict=launch(embedded,existing);conflict.ctx.D13.archiveConflictDialog151();assert(conflict.el('#modal').innerHTML.includes('检测到同名项目'));assert.equal(existing.get(key),JSON.stringify(base));conflict.submit({mode:'copy'});assert.equal(conflict.ctx.EIAUI.R.totalIn,U.R.totalIn);assert.equal(existing.get(key),JSON.stringify(base));assert.notEqual(conflict.ctx.EIAUI.KEY,key);
 console.log('PASS 07 embedded startup, V1.6.6 local migration, explicit same-name copy without overwriting original');
}finally{fs.rmSync(tmp,{recursive:true,force:true})}

let count=0,errors=[],keys=new Set();
for(const dev of snapshot.enterprise.ds.filter(d=>d.units.length)){
 const b=launch(file,new Map([[seed.ctx.EIAUI.KEY,JSON.stringify(fixture)]])),V=b.ctx.EIAUI,DB=b.ctx.D13;b.click('device',dev.id);
 for(const k of ['mat','p4','water','element']){
  b.click('result',k);
  for(const [id,m] of Object.entries(V.v3.MODELS)){
   for(const row of [...m.rows,...(m.foot||[])])for(const c of row)if(c?.ref){
    const key=JSON.stringify([dev.id,id,c.ref,c.unit,c.raw]);if(keys.has(key))continue;keys.add(key);
    const q=DB.traceData151(c.ref,c.unit);if(Math.abs(q.actual-c.raw)>Math.max(1e-8,Math.abs(c.raw)*1e-12))errors.push([dev.name,k,id,c.t,c.ref,q.actual,c.raw]);count++
   }
  }
 }
}
assert(count>100);if(errors.length)console.log('TRACE ERRORS',JSON.stringify(errors.slice(0,12)));assert.equal(errors.length,0);
console.log('PASS 08 '+count+' distinct actual table cell source references across six devices, batch/year units');
const plan=D.atomPlan151([{id:'a',name:'水',comp:'H2O',M:18.02},{id:'b',name:'氯气',comp:'Cl2',M:70.9},{id:'c',name:'硫酸',comp:'H2SO4',M:98},{id:'d',name:'未知',comp:'',M:22}]);
assert.equal(plan[0].suggestedM,18);assert.equal(plan[1].suggestedM,71);assert(plan[2].missing.includes('S'));assert(plan[3].missing.length);assert(!plan[2].suggestedM);
const p=U.P.substances.find(s=>s.id==='cl2');const writes={cl2:{mass:true}};const preview=D.atomPreview151(U.P,writes,{H:1,C:12,O:16,N:14,Na:23,Cl:35.5});assert(preview.length);const changed=JSON.parse(original);changed.substances.find(s=>s.id==='cl2').M=70.9;const prev=D.atomPreview151(changed,writes,{H:1,C:12,O:16,N:14,Na:23,Cl:35.5});assert(prev.some(r=>r.before.rawDiff!==0&&r.after.rawDiff===0));assert.equal(changed.substances.find(s=>s.id==='cl2').M,70.9);assert.equal(JSON.stringify(U.P),original);assert.equal(JSON.stringify(U.R),oldResults);
a.click('atom151','device');assert(a.el('#modal').innerHTML.includes('统一原子量核查'));a.submit({mass_cl2:'on'});assert(a.el('#modal').innerHTML.includes('核定前预览'));assert.equal(p.M,71);
console.log('PASS 10 confirmed atomic weights only, no proposal for missing atoms, preview does not mutate sources');
