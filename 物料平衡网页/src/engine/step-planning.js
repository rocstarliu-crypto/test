// D30: generic sequential stoichiometry. By default no input is migrated to this mode.
(function(root){
const E=root.EIA, add=(o,id,v)=>{o[id]=(o[id]||0)+v}, sum=E.sum, eps=1e-9;
function terms(step,sub){
 const R=Object.entries(step.re||{}).filter(([,n])=>+n>0).map(([sid,nu])=>({sid,nu:+nu})),P=Object.entries(step.pr||{}).filter(([,n])=>+n>0).map(([sid,nu])=>({sid,nu:+nu}));
 const bad=[],name=step.name||'反应',key=step.basis,b=R.find(q=>q.sid===key);
 if(!R.length||!P.length||!b||[...R,...P].some(q=>!(sub[q.sid]?.M>0))||[...Object.values(step.re||{}),...Object.values(step.pr||{})].some(n=>!Number.isFinite(+n)||+n<0)||!Number.isFinite(+step.X)||+step.X<0||+step.X>100||step.X==='')bad.push(name+'：请填写有效的反应物、生成物、基准、摩尔质量及转化率');
 let rule=E.reactionMass(R.map(q=>[q.nu,sub[q.sid]?.M||0]),P.map(q=>[q.nu,sub[q.sid]?.M||0]));
 if(!rule.allowed)bad.push(name+' · 计量质量差 '+rule.rawDiff+' g/mol，请人工配平');
 const atoms={};if([...R,...P].length&&[...R,...P].every(q=>sub[q.sid]?.hasComp&&sub[q.sid].mode!=='frac')){
  for(const [part,sign] of [[R,1],[P,-1]])for(const q of part)for(const [k,v] of Object.entries(sub[q.sid].atoms||{}))add(atoms,k,v*q.nu*sign);
  const el=Object.keys(atoms).filter(k=>Math.abs(atoms[k])>1e-5);if(el.length)bad.push(name+' 元素未配平：'+el.join('、'));
 }
 return {R,P,b,rule,bad};
}
// Keep quantities of each still-present generated lot; consume earlier material before later lots,
// except when explicitly taking a named generation lot as the basis.
function lotUse(lots,stock,sid,qty,source,base){
 let left=qty;const ordered=[...lots];if(sid===base&&source&&source!=='stock'&&source!=='manual'){
  ordered.sort((a,b)=>source==='generated'?0:(a.id===source?-1:b.id===source?1:0));
  for(const l of ordered.filter(l=>source==='generated'||l.id===source)){const n=Math.min(left,l.comp[sid]||0);add(l.comp,sid,-n);left-=n;}
 }else{left-=Math.min(left,Math.max(0,(stock[sid]||0)-lots.reduce((a,l)=>a+(l.comp[sid]||0),0)));}
 for(const l of ordered){if(left<=0)break;const n=Math.min(left,l.comp[sid]||0);add(l.comp,sid,-n);left-=n;}
}
function basisOf(step,stock,lots){const b=step.basis,src=step.source||'stock';
 if(src==='manual')return +step.manual;
 if(src==='stock')return Math.max(0,stock[b]||0);
 return lots.filter(l=>src==='generated'||l.id===src).reduce((a,l)=>a+(l.comp[b]||0),0);
}
// The planning pass is for automatic dosing only. The physical kernel checks actual inventories,
// generated lots and reaction results independently on the same approved stoichiometric path.
function plan(config,sub,known){
 const steps=config.steps||[],doses=config.doses||[],issues=[],rows=[],stock={...known},lots=[],requirements={},validation=[],seen=new Set(),doseBy=new Map();
 for(const d of doses){
  if(!sub[d.sid]||doseBy.has(d.sid)||!Array.isArray(d.parts)||!d.parts.some(p=>p.sid===d.sid&&p.pct>0))issues.push('自动配料：每种计量物质只能设置一个有效配料方案，必须包含该组分');
  else doseBy.set(d.sid,d);
  if(!Number.isFinite(+d.k)||+d.k<0||d.k===''||Object.values(d.stepK||{}).some(k=>!Number.isFinite(+k)||+k<0))issues.push((d.title||d.sid)+'：过量系数无效');
 }
 for(const s of steps){
  const t=terms(s,sub);validation.push(t);issues.push(...t.bad);
  const source=s.source||'stock';if(!['stock','generated','manual'].includes(source)&&!seen.has(source))issues.push(s.name+'：基准来源必须是本步以前的反应');
  if(source==='stock'&&doseBy.has(s.basis))issues.push(s.name+'：自动补料物质不能同时作为自动库存基准，请使用独立手工投料或核定基准量');
  seen.add(s.id);
  if(t.bad.length)continue;
  const base=basisOf(s,stock,lots);if(!Number.isFinite(base)||base<0||(source==='manual'&&(s.manual===''||s.manual==null))){issues.push(s.name+'：基准量无效');continue;}
  const extent=base*+s.X/100/(t.b.nu*sub[s.basis].M),used={},made={};
  for(const q of t.R)add(used,q.sid,q.nu*sub[q.sid].M*extent);
  for(const q of t.P)add(made,q.sid,q.nu*sub[q.sid].M*extent);
  for(const [id,n] of Object.entries(used)){
   if(doseBy.has(id)){
    const d=doseBy.get(id),o=requirements[id]??={need:0,weighted:0,deficit:0,items:[]};
    const missing=Math.max(0,n-Math.max(0,stock[id]||0));
    o.need+=n;o.weighted+=n*Number(d.stepK?.[s.id]??1);o.deficit+=missing;o.items.push({rid:s.id,need:n,deficit:missing});
    add(stock,id,missing); // virtual input for theory only
   }
   lotUse(lots,stock,id,n,source,s.basis);add(stock,id,-n);
  }
  for(const [id,n]of Object.entries(made))add(stock,id,n);
  lots.push({id:s.id,comp:{...made}});rows.push({id:s.id,base,used,made,extent});
 }
 if(!steps.length)issues.push('请新增至少一条分步反应');
 const feeds=[],details={};
 for(const d of doses){
  const req=requirements[d.sid]||{need:0,weighted:0,deficit:0,items:[]},part=d.parts?.find(p=>p.sid===d.sid),p=(part?.pct||0)/100,ret=p*(1-(part?.loss||0)/100);
  if(!(ret>0)||Math.abs((d.parts||[]).reduce((a,q)=>a+q.pct,0)-100)>eps||d.parts.some(q=>!sub[q.sid]||q.pct<0||q.loss<0||q.loss>=100)||new Set(d.parts.map(q=>q.sid)).size!==d.parts.length){issues.push((d.title||d.sid)+'：配料组成或逸散率无效');continue;}
  // Credit all effective initial carry-in, including surplus that remains after the planned reactions.
  // Do not add more reagent just because the initial inventory exceeds the theoretical consumption.
  const credit=Math.max(req.need-req.deficit,Math.max(0,known[d.sid]||0));
  if(d.authority==='amount'&&req.weighted>0)d.k=(Number(d.qty)*ret+credit)/req.weighted;
  const target=req.weighted*Number(d.k),suggested=Math.max(0,target-credit)/ret;
  const gross=d.authority==='amount'?Number(d.qty):suggested;
  if(!Number.isFinite(gross)||gross<0||d.qty===''){issues.push((d.title||d.sid)+'：实际投料量无效');continue}
  if(d.authority!=='amount')d.qty=gross;
  const events=d.timing==='split'&&req.items.length?req.items:[{rid:'',need:req.need,deficit:req.deficit}];
  const weights=events.map(a=>req.deficit>0?a.deficit:a.need),total=weights.reduce((a,b)=>a+b,0);
  for(const [i,e]of events.entries()){
   const q=events.length===1?gross:total>0?gross*weights[i]/total:i===0?gross:0;
   if(q||events.length===1)feeds.push({id:d.id+(e.rid?'_'+e.rid:''),title:d.title+(e.rid?' · '+(steps.find(s=>s.id===e.rid)?.name||e.rid):''),sid:d.sid,qty:q,parts:d.parts,cat:d.cat||'raw',stepAt:e.rid||'',doseId:d.id});
  }
  details[d.id]={...req,credit,target,gross,suggested,ret,actualK:req.weighted>0?(credit+gross*ret)/req.weighted:null};
 }
 return {rows,feeds,issues:[...new Set(issues)],details,validation};
}
root.EIAStep=Object.freeze({terms,plan,basisOf,lotUse});
})(typeof window!=='undefined'?window:globalThis);
