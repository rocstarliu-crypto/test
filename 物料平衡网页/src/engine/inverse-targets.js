// V1.4.7: reversible selection editing and independent multi-product inverse preview.
const selectionDrafts=new Map(),selectionKey=()=>P().id+'|'+V()?.id;
function selectionDraft(x){
 const k=selectionKey(),d=selectionDrafts.get(k),signature=JSON.stringify(x.rx.map(r=>[r.id,r.S]));
 if(d&&d.signature!==signature){selectionDrafts.delete(k);return null}return d||null;
}
function editSelection(x,v){
 if(x.rx.length===1||branch===x.rx.length-1)return render();
 if(v===''||!Number.isFinite(+v)||+v<0||+v>100){toast('选择性须在 0–100% 内');return render()}
 const d=selectionDraft(x)||{signature:JSON.stringify(x.rx.map(r=>[r.id,r.S])),values:x.rx.map(r=>r.S)};
 d.values[branch]=+v;const rem=100-d.values.slice(0,-1).reduce((a,b)=>a+b,0);
 d.values[d.values.length-1]=Math.abs(rem)<1e-12?0:rem;
 if(rem<-1e-12){selectionDrafts.set(selectionKey(),d);return U.requestRender()}
 U.snap();x.rx.forEach((r,i)=>r.S=d.values[i]);selectionDrafts.delete(selectionKey());redraw();
}
function shortagePanel(r){
 const q=r.shortages||[];if(!q.length)return '';
 const x=M(),z=stats.get(V()?.id);
 function additional(s){
  const c=x?.cols.find(c=>c.sid===s.sid&&!c.noFeed&&!c.product&&active(x,c.id,c.sid));
  const f=c&&z?.flows[c.id];if(!f)return '核查对应上游来料';
  const net=f.f*(1-rate(c.loss,c.lu));if(!(net>0))return '核查纯度或逸散';
  return h(c.title||sn(c.sid))+'：'+fmt(f.gross,4)+' + '+fmt((s.remainingGap??s.gap)/net,4)+' = <b>'+fmt(f.gross+(s.remainingGap??s.gap)/net,4)+' '+amount()+'</b><br><small>按当前反应需求、纯度和逸散估算；修改后重新计算。</small>';
 }
 return '<div class="error14"><b>反应已配平，但原料不足：本反应及受影响下游暂停。</b>'+wrap13(['反应 / 物质','计算依据','需要量 '+amount(),'可用量','本反应不足量','含后续反应合计缺口','建议整股投料'],q.map(s=>row([h(r.rlog.find(l=>l.rid===s.rid)?.name||M().rx.find(l=>l.id===s.rid)?.name||s.rid)+' / '+h(sn(s.sid)),exact(s.base)+' × '+exact(s.conversion*100)+'% × '+exact(s.ratio),qv(s.need),qv(s.available),'<b>'+qv(s.gap)+'</b>',qv(s.remainingGap??s.gap)+'<br><small>剩余需 '+qv(s.remainingNeed??s.need)+'</small>',additional(s)])).join(''))+'<small>可用量为扣除投料废气、不参与量及前序反应消耗后实际剩余的本物质。合计缺口按共用基准的未执行反应理论需求计算，缺口为入釜纯量；请核查实际投料或选择性后重新计算。</small></div>';
}
const multiState=new Map();
function annualFactor(p){return U.toA(1)}
function trialRun(p){
 const calc=calculate(p);return {r:applyCalculationProjection(p,calc),z:calc.stats};
}
const targetStreams=r=>r.terminals.filter(s=>['product','byproduct'].includes(s.dest.cat));
function targetOpts(r){
 return targetStreams(r).flatMap(s=>{
 const parts=Object.entries(s.comp).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]);
 return [...parts.map(([sid,v])=>({key:s.key+'|'+sid,stream:s.key,sid,label:s.name+' / '+r.S[sid].name+'（纯组分）',v})),...(parts.length?[{key:s.key+'|@total',stream:s.key,sid:parts[0][0],mode:'stream',label:s.name+'（整股）',v:sum(s.comp)}]:[])];
 });
}
function multiRows(){let m=multiState.get(P().id),o=targetOpts(U.R);if(!m){m=targetStreams(U.R).slice(0,2).map(s=>({key:o.find(t=>t.stream===s.key)?.key||'',goal:''}));multiState.set(P().id,m)}return m}
function multiTargetUI(){
 const opts=targetOpts(U.R),rs=multiRows(),f=annualFactor(P());
 if(!opts.length)return '';
 return '<section class="panel"><h3>多产品联合折算 <small>同一套装置 · 多个纯组分或整股产量目标</small></h3>'+wrap13(['目标产品 / 组分','当前产量 t/a','目标产量 t/a','操作'],rs.map((t,i)=>{const o=opts.find(v=>v.key===t.key);return row(['<select data-mt="key" data-i="'+i+'"><option value="">选择产品</option>'+opts.map(v=>'<option value="'+h(v.key)+'" '+(v.key===t.key?'selected':'')+'>'+h(v.label)+'</option>').join('')+'</select>',o?fmt(o.v*f,4):'—','<input type="number" min="0" step="any" data-mt="goal" data-i="'+i+'" value="'+h(t.goal)+'" placeholder="填写目标">',btn('mtRemove','删除','','ghost',i)])}).join(''))+'<div class="line">'+btn('mtAdd','增加目标','plus','ghost')+btn('mtPreview','计算并预览建议','','btn primary')+'</div><p class="hint small">预览不修改装置。按产品实际来源追溯反应路径，保持转化率、摩尔质量、配平系数、产污与分配比例；联动计算基准投料、选择性及关联原料；分步计量按原基准来源正算，计量配料按原过量系数联动，全部目标和物料校核通过后才允许一次性应用。</p></section>';
}
function multiEdit(t){const m=multiRows()[+t.dataset.i];if(m){m[t.dataset.mt]=t.value;if(t.dataset.mt==='key')U.requestRender();}}
function multiAdd(){multiRows().push({key:'',goal:''});render()}
function multiRemove(i){multiRows().splice(i,1);render()}
function multiTrial(source,goals){
 const initial=copy(source),base=trialRun(initial),r0=base.r;
 if(r0.blocked)throw Error('现有装置尚未通过校核，请先解决原有错误。');
 if(goals.length<2)throw Error('请设置至少两个产品目标。');
 if(new Set(goals.map(t=>t.key)).size!==goals.length)throw Error('同一产品组分不能重复设置目标。');
 const opts=targetOpts(r0),targets=goals.map(g=>{const o=opts.find(i=>i.key===g.key);if(!o||!(+g.goal>0))throw Error('请选择有实际产量的产品组分，并填写大于 0 的目标。');return {...o,goal:+g.goal}});
 const ratios=targets.map(t=>t.goal/t.v),branches=new Map(),seen=new Set();
 function producer(uid,sid,trail=new Set()){
  const key=uid+'|'+sid;if(trail.has(key))throw Error('存在循环反应路径，不能唯一倒推；请手动设置独立基准。');
  trail=new Set(trail);trail.add(key);
  const ev=r0.ev[uid],logs=(ev?.rlog||[]).filter(l=>(l.made[sid]||0)>1e-10);
  const source=(ev?.arrivals||[]).filter(a=>(a.comp[sid]||0)>1e-10).flatMap(a=>{const st=r0.streams.find(s=>s.key===a.key);return st?producer(st.uid,sid,trail):[]});
  const list=[...logs.map(l=>({uid,rid:l.rid})),...source];
  return [...new Map(list.map(v=>[v.uid+'|'+v.rid,v])).values()];
 }
 function mark(uid,rid,i){
  const k=uid+'|'+rid;if(branches.has(k)&&branches.get(k)!==i)throw Error('多个目标共用同一条不可独立调整的反应路径，不能独立折算。');branches.set(k,i);
  if(seen.has(k+'|'+i))return;seen.add(k+'|'+i);
  const l=r0.ev[uid].rlog.find(v=>v.rid===rid),unit=initial.units.find(u=>u.id===uid);
  if(unit?.mx?.reactionMode==='step'){
   // A sequential extent is driven only by its declared basis. Co-reactants
   // constrain available stock; they are not independent target controls.
   const steps=unit.mx.step?.steps||[],pos=steps.findIndex(v=>v.id===rid),st=steps[pos];
   if(!st||!l)throw Error(unit.name+'：未找到有效的分步反应来源。');
   const source=st.source||'stock',sid=st.basis,ev=r0.ev[uid],list=[];
   if(source==='manual')throw Error(unit.name+' / '+st.name+'：此目标采用人工核定基准，请先核定该基准量；本次不修改数据。');
   if(source==='stock'&&(ev.eligibleUp[sid]||0)>1e-10)for(const a of ev.arrivals||[])if((a.comp[sid]||0)>1e-10){
    const from=r0.streams.find(s=>s.key===a.key);if(from)list.push(...producer(from.uid,sid));
   }
   for(const prior of steps.slice(0,pos))if(source==='stock'||source==='generated'||source===prior.id){
    const log=ev.rlog.find(v=>v.rid===prior.id);
    if((log?.made[sid]||0)>1e-10)list.push({uid,rid:prior.id});
   }
   const unique=[...new Map(list.map(v=>[v.uid+'|'+v.rid,v])).values()];
   if(unique.length!==1)throw Error(unit.name+' / '+st.name+'：分步基准'+(unique.length?'来自多条反应，无法唯一分配':'未找到可独立折算的上游反应来源')+'；请先核定对应基准投料。');
   mark(unique[0].uid,unique[0].rid,i);return;
  }
  for(const [sid,q]of Object.entries(l.used)){if(!(q>0))continue;const ev=r0.ev[uid];if(!(ev.eligibleUp[sid]>1e-10))continue;
   const list=[];for(const a of ev.arrivals||[])if((a.comp[sid]||0)>1e-10){const st=r0.streams.find(s=>s.key===a.key);if(st)list.push(...producer(st.uid,sid))}
   const unique=[...new Map(list.map(v=>[v.uid+'|'+v.rid,v])).values()];
   if(unique.length>1)throw Error('上游同一反应原料由多条反应共同生成，不能唯一倒推。');
   unique.forEach(v=>mark(v.uid,v.rid,i));
  }
 }
 targets.forEach((t,i)=>{const st=r0.streams.find(s=>s.key===t.stream),list=producer(st.uid,t.sid);if(list.length!==1)throw Error(t.label+'：未找到唯一反应来源，当前联合折算仅支持可独立追溯的化学反应产品。');mark(list[0].uid,list[0].rid,i)});
 const affected=new Set([...branches.keys()].map(k=>k.split('|')[0]));
 // Process downstream reaction units in equipment order, retaining original non-reacting feeds.
 for(const u of initial.units)if(affected.has(u.id))for(const st of r0.streams.filter(s=>s.uid===u.id&&s.dest.kind==='unit')){const downstream=initial.units[st.dest.idx];if(!downstream)continue;if(initial.units.indexOf(downstream)<=initial.units.indexOf(u))throw Error('存在跨工序回流，无法唯一倒推；本次不修改数据。');affected.add(downstream.id)}
 function calculate(){
  const p=copy(initial),restore=[],restoreStep=[];
  // V1.6.5: keep the existing dose coefficient on a disposable inverse candidate.
  // Its actual amount is recalculated by the SAME sequential planner, then the
  // original authority is restored. The stored device remains untouched until apply.
  for(const u of p.units)if(affected.has(u.id)&&u.mx?.reactionMode==='step'){
   for(const d of u.mx.step?.doses||[]){
    const detail=base.z.get(u.id)?.stepPlan?.details[d.id];
    if(d.authority==='amount'&&detail?.weighted>0&&Number.isFinite(detail.actualK)){
     d.k=detail.actualK;d.authority='coefficient';restoreStep.push([d,'amount']);
    }
   }
  }
  for(const u of p.units){
   if(!affected.has(u.id)||!u.mx?.rx.length)continue;
   const x=u.mx,old=initial.units.find(v=>v.id===u.id).mx,ev0=r0.ev[u.id],b=x.cols.find(c=>c.id===x.basis);
   // Sequential reaction extents follow their own stock/generated bases and
   // existing conversion, never the dormant common-basis matrix.
   if(x.reactionMode==='step')continue;
   if(x.independent||!b||!(x.X>0))throw Error(u.name+'：仅支持共用基准、有效转化率的反应组。');
   const step=trialRun(p),ev=step.r.ev[u.id],z=step.z.get(u.id),controlled=new Map();
   for(const br of x.rx){
    const l=ev0.rlog.find(v=>v.rid===br.id);if(!l)continue;const oldUsed=l.used[b.sid]||0,idx=branches.get(u.id+'|'+br.id);
    if(idx!==undefined){controlled.set(br.id,oldUsed*ratios[idx]);continue}
    const candidates=[];
    for(const [sid,used]of Object.entries(l.used)){
     const prior=ev0.eligibleUp[sid]||0,now=ev.eligibleUp[sid]||0;
     if(prior>1e-10&&used>1e-10&&Math.abs(prior-now)>Math.max(1e-9,1e-12*prior)){
      const rel=Math.abs(used-prior)<=Math.max(1e-9,1e-12*prior)?1:used/prior;
      candidates.push(now*rel*oldUsed/used);
     }
    }
    if(candidates.length)controlled.set(br.id,Math.min(...candidates))
   }
   if(!controlled.size)continue;
   const fixed=x.rx.filter(b=>!controlled.has(b.id)).reduce((v,b)=>v+b.S/100,0),total=[...controlled.values()].reduce((a,b)=>a+b,0)/(1-fixed);
   if(!(total>0&&Number.isFinite(total)))throw Error(u.name+'：反应量或选择性约束无解。');
   x.rx.forEach(br=>{if(controlled.has(br.id))br.S=100*controlled.get(br.id)/total});
   x.rx.at(-1).S=100-x.rx.slice(0,-1).reduce((a,b)=>a+b.S,0);if(x.rx.at(-1).S<-1e-9)throw Error(u.name+'：选择性超过 100%。');if(x.rx.at(-1).S<0)x.rx.at(-1).S=0;
   const need=total/(x.X/100),from=(ev.eligibleUp[b.sid]||0)+(z.extra[b.sid]||0),net=1-rate(b.loss,b.lu);
   if(need<from-1e-8||b.noFeed&&Math.abs(need-from)>1e-8)throw Error(u.name+'：基准可用量与倒推需求冲突，无法直接调整。');
   if(!b.noFeed)x.base=Math.max(0,(need-from)/net);
   for(const c of x.cols){const oc=old.cols.find(v=>v.id===c.id),f=base.z.get(u.id)?.flows[c.id];if(!f?.linked||oc.actual==='')continue;c.excess=oc.excess;c.feedAuthority='coefficient';restore.push([c,oc.feedAuthority]);}
  }
  let end=trialRun(p);
  for(const [c,prior]of restore){if(prior!=='coefficient')c.feedAuthority='amount';}
  for(const [d,prior]of restoreStep)d.authority=prior;
  end=trialRun(p);
  if(end.r.blocked)throw Error('倒推后的正向计算未通过：'+end.r.warnings.filter(w=>w.lvl==='err').map(w=>w.msg).slice(0,4).join('；')+'；原数据保留。');
  return {p,end};
 }
 let out,values;
 for(let j=0;j<10;j++){
  out=calculate();values=targets.map(t=>{const st=out.end.r.streams.find(s=>s.key===t.stream);return t.mode==='stream'?sum(st?.comp||{}):st?.comp[t.sid]||0});
  if(values.every((v,i)=>Math.abs(v-targets[i].goal)<=Math.max(1e-8,targets[i].goal*1e-9)))break;
  if(values.some(v=>!(v>0)))throw Error('折算后有目标为零，不能继续倒推。');
  if(j===9)throw Error('多个目标不能同时满足或未收敛；不应用任何修改。');
  ratios.forEach((v,i)=>ratios[i]*=targets[i].goal/values[i]);
 }
 const changes=[];
 function add(u,label,old,v,unit){if(Number.isFinite(old)&&Number.isFinite(v)&&Math.abs(old-v)>Math.max(1e-10,Math.abs(old)*1e-12))changes.push({uid:u.id,unit:u.name,label,old,v,measure:unit});}
 for(const u of out.p.units){const ox=initial.units.find(t=>t.id===u.id)?.mx,x=u.mx;if(!ox||!x)continue;
  if(x.reactionMode==='step'){
   for(const d of x.step?.doses||[]){const od=ox.step?.doses?.find(v=>v.id===d.id);if(!od)continue;
    add(u,(d.title||r0.S[d.sid]?.name)+' · 分步计量整股投料',+od.qty,+d.qty,'量');
    add(u,(d.title||r0.S[d.sid]?.name)+' · 综合过量系数',+od.k,+d.k,'系数');
   }
   continue;
  }
  const b=x.cols.find(c=>c.id===x.basis);add(u,(r0.S[b?.sid]?.name||'基准物质')+' · 投料基准量',ox.base,x.base,'量');
  x.rx.forEach((br,i)=>add(u,br.name+' · 选择性',ox.rx[i].S,br.S,'%'));
  x.cols.forEach((c,i)=>{const oc=ox.cols[i],f0=base.z.get(u.id)?.flows[c.id],f1=out.end.z.get(u.id)?.flows[c.id];if(f0&&f1&&f0.linked){add(u,(c.title||r0.S[c.sid]?.name)+' · 实际整股投料',f0.gross,f1.gross,'量');add(u,(c.title||r0.S[c.sid]?.name)+' · 过量系数',oc.excess,c.excess,'系数')}});
 }
 return {candidate:out.p,results:targets.map((t,i)=>({...t,actual:values[i]})),changes,balance:{input:out.end.r.totalIn,output:out.end.r.totalOut,diff:out.end.r.totalIn-out.end.r.totalOut}};
}
function multiPreview(){
 const src=P(),sig=JSON.stringify(src),f=annualFactor(src);
 for(const u of src.units){const k=src.id+'|'+u.id,d=selectionDrafts.get(k);if(d&&d.signature!==JSON.stringify(u.mx?.rx.map(r=>[r.id,r.S])))selectionDrafts.delete(k)}
 if([...selectionDrafts.keys()].some(k=>k.startsWith(src.id+'|')))return toast('请先完成或取消待提交的选择性编辑');
 try{
  if(!(f>0))throw Error('请先填写有效的年批数。');
  const result=multiTrial(src,multiRows().map(t=>({key:t.key,goal:+t.goal/f})));
  const t=wrap13(['目标产品','原产量 t/a','目标 t/a','目标÷原产量','正算结果 t/a','差值 t/a'],result.results.map(v=>row([h(v.label),fmt(v.v*f,4),fmt(v.goal*f,4),exact(v.goal/v.v),fmt(v.actual*f,4),fmt((v.actual-v.goal)*f,4)])).join(''));
  const ch=wrap13(['工序','对应填写项','原值','建议填写值','单位'],result.changes.map(v=>row([h(v.unit),h(v.label),exact(v.old),'<b>'+exact(v.v)+'</b>',v.measure==='量'?amount():v.measure])).join(''));
  dialog('联合折算 · 正向复算预览',t+ch+'<p>全装置投入 '+qv(result.balance.input)+' / 产出 '+qv(result.balance.output)+' / 差值 '+qv(result.balance.diff)+'。仅应用上表参数；其他配方与工序保持原样。</p>',()=>{if(JSON.stringify(P())!==sig)return fail('源数据已改变，请重新预览。');U.snap();U.P=result.candidate;redraw();toast('联合折算已应用，可撤销。')},'应用全部建议','bigdlg');
 }catch(e){dialog('联合折算 · 无法应用','<p class="bad">'+h(e.message)+'</p><p>原装置全部数据保持不变。</p>',null)}
}

