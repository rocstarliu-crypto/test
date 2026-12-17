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

const a=launch(process.argv[2]),b=launch(process.argv[3]);const U=a.ctx.EIAUI,V=b.ctx.EIAUI;
const norm=x=>(JSON.stringify(x)||'undefined').replaceAll('（试分）','');
for(const d of JSON.parse([...a.storage.values()][0]).ds.filter(d=>d.units.length)){
 a.click('device',d.id);b.click('device',d.id);let x=U.R,y=V.R;
 const same=norm(x)===norm(y);
 const keyDiff=Object.keys(x).filter(k=>norm(x[k])!==norm(y[k]));
 console.log(d.name,x.totalIn,x.totalOut,x.blocked,'exact',same,keyDiff);
 assert.equal(x.totalIn,y.totalIn);assert.equal(x.totalOut,y.totalOut);assert.equal(x.blocked,y.blocked);
 for(const k of ['ev','feedList','streams','terminals','rlogs','byCat'])assert.equal(norm(x[k]),norm(y[k]),d.name+' '+k);
 for(const u of d.units){a.click('unit',u.id);for(const p of ['0','1','2','3','4'])a.click('jump',p);}
 for(const k of ['overview','mat','p4','water','element'])a.click('result',k);
}
console.log('BASELINES PASS');
