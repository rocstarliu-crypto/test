const path=require('path');
const verDir=path.resolve(__dirname,'..'),oldFile=process.argv[2]||path.join(verDir,'..','V1.4.4','EIA_Material_Balance_V1.4.4_Project_A.html'),newFile=process.argv[3]||path.join(verDir,'EIA_Material_Balance_V1.4.5_Project_A.html');
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),assert=require('assert');
function launch(file, storage=new Map()){
 const html=fs.readFileSync(file,'utf8'), scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
 const events={},elements={};
 function el(id){return elements[id]??=( {id,dataset:{},innerHTML:'',textContent:'',style:{},open:false,addEventListener:(ev,f)=>((events[id+':'+ev]??=[]).push(f)),querySelector:()=>null,querySelectorAll:()=>[],showModal(){this.open=true},close(){this.open=false},scrollIntoView(){},focus(){},click(){},classList:{add(){}}})}
 const ctx={console,TextEncoder,TextDecoder,crypto:crypto.webcrypto,Blob,URL,location:{hash:''},navigator:{},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},scrollY:0,scrollTo(){},setTimeout(){return 0},clearTimeout(){},addEventListener(){},FormData:class{*[Symbol.iterator](){}},document:{documentElement:{dataset:{},outerHTML:html},querySelector:(s)=>['#app','#modal','#backup','#upl','#invalid','#toast'].includes(s)?el(s):null,querySelectorAll:()=>[],activeElement:null,addEventListener:(ev,f)=>((events['document:'+ev]??=[]).push(f))}};
 ctx.window=ctx;
 vm.createContext(ctx);
 for(const [i,s] of scripts.entries())vm.runInContext(s,ctx,{filename:'script'+i});
 function click(a,b){const item={dataset:{do:a,a:b},disabled:false};for(const f of events['document:click'])f({target:{closest:s=>s==='[data-do]'?item:null}});ctx.EIAUI.render();}
 return {ctx,el,events,storage,click};
}
const a=launch(newFile),U=a.ctx.EIAUI,D=a.ctx.D13;const u=U.P.units[0],c=u.mx.cols.find(c=>c.title==='液氯');for(const v of [3500,4060.674676898974,4060.6747,4060.6748]){c.actual=v;c.feedAuthority='amount';U.recalc();console.log(v,U.R.blocked,U.R.ev[u.id].faults,U.R.ev[u.id].shortages)}
