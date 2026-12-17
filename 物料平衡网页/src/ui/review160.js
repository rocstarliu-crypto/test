// D27–D33: approved nine-point interaction, canonical inputs on mx, no draft calculation path.
const isStep160=u=>u?.mx?.reactionMode==='step';
const hasRx160=u=>isStep160(u)?!!u.mx.step?.steps.length:!!u.mx.rx.length;
const combined160=u=>enabled(u,2)||enabled(u,4);
const r160Btn=(k,l,a='',cl='ghost',ic='')=>btn('r160'+k,l,ic,cl,a);
const r160Table=(heads,rows,cls='')=>wrap13(heads,rows.map(a=>row(a)).join(''),'r160table '+cls);
const r160Bar=(l,b='')=>'<div class="line bar14"><h3>'+l+'</h3>'+b+'</div>';
const r160Box=(l,b)=>'<section class="r160box">'+r160Bar(l)+b+'</section>';
const r160Input=(p,v,type='number')=>'<input type="'+type+'" '+(type==='number'?'min="0" step="any" ':'')+'data-r160="'+h(p)+'" value="'+h(v??'')+'">';
const r160Select=(p,v,ls)=>'<select data-r160="'+h(p)+'">'+ls.map(([k,n])=>opt(k,n,v)).join('')+'</select>';
let unlink168=false,previewUnlink168=false;
let order160=[],feed160=null,stepIndex160=0,stepUnit160='',dose160=null,modeDraft166=null;
const selectedStep160=()=>M()?.step?.steps?.[stepIndex160];
function orderOpen160(){
 unlink168=false;previewUnlink168=false;order160=P().units.map(u=>({id:u.id,name:u.name,type:u.type,mods:[1,2,3,4].filter(i=>enabled(u,i)),hidden:[]}));orderShow160();
}
function orderShow160(){
 const rows=order160.map((u,i)=>[String(i+1).padStart(2,'0'),r160Input('ord|'+i+'|name',u.name,'text'),r160Select('ord|'+i+'|type',u.type,Object.entries(E.UNIT_TYPES).map(([k,v])=>[k,v.label])),[1,2,3,4].map(j=>'<label><input type="checkbox" data-r160="ord|'+i+'|m'+j+'" '+(u.mods.includes(j)?'checked':'')+'>'+['','反应矩阵','投料','反应','分配'][j]+'</label>').join(' '),'<div class="line">'+r160Btn('Move','↑',i+'|-1')+r160Btn('Move','↓',i+'|1')+r160Select('move|'+i,i,order160.map((u,j)=>[j,'移至 '+(j+1)]))+'</div>',r160Btn('Insert','后插入',i,'link')+r160Btn('Remove','删除',i,'link')]);
 dialog('生产单元设置','<div class="line orderbar168">'+r160Btn('Insert','首行插入',-1)+r160Btn('Insert','新增一行',order160.length-1)+r160Btn('UnlinkAll','一键解除全部关联','','ghost')+(unlink168?'<small>已暂存解除，应用后生效</small>'+r160Btn('UnlinkCancel','取消解除','','link'):'')+'</div><div class="orderscroll168">'+(previewUnlink168?'<p>仅解除本装置内部流股关联，取消或关闭均不修改原始数据。应用时统一提交。</p>'+r160Table(['来源工序 / 流股','当前去向','解除后去向'],linkList168(P()).map(q=>[h(q.from+' / '+q.name),h(q.to),h(q.after)]))+r160Btn('UnlinkConfirm','确认解除','','primary')+r160Btn('UnlinkCancel','取消','','ghost'):'')+r160Table(['序号','工序名称','名称参考','勾选显示模块','顺序','操作'],rows,'r160order')+'</div>',()=>{
  if(previewUnlink168)return fail('请先确认或取消解除关联');if(order160.some(u=>!u.name.trim()))return fail('请填写工序名称');
  const olds=P().units,oldIdx=new Map(olds.map((u,i)=>[u.id,i])),newIdx=new Map(order160.filter(u=>u.id).map((u,i)=>[u.id,order160.indexOf(u)]));
  if(!unlink168)for(const q of linkList168(P()))if(newIdx.has(q.uid)!==newIdx.has(q.target))return fail('工序仍存在流股关联：'+q.name+'，请先解除去向');
  // Retain physical connections by ID. Existing backward recycle is legal; do not silently reverse a forward connection.
  for(const s of (unlink168?[]:U.R.streams.filter(s=>s.dest.kind==='unit'))){const dest=olds[s.dest.idx]?.id;if(!dest)continue;if(!newIdx.has(s.uid)||!newIdx.has(dest)){if(newIdx.has(s.uid)||newIdx.has(dest))return fail('工序仍存在流股关联：'+s.name+'，请先解除去向');continue}if(oldIdx.get(s.uid)<oldIdx.get(dest)&&newIdx.get(s.uid)>newIdx.get(dest))return fail(s.name+' 会变为逆序来料，请先调整关联')}
  U.snap();if(unlink168)detach168(P());P().units=order160.map(d=>{
   const u=olds.find(o=>o.id===d.id)||makeUnit(d.type,d.name);u.name=d.name.trim();u.type=d.type;u.mx.modules=d.mods.slice();u.mx.hiddenModules=[];
   for(const o of u.mx.three||[])if(o.dest==='next'&&d.id){const target=olds[oldIdx.get(d.id)+1];o.dest=target?'unit:'+target.id:'cat:product'}
   return u
  });if(!P().units.some(u=>u.id===UI.unit))UI.unit=P().units[0]?.id;branch=0;redraw()
 },'应用','bigdlg orderDlg168')
}
function orderMove160(i,j){if(j<0||j>=order160.length||i===j)return;const a=order160.splice(i,1)[0];order160.splice(j,0,a);orderShow160()}
const canSource160=(u,s)=>!!s&&s.uid!==u.id&&sum(s.comp)>0&&s.dest.kind==='cat'&&['pending','wastegas','fugitive','reuse'].includes(s.dest.cat)&&(s.unitIdx<P().units.indexOf(u)||s.dest.cat==='reuse')&&!s.isLoss;
function sourceOpen160(){
 const u=V(),ls=U.R.streams.filter(s=>canSource160(u,s));
 dialog('选择上游来料','<label>来源工序 / 流股<select name="stream">'+opt('','请选择',null)+ls.map(s=>opt(s.key,s.unitName+' / '+s.name+' · '+fmt(sum(s.comp))+' '+amount(),null)).join('')+'</select></label><p class="muted">仅显示非零、未被其他工序接收、允许流转的流股；接收后本股不再计入原终端去向。</p>',f=>{
  const s=U.R.streams.find(s=>s.key===f.stream);if(!canSource160(u,s))return fail('请选择当前可引用的流股');const source=U.unit(s.uid);
  U.snap();if(s.isEmis){(source.mx.emisLinks??={})[s.key.slice((s.uid+':emis:').length)]=u.id}
  else{const o=source.mx.three.find(o=>o.id===s.oid);if(!o)return fail('来源流股不存在');o.linkOrigin=o.dest;o.dest='unit:'+u.id;}
  redraw()
 },'接入本工序')
}
function release160(key){
 const s=U.R.streams.find(s=>s.key===key),u=s&&U.unit(s.uid);if(!u)return;
 if(s.isEmis){const tail=key.slice((s.uid+':emis:').length);if(!u.mx.emisLinks?.[tail])return;U.snap();delete u.mx.emisLinks[tail];redraw()}
 else{const o=u.mx.three.find(o=>o.id===s.oid);if(!o?.linkOrigin)return;U.snap();o.dest=o.linkOrigin;delete o.linkOrigin;redraw()}
}
function releaseBtn160(s){const x=U.unit(s.uid)?.mx;return s.isEmis&&x?.emisLinks?.[s.key.slice((s.uid+':emis:').length)]||x?.three.find(o=>o.id===s.oid)?.linkOrigin?r160Btn('Release','解除',s.key,'link'):''}
function feedParts160(c){
 if(c.parts)return copy(c.parts);
 return c.mix?[{sid:c.sid,pct:c.purity,loss:c.lu==='kgt'?(c.loss||0)/10:c.loss||0},...(c.others||[]).map(e=>({sid:e.sid,pct:e.pct,loss:e.lu==='kgt'?(e.loss||0)/10:e.loss||0})),{sid:c.carry,pct:restPct(c),loss:c.carryLu==='kgt'?(c.carryLoss||0)/10:c.carryLoss||0}]:[{sid:c.sid,pct:100,loss:c.lu==='kgt'?(c.loss||0)/10:c.loss||0}];
}
function feedOpen160(id=''){
 const x=M(),c=x.cols.find(c=>c.id===id&&!c.product),old=(x.supp||[]).find(c=>c.id===id);
 if(!names().length)return loadPicker();
 if(c)return editCol160(c);
 const parts=old?feedParts160(old):[{sid:names()[0].id,pct:100,loss:0}];
 for(const p of parts)p.take=active(x,id,p.sid);
 feed160={id:old?.id||uid('f'),title:old?.title||'',qty:old?.qty??'',kind:parts.length>1?'mix':'pure',basis:'gross',parts};feedShow160()
}
const remainder160=f=>{if(f.kind==='mix')f.parts.at(-1).pct=100-f.parts.slice(0,-1).reduce((a,p)=>a+p.pct,0)};
const gross160=f=>f.basis==='pure'?Number(f.qty)/(f.parts[0].pct/100):Number(f.qty);
const water160=()=>names().find(s=>s.isWater)?.id||'';
function feedShow160(){
 const f=feed160;remainder160(f);const g=gross160(f);
 const rows=f.parts.map((p,i)=>[r160Select('part|'+i+'|sid',p.sid,[['','请选择'],...sopts().filter(([id])=>id===p.sid||!f.parts.some(z=>z.sid===id))]),f.kind==='pure'?'100':i===f.parts.length-1?'<b data-f166-rem>'+fmt(p.pct)+'%（自动）</b>':r160Input('part|'+i+'|pct',p.pct),'<span data-f166-mass="'+i+'">'+fmt(g*p.pct/100)+'</span>',f.native&&f.scope==='whole'&&i>0?'随整股':r160Input('part|'+i+'|loss',p.loss),'<span data-f166-net="'+i+'">'+fmt(g*p.pct/100*(1-(f.native&&f.scope==='whole'?f.parts[0].loss:p.loss)/100))+'</span>',hasRx160(V())&&rxUses(M(),p.sid)?'<label><input type="checkbox" data-r160="part|'+i+'|take" '+(p.take!==false?'checked':'')+'>参与</label>':'不参与 / 随料',f.kind==='mix'&&i>0&&i<f.parts.length-1?r160Btn('PartDel','删除',i,'link'):'—']);
 dialog('新增 / 编辑投料','<div class="form13"><label>名称'+r160Input('feed|title',f.title,'text')+'</label><label>形态'+r160Select('feed|kind',f.kind,[['pure','纯物质'],['mix','混合物']])+'</label><label>数量口径'+r160Select('feed|basis',f.basis,f.base&&f.kind==='mix'?[['pure','基准纯量']]:[['gross','整股投料量'],...(f.kind==='mix'?[['pure','首组分纯量']]:[])])+'</label><label>数量 '+amount()+r160Input('feed|qty',f.qty)+'</label>'+(f.native&&f.kind==='mix'?'<label>逸散范围'+r160Select('feed|scope',f.scope,[['active','分组分逸散'],['whole','整股同比']])+'</label>':'')+'</div>'+r160Table(['装置物质','质量占比 %','组分投料量','逸散 %','净入釜','反应关联','操作'],rows)+(f.kind==='mix'?r160Btn('PartAdd','添加组分','','ghost','plus'):'')+'<div class="math14" data-f166-total>整股 '+fmt(g)+' '+amount()+'；最后组分自动满减</div>',()=>{
  remainder160(f);const g=gross160(f);
  if(!f.title.trim()||f.qty===''||!Number.isFinite(g)||g<0||f.parts.some(p=>!p.sid||!Number.isFinite(p.pct)||p.pct<0||p.loss<0||p.loss>=100)||new Set(f.parts.map(p=>p.sid)).size!==f.parts.length)return fail('请核对名称、投料量、占比和逸散率');
  if(f.native)return applyNative166(f,g);
  U.snap();const x=M(),ls=x.supp??=[],i=ls.findIndex(c=>c.id===f.id),v={id:f.id,title:f.title.trim(),qty:g,sid:f.parts[0].sid,parts:f.parts.map(({sid,pct,loss})=>({sid,pct,loss})),cat:f.parts.length===1&&U.R.S[f.parts[0].sid]?.isWater?'water':'raw'};
  (x.exclude??={});for(const k of Object.keys(x.exclude))if(k.startsWith(f.id+'|'))delete x.exclude[k];for(const p of f.parts)if(p.take===false)x.exclude[f.id+'|'+p.sid]=true;
  if(i<0)ls.push(v);else ls[i]=v;redraw()
 },'保存投料','bigdlg')
}
function refreshFeed166(){const f=feed160;remainder160(f);const g=gross160(f);const set=(sel,v)=>{const e=pop.querySelector(sel);if(e)e.textContent=v};set('[data-f166-rem]',fmt(f.parts.at(-1).pct)+'%（自动）');set('[data-f166-total]','整股 '+fmt(g)+' '+amount()+'；最后组分自动满减');f.parts.forEach((p,i)=>{set('[data-f166-mass="'+i+'"]',fmt(g*p.pct/100));set('[data-f166-net="'+i+'"]',fmt(g*p.pct/100*(1-(f.native&&f.scope==='whole'?f.parts[0].loss:p.loss)/100)))})}
function editCol160(c){
 const x=M(),v=stats.get(V().id).flows[c.id],base=!isStep160(V())&&!x.independent&&x.rx.length&&c.id===x.basis;
 const parts=feedParts160(c);for(const p of parts)p.take=active(x,c.id,p.sid);
 feed160={id:c.id,native:true,title:c.title||sn(c.sid),qty:base?x.base:v.gross,kind:c.mix?'mix':'pure',basis:base&&c.mix?'pure':'gross',base:!!base,linked:!!v.linked,scope:c.scope||'active',parts};
 feed160.original=copy(feed160);feedShow160()
}
function applyNative166(f,g){
 const x=M(),c=x.cols.find(c=>c.id===f.id&&!c.product);if(!c)return fail('投料已不存在');
 const old=f.original,first=f.parts[0],last=f.parts.at(-1),mix=f.kind==='mix',oldSid=c.sid;
 if(first.sid!==oldSid&&x.cols.some(q=>q!==c&&q.sid===first.sid))return fail('反应矩阵已存在该物质；请在其独立投料中添加，避免重复矩阵列');
 if(f.base&&f.basis==='gross'&&mix)return fail('基准投料按首组分纯量填写');
 if(!(first.pct>0))return fail('首组分含量必须大于0');
 U.snap();
 c.title=f.title.trim();
 const changed=JSON.stringify(f.parts.map(({sid,pct,loss})=>({sid,pct,loss})))!==JSON.stringify(old.parts.map(({sid,pct,loss})=>({sid,pct,loss})))||f.kind!==old.kind;
 if(changed){
  const prev=new Map([[c.sid,{loss:c.loss,lu:c.lu}],...(c.others||[]).map(e=>[e.sid,e]),[c.carry,{loss:c.carryLoss,lu:c.carryLu}]]);
  const rateOf=p=>{const q=prev.get(p.sid);const lu=q?.lu||'pct';return {loss:lu==='kgt'?p.loss*10:p.loss,lu}};
  if(x.independent&&oldSid!==first.sid)for(const br of x.rx)if(br.key===oldSid)br.key=first.sid;
  c.sid=first.sid;c.mix=mix;c.purity=mix?first.pct:100;Object.assign(c,rateOf(first));
  c.others=mix?f.parts.slice(1,-1).map(p=>({sid:p.sid,pct:p.pct,...rateOf(p)})):[];
  c.carry=mix?last.sid:'';const q=mix?rateOf(last):{loss:0,lu:'pct'};c.carryLoss=q.loss;c.carryLu=q.lu;
 }
 if(f.scope!==old.scope)c.scope=f.scope;
 if(f.qty!==old.qty||f.basis!==old.basis){
  if(isStep160(V()))(x.step.raw??={})[c.id]=g;
  else if(f.base)x.base=Number(f.qty);
  else if(f.linked){c.actual=g;c.overridePure=false;c.feedAuthority='amount'}
  else c.qty=g;
 }
 (x.exclude??={});for(const k of Object.keys(x.exclude))if(k.startsWith(f.id+'|'))delete x.exclude[k];for(const p of f.parts)if(p.take===false)x.exclude[f.id+'|'+p.sid]=true;
 redraw()
}
const signature160=f=>Object.entries(f.comp).filter(([,q])=>q>0).sort(([a],[b])=>a.localeCompare(b)).map(([id,q])=>id+':'+(q/f.mass).toFixed(10)).join('|');
function duplicate160(u,list){
 const other=U.R.feedList.filter(f=>f.uid!==u.id&&f.mass>0),dup=list.filter(f=>f.mass>0&&other.some(g=>signature160(g)===signature160(f)));
 return dup.length?'<div class="r160dup">'+dup.map(f=>'<div>'+h(f.name)+' · 同组成投料：'+other.filter(g=>signature160(g)===signature160(f)).map(g=>h(g.unitName+' / '+g.name)).join('、')+' '+r160Btn('Merge',(P().mergeFeedGroups160||{})[signature160(f)]?'分别列示':'合并总表',f.id,'link')+'</div>').join('')+'</div>':''
}
function feedTable160(u,x,r){
 const list=U.R.feedList.filter(f=>f.uid===u.id),doseList=isStep160(u)?x.step?.doses||[]:[];
 return (list.length?r160Table(['物料名称','投料量','净入釜','操作'],list.map(f=>{const a=x.supp?.find(c=>c.id===f.id),d=doseList.find(d=>f.id===d.id||f.id.startsWith(d.id+'_'));return [ '<details><summary>'+h(f.name)+'</summary>'+r160Table(['组分','数量','参与'],entries(f.comp).map(([sid,q])=>[h(sn(sid)),tdInline(q,{type:'feed',uid:u.id,id:f.id,sid}),hasRx160(u)&&rxUses(x,sid)?participate(x,f.id,sid):'—']))+'</details>',tdInline(f.mass,{type:'feed',uid:u.id,id:f.id}),tdInline(sum(r.lines[f.id]||{}),{type:'feedNet160',uid:u.id,id:f.id}),d?r160Btn('Dose','编辑',d.id,'link'):r160Btn('Feed','编辑',f.id,'link')+(a?r160Btn('FeedDel','删除',f.id,'link'):'')]}),'r160feeds'):'')+duplicate160(u,list)
}
function stepMode160(mode){
 const x=M();if(mode==='step'){
  if(!x.step){const z=stats.get(V().id);x.step={raw:Object.fromEntries(x.cols.filter(c=>!c.product&&!c.noFeed).map(c=>[c.id,z.flows[c.id]?.gross||0])),steps:x.rx.map(r=>({id:uid('r'),name:r.name,basis:x.cols.find(c=>c.id===x.basis)?.sid||'',source:'stock',manual:'',X:'',re:Object.fromEntries(x.cols.filter((c,i)=>!c.product&&r.nu[i]>0).map(c=>[c.sid,r.nu[x.cols.indexOf(c)]])),pr:Object.fromEntries(x.cols.filter((c,i)=>c.product&&r.nu[i]>0).map(c=>[c.sid,r.nu[x.cols.indexOf(c)]])),hidden:false})),doses:[]}}
  x.reactionMode='step';stepIndex160=0;stepUnit160=V().id;
 }else x.reactionMode='normal';
 panel=0;redraw()
}
function modeBar160(u){
 const current=isStep160(u)?'step':'normal',chosen=modeDraft166?.id===u.id?modeDraft166.mode:current;
 return '<div class="line r160mode"><b>反应模式</b>'+[['normal','普通主副反应'],['step','分步计量反应']].map(([k,n])=>'<label><input type="radio" name="mode166" data-r160="mode166|'+k+'" '+(chosen===k?'checked':'')+'>'+n+'</label>').join('')+r160Btn('ModeApply','应用',chosen,chosen===current?'ghost':'btn primary')+'<small>当前：'+(current==='step'?'分步计量反应':'普通主副反应')+'</small></div>'
}
const stepRows161=['技术项目','物料名称','参与反应物质','原料形态','化学式','摩尔质量','摩尔系数 ν','计量质量 ν × M','反应比例','定量基准','过量系数','纯组分投料量','消耗 / 生成量'];
function stepMatrix160(u,x,r){
 if(stepUnit160!==u.id){stepUnit160=u.id;stepIndex160=0}const p=x.step,steps=p.steps;stepIndex160=Math.min(stepIndex160,Math.max(0,steps.length-1));const s=steps[stepIndex160],more=r160Btn('StepAdd','新增反应','','link','plus'),head='<div class="sectionhead"><h2>基础数据区</h2><span class="muted">反应物 / 生成物 / 分步计量反应</span><div class="line right">'+(s?r160Btn('StepCol','添加反应物','re','ghost','plus')+r160Btn('StepCol','添加生成物','pr','ghost','plus'):more)+'</div></div>';
 if(!s)return '<section class="paper matbox">'+head+'<div class="inside">请新增反应，并选择物质及基准。</div></section>';
 const l=r.rlog.find(q=>q.rid===s.id),plan=stats.get(u.id).stepPlan,meta=window.EIAStep.terms(s,U.R.S),C=[...Object.keys(s.re).map(sid=>({sid,product:false})),...Object.keys(s.pr).map(sid=>({sid,product:true}))],side=c=>c.product?'pr':'re',val=c=>s[side(c)][c.sid],inactive=i=>Number(val(C[i]))===0,prefix='step|'+s.id+'|';
 const hide=k=>s.hiddenRows?.includes(k),tick161=k=>'<label class="tick"><input type="checkbox" data-r160="stepTick|'+h(k)+'" '+(checkedRow(s,k)?'checked':'')+'>'+k+'</label>',tr=(name,f,hint='')=>hide(name)?'':sameRow(C,tick161(name),f,hint,'',inactive);
 const feeds=U.R.feedList.filter(f=>f.uid===u.id),ext=c=>feeds.some(f=>f.comp[c.sid]>0)||x.step.doses.some(d=>d.sid===c.sid);
 const editable=(c,j)=>{const o=C[j],k=side(c);return (j>0&&C[j-1].product===o.product?r160Btn('StepMoveCol','←',k+'|'+c.sid+'|-1','link'):'')+(j<C.length-1&&C[j+1].product===o.product?r160Btn('StepMoveCol','→',k+'|'+c.sid+'|1','link'):'')+r160Btn('StepDelCol','×',k+'|'+c.sid,'link')};
 const matrix='<div class="matrixwrap scroll same14"><table class="mx" style="min-width:'+widthMx(C)+'px">'+colGroup(C)+'<thead><tr><th class="label13">'+(hide('技术项目')?'':tick161('技术项目'))+'</th>'+C.map((c,j)=>(c.product&&!C[j-1]?.product?'<th class="divide">→</th>':'')+'<th class="'+(inactive(j)?'nuZero':c.product?'prod':'reac')+'">'+ABC(j)+' · '+(c.product?'生成':ext(c)?'投入':'带入')+editable(c,j)+'</th>').join('')+'<th class="verify">校核 / 说明</th></tr></thead><tbody>'+
 tr('物料名称',c=>r160Input(prefix+'label|'+side(c)+'~'+c.sid,s.labels?.[side(c)+'~'+c.sid]||sn(c.sid),'text'),'原料或物料名称')+
 tr('参与反应物质',c=>r160Select(prefix+'replace|'+side(c)+'~'+c.sid,c.sid,sopts().filter(([id])=>id===c.sid||!(id in s[side(c)]))),btn('pick','从库选料','bank','link'))+
 tr('原料形态',c=>c.product?'生成物':ext(c)?'本工序投料':'上游 / 伴随','混合物在投料区拆分')+
 tr('化学式',c=>r160Input('stepChem|'+c.sid+'|comp',sp(c.sid)?.comp||'','text'),'可填元素质量占比')+
 tr('摩尔质量',c=>'<span class="massedit">'+r160Input('stepChem|'+c.sid+'|M',U.R.S[c.sid]?.M||'')+r160Btn('StepDefaultM','↺',c.sid,'link')+'</span>','g/mol · ↺ 恢复默认')+
 tr('摩尔系数 ν',c=>r160Input(prefix+side(c)+'|'+c.sid,val(c)),'0 表示不参与（黑白列）')+
 tr('计量质量 ν × M',c=>fmt(val(c)*U.R.S[c.sid]?.M),'g/mol · 分侧合计')+
 tr('反应比例',c=>meta.b?fmt(val(c)*U.R.S[c.sid]?.M/(meta.b.nu*U.R.S[s.basis]?.M)):'—','质量比 · 基准为 1')+
 tr('定量基准',c=>c.product?'—':'<label class="basisRadio"><input type="radio" name="stepBasis" data-r160="'+prefix+'basis|'+h(c.sid)+'" '+(s.basis===c.sid?'checked':'')+'>'+(s.basis===c.sid?'已选基准':'选择')+'</label>','本步独立基准')+
 tr('过量系数',c=>{const d=x.step.doses.find(d=>d.sid===c.sid);return c.product||!d?'—':r160Input('stepK|'+d.id+'|'+s.id,d.stepK?.[s.id]??1)},'自动配料 · 单步系数')+
 tr('纯组分投料量',c=>c.product?'—':(c.sid===s.basis&&s.source==='manual'?r160Input(prefix+'manual',s.manual):ext(c)?'见投料区':'仅带入'),amount()+' · 不重复计入')+
 tr('消耗 / 生成量',c=>l?tdInline((c.product?l.made:l.used)[c.sid]||0,{type:'rx',uid:u.id,rid:s.id,field:c.product?'made':'used',sid:c.sid}):'—',amount())+'</tbody></table></div>';
 const eq=d=>Object.entries(d).filter(([,n])=>n>0).map(([id,n])=>(n===1?'':fmt(n))+h(sp(id)?.comp||sn(id))).join(' + ')||'…';
 const opts=[['stock','本步可用库存'],['generated','前序净生成量合计'],...steps.slice(0,stepIndex160).map(q=>[q.id,q.name+' 未消耗生成量']),['manual','手动核定基准量']];
 const q=l?l.nKeyIn*U.R.S[s.basis].M:plan?.rows.find(q=>q.id===s.id)?.base;
 return '<section id="area0" class="paper matbox">'+head+'<div class="reactionbar"><div class="rxns">'+steps.map((q,i)=>r160Btn('StepSelect',h(q.name),i,i===stepIndex160?'on':'')).join('')+more+'</div><div class="line conv"><label>基准来源 '+r160Select(prefix+'source',s.source,opts)+'</label><label>基准量 '+(s.source==='manual'?r160Input(prefix+'manual',s.manual):fmt(q))+' '+amount()+'</label><label>转化率 '+r160Input(prefix+'X',s.X)+'%</label>'+mini('r160StepRename','反应设置','edit')+mini('r160StepCopy','复制当前反应','copy')+mini('r160StepDelete','删除当前反应','trash')+'</div></div><div class="formula13"><div class="equation">'+eq(s.re)+' → '+eq(s.pr)+'</div><div class="line">'+note(!meta.bad.length?'计量已配平':meta.bad.join('；'),!meta.bad.length)+r160Btn('StepBalance','自动配平','','link')+'</div></div><div class="line collapse14">'+r160Btn('StepCollapse','一键隐藏')+r160Btn('StepExpand','恢复显示','','link')+'<small>勾选需要隐藏的行 · 计算和导出不变</small></div>'+matrix+'<div class="inside">'+r160Bar('本工序新增投料',r160Btn('Feed','新增投料','','ghost','plus'))+feedTable160(u,x,r)+autoDoses160(u,x)+(!r.faults.length?note('反应及库存校核通过'):boxErr(r.faults))+'</div></section>'
}
function autoDoses160(u,x){
 const d=x.step?.doses||[],p=stats.get(u.id).stepPlan;
 return r160Bar('自动配料',r160Btn('Dose','设置配料物质','','ghost','plus'))+(d.length?r160Table(['物料','理论纯量','有效带入','总体过量','实际整股量','投料方式','操作'],d.map(q=>{const v=p?.details[q.id];return [h(q.title),fmt(v?.need),fmt(v?.credit),fmt(q.k)+(v?.actualK!=null&&Math.abs(v.actualK-q.k)>1e-8?' <small>实际 '+fmt(v.actualK)+'</small>':''),fmt(v?.gross),q.timing==='split'?'分次':'一次',r160Btn('Dose','编辑',q.id,'link')+r160Btn('DoseDel','删除',q.id,'link')]})):'')
}
function doseOpen160(id=''){
 const x=M(),old=x.step.doses.find(q=>q.id===id);const sids=[...new Set(x.step.steps.flatMap(s=>Object.keys(s.re).filter(k=>s.re[k]>0)))];
 if(!old&&!sids.length)return toast('请先设置反应物及系数');
 dose160=old?copy(old):{id:uid('dose'),title:'',sid:sids[0],parts:[{sid:sids[0],pct:100,loss:0}],k:1,qty:0,authority:'coefficient',timing:'once',stepK:{},kind:'pure'};
 dose160.kind=dose160.parts.length>1?'mix':'pure';doseShow160()
}
function doseShow160(){
 const q=dose160;remainder160(q);const x=M();dialog('自动配料 · '+(q.title||'新物料'),'<div class="form13"><label>名称'+r160Input('dose|title',q.title,'text')+'</label><label>计量物质'+r160Select('dose|sid',q.sid,sopts())+'</label><label>形态'+r160Select('dose|kind',q.kind,[['pure','纯物质'],['mix','混合物']])+'</label><label>总体过量'+r160Input('dose|k',q.k)+'</label><label>核定整股量 '+amount()+r160Input('dose|qty',q.qty)+'</label><label>采用口径'+r160Select('dose|authority',q.authority,[['coefficient','按过量系数自动'],['amount','手动核定整股量']])+'</label><label>投料方式'+r160Select('dose|timing',q.timing,[['once','本工序一次投料'],['split','本工序分步投料']])+'</label></div>'+r160Table(['物质','含量 %','逸散率 %','操作'],q.parts.map((p,i)=>[i===0?h(sn(p.sid)):r160Select('dpart|'+i+'|sid',p.sid,[['','请选择'],...sopts().filter(([id])=>id===p.sid||!q.parts.some(z=>z.sid===id))]),q.kind==='pure'?'100':i===q.parts.length-1?fmt(p.pct)+'%（自动）':r160Input('dpart|'+i+'|pct',p.pct),r160Input('dpart|'+i+'|loss',p.loss),q.kind==='mix'&&i>0&&i<q.parts.length-1?r160Btn('DPartDel','删除',i,'link'):'—']))+(q.kind==='mix'?r160Btn('DPartAdd','添加组分','','ghost','plus'):'')+r160Table(['反应','单步过量系数'],x.step.steps.filter(s=>s.re[q.sid]>0).map(s=>[h(s.name),r160Input('dstep|'+s.id,q.stepK[s.id]??1)]))+'<p class="muted">系数修改与核定量以最后一次编辑为准；分次投料仅在本工序不同反应步投入，跨工序通过实际来料流股接续。</p>',()=>{
 if(!q.title.trim()||q.parts.some(p=>!p.sid||p.pct<0||p.loss<0||p.loss>=100)||!Number.isFinite(+q.k)||+q.k<0||q.k===''||q.authority==='amount'&&(q.qty===''||+q.qty<0)||x.step.doses.some(d=>d.id!==q.id&&d.sid===q.sid))return fail('请核对名称、组成、计量物质和过量系数');
 U.snap();const i=x.step.doses.findIndex(d=>d.id===q.id);const {kind,...d}=copy(q);if(i<0)x.step.doses.push(d);else x.step.doses[i]=d;redraw()
 },'应用配料','bigdlg')
}
function stepReaction160(u,x,r){return reactionTable168(u,x,r)}
function b1Create160(){const x=M();dialog('新增分配前扣除项',nameField('','流股名称')+'<label>物质<select name="sid">'+sopts().map(([id,n])=>opt(id,n,null)).join('')+'</select></label><label>系数<input name="pct" required type="number" min="0" step="any"></label><label>单位<select name="lu"><option value="pct">%</option><option value="kgt">kg/t</option></select></label><label>去向<select name="dest">'+E.CATS.map(([k,n])=>opt(k,n,null)).join('')+'</select></label>',f=>{if(!canName('',f.label)||!Number.isFinite(+f.pct)||+f.pct<0||+f.pct>(f.lu==='kgt'?1000:100))return fail('请核查系数');U.snap();const id=uid('g');(x.groups??=[]).push({id,name:f.label,kind:'其他损耗',dest:f.dest});x.post.push({group:id,sid:f.sid,rate:+f.pct,lu:f.lu,id:uid('e')});redraw()},'保存扣除项')}
function b1Panel160(u,x,r){
 return [{id:'',name:x.postName,dest:x.destPost},...(x.groups||[])].map((g,j)=>{const seq=x.post.map((e,i)=>({e,i})).filter(({e})=>(e.group||'')===g.id);if(!seq.length)return '';const k=j?'group.'+(j-1)+'.':'',st=U.R.streams.find(s=>s.uid===u.id&&s.isEmis&&s.key.endsWith('|'+(g.id||'post')+'|post'));return '<div class="r160deduct">'+field(j?k+'name':'postName',g.name,'扣除流股名称',false)+sel(j?k+'dest':'destPost',g.dest,E.CATS,'去向')+(st?.dest.kind==='unit'?'<small>实际转入 '+h(outLabel(st))+'</small>':'')+r160Table(['组分','系数','扣除量'],seq.map(({e,i})=>[sel('p.'+i+'.sid',e.sid,sopts(),'组分'),rateField('p.'+i+'.',e,'post','扣除系数'),fmt(r.emisRows[e.id]||0)+mini('delPost','删除系数','trash',i)]))+btn('addPost','添加组分','plus','link',g.id)+(j?mini('removeGroup','删除扣除项','trash',g.id):'')+'</div>'}).join('')+r160Btn('B1','新增扣除项','','ghost','plus')
}
function phaseCards160(u,r,cards){return '<div class="r160phases">'+[['g','气相'],['s','固相'],['l','液相']].map(([phase,n])=>{const ix=u.outlets.map((o,i)=>o.phase===phase?i:-1).filter(i=>i>=0),m=ix.reduce((a,i)=>a+sum(r.outs[i]),0);return '<section class="r160phase"><div class="line"><b>'+n+'</b><b class="right">'+fmt(m)+' '+amount()+'</b></div>'+ix.map(i=>'<details open><summary>'+h(u.outlets[i].name)+' · '+fmt(sum(r.outs[i]))+'</summary>'+cards[i]+'</details>').join('')+'</section>'}).join('')+'</div>'}
function combinedPage160(u,x,z,r){
 const f=feedUI(u,x,z,r,true),d=outputUI(u,x,r,true),total=sum(r.pre),showFeed=enabled(u,2),showDist=enabled(u,4);
 const incoming=r.arrivals.filter(a=>sum(a.comp)!==0).map(a=>{const s=U.R.streams.find(s=>s.key===a.key);return [h((s?.unitName||'')+' / '+(s?.name||a.key)),tdInline(sum(a.comp),{type:'arrival',uid:u.id,key:a.key}),s?releaseBtn160(s):'']});
 const left=r160Bar('上游已转入')+(incoming.length?r160Table(['来源工序 / 流股','数量','操作'],incoming):'')+r160Bar('其他上游来料',r160Btn('Source','选择来源','','ghost','plus'))+r160Bar('本工序新增投料',r160Btn('Feed','新增投料','','ghost','plus'))+feedTable160(u,x,r)+fold('source160','完整投料明细及全部逸散系数',f.stream+f.newfeed+f.pre);
 const inv=r160Table(['组分名称','数量 '+amount(),'占比 %'],Object.entries(r.pre||{}).filter(([,v])=>v!==0).map(([id,v])=>[h(sn(id)),tdInline(v,{type:'unit',uid:u.id,field:'pre',sid:id}),fmt(total?v/total*100:0)]).concat([['<b>合计</b>',fmt(total),total?'100':'0']]));
 const pending=typeof d==='string'?field('pendingName',pending146(u,r).name,'本工序待分配整股物料名称',false):d.pending;
 return '<section id="area1" class="paper stage"><div class="sectionhead"><h2>本工序</h2></div><div class="inside"><div class="r160top">'+r160Box('来料及新增投料',showFeed?left:'<small>投料模块已隐藏</small>')+r160Box('釜内物料及数量',inv)+r160Box('待分配 / 扣除项',showDist?pending+b1Panel160(u,x,r):'<small>分配模块已隐藏</small>')+'</div>'+(showDist?(typeof d==='string'?d:'<div id="area3" class="r160bottom layout168">'+r160Box('气固液分配',d.editor)+r160Box('分配结果 / 流股去向',d.cards)+'</div>'):'')+(showFeed?f.micro+f.balance:'')+(showDist&&typeof d!=='string'?d.balance:'')+'</div></section>'
}
function action160(k,a){const u=V(),x=M();
 switch(k){
 case 'Order':return orderOpen160();
 case 'UnlinkAll':previewUnlink168=true;return orderShow160();
 case 'UnlinkConfirm':unlink168=true;previewUnlink168=false;return orderShow160();
 case 'UnlinkCancel':unlink168=false;previewUnlink168=false;return orderShow160();
 case 'Insert':order160.splice(+a+1,0,{id:'',name:'',type:'ratio',mods:[2,4],hidden:[]});return orderShow160();
 case 'Remove':order160.splice(+a,1);return orderShow160();
 case 'Move':{const [i,j]=a.split('|').map(Number);return orderMove160(i,i+j)}
 case 'Source':return sourceOpen160();
 case 'Release':return release160(a);
 case 'Feed':return feedOpen160(a);
 case 'FeedDel':return confirm13('删除投料','只删除本次独立投料。',()=>{U.snap();x.supp=x.supp.filter(q=>q.id!==a);for(const k of Object.keys(x.exclude||{}))if(k.startsWith(a+'|'))delete x.exclude[k];redraw()});
 case 'Merge':{const f=U.R.feedList.find(f=>f.id===a&&f.uid===u.id);if(!f)return;U.snap();const key=signature160(f);const m=P().mergeFeedGroups160??={};m[key]=!m[key];return redraw()}
 case 'PartAdd':case 'DPartAdd':{const f=k==='PartAdd'?feed160:dose160,p=names().find(q=>!f.parts.some(v=>v.sid===q.id));if(!p)return toast('无更多物质');f.parts.splice(f.parts.length-1,0,{sid:p.id,pct:0,loss:0,take:true});return k==='PartAdd'?feedShow160():doseShow160()}
 case 'PartDel':case 'DPartDel':{const f=k==='PartDel'?feed160:dose160;f.parts.splice(+a,1);return k==='PartDel'?feedShow160():doseShow160()}
 case 'Mode':case 'ModeApply':if(isStep160(u)===(a==='step'))return;modeDraft166=null;U.snap();return stepMode160(a)
 case 'StepSelect':stepIndex160=+a;return render()
 case 'StepAdd':U.snap();x.step.steps.push({id:uid('r'),name:'反应 '+(x.step.steps.length+1),basis:'',source:'stock',manual:'',X:'',re:{},pr:{}});stepIndex160=x.step.steps.length-1;return redraw()
 case 'StepRename':return dialog('编辑反应名称',nameField(selectedStep160().name),f=>{U.snap();selectedStep160().name=f.label;redraw()},'保存')
 case 'CopyRx':{const r=x.rx[branch];if(!r)return toast('请先添加反应');return dialog('复制当前反应',nameField(r.name+'（副本）','反应名称')+'<label>新反应选择性 %<input name="S" type="number" min="0" max="100" step="any" value="0"></label>',f=>{const v=Number(f.S);if(!(v>=0&&v<=x.rx[0].S))return fail('选择性超过主反应可分配量');const c=copy(r);c.id=uid('r');c.name=f.label;c.S=v;x.rx[0].S-=v;x.rx.push(c);branch=x.rx.length-1;redraw()},'复制')}
 case 'MoveCol':{const [i,d]=a.split('|').map(Number),j=i+d;if(!x.cols[i]||!x.cols[j]||x.cols[i].product!==x.cols[j].product)return;const t=x.cols[i];x.cols[i]=x.cols[j];x.cols[j]=t;for(const r of x.rx){[r.nu[i],r.nu[j]]=[r.nu[j],r.nu[i]];delete r.order}return redraw()}
 case 'StepCopy':{const p=x.step,c=copy(selectedStep160());c.id=uid('r');c.name+='（副本）';p.steps.splice(stepIndex160+1,0,c);for(const d of p.doses)if(d.stepK&&Object.hasOwn(d.stepK,p.steps[stepIndex160].id))d.stepK[c.id]=d.stepK[p.steps[stepIndex160].id];stepIndex160++;return redraw()}
 case 'StepMoveCol':{const [k,id,d]=a.split('|'),s=selectedStep160(),ls=Object.entries(s[k]),i=ls.findIndex(([sid])=>sid===id),j=i+Number(d);if(i<0||j<0||j>=ls.length)return;[ls[i],ls[j]]=[ls[j],ls[i]];s[k]=Object.fromEntries(ls);return redraw()}
 case 'StepCollapse':{const s=selectedStep160();s.hiddenRows=stepRows161.filter(k=>checkedRow(s,k));return commit()}
 case 'StepExpand':selectedStep160().hiddenRows=[];return commit()
 case 'StepDefaultM':{const q=sp(a);q.M=mDefault(q);return redraw()}
 case 'StepBalance':{const s=selectedStep160(),R=Object.keys(s.re).filter(k=>s.re[k]>0),P=Object.keys(s.pr).filter(k=>s.pr[k]>0),b=E.balanceReaction({reactants:R.map(sid=>({sid})),products:P.map(sid=>({sid}))},U.R.S);if(!b.ok)return toast(b.msg);R.forEach((k,i)=>s.re[k]=b.coefR[i]);P.forEach((k,i)=>s.pr[k]=b.coefP[i]);return redraw()}
 case 'StepDelete':{const s=selectedStep160();if(x.step.steps.some(q=>q.source===s.id))return toast('后序引用本步，请先调整基准来源');return confirm13('删除反应','删除本步会重新计算其余步骤。',()=>{U.snap();x.step.steps.splice(stepIndex160,1);stepIndex160=Math.max(0,stepIndex160-1);redraw()})}
 case 'StepCol':return dialog(a==='re'?'添加反应物':'添加生成物','<label>装置物质<select name="sid">'+sopts().filter(([id])=>!(id in selectedStep160()[a])).map(([id,n])=>opt(id,n,null)).join('')+'</select></label>',f=>{if(!f.sid)return fail('请选择物质');U.snap();selectedStep160()[a][f.sid]=0;redraw()},'添加')
 case 'StepDelCol':{const [side,sid]=a.split('|'),s=selectedStep160();U.snap();delete s[side][sid];if(side==='re'&&s.basis===sid)s.basis='';return redraw()}
 case 'Dose':return doseOpen160(a);
 case 'DoseDel':return confirm13('删除自动配料','取消该计量物质的自动补投。',()=>{U.snap();x.step.doses=x.step.doses.filter(d=>d.id!==a);redraw()})
 case 'B1':return b1Create160()
 }
}
function change160(t){const [k,a,b,c]=t.dataset.r160.split('|'),v=t.value;
 if(k==='mode166'){modeDraft166={id:V().id,mode:a};return render()}
 if(k==='ord'){const u=order160[+a];if(['m1','m3'].includes(b)){for(const j of [1,3])u.mods=t.checked?[...new Set([...u.mods,j])]:u.mods.filter(m=>m!==j);return orderShow160()}if(b==='name')u.name=v;else if(b==='type'){u.type=v;if(!u.name.trim()){u.name=E.UNIT_TYPES[v]?.label||'';orderShow160()}}else{const j=+b.slice(1),list=b[0]==='h'?'hidden':'mods';u[list]=t.checked?[...new Set([...u[list],j])]:u[list].filter(m=>m!==j)}return}
 if(k==='move')return orderMove160(+a,+v);
 if(k==='feed'||k==='dose'){const f=k==='feed'?feed160:dose160,show=k==='feed'?feedShow160:doseShow160;if(a==='title'){f.title=v;return}if(k==='feed'&&a==='qty'){f.qty=v===''?'':+v;return refreshFeed166()}if(a==='kind'){f.kind=v;if(v==='pure'){f.parts=[{...f.parts[0],pct:100}];if(k==='feed')f.basis='gross'}else if(f.parts.length===1){const w=water160();f.parts.push({sid:w&&w!==f.parts[0].sid?w:(names().find(q=>q.id!==f.parts[0].sid)?.id||''),pct:0,loss:0,take:true});if(k==='feed'&&f.base)f.basis='pure'}}else if(a==='basis'){const g=gross160(f);f.basis=v;f.qty=v==='pure'?g*f.parts[0].pct/100:g}else if(a==='sid'){f.sid=v;f.parts[0].sid=v;}else{f[a]=['qty','k'].includes(a)?v===''?'':+v:v;if(k==='dose'&&a==='qty')f.authority='amount';if(k==='dose'&&a==='k')f.authority='coefficient'}return show()}
 if(k==='part'||k==='dpart'){const f=k==='part'?feed160:dose160;f.parts[+a][b]=b==='sid'?v:b==='take'?t.checked:+v;if(k==='part'&&b!=='sid')return refreshFeed166();return k==='part'?feedShow160():doseShow160()}
 if(k==='dstep'){dose160.stepK[a]=+v;dose160.authority='coefficient';return doseShow160()}
 if(k==='stepRaw'){(M().step.raw??={})[a]=v===''?'':+v;return redraw()}
 if(k==='stepTick'){const s=selectedStep160();(s.checks??={})[a]=t.checked;return commit()}
 if(k==='stepChem'){const q=sp(a);if(!q)return;q[b]=b==='M'?(v===''?'':+v):v;return redraw()}
 if(k==='stepK'){const d=M().step.doses.find(q=>q.id===a);(d.stepK??={})[b]=v===''?'':+v;d.authority='coefficient';return redraw()}
 if(k==='step'){const s=M().step.steps.find(q=>q.id===a);if(!s)return;U.snap();if(b==='basis')s.basis=c;else if(b==='label'){(s.labels??={})[c]=v;}else if(b==='replace'){const [side,id]=c.split('~');if(v in s[side]&&v!==id)return toast('本侧已经有该物质');s[side]=Object.fromEntries(Object.entries(s[side]).map(([k,n])=>[k===id?v:k,n]));if(side==='re'&&s.basis===id)s.basis=v;}else if(b==='re'||b==='pr')s[b][c]=+v;else if(b==='source')s.source=v;else s[b]=v===''?'':+v;return redraw()}
}

