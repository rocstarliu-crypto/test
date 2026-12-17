// V1.4.7: named in-unit intermediate and read-only stage balance models.
// The forward solver is unchanged; these objects are never added to R.streams.
const localExpand146=new Map();
const localStateKey146=(u,stage,side)=>P().id+'|'+u.id+'|'+stage+'|'+side;
const localExpanded146=(u,stage,side)=>!!localExpand146.get(localStateKey146(u,stage,side));
const localUnit146=()=>UI.localUnit146==='batch'?'batch':'year';
const localUnitLabel146=()=>localUnit146()==='batch'?'t/批次':'t/a';
const tonnes146=(v,unit)=>unit==='batch'?U.toB(v)/(U.unitL()==='kg'?1000:1):U.toA(v);
function pending146(u,r){
 const name=String(u.mx?.pendingName||'').trim()||u.name+'待分配物料';
 return {key:u.id+':stage:pending',name,comp:r.cur,scope:'internal-stage'};
}
function named146(name,comp,key='',detail=''){return {name,comp:comp||{},key,detail}}
function amount146(a){return sum(a.comp)}
function externalIn146(u,r){
 const p=U.P.units.indexOf(u);
 const incoming=r.arrivals.filter(a=>sum(a.comp)>1e-12).map(a=>{
  const s=U.R.streams.find(v=>v.key===a.key);
  return named146(s?.name||a.key,a.comp,a.key,(s?.unitName||'')+' · '+(s?.unitIdx>=p?'循环回用':'上游转入'));
 });
 return [...incoming,...U.R.feedList.filter(f=>f.uid===u.id).map(f=>named146(f.name,f.comp,f.id,'新增投料'))];
}
function gases146(u,r,when){
 // E.solve's emission key terminates with |pre or |post. Never infer the stage from the name or destination.
 return (r.emis||[]).filter(e=>e.key.endsWith('|'+when)).map(e=>named146(e.name,e.comp,e.key,(U.R.streams.find(s=>s.key===e.key)?.dest.kind==='unit'?outLabel(U.R.streams.find(s=>s.key===e.key)):E.CAT_LABEL[e.dest])||''));
}
function actualOut146(u){
 return U.R.streams.filter(s=>s.uid===u.id&&sum(s.comp)>1e-12).map(s=>named146(s.name,s.comp,s.key,outLabel(s)));
}
function stage146(u,r){
 const pending=pending146(u,r),preGas=gases146(u,r,'pre'),postGas=gases146(u,r,'post');
 const loss=sum(r.loss)>1e-12?[named146('其他损耗 / 逸散',r.loss,u.id+':loss',E.CAT_LABEL[u.lossDest])]:[];
 const source=named146(hasRx160(u)?'反应后釜内物料':'入釜物料',r.postSource,u.id+':stage:source');
 const pri=U.R.streams.filter(s=>s.uid===u.id&&!s.isEmis&&!s.isLoss);
 const phases=[['g','气相'],['l','液相'],['s','固相']].flatMap(([p,name])=>{
  const found=pri.filter(s=>(s.phase||'l')===p&&sum(s.comp)>1e-12);
  return found.length?found.map(s=>named146(name+' · '+s.name,s.comp,s.key,outLabel(s))):[named146(name+'（无出料）',{},u.id+':stage:empty:'+p)];
 });
 const fIn=externalIn146(u,r),fOut=[named146(u.name+'入釜物料',r.pre,u.id+':stage:inlet'),...(preGas.length?preGas:[named146(u.mx.preName||'投料废气',{},u.id+':stage:prezero')])];
 const first={code:'deduct',title:'第一次平衡：分配前扣除',L:[source],R:[...(postGas.length?postGas:[named146(u.mx.postName||'B1 分配前扣除',{},u.id+':stage:postzero')]),...loss,pending]};
 const second={code:'split',title:'第二次平衡：气固液分配',L:[pending],R:phases};
 return {pending,feed:{code:'feed',title:'投料小计',L:fIn,R:fOut},first,second,unit:{code:'unit',title:'工序小计',L:fIn,R:actualOut146(u)}};
}
function localCell146(v,mode,ref){const q=tonnes146(v,mode);return {t:fmt(q,4),raw:q,...(ref?{ref,unit:mode==='batch'?'localBatch':'year'}:{})}}
function localSide146(list,expand,mode,exportMode,u){
 const rows=[],nums=(v,ref)=>exportMode?[localCell146(v,'batch'),localCell146(v,'year')]:[localCell146(v,mode,ref)];
 for(const it of list){
  const caption=it.name+(it.detail?' · '+it.detail:'');
  const ref=tdStageRef(u,it);rows.push([caption,'-',...nums(amount146(it),ref)]);
  if(expand)for(const [sid,q] of entries(it.comp))rows.push(['-',sn(sid),...nums(q,{...ref,sid})]);
 }
 return rows;
}
function localBalance146(u,balances,{mode=localUnit146(),forceExpand=false,exportMode=false}={}){
 const sides=balances.map(b=>{
  const L=localSide146(b.L,forceExpand||localExpanded146(u,b.code,'in'),mode,exportMode,u),Rr=localSide146(b.R,forceExpand||localExpanded146(u,b.code,'out'),mode,exportMode,u);
  const ti=b.L.reduce((a,v)=>a+amount146(v),0),to=b.R.reduce((a,v)=>a+amount146(v),0),diff=ti-to;
  const tol=Math.max(1e-10,64*Number.EPSILON*Math.max(Math.abs(ti),Math.abs(to)));
  return {b,L,Rr,ti,to,diff,ok:Math.abs(diff)<=tol};
 });
 const n=Math.max(0,...sides.map(s=>Math.max(s.L.length,s.Rr.length))),sideCols=exportMode?4:3,partCols=sideCols*2,pad=Array(sideCols).fill('-');
 const rows=Array.from({length:n},(_,i)=>sides.flatMap(s=>[...(s.L[i]||pad),...(s.Rr[i]||pad)]));
 const label=mode==='batch'?'t/批次':'t/a',id='local146_'+u.id+'_'+balances.map(b=>b.code).join('_'),nums=(v,ref)=>exportMode?[localCell146(v,'batch'),localCell146(v,'year')]:[localCell146(v,mode,ref)];
 const checkText=s=>{const v=m=>s.ok?'0':fmt(tonnes146(s.diff,m),4);return (s.ok?'平衡':'不平衡')+' · 差值 '+(exportMode?v('batch')+' t/批次；'+v('year')+' t/a':v(mode)+' '+label)};
 const head=exportMode?[{t:'投入名称',span:2},'t/批次','t/a',{t:'产出名称',span:2},'t/批次','t/a']:['投入物料','组分',label,'产出物料','组分',label];
 const model={id,sheet:u.name+'-'+balances.map(b=>b.code).join('-'),file:u.name+'-'+(balances.length===2?'分配阶段平衡':balances[0].title),local146:true,exportMode,header:[balances.map(b=>({t:b.title,span:partCols})),balances.flatMap(()=>head)],rows,foot:[sides.flatMap(s=>['合计','-',...nums(s.ti,{type:'sum',items:s.b.L.map(it=>tdStageRef(u,it))}),'合计','-',...nums(s.to,{type:'sum',items:s.b.R.map(it=>tdStageRef(u,it))})]),sides.map(s=>({t:checkText(s),span:partCols}))],checks:sides.map(({ti,to,diff,ok})=>({ti,to,diff,ok}))};
 // The view remains compact. Copies and local Excel always use the same
 // eight-column, dual-unit template, with each balance on its own set of rows.
 if(!exportMode)model.exportParts=balances.map(b=>localBalance146(u,[b],{mode,forceExpand,exportMode:true}));
 return model;
}
function localSheet146(m){
 const merges=[],parts=m.exportParts||[m],rows=[];
 for(const part of parts){
  if(rows.length)rows.push([]);
  for(const r of [...part.header,...part.rows,...(part.foot||[])]){
   const a=[],ri=rows.length;
   for(const c of r){const o=typeof c==='object'&&c!==null?c:{t:c},col=a.length;a.push(Number.isFinite(o.raw)?o.raw:o.t);if(o.span>1){merges.push({s:{r:ri,c:col},e:{r:ri,c:col+o.span-1}});a.push(...Array(o.span-1).fill(null))}}
   rows.push(a);
  }
 }
 const ws=XLSX.utils.aoa_to_sheet(rows);ws['!merges']=merges;ws['!cols']=[24,18,14,14,24,18,14,14].map(wch=>({wch}));
 for(const cell of Object.values(ws))if(cell&&cell.t==='n')cell.z=cell.v>0&&cell.v<.0001?'"<0.0001"':cell.v<0&&cell.v>-.0001?'"-<0.0001"':'0.####';
 return ws;
}
function localTools146(u,balances,m){
 const checks=balances.map(b=>'<span class="local146-ckgroup">'+(balances.length>1?'<b>'+h(b.code==='deduct'?'第一次':'第二次')+'</b>':'')+[['in','投入展开到组分'],['out','产出展开到组分']].map(([side,l])=>'<label class="chkl sm"><input type="checkbox" data-lb="'+h(localStateKey146(u,b.code,side))+'" '+(localExpanded146(u,b.code,side)?'checked':'')+'> '+l+'</label>').join('')+'</span>').join('');
 const tools='<div class="local146-tools"><div class="local146-units" role="group" aria-label="本模块小计显示单位">'+[['year','t/a'],['batch','t/批次']].map(([k,l])=>'<button type="button" data-do="localUnit146" data-a="'+k+'" aria-pressed="'+(localUnit146()===k)+'" class="btn '+(localUnit146()===k?'primary':'ghost')+'">'+l+'</button>').join('')+'</div><button type="button" class="btn ghost" data-act="copyTable" data-m="'+h(m.id)+'" title="按双单位八列表格复制，粘贴到 Word">复制表格</button><button type="button" class="btn ghost" data-act="xlsxTable" data-m="'+h(m.id)+'">导出 Excel</button></div>';
 return '<div class="local146-toolbar"><div class="local146-checks">'+checks+'</div>'+tools+'</div>';
}
function localUI146(u,balances,title,extra=''){
 const m=localBalance146(u,balances);U.v3.MODELS[m.id]=m;
 return '<section class="local146 '+(balances.length===2?'wide146':'single146')+'"><div class="local146-top"><h3>'+h(title)+'</h3>'+extra+'</div>'+localTools146(u,balances,m)+'<div class="scroll local146-table">'+U.v3.renderGrid(m,false)+'</div></section>';
}
function feedBalance146(u,r){
 const s=stage146(u,r);return localUI146(u,[s.feed],'投料小计',r.faults.length?'<small class="muted">工序有校核问题，仅核对当前已取得的投料量。</small>':'');
}
function distributionBalance146(u,r){
 const s=stage146(u,r);return localUI146(u,[s.first,s.second],'分配小计');
}
function stageResult146(kind,forExport=false){
 if(U.R.blocked)return '';
 const out=[];
 for(const u of U.P.units){
  const r=U.R.ev[u.id];if(!enabled(u,4)||!r||r.faults.length)continue;
  const data=stage146(u,r);
  // Extra official reports use the existing dual-unit report model, not the local toggle.
  const key='stage146_'+kind+'_'+u.id,ik=key+'_in',ok=key+'_out';
  const elements=kind==='element';
  const convert=it=>kind==='water'?U.R.waterOf(it.comp):amount146(it);
  const elementParts=it=>{
   const z=U.R.elOf(it.comp),parts={...z.el};
   if(z.none>0)parts['未填组成的物质']=z.none;if(z.other>0)parts['元素占比未涵盖部分']=z.other;
   return parts;
  };
  const flatten=(items,open)=>items.flatMap(it=>{
   const ref={type:'stage',uid:u.id,key:it.key,...(kind==='water'?{metric:'water'}:{})};const a=[[it.name,it.detail||'-',convert(it),ref]];
   if(open&&kind!=='water'){
    const p=elements?elementParts(it):Object.fromEntries(entries(it.comp).map(([sid,v])=>[sn(sid),v]));
    if(elements){for(const [label,v]of Object.entries(p))if(v!==0)a.push(['-',label,v,{...ref,metric:'element',el:label==='未填组成的物质'?'#none':label==='元素占比未涵盖部分'?'#other':label}]);}
    else for(const [label,v]of Object.entries(p))if(v!==0){const sid=entries(it.comp).filter(([id])=>sn(id)===label).at(-1)?.[0];a.push(['-',label,v,{...ref,sid}])}
   }
   return a;
  });
  const html=[data.first,data.second].map(b=>{
   const ti=b.L.reduce((a,it)=>a+convert(it),0),to=b.R.reduce((a,it)=>a+convert(it),0);
   let check=U.v3.pairCheck(ti,to),note='';
   if(elements){
    const acc=items=>{const p={};for(const it of items)for(const [k,v] of Object.entries(elementParts(it)))p[k]=(p[k]||0)+v;return p};
    const l=acc(b.L),rr=acc(b.R),names=new Set([...Object.keys(l),...Object.keys(rr)]),missing=['未填组成的物质','元素占比未涵盖部分'].some(k=>(l[k]||0)>0||(rr[k]||0)>0);
    const refs=(items,k)=>items.map(it=>({type:'stage',uid:u.id,key:it.key,metric:'element',el:k==='未填组成的物质'?'#none':k==='元素占比未涵盖部分'?'#other':k}));
    check=[...names].flatMap(k=>[U.v3.pairLine('-',['元素合计',k,l[k]||0,{type:'sum',items:refs(b.L,k)}],['元素合计',k,rr[k]||0,{type:'sum',items:refs(b.R,k)}]),U.v3.pairLine('-',['投入 − 产出',k,(l[k]||0)-(rr[k]||0),{type:'difference',left:refs(b.L,k),right:refs(b.R,k)}],null)]);
    if(missing)note='<p class="bad">元素数据不完整：已知元素及缺失量分列，不判定整体元素平衡。</p>';
    else check.push(...U.v3.pairCheck(ti,to));
   }
   const m=U.v3.pairModel(key+'_'+b.code,u.name+' · '+b.title,flatten(b.L,forExport||!!UI[ik]),flatten(b.R,forExport||!!UI[ok]),ti,to,check);
   return forExport?'<h3>'+h(m.sheet)+'</h3>'+U.v3.renderGrid(m,false)+note:U.v3.pairPanel(m,'',note);
  }).join('');
  if(forExport)out.push(html);
  else out.push(fold(key,u.name+' · '+data.pending.name+'（'+fmt(U.toA(amount146(data.pending)),4)+' t/a）',(kind==='water'?'':'<div class="row wrap">'+U.v3.pairToggle(ik,false,'投入展开到组分')+U.v3.pairToggle(ok,false,'产出展开到组分')+'</div>')+html));
 }
 if(forExport)return out.join('');
 return out.length?'<section class="panel stage146-result"><h3>工序内部待分配流股</h3><p class="hint small">下列中间流股仅用于分配阶段的两次平衡追溯，不重复计入工序或装置总投入、总产出。</p>'+out.join('')+'</section>':'';
}
function appendStage146(wb){
 const data=[['工序','阶段','方向','物料/流股','组分','内部流股标识','原始量','原始单位','t/a','t/批次']];
 for(const u of P().units){
  const r=U.R.ev[u.id];if(!r||r.faults.length)continue;
  const s=stage146(u,r),list=[...(enabled(u,2)?[s.feed]:[]),...(enabled(u,4)?[s.first,s.second]:[]),s.unit];
  for(const b of list){
   for(const [dir,items]of [['投入',b.L],['产出',b.R]])for(const it of items){
    const mark=it.scope==='internal-stage'?it.key:'';
    for(const [sid,v]of [['整股',amount146(it)],...entries(it.comp).map(([k,v])=>[sn(k),v])])data.push([u.name,b.title,dir,it.name,sid,mark,v,amount(),tonnes146(v,'year'),tonnes146(v,'batch')]);
   }
   const diff=b.L.reduce((a,it)=>a+amount146(it),0)-b.R.reduce((a,it)=>a+amount146(it),0);
   data.push([u.name,b.title,'校核差值','','','',diff,amount(),tonnes146(diff,'year'),tonnes146(diff,'batch')]);
  }
 }
 const ws=XLSX.utils.aoa_to_sheet(data);ws['!cols']=[{wch:18},{wch:24},{wch:12},{wch:27},{wch:24},{wch:25},{wch:18},{wch:12},{wch:18},{wch:18}];XLSX.utils.book_append_sheet(wb,ws,'模块阶段小计与内部流股');
}

