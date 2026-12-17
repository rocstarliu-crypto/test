(function(root){'use strict';
const E=root.EIA;
const val=x=>Number.isFinite(+x)?+x:0,cut=(x,a=0,b=100)=>Math.min(b,Math.max(a,val(x))),fmt=(v,d=4)=>!isFinite(v)?'—':v>0&&v<.0001?'＜0.0001':v<0&&v>-.0001?'−＜0.0001':String(+Number(v).toFixed(Math.min(4,Math.max(0,d))))
// Preserve numeric values and undefined fields; input is a JSON-shaped project.
function clone(v){if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(clone);return Object.fromEntries(Object.keys(v).map(k=>[k,clone(v[k])]));}
function basisLabel(p){return (p.basis?.unit==='t'?'t':'kg')+(p.basis?.period==='year'?'/a':'/批');}
const active=(x,id,sid)=>!x.exclude?.[id+'|'+sid]
const molFmt=v=>fmt(v,4)
const exact=v=>fmt(v,4)
function massRuleText(rule){return rule.allowed?'':'计量质量不相等，请人工核对并修改摩尔质量或系数，差值为0后继续。';}
function enabled(u,n){const x=u.mx;return (x.modules||(x.rx.length||x.reactionMode==='step'?[1,2,3,4]:[2,4])).includes(n)&&!(x.hiddenModules||[]).includes(n)}
function stoich(C,r,sub){
 const terms=C.map((c,i)=>[+r.nu[i]||0,sub[c.sid]?.M||0])
 const rule=E.reactionMass(...[false,true].map(v=>terms.filter((a,i)=>C[i].product===v)))
 return {mass:[rule.mR,rule.mP],rawDiff:rule.rawDiff,rule}
}
function buildGas(u,x,sub,issues,supplies=x.supp||[]){
 for(const c of supplies){
  u.feeds.push({id:c.id,mass:c.qty,mode:'abs',name:c.title||sub[c.sid]?.name,cat:c.cat,comp:Array.isArray(c.parts)?c.parts.map((p,i)=>({id:c.id+'p'+i,sid:p.sid,pct:p.pct})):[{id:c.id+'a',sid:c.sid,pct:100}],...(c.stepAt?{stepAt:c.stepAt}:{}),...(c.doseId?{doseId:c.doseId}:{})})
 }
 for(const c of supplies)if(Array.isArray(c.parts)){for(const [i,p]of c.parts.entries())if(p.loss>0)u.emis.push({id:c.id+'pe'+i,when:'pre',sid:p.sid,coef:p.loss,cu:'pct',bf:c.id,componentBasis:true,dest:x.destPre,sname:x.preName,group:'pre'});}else if(c.loss>0)u.emis.push({id:c.id+'e',when:'pre',sid:c.sid,coef:c.loss,cu:c.lu||'pct',bf:c.id,dest:x.destPre,sname:x.preName,group:'pre'});
 for(const [key,values] of Object.entries(x.arrivalGas||{}))for(const [sid,rate] of Object.entries(values))if(rate>0)u.emis.push({id:'arrival:'+key+':'+sid,when:'pre',sid,coef:rate,cu:'pct',bf:key,componentBasis:true,dest:x.destPre,sname:x.preName,group:'pre'});
 for(const e of x.sourceGas||[])if(e.coef>0)u.emis.push({...e,when:'pre',dest:x.destPre,sname:x.preName,group:'pre'});
 for(const raw of x.originalGas||[]){
   if(raw.bf&&!u.feeds.some(f=>f.id===raw.bf)){issues.push('投料废气 '+x.preName+' 缺少对应原料');continue}
   u.emis.push({...raw,sname:x.preName,dest:x.destPre,group:'pre'})
 }
 for(const g of (x.groups||[])){
  for(const e of x.post.filter(z=>z.group===g.id)){
   if(e.rate>0)u.emis.push({id:e.id,when:'post',sid:e.sid,coef:e.rate,cu:e.lu,bf:'',dest:g.dest,pol:sub[e.sid]?.name,sname:g.name,group:g.id})
  }
 }
 for(const e of u.emis)if(!e.group)e.group=e.when
 for(const c of x.cols)if(c.mix&&(!c.product)&&c.purity+(c.others||[]).reduce((a,e)=>a+e.pct,0)>100+1e-10)issues.push(c.title+' 组分占比超出 100%')
 for(const f of u.feeds){
   if(f.mass<0||!Number.isFinite(f.mass)||f.comp.some(q=>!sub[q.sid]||q.pct<0)||Math.abs(f.comp.reduce((a,q)=>a+q.pct,0)-100)>1e-9)issues.push(f.name+' 投料组成或数量有误')
 }
 x.faults=[...new Set(issues)]
}
function checkProject(r,p){
 const problems=[]
 for(const u of p.units){
   const v=r.ev[u.id]; if(!u.mx)continue
   for(const item of v.arrivals){
    const stream=r.streams.find(s=>s.key===item.key)
    for(const sid of new Set([...Object.keys(item.comp),...Object.keys(stream?.comp||{})])){
     const diff=(stream?.comp[sid]||0)-(item.comp[sid]||0)
     if(Math.abs(diff)>Math.max(1e-9,1e-12*Math.abs(item.comp[sid]||0)))v.faults.push((r.S[sid]?.name||sid)+' · '+stream?.unitName+' / '+stream?.name+' 转入差 '+exact(diff)+' '+basisLabel(p))
    }
   }
   if(!v.faults.length&&Math.abs(v.inTot-v.outTot-v.roundDiff)>Math.max(1e-9,1e-13*v.inTot))v.faults.push('工序输入与各去向差 '+exact(v.inTot-v.outTot)+' '+basisLabel(p))
   for(const msg of new Set(v.faults))problems.push({unit:u.id,lvl:'err',msg:msg})
 }
 if(!r.converged||r.warnings.some(w=>w.msg.includes('联动未稳定')))problems.push({lvl:'err',msg:'内部流转尚未收敛，暂停汇总。'})
 r.roundDiff=p.units.reduce((n,u)=>n+r.ev[u.id].roundDiff,0)
 if(!problems.length&&Math.abs(r.totalIn-r.totalOut-r.roundDiff)>Math.max(1e-9,r.totalIn*1e-12))problems.push({lvl:'err',msg:'全装置输入与终端产出差 '+exact(r.totalIn-r.totalOut)+' '+basisLabel(p)})
 r.problems=problems;r.blocked=!!problems.length;r.warnings.push(...problems)
 return r
}
function rate(a,b){return cut(a,0,b==='kgt'?999.99999:99.999999)/(b==='kgt'?1000:100)}
const restPct=c=>Math.max(0,100-c.purity-(c.others||[]).reduce((a,z)=>a+z.pct,0))
const wt=c=>c.mix?cut(c.purity,.000001)/100:1
function compute(u,sub,up,extra,stats,sn){
 const x=u.mx,C=x.cols,B=C.find(c=>c.id===x.basis),bi=C.indexOf(B),mol=i=>sub[C[i]?.sid]?.M||0
 const step=x.reactionMode==='step', select=x.rx.reduce((s,r)=>s+r.S,0),modes=!step&&x.rx.length&&B,issues=[...(x.migrationIssues||[]),...(x.outletMigration161?[x.outletMigration161]:[])],validation=[]
 const pure=B?(active(x,B.id,B.sid)&&!B.noFeed?x.base*(1-rate(B.loss,B.lu)):0)+(up[B.sid]||0)+(extra[B.sid]||0):0
 const carried={},flows={},weight=(r,i)=>r.nu[bi]*mol(bi)>0?r.nu[i]*mol(i)/(r.nu[bi]*mol(bi)):0
 u.feeds=[];u.reactions=[];u.emis=[]
 function addEm(when,sid,coef,cu,bf,id){
  if(!sid||!coef)return
  const pre=when==='pre',dest=pre?x.destPre:x.destPost
  const sname=pre?x.preName:x.postName
  u.emis.push({id,when,sid,coef,cu,bf,dest,pol:sub[sid]?.name||'',sname:sname||'废气'})
 }
 if(modes&&Math.abs(select-100)>1e-6)issues.push('主副反应的选择性合计为 '+fmt(select)+'%，请调至 100%。')
 if(!step)x.rx.forEach((r,i)=>{
   const take=[],gen=[],atoms={};let known=true
   C.forEach((c,k)=>{const n=r.nu[k];if(!(n>0))return
    const d=sub[c.sid];if(!d||!(d.M>0)){known=false;issues.push(sn(c.sid)+' 缺少摩尔质量');return}
    const item={sid:c.sid,id:c.id,nu:n};(c.product?gen:take).push(item)
    if(!d.hasComp)known=false
    for(let [e,v] of Object.entries(d.atoms))atoms[e]=(atoms[e]||0)+n*v*(c.product?-1:1)
   })
   const bad=Object.entries(atoms).filter(([e,v])=>Math.abs(v)>1e-5)
   const key=B?.sid
   const valid=take.length>0&&gen.length>0&&take.some(t=>t.sid===key)
   const {mass,rawDiff,rule}=stoich(C,r,sub)
   const fractional=[...take,...gen].some(q=>sub[q.sid]?.mode==='frac')
   if(valid&&!rule.allowed)issues.push(r.name+' · 反应物与生成物计量质量差 '+molFmt(mass[0])+' − '+molFmt(mass[1])+' = '+molFmt(rawDiff)+' g/mol。'+massRuleText(rule))
   if(fractional)known=false
   validation.push({mass,rawDiff,rule,bad,known,valid})
   if(r.order)for(const arr of [take,gen])arr.sort((l,t)=>r.order.indexOf(l.sid)-r.order.indexOf(t.sid))
   if(valid&&rule.allowed)u.reactions.push({id:r.id,manual:true,name:r.name,reactants:take,products:gen,key,X:x.X*r.S/100,Y:''})
   else if(!valid)issues.push(r.name+' 需指定基准反应物及生成物，参与的系数应大于 0。')
   if(valid&&known&&bad.length)issues.push(r.name+' 元素未配平，请检查 '+bad.map(([e])=>e).join('、'))
 })
 for(const [i,c]of C.entries()){
  if(c.product)continue
  const f=wt(c),loss=rate(c.loss,c.lu),upstream=up[c.sid]||0,other=extra[c.sid]||0
  const ratio=x.rx.reduce((v,r)=>v+weight(r,i)*r.S/100,0)
  const den=ratio*pure,linked=modes&&c!==B&&ratio>0&&active(x,c.id,c.sid)&&!c.noFeed;
  const manual=linked&&c.actual!=='',byAmount=manual&&c.feedAuthority!=='coefficient';
  if(byAmount&&den>0)c.excess=(c.actual/(c.overridePure?f:1)*f*(1-loss)+upstream+other)/den;
  const target=den*c.excess;
  const suggested=c.noFeed?0:modes&&c===B?x.base/f:linked?Math.max(0,target-upstream-other)/(1-loss)/f:c.qty;
  const gross=step?(c.noFeed?0:(x.step?.raw?.[c.id]??c.qty)):byAmount?c.actual/(c.overridePure?f:1):suggested;
  if(manual&&!byAmount&&den>0)c.actual=gross*(c.overridePure?f:1);
  if(linked&&!byAmount&&den>0&&target+Math.max(1e-9,1e-12*target)<upstream+other)issues.push((sub[c.sid]?.name||c.sid)+'：目标投料小于既有带入量，最小可行过量系数 '+exact((upstream+other)/den)+'；请重新核定。');
  const name=c.title||sub[c.sid]?.name||'原料',comp=[{id:c.id+'a',sid:c.sid,pct:f*100}]
  const sides=[]
  if(c.mix&&f<1){
   if(!c.carry||c.carry===c.sid||!sub[c.carry])issues.push(name+' 需选择余量组分。')
   for(const [j,e] of (c.others||[]).entries())sides.push({...e,id:c.id+'v'+j})
   sides.push({id:c.id+'w',sid:c.carry,pct:restPct(c),bal:true,loss:c.carryLoss||0,lu:c.carryLu||'pct'})
   comp.push(...sides)

  }
  if(!c.noFeed)u.feeds.push({name,id:c.id,mass:gross,mode:'abs',comp,cat:c.cat||(sub[c.sid]?.isWater?'water':'raw')})
  const lossA=gross*f*loss;let lossB=0
  addEm('pre',c.sid,c.loss*f,c.lu,c.id,c.id+'e')
  for(const e of sides){
   const whole=c.scope==='whole',lu=whole?c.lu:e.lu,k=whole?c.loss:e.loss
   lossB+=gross*(e.pct/100)*rate(k,lu)
   if(active(x,c.id,e.sid)&&e.sid&&e.pct&&(step||C.some(a=>e.sid===a.sid&&!a.product)))carried[e.sid]=(carried[e.sid]||0)+gross*e.pct/100*(1-rate(k,lu))
   addEm('pre',e.sid,k*e.pct/100,lu,c.id,e.id+'e')
  }
  flows[c.id]={ratio,target,gross,other,active:gross*f-lossA,lossA,lossB,net:gross-lossA-lossB,upstream,linked,suggested,f}
 }
 x.post.filter(z=>!z.group).forEach(z=>addEm('post',z.sid,z.rate,z.lu,'',z.id))
 for(const c of (x.supp||[]))if(Array.isArray(c.parts)){for(const p of c.parts)if(active(x,c.id,p.sid))carried[p.sid]=(carried[p.sid]||0)+c.qty*p.pct/100*(1-rate(p.loss,'pct'));}else if(active(x,c.id,c.sid))carried[c.sid]=(carried[c.sid]||0)+c.qty*(step?1-rate(c.loss||0,c.lu):1)
 let stepPlan;
 if(step&&x.step?.steps?.length){
  const known={...up};
  for(const c of x.cols)if(!c.product&&!c.noFeed&&active(x,c.id,c.sid)){const f=flows[c.id];known[c.sid]=(known[c.sid]||0)+f.active;}
  for(const [sid,v]of Object.entries(carried))known[sid]=(known[sid]||0)+v;
  stepPlan=root.EIAStep.plan(x.step||{steps:[],doses:[]},sub,known);issues.push(...stepPlan.issues);
  for(const r of x.step?.steps||[]){
   const t=root.EIAStep.terms(r,sub);
   if(!t.bad.length)u.reactions.push({id:r.id,manual:true,name:r.name,reactants:t.R,products:t.P,key:r.basis,X:+r.X,Y:'',stepSource:r.source||'stock',stepManual:r.manual});
  }
 }
 buildGas(u,x,sub,issues,[...(x.supp||[]),...(stepPlan?.feeds||[])])
 
 x.faults=[...new Set(issues)];
 u.outlets=x.three;u.split={};
 for(const sid of Object.keys(sub)){
   const [g,s]=x.alloc[sid]||[0,0], phasePct={g,s,l:100-g-s}, split={};
   for(const o of u.outlets)split[o.id]=phasePct[o.phase]??0;
   if(u.outlets.length!==3||new Set(u.outlets.map(o=>o.phase)).size!==3||u.outlets.some(o=>o.routes?.length||!['g','s','l'].includes(o.phase)))issues.push('旧版出口超过三个或存在多工序分送，需先核定三出口映射；原始参数保留，不计算。');
   u.split[sid]=split;
 }
 x.faults=[...new Set(issues)];
 stats.set(u.id,{flows,validation,pure,issues,carried,extra,...(step?{stepPlan}:{})})
}
// V1.6.1: the three slot labels are identifiers only, independent of material state/destination.
function migrateOutlets161(p){
 for(const u of p.units||[]){
  const x=u.mx;if(!x)continue;
  if(x.outletSlots161)continue;
  const list=x.three||[],ph=['g','s','l'];
  const parts=new Set([...p.substances.map(s=>s.id),...Object.keys(x.alloc||{}),...Object.keys(x.phaseWeights||{})]);
  const shares=Object.fromEntries([...parts].map(sid=>{
   const [g,s]=x.alloc?.[sid]||[0,0],pct={g,s,l:100-g-s},out={};
   for(const k of ph){const ls=list.filter(o=>o.phase===k),w=ls.map((o,i)=>x.phaseWeights?.[sid]?.[o.id]??(i===0?100:0)),total=w.reduce((a,b)=>a+b,0);for(const [i,o]of ls.entries())out[o.id]=total>0?pct[k]*w[i]/total:0;}
   return [sid,out];
  }));
  const refText=JSON.stringify(p.units.map(v=>[v.mx?.arrivalGas,v.mx?.sourceGas,v.mx?.exclude]));
  const used=list.filter(o=>Object.values(shares).some(q=>Math.abs(q[o.id]||0)>1e-12)||o.goal>0||o.dest?.startsWith('unit:')||o.dest==='next'||o.routes?.length||refText.includes(u.id+':'+o.id));
  // An explicitly named non-placeholder is protected even if currently configured to zero.
  const protectedList=list.filter(o=>used.includes(o)||!/(备用出口)$/.test(o.name||''));
  if(list.some(o=>o.routes?.length)||protectedList.length>3||list.some(o=>!ph.includes(o.phase))){
   x.outletMigration161='现有分配包含超过3个需保留的出口或多工序分送；请在旧版本核定并保留不超过3个出口后导入。原数据未删除。';continue;
  }
  const keep=protectedList.slice(),taken=new Set();
  for(const o of keep)if(!taken.has(o.phase)){taken.add(o.phase);o.slot161=o.phase}
  for(const o of keep)if(!o.slot161){o.slot161=ph.find(k=>!taken.has(k));taken.add(o.slot161)}
  for(const k of ph)if(!taken.has(k)){
   const old=list.find(o=>!keep.includes(o)&&o.phase===k);
   const o=old||{id:u.id+'_slot_'+k,name:({g:'气相备用出口',s:'固相备用出口',l:'液相备用出口'})[k],dest:({g:'cat:wastegas',s:'cat:solid',l:'cat:pending'})[k]};
   o.slot161=k;keep.push(o);taken.add(k);
  }
  // Preserve original exact allocation if already a single outlet in each slot.
  const same=list.length===3&&list.every(o=>o.phase===o.slot161)&&!Object.keys(x.phaseWeights||{}).length;
  if(!same){
   x.legacyOutlets161={three:clone(list.map(({slot161,...o})=>o)),alloc:clone(x.alloc||{}),phaseWeights:clone(x.phaseWeights||{})};
   x.alloc=Object.fromEntries([...parts].map(sid=>[sid,['g','s'].map(k=>shares[sid][keep.find(o=>o.slot161===k).id]||0)]));
  }
  x.three=keep.map(o=>{o.phase=o.slot161;delete o.slot161;return o;});
  delete x.phaseWeights;delete x.outletMigration161;x.outletSlots161=true;
 }
}
function solveProject(input, fallbackNames={}){
 const p=clone(input),stats=new Map();
 migrateOutlets161(p);
 const sn=id=>p.substances.find(s=>s.id===id)?.name||fallbackNames[id]||'未选择';
 p.correctMass=false;
 const sub=Object.fromEntries(p.substances.map(s=>[s.id,E.resolveSubstance(s)]))
 let ups={},extras={},r,limit=p.units.some(u=>u.mx?.reactionMode==='step'||u.mx?.supp?.length||u.mx?.cols.some(c=>c.mix&&(c.others?.length||u.mx.cols.some(d=>!d.product&&d.sid===c.carry))))?55:p.units.some((u,i)=>[...(u.mx?.three||[]),...(u.mx?.native||[])].some(o=>o.dest.startsWith('unit:')&&p.units.findIndex(t=>t.id===o.dest.slice(5))<=i))?25:p.units.length+1
 for(let i=0;i<Math.max(1,limit);i++){
  for(let u of p.units)if(u.mx)compute(u,sub,ups[u.id]||{},extras[u.id]||{},stats,sn)
  r=E.solve(p);let change=0
  for(let u of p.units){const a=r.ev[u.id].eligibleUp,b=ups[u.id]||{};for(const id of new Set([...Object.keys(a),...Object.keys(b)]))change+=Math.abs((a[id]||0)-(b[id]||0));ups[u.id]=a
  if(u.mx){
    const old=extras[u.id]||{},now=stats.get(u.id).carried
    for(const k of new Set([...Object.keys(now),...Object.keys(old)]))change+=Math.abs((now[k]||0)-(old[k]||0))
    extras[u.id]=now
  }}
  if(change<1e-10)break
  if(i===limit-1)r.warnings.push({lvl:'warn',msg:'联动未稳定，请核查混合物交叉带入及回用关系。'})
 }
 return {result:checkProject(r,p),projection:p,stats}
}


root.EIACompute=Object.freeze({migrateOutlets161,solveProject,active,enabled,stoich,massRuleText,rate,restPct,wt});
})(typeof window !== 'undefined'?window:globalThis);
