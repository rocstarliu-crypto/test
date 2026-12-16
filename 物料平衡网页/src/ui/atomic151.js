// D26 — explicitly initiated, selected-field-only review. No solver default changes.
const atomDefaults151=Object.freeze({H:1,C:12,O:16,N:14,Na:23,Cl:35.5});
function atomPlan151(list,weights=atomDefaults151){
 return list.map(s=>{
  const c=E.resolveSubstance(s),row={id:s.id,name:s.name,formula:s.comp,currentM:c.M,currentFractions:c.frac,manualM:s.M,manualFractions:s.elementFractions,source:copy(s)};
  if(c.mode!=='formula'||!Object.keys(c.atoms).length)return {...row,missing:['无可识别化学式']};
  const atoms=c.atoms,missing=Object.keys(atoms).filter(k=>!(Number.isFinite(+weights[k])&&+weights[k]>0));
  if(missing.length)return {...row,missing};
  const m=E.reactionMass(Object.entries(atoms).map(([k,n])=>[n,+weights[k]]),[]).mR;
  const fractions=Object.fromEntries(Object.entries(atoms).map(([k,n])=>[k,n*+weights[k]/m]));
  // Preserve explicitly entered zero for an element absent from the formula. Nonzero conflicting entries
  // are shown for review, and are replaced only if the entire fraction field is specifically selected.
  for(const k of Object.keys(c.frac))if(!(k in fractions))fractions[k]=0;
  return {...row,missing:[],suggestedM:m,suggestedFractions:fractions,fractionText:Object.entries(fractions).map(([k,v])=>k+' '+Number((v*100).toFixed(14)).toLocaleString('en-US',{useGrouping:false,maximumFractionDigits:14})).join(', ')}
 })
}
function atomApply151(list,selected,weights){
 const plan=atomPlan151(list,weights);
 for(const p of plan){const s=list.find(v=>v.id===p.id),a=selected[p.id];if(!a||p.missing.length)continue;if(a.mass)s.M=p.suggestedM;if(a.fractions)s.elementFractions=p.fractionText}
}
function atomPreview151(device,selected,weights){
 if(!device)return [];
 const next=copy(device);atomApply151(next.substances,selected,weights);
 const ref=p=>Object.fromEntries(p.substances.map(s=>[s.id,E.resolveSubstance(s)])),before=ref(device),after=ref(next),rows=[];
 for(const u of device.units)for(const r of u.mx?.rx||[]){
  if(!u.mx.cols.some((c,i)=>selected[c.sid]&&+r.nu[i]))continue;
  const a=window.EIACompute.stoich(u.mx.cols,r,before),b=window.EIACompute.stoich(u.mx.cols,r,after);
  rows.push({unit:u.name,reaction:r.name,before:a,after:b})
 }
 return rows
}
function atomDialog151(scope,weights={...atomDefaults151},selected={}){
 const list=scope==='library'?W.pool:P().substances,dev=scope==='device'?P():null,plan=atomPlan151(list,weights);
 const missing=[...new Set(plan.flatMap(p=>p.missing.filter(x=>x!=='无可识别化学式')))];
 const frac=f=>Object.entries(f||{}).map(([k,v])=>k+' '+fmt(v*100)+'%').join('，')||'未填写';
 const inputs=Object.entries({...weights,...Object.fromEntries(missing.map(k=>[k,weights[k]||'']))}).map(([k,v])=>'<label>'+h(k)+' <input type="number" name="aw_'+h(k)+'" min="0" step="any" value="'+h(v)+'" '+(Object.hasOwn(atomDefaults151,k)?'readonly':'')+'></label>').join('');
 const rows=plan.map(p=>row([h(p.name),h(p.formula||'—'),h(String(p.currentM||'未填写'))+(p.manualM!==''&&p.manualM!=null?'（已填）':''),p.missing.length?h('缺：'+p.missing.join('、')):h(String(p.suggestedM)),h(frac(p.currentFractions)),p.missing.length?'—':h(frac(p.suggestedFractions)),p.missing.length?'—':'<label><input type="checkbox" name="mass_'+h(p.id)+'" '+(selected[p.id]?.mass?'checked':'')+'>摩尔质量</label> <label><input type="checkbox" name="frac_'+h(p.id)+'" '+(selected[p.id]?.fractions?'checked':'')+'>元素占比</label>'])).join('');
 dialog('统一原子量核查 · '+(dev?dev.name:'公共物质库'),'<p class="hint">仅预览。H/C/O/N/Na/Cl 使用已核定原子量，其余由你填写；不自动覆盖已填值。只更新本页明确勾选的字段。</p><div class="line wrap">'+inputs+'</div><p>'+btn('atomRefresh151','按填写原子量刷新建议','','ghost',scope)+'</p><div class="scroll">'+wrap13(['物质','化学式','当前摩尔质量','建议摩尔质量','当前元素占比','建议元素占比','拟修改'],rows,'traceGrid14')+'</div>',f=>{
  const data=atomRead151(f),changed=Object.keys(data.selected);
  if(!changed.length)return fail('请至少勾选一个拟修改字段');
  const refreshed=atomPlan151(list,data.weights);if(refreshed.some(p=>data.selected[p.id]&&p.missing.length))return fail('勾选物质仍缺少原子量');
  const source=JSON.stringify(list),preview=atomPreview151(dev,data.selected,data.weights);
  const changes=refreshed.filter(p=>data.selected[p.id]).map(p=>row([h(p.name),data.selected[p.id].mass?h(String(p.currentM)+' → '+p.suggestedM):'保持',data.selected[p.id].fractions?h(frac(p.currentFractions)+' → '+frac(p.suggestedFractions)):'保持'])).join('');
  const reactions=preview.map(p=>row([h(p.unit),h(p.reaction),h(String(p.before.rawDiff)),h(String(p.after.rawDiff)),p.after.rule.allowed?'平衡':'不平衡（原规则阻断）'])).join('');
  dialog('核定前预览',wrap13(['物质','摩尔质量 g/mol','元素质量占比'],changes,'traceGrid14')+(dev?'<h3>受影响反应 · 原计量校核（不自动修正）</h3>'+wrap13(['工序','反应','原差值 g/mol','建议差值 g/mol','校核'],reactions||row(['—','无相关反应','—','—','—']),'traceGrid14'):'<p>公共库只影响以后导入，现有装置不变。</p>')+'<p class="hint">确认修改后，按当前原公式重新计算；真实差值不为零时仍按原规则阻断。</p>'+btn('atomBack151','返回调整','','ghost',scope),()=>{
   if(JSON.stringify(list)!==source)return fail('基础数据已变化，请重新核查');
   const candidate=copy(list);atomApply151(candidate,data.selected,data.weights);
   for(const s of candidate)if(data.selected[s.id]&&E.resolveSubstance(s).err.length)return fail(s.name+'：'+E.resolveSubstance(s).err.join('；'));
   if(dev)U.snap();atomApply151(list,data.selected,data.weights);if(dev)redraw();else commit();toast('仅已核定字段已更新')
  },'确认更新','bigdlg');atomBackState151={scope,...data};return false
 },'预览所选修改','bigdlg')
}
let atomBackState151=null;
function atomRead151(f){
 const weights={...atomDefaults151},selected={};
 for(const [k,v] of Object.entries(f))if(k.startsWith('aw_')&&v!==''&&+v>0)weights[k.slice(3)]=+v;else if(k.startsWith('mass_'))(selected[k.slice(5)]??={}).mass=true;else if(k.startsWith('frac_'))(selected[k.slice(5)]??={}).fractions=true;
 Object.assign(weights,atomDefaults151);return {weights,selected}
}