function linkList168(p){
 const out=[],units=p.units||[],by=id=>units.find(u=>u.id===id)?.name||id;
 units.forEach((u,i)=>{for(const o of u.mx?.three||[]){const target=o.dest==='next'?units[i+1]?.id:o.dest?.startsWith('unit:')?o.dest.slice(5):null;if(target){const origin=o.linkOrigin?.startsWith('cat:')?o.linkOrigin:'cat:pending';out.push({from:u.name,name:o.name,to:by(target),after:E.CAT_LABEL[origin.slice(4)]||'待流转',uid:u.id,oid:o.id,origin,target})}}
 for(const [tail,target] of Object.entries(u.mx?.emisLinks||{})){const st=U.R.streams.find(s=>s.key===u.id+':emis:'+tail);out.push({from:u.name,name:st?.name||tail,to:by(target),after:'原废气／扣除项去向',uid:u.id,tail,target})}
 });return out
}
function detach168(p){
 const links=linkList168(p),refs=new Set();
 for(const q of links){const u=p.units.find(z=>z.id===q.uid),x=u.mx;
  if(q.oid){const o=x.three.find(v=>v.id===q.oid);o.dest=q.origin;delete o.linkOrigin;refs.add(u.id+':'+o.id)}
  else{delete x.emisLinks[q.tail];refs.add(u.id+':emis:'+q.tail)}
 }
 // Detached source coefficients must no longer reference nonexistent arrivals; keep original entries for audit.
 for(const u of p.units){const x=u.mx,match=k=>[...refs].some(v=>k===v||k.startsWith(v+'|')||k.startsWith(v+':'));const audit={};
 for(const n of ['arrivalGas','exclude'])if(x[n])for(const k of Object.keys(x[n]))if(match(k)){(audit[n]??={})[k]=x[n][k];delete x[n][k]}
 if(x.sourceGas){const removed=x.sourceGas.filter(v=>match(v.bf||''));if(removed.length){audit.sourceGas=removed;x.sourceGas=x.sourceGas.filter(v=>!match(v.bf||''))}}
 if(Object.keys(audit).length)(x.detachedSources168??=[]).push(audit);
 }
}
