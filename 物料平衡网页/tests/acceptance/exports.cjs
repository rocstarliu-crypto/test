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




(async()=>{
const old=launch(process.argv[2]),a=launch(process.argv[3]),U=a.ctx.EIAUI,D=a.ctx.D13,prior=old.ctx.D13.archiveState151(),next=D.archiveState151();
for(const d of next.enterprise.ds){assert.equal(JSON.stringify(prior.enterprise.ds.find(x=>x.id===d.id)),JSON.stringify(d));}
for(const [id,r]of Object.entries(next.results)){assert.equal(JSON.stringify(r.calculation),JSON.stringify(prior.results[id].calculation));}
console.log('PASS exact archive source and all full-precision calculations, '+Object.keys(prior.results).length+' devices');
const f=U.output164;for(const [x,y]of [[1.005,1.01],[-1.005,-1.01],[2.675,2.68],[0.005,0.01],[0.0049,0],[0.0001,0],[100,100],[13.999,14],[-0.0001,0]])assert.equal(f.round(x),y);
const ws=a.ctx.XLSX.utils.aoa_to_sheet([[2.675,1.005,0.00001234,-3.145,'物质1.234','＜0.0001']]);f.sheet(ws);assert.deepEqual([ws.A1.v,ws.B1.v,ws.C1.v,ws.D1.v,ws.E1.v,ws.F1.v],[2.68,1.01,0,-3.15,'物质1.234',0]);
const raw=a.ctx.XLSX.utils.aoa_to_sheet([[0.00001234,1.005]]);f.sheet(raw,true);assert.equal(raw.A1.v,0.00001234);assert.equal(raw.B1.v,1.005);assert.equal(raw.A1.z,'0');assert.equal(raw.B1.z,'0.##');
console.log('PASS output-only half-up, negative, micro, integer, names unaffected, raw ledger full precision');
let count=0,cells=0,models=0;
for(const dev of next.enterprise.ds.filter(d=>d.units.length)){
 a.click('device',dev.id);
 for(const kind of ['mat','p4','water','element']){
  a.click('result',kind);
  for(const [key,m] of Object.entries(U.v3.MODELS)){
   if(!m||!m.rows)continue;const items=m.local146?(m.exportParts||[m]):[m];
   await a.act('copyTable',key);let cp=a.captures.clip;if(!cp)continue;
   let html=await cp['text/html'].text(),tsv=await cp['text/plain'].text();
   for(const part of items){for(const c of [...part.rows,...(part.foot||[])].flat())if(Number.isFinite(c?.raw)){let expected=f.text(c.raw);assert(html.includes('>'+expected+'</td>'),[dev.name,kind,key,expected]);assert(tsv.split(/\t|\n/).includes(expected));cells++}}
   count++;
  }
 }
 for(const u of dev.units){a.click('unit',u.id);for(const panel of [1,3,4]){a.click('jump',String(panel));for(const m of Object.values(U.v3.MODELS).filter(m=>m?.local146)){const ws=D.localSheet146(m);f.sheet(ws);for(const c of Object.values(ws))if(c?.t==='n')assert.equal(c.v,f.round(c.v));models++}}}
}
console.log('PASS actual HTML/TSV clipboard payloads',count,'models',cells,'numeric refs; stage Excel model samples',models);
})().catch(e=>{console.error(e);process.exit(1)})