function formatMain(ws){
 for(const k of Object.keys(ws))if(/^[DEHI][0-9]+$/.test(k)&&ws[k].t==='n'){
  const c=ws[k],v=Math.abs(c.v)
  c.z='0.####'
 }
}
function appendSheets(wb){
 const log=[['工序','反应','反应物 g/mol','生成物原值 g/mol','输入减输出 g/mol','偏差 %','计算系数（固定1）','理论生成量','生成量（不修正）','实际消耗量','实际生成量','实际差值','单位','质量校核']]
 const m=[['工序','反应','物质','方向','摩尔质量 g/mol','摩尔系数','计量质量 g/mol','反应比例','外投纯量 '+amount(),'过量系数','转化率 %','选择性 %']]
 const b=[['工序','物质','入釜的量','参与反应的量（消耗）','生成','反应后剩余或生成物的量','分配前废气','其他损耗','待流转量','差值','单位']]
 const c=[['来源工序','流股名称','去向','实际转入比例 %','物质','组分量','单位','是否内部流转']];const raw=[['数据类型','工序','物料/流股','物质','原始量','单位','年量 t/a','批次量']];for(const f of U.R.feedList)for(const [sid,v]of Object.entries(f.comp))raw.push(['外部投入',f.unitName,f.name,sn(sid),v,amount(),U.toA(v),U.toB(v)]);for(const s of U.R.streams)for(const [sid,v]of Object.entries(s.comp))raw.push([s.dest.kind==='unit'?'内部流转':'终端产出',s.unitName,s.name,sn(sid),v,amount(),U.toA(v),U.toB(v)]);for(const u of P().units)for(const a of U.R.ev[u.id].microAdjust||[])raw.push(['微量原值',u.name,a.row,sn(a.sid),a.raw,amount(),U.toA(a.raw),U.toB(a.raw)],['微量记账',u.name,a.row,sn(a.sid),a.booked,amount(),U.toA(a.booked),U.toB(a.booked)]);
 for(const u of P().units){
  const x=u.mx,v=U.R.ev[u.id]
  if(isStep160(u)){
   for(const br of x.step.steps){const t=window.EIAStep.terms(br,U.R.S),den=t.b?.nu*(U.R.S[br.basis]?.M||0);
    for(const [side,prod] of [['re',false],['pr',true]])for(const [sid,n]of Object.entries(br[side])){
     const M=U.R.S[sid]?.M||0,d=x.step.doses.find(q=>q.sid===sid);
     m.push([u.name,br.name,sn(sid),prod?'生成物':'反应物',M,n,n*M,den?n*M/den:'',!prod&&sid===br.basis&&br.source==='manual'?br.manual:'',!prod&&d?(d.stepK?.[br.id]??1):'',br.X,''])
    }
   }
  }else for(const br of x.rx){const base=independentBase(x,br),k=x.cols.indexOf(base),den=br.nu[k]*(U.R.S[base?.sid]?.M||0)
   x.cols.forEach((col,j)=>{const n=br.nu[j],M=U.R.S[col.sid].M,f=stats.get(u.id).flows[col.id]
    m.push([u.name,br.name,sn(col.sid),col.product?'生成物':'反应物',M,n,n*M,n*M/den,f?f.gross*f.f:'',col.product||x.independent?'':col.excess,x.independent?br.X:x.X,x.independent?(br.X&&br.Y!==''?br.Y/br.X*100:100):br.S])
   })
  }
  for(const l of v.rlog){
   const q=l.rule,used=sum(l.used),made=sum(l.made)
   log.push([u.name,l.name,q.mR,q.mP,q.rawDiff,q.dev*100,l.scaleP,l.xi*q.mP,l.xi*q.mP*l.scaleP,used,made,Math.abs(used-made)<1e-10?0:used-made,amount(),massStatus(q)])
  }
  v.audit.forEach(a=>b.push([u.name,sn(a.sid),a.start,a.used,a.made,a.source,a.gas,a.other,a.q,Math.abs(a.diff)<1e-10?0:a.diff,amount()]))
 }
 for(const s of U.R.streams)for(const [k,q]of entries(s.comp))c.push([s.unitName,s.name,outLabel(s),s.pct??100,sn(k),q,amount(),s.dest.kind==='unit'?'是':'否'])
 for(const [name,data] of [['反应矩阵原值',m],['反应质量校核',log],['逐物质校核',b],['流股追溯',c],['全精度原始台账',raw]]){
  const ws=XLSX.utils.aoa_to_sheet(data);ws['!cols']=data[0].map((v,i)=>({wch:i<3?25:21}))
  XLSX.utils.book_append_sheet(wb,ws,name)
 }
 appendStage146(wb);
}


const pop=$('#modal'),toast=t=>U.toast(t),render=()=>U.render()
function redraw(){U.recalc();save();U.requestRender()}
function commit(){save();render()}
function refreshLib(){
 const root=pick?pop:document
 const t=$('#librarytable',root);if(t)t.innerHTML=libraryTable()
}
function gotoDevice(id,tab){openSet.clear();
 save();if(!W.ds.some(d=>d.id===id))return
 W.active=id;U.P=D();lib=false;drawer=false;UI.unit=D().units[0]?.id;UI.yr=P().basis.period==='year';UI.hist=[];branch=0
 UI.rtab='overview';panel=0;UI.elScope='all';UI.scaleT='';UI.scaleFeed='';UI.tab=tab||lastTab[id]||(P().units.length?'proc':'subs')
 redraw();window.scrollTo(0,0)
}
