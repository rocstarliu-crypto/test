// D25: actual model references, not numeric matching. Register only on-screen tables;
// build the dependency explanation on demand, discard registrations after each render.
let traceMap151=new Map(),traceRender151=false,traceCount151=0;
function startTrace151(){traceMap151=new Map();traceRender151=true;traceCount151=0}
function endTrace151(){traceRender151=false}
function registerTrace151(ref,raw,unit){
 if(!traceRender151||!ref)return '';
 const id='r'+(++traceCount151);traceMap151.set(id,{ref,raw,unit});
 return ' data-trace151="'+id+'" tabindex="0" role="button" aria-label="追踪此数值"'
}
function traceData151(ref,unit='year'){
 const R=U.R,rows=[],missing=new Set(),seen=new Set(),convert=unit==='localBatch'?(v=>tonnes146(v,'batch')):unit==='batch'?U.toB:U.toA, label=unit==='localBatch'?'t/批次':unit==='batch'?U.unitL()+'/批次':'t/a';
 const value=v=>String(v),q=v=>fmt(convert(v))+' '+label,add=(group,source,formula,result,loc,detail)=>{rows.push({group,source,formula,result,loc,detail})};
 const desc=(d,depth=0)=>{
  if(!d||depth>20)return 0;
  if(d.type==='sum'||d.type==='difference'){
   const l=(d.items||d.left||[]).map(x=>desc(x,depth+1)).reduce((a,b)=>a+b,0),r=(d.right||[]).map(x=>desc(x,depth+1)).reduce((a,b)=>a+b,0),v=l-r;
   add('汇总',d.type==='sum'?'所列原始流股':'左侧投入 / 右侧产出',d.type==='sum'?'不重复计入组分行；全精度相加':q(l)+' − '+q(r),q(v));return v
  }
  let comp={},title='',uid=d.uid,loc='traceSource',u=P().units.find(x=>x.id===uid),ev=R.ev[uid];
  if(d.type==='feedNet160'){const f=R.feedList.find(x=>x.uid===uid&&x.id===d.id);if(!f)return 0;comp=ev.lines[d.id]||{};title=f.name+' · 净入釜';for(const [sid,m]of Object.entries(comp))if(!d.sid||d.sid===sid)add('投料净量',title+' / '+sn(sid),q(f.comp[sid]||0)+' − '+q((f.comp[sid]||0)-m),q(m),{kind:'traceSource',uid});}
  else if(d.type==='feed'){
   const f=R.feedList.find(x=>x.uid===uid&&x.id===d.id);if(!f)return 0;comp=f.comp;title=f.unitName+' / '+f.name;
   const c=u?.mx?.cols.find(x=>x.id===d.id),z=stats.get(uid),v=z?.flows[d.id],s=u?.mx?.supp?.find(x=>x.id===d.id);
   const dose=u?.mx?.reactionMode==='step'&&u.mx.step.doses.find(q=>d.id===q.id||d.id.startsWith(q.id+'_')),dp=dose&&z?.stepPlan?.details[dose.id];
   if(dose&&dp){
    for(const it of dp.items)add('分步计量需求',title+' / '+(u.mx.step.steps.find(s=>s.id===it.rid)?.name||it.rid),'本步按配平质量比例消耗',q(it.need),{kind:'traceBasis',uid});
    add('自动配料',title,'理论加权 '+q(dp.weighted)+' × 总过量 '+value(dose.k)+' − 已有效带入 '+q(dp.credit)+'；再 ÷ 有效含量 '+value(dp.ret),q(dp.gross),{kind:'traceBasis',uid},dose.authority==='amount'?'实际整股量为手动核定，反算过量系数':'按过量系数自动补足');
    if(dose.timing==='split')add('本次分步投料',title,'整股总投料 '+q(dp.gross)+' × 本步份额 '+value(dp.gross?f.mass/dp.gross:0),q(f.mass),{kind:'traceSource',uid});
   }else if(c&&v&&u?.mx?.reactionMode==='step')add('原始投料参数',title,'分步模式独立核定整股量',q(v.gross),{kind:'traceSource',uid});
   else if(c&&v){
    const x=u.mx,b=x.cols.find(p=>p.id===x.basis);
    if(v.linked){const bi=x.cols.indexOf(b),i=x.cols.indexOf(c),terms=x.rx.map(r=>({name:r.name,nu:r.nu[i],M:R.S[c.sid]?.M,bnu:r.nu[bi],bM:R.S[b.sid]?.M,S:r.S}));
     add('投料原始参数',title,'各条反应：选择性 × ν×M比例',value(v.ratio),{kind:'traceBasis',uid},terms.map(t=>t.name+': ('+t.nu+'×'+t.M+')/('+t.bnu+'×'+t.bM+') × '+t.S+'%').join('；'));
     add('投料原始参数',title,'基准有效量 '+q(z.pure)+' × 加权质量比 '+value(v.ratio)+' × 过量系数 '+value(c.excess),q(v.target),{kind:'traceBasis',uid});
     add('投料引用',title,'max(0, '+q(v.target)+' − '+q(v.upstream)+' 上游 − '+q(v.other)+' 其他带入) ÷ (1 − '+value(rate(c.loss,c.lu))+') ÷ '+value(v.f),q(v.suggested),{kind:'traceSource',uid});
     add('采用值',title,c.actual!==''&&c.feedAuthority!=='coefficient'?'手动核定 '+q(c.actual)+(c.overridePure?' ÷ 纯度 '+value(v.f):'（整股）'):c.actual!==''?'最后核定过量系数，采用建议整股':'自动建议整股',q(v.gross),{kind:'traceSource',uid})
    }else add('投料原始参数',title,b===c&&u.mx.rx.length?'基准纯量 '+q(u.mx.base)+' ÷ 纯度 '+value(v.f):'投料直接输入 '+q(c.qty),q(v.gross),{kind:'traceSource',uid});
   }else add('投料原始参数',title,s?'独立新增量 '+q(s.qty):'投料原始记录',q(f.mass),{kind:'traceSource',uid});
   for(const [sid,m]of Object.entries(comp))if(!d.sid||d.sid===sid)add('组分',title+' / '+sn(sid),'整股 '+q(f.mass)+' × '+(f.mass?value(m/f.mass*100):'0')+'%',q(m),{kind:'traceSource',uid});
  }else if(d.type==='stream'||d.type==='arrival'){
   const st=R.streams.find(x=>x.key===d.key);if(!st)return 0;
   const sourceUID=st.uid,source=P().units.find(x=>x.id===sourceUID),sv=R.ev[sourceUID];
   comp=d.type==='arrival'?(R.ev[uid]?.arrivals.find(a=>a.key===d.key)?.comp||{}):st.comp;
   if(d.pollutant&&st.polComp)comp=st.polComp[d.pollutant]||{};
   title=st.unitName+' / '+st.name;loc='traceDest';uid=sourceUID;
   if(d.type==='arrival')add('流转',title,'实际到达 '+(u?.name||'本工序')+'，直接引用流股 '+st.key,q(sum(comp)),{kind:'traceDest',uid});
   if(st.isEmis){
    const phase=st.key.endsWith('|pre')?'pre':'post',evUnit=R.units.find(x=>x.id===uid);
    const key=st.key.slice((uid+':emis:').length);
    for(const e of evUnit?.emis||[]){
     if(e.when!==phase||e.dest+'|'+(e.group||e.sname)+'|'+phase!==key)continue;
     const actual=sv.byRow?.[e.id]||{};
     if(sum(actual)>0){
      const fc=e.bf&&(R.feedList.find(f=>f.uid===uid&&f.id===e.bf)?.comp||sv.arrivals.find(a=>a.key===e.bf)?.comp),base=phase==='pre'?sv.inlet:sv.postSource;
      const f=rate(e.coef,e.cu),select=e.sid||'',matches=sid=>select==='*'||select===sid||select==='*'+R.S[sid]?.phase;
      for(const [sid,m]of Object.entries(actual)){if(d.sid&&sid!==d.sid)continue;
       let basis=fc?(e.componentBasis&&select[0]!=='*'?(fc[select]||0):sum(fc)):(base[sid]||0),factor=1;
       if(fc&&select[0]==='*'){const den=Object.entries(fc).filter(([k])=>matches(k)).reduce((a,[k,v])=>a+v,0);factor=den?(fc[sid]||0)/den:0}
       const micro=sv.microAdjust.find(x=>x.row===e.id&&x.sid===sid);
       add('工艺废气/扣除',title+' / '+sn(sid),q(basis)+' × '+value(f)+(factor!==1?' × '+value(factor):'')+(micro?'；微量原值 '+value(micro.raw)+' → '+value(micro.booked)+'（原基准单位）':''),q(m),{kind:phase==='pre'?'traceSource':'traceDest',uid},'来源 '+(e.bf|| (phase==='pre'?'工序全部来料':'反应后釜内'))+'；系数 '+e.coef+(e.cu==='kgt'?' kg/t':'%'))
      }
     }
    }
   }else if(st.isLoss){for(const [sid,m]of Object.entries(comp))if(!d.sid||d.sid===sid)add('其他损耗',title+' / '+sn(sid),'扣除前量 '+q((sv.cur[sid]||0)+m)+' × 损耗比例',q(m),{kind:'traceDest',uid})}
   else{
    const k=(R.units.find(x=>x.id===uid)?.outlets||[]).findIndex(o=>o.id===st.oid);
    for(const [sid,m] of Object.entries(comp))if(!d.sid||d.sid===sid){
     const whole=sv.outs[k]?.[sid]||0,stock=sv.cur[sid]||0;
     add('分配及去向',title+' / '+sn(sid),'待分配 '+q(stock)+' × 实际相态份额 '+(stock?value(whole/stock*100):'0')+'% = '+q(whole)+'；再乘流向占比 '+value(st.pct)+'%',q(m),{kind:'traceDest',uid},'实际流股编号 '+st.key)
    }
   }
   add('前置工序',source?.name||st.unitName,'查看本工序原投料、反应、分配计算链',q(sum(comp)),{kind:'traceUnit151',uid});
  }else if(d.type==='rx'){
   const l=R.rlogs.find(x=>x.uid===uid&&x.rid===d.rid);if(!l)return 0;comp=l[d.field]||{};title=(u?.name||'')+' / '+l.name;loc='traceBasis';
   for(const [sid,m]of Object.entries(comp))if(!d.sid||d.sid===sid){
    const term=(d.field==='made'?l.P:l.R).find(x=>x.sid===sid);
    add('反应',title+' / '+sn(sid),'反应进度 '+value(l.xi)+' × ν '+term?.nu+' × M '+R.S[sid].M,q(m),{kind:'traceBasis',uid},(l.stepSource?'本步基准 ':'共同基准 ')+sn(l.key)+'；基准入釜摩尔量 '+value(l.nKeyIn)+'；有效转化 '+value(l.X)+'；反应产出比例 '+value(l.Y))
   }
  }else if(d.type==='unit'){
   title=(u?.name||'')+' / '+d.field;
   if(d.field==='feed')return desc({type:'difference',left:[{...d,field:'inlet'}],right:[{...d,field:'up'}]},depth+1);
   if(d.field==='up')return desc({type:'sum',items:ev.arrivals.map(a=>({...d,type:'arrival',key:a.key}))},depth+1);
   if(d.field==='inlet')return desc({type:'sum',items:[...R.feedList.filter(f=>f.uid===uid).map(f=>({...d,type:'feed',id:f.id})),...ev.arrivals.map(a=>({...d,type:'arrival',key:a.key}))]},depth+1);
   if(d.field==='gen'||d.field==='con')return desc({type:'sum',items:ev.rlog.map(l=>({...d,type:'rx',rid:l.rid,field:d.field==='gen'?'made':'used'}))},depth+1);
   if(d.field==='lossEmis'||d.field==='outs')return desc({type:'sum',items:R.streams.filter(s=>s.uid===uid&&(d.field==='lossEmis'?(s.isEmis||s.isLoss):(!s.isEmis&&!s.isLoss))).map(s=>({...d,type:'stream',key:s.key}))},depth+1);
   comp=ev[d.field]||{};loc='traceDest';
  }else if(d.type==='stage'){
   const rec=Object.values(stage146(u,ev)).flatMap(b=>b?.L?[...b.L,...b.R]:[]).find(v=>v.key===d.key);
   if(!rec)return 0;comp=rec.comp;title=u.name+' / '+rec.name;loc='traceDest';
   if(R.streams.some(s=>s.key===d.key))return desc({...d,type:'stream'},depth+1);
   if(R.feedList.some(f=>f.uid===uid&&f.id===d.key))return desc({...d,type:'feed',id:d.key},depth+1);
   const stage=d.key.split(':').at(-1);
   for(const [sid,m]of Object.entries(comp)){
    if(d.sid&&sid!==d.sid)continue;
    const v=field=>q(ev[field]?.[sid]||0),expr=stage==='source'?v('pre')+' − '+v('con')+' + '+v('gen'):stage==='pending'?v('postSource')+' − '+v('postGas')+' − '+v('loss'):stage==='inlet'?v('inlet')+' − '+v('preGas'):'原计算结果';
    add('内部流股',title+' / '+sn(sid),expr,q(m),{kind:'traceUnit151',uid},stage==='source'?'入釜 − 反应消耗 + 反应生成':stage==='pending'?'反应后量 − 分配前扣除 − 其他损耗':stage==='inlet'?'来料 − 投料废气':'内部流股')
   }
  }
  if(d.sid)comp={[d.sid]:comp[d.sid]||0};
  let v=0;
  if(d.metric==='water'){
   for(const [sid,m]of Object.entries(comp))if(R.S[sid]?.isWater){v+=m;add('水平衡',title+' / '+sn(sid),'物质标记为水，直接计入',q(m),{kind:'traceLib'})}
   if(!v)add('水平衡',title,'无标记为水的组分','0 '+label,{kind:'traceLib'})
  }else if(d.metric==='element'){
   const z=R.elOf(comp);v=d.el==='#none'?z.none:d.el==='#other'?z.other:z.el[d.el]||0;
   for(const [sid,m]of Object.entries(comp))if(m>0){
    const s=R.S[sid],known=s.mode==='formula'||Object.hasOwn(s.frac,d.el),f=s.frac[d.el]||0;
    if(d.el==='#none'||d.el==='#other'){const k=d.el==='#none'?R.elOf({[sid]:m}).none:R.elOf({[sid]:m}).other;if(k)add('元素组成缺项',title+' / '+sn(sid),d.el==='#none'?'未填写化学式或元素组成':'未涵盖的质量占比',q(k),{kind:'traceLib'});continue}
    if(!known){missing.add(sn(sid)+' / '+d.el);add('元素缺项',title+' / '+sn(sid),'缺少 '+d.el+' 占比','未知（不能当作0）',{kind:'traceLib'});continue}
    if(f>0||Object.hasOwn(s.frac,d.el))add('元素平衡',title+' / '+sn(sid),q(m)+' × '+value(f*100)+'%',q(m*f),{kind:'traceLib'})
   }
  }else v=sum(comp);
  if(d.type!=='rx')add('结果引用',title+(d.sid?' / '+sn(d.sid):d.pollutant?' / '+d.pollutant:''),d.metric==='element'?'本股所选元素量':d.metric==='water'?'本股水量':'实际计算组分合计',q(v),{kind:loc,uid});
  return v
 };
 const raw=desc(ref),actual=convert(raw);
 return {rows,missing:[...missing],actual,unit:label}
}
function traceDependents151(ref){
 const R=U.R,keys=new Set(),units=new Set();
 const walk=d=>{if(!d)return;if(d.key)keys.add(d.key);if(d.uid)units.add(d.uid);for(const x of [...(d.items||[]),...(d.left||[]),...(d.right||[])])walk(x)};
 walk(ref);
 return R.streams.filter(s=>keys.has(s.key)||units.has(s.uid)).map(s=>({name:s.unitName+' / '+s.name,where:outLabel(s),uid:s.dest.kind==='unit'?P().units[s.dest.idx]?.id:null,key:s.key,value:sum(s.comp)}))
}
function traceModal151(id,down=false){
 const t=traceMap151.get(id);if(!t)return toast('请返回结果表，重新点击数字');
 const info=traceData151(t.ref,t.unit),check=Math.abs(info.actual-t.raw)<=Math.max(1e-9,Math.abs(t.raw)*1e-12),loc=r=>r.loc?btn(r.loc.kind,r.loc.kind==='traceUnit151'?'继续追踪工序':'定位原始数据','','link',r.loc.uid||''):'—';
 const rows=down?traceDependents151(t.ref).map(r=>row([h(r.name),h(r.where),h(fmt(t.unit==='batch'?U.toB(r.value):U.toA(r.value))+' '+info.unit),r.uid?btn('traceSource','下游投料','','link',r.uid):btn('traceResult','装置平衡结果','','link','mat')])).join(''):info.rows.map(r=>row([h(r.group),h(r.source),h(r.formula)+(r.detail?'<small class="muted">'+h(r.detail)+'</small>':''),h(r.result),loc(r)])).join('');
 dialog('结果数据追踪','<div class="line"><b>'+h(fmt(t.raw)+' '+info.unit)+'</b>'+btn('traceUp151','追踪引用来源','',''+(!down?'btn primary':'ghost'),id)+btn('traceDown151','追踪引用去向','',''+(down?'btn primary':'ghost'),id)+'</div><p class="hint">'+(down?'按同工序及流股编号列出相关去向；不将混合后物料归因于某个单独来源。':'按原始工序、投料及流股标识读取当前已计算数据。括号中的输入值来自同一计算结果。')+'</p>'+(!check?'<p class="bad">追踪来源合计与该结果不一致：差值 '+h(String(t.raw-info.actual))+'，请核查。</p>':'')+(!down&&info.missing.length?'<p class="bad">元素占比缺失：'+h(info.missing.join('；'))+'，仅列已知量。</p>':'')+wrap13(down?['关联流股','去向','整股量','定位']:['分类','来源 / 物料','公式及代入','数量 / 结果','操作'],rows,'traceGrid14'),null,'','bigdlg traceDlg14')
}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-trace151]');if(el)traceOpen151(el.dataset.trace151)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.trace151){e.preventDefault();traceOpen151(e.target.dataset.trace151)}});

// Trace only. No replacement chemical or material-balance calculation engine.
const tracePreview={stack:[],mode:'up',width:35,open:false,project:null,hoverTimer:null,hoverEl:null,actions:[],lastKey:'',drag:false,initial:false};
const tdCopy=d=>copy(d),tdRefKey=d=>JSON.stringify(d),tdQty=(v,unit)=>fmt(v,4)+' '+unit;
const tdConvert=(v,unit)=>unit==='localBatch'?tonnes146(v,'batch'):unit==='batch'?U.toB(v):U.toA(v);
const tdUnit=unit=>unit==='localBatch'?'t/批次':unit==='batch'?U.unitL()+'/批次':'t/a';
function tdRefTitle(d){
 const R=U.R,u=P().units.find(x=>x.id===d.uid),sid=d.sid?sn(d.sid):'',metric=d.metric==='water'?' · 水量':d.metric==='element'?' · '+(d.el==='#none'?'未填组成':d.el==='#other'?'未涵盖占比':d.el)+'元素量':'';
 let n='计算结果';
 if(d.type==='sum')n='合计';else if(d.type==='difference')n='投入 − 产出';
 else if(d.type==='feed'||d.type==='feedNet160'){const f=R.feedList.find(x=>x.uid===d.uid&&x.id===d.id);n=(f?.name||'投料')+(sid?' / '+sid+' · 投入量':' · 整股投入量')}
 else if(d.type==='stream'||d.type==='arrival'){const st=R.streams.find(x=>x.key===d.key);n=(st?.name||'流股')+(sid?' / '+sid:'')+(d.type==='arrival'?' · 转入量':' · 流股量')}
 else if(d.type==='rx'){const r=R.rlogs.find(x=>x.uid===d.uid&&x.rid===d.rid);n=(r?.name||'反应')+(sid?' / '+sid:'')+(d.field==='made'?' · 生成量':' · 消耗量')}
 else if(d.type==='stage'){const q=u&&R.ev[d.uid]?Object.values(stage146(u,R.ev[d.uid])).flatMap(x=>x?.L?[...x.L,...x.R]:[]).find(x=>x.key===d.key):null;n=(q?.name||'工序内部流股')+(sid?' / '+sid:'')}
 else if(d.type==='unit')n=({inlet:'工序总来料',pre:'入釜量',feed:'本工序投料',up:'上游转入',gen:'反应生成量',con:'反应消耗量',postSource:'反应后釜内物料',preGas:'投料废气',postGas:'分配前扣除',loss:'其他损耗',cur:'待分配量',lossEmis:'损耗和废气',outs:'分配出料'})[d.field]||d.field;
 return n+metric
}
function tdContext(d){const R=U.R,u=P().units.find(x=>x.id===d.uid),st=d.key&&R.streams.find(x=>x.key===d.key);return P().name+(u?' / '+u.name:st?' / '+st.unitName:' / 当前平衡表')}
function tdStageRef(u,it){const R=U.R,r=R.ev[u.id],incoming=it.detail?.includes('上游转入')||it.detail?.includes('循环回用');
 if(incoming&&r.arrivals.some(a=>a.key===it.key))return {type:'arrival',uid:u.id,key:it.key};
 if(R.feedList.some(f=>f.uid===u.id&&f.id===it.key))return {type:'feed',uid:u.id,id:it.key};
 if(R.streams.some(s=>s.key===it.key))return {type:'stream',key:it.key};
 return {type:'stage',uid:u.id,key:it.key}
}
function tdPrimary(info){const rows=info.rows.filter(x=>!['结果引用','前置工序'].includes(x.group));
 if(!rows.length)return null;const last=rows[rows.length-1];return last
}
function tdLocateKind(d){return d.type==='feed'||d.type==='feedNet160'||d.type==='arrival'?{kind:'traceSource',uid:d.uid}:d.type==='rx'?{kind:'traceBasis',uid:d.uid}:d.type==='stream'?{kind:'traceDest',uid:U.R.streams.find(x=>x.key===d.key)?.uid}:d.type==='stage'||d.type==='unit'?{kind:'traceDest',uid:d.uid}:null}
function tdDeps(d,unit){
 const R=U.R,u=P().units.find(x=>x.id===d.uid),ev=R.ev[d.uid],out=[];
 const child=(r,sign='',name=null)=>{if(!r||tdRefKey(r)===tdRefKey(d))return;out.push({ref:r,title:name||tdRefTitle(r),sign,kind:'计算引用'})};
 const input=(title,value,loc,formula='原始输入或核定参数',kind='原始参数')=>out.push({title,value,loc,formula,kind});
 const baseProps={...(d.sid?{sid:d.sid}:{}),...(d.metric?{metric:d.metric}:{}),...(d.el?{el:d.el}:{})};
 if(d.type==='sum'||d.type==='difference'){for(const x of d.items||d.left||[])child(x,'+');for(const x of d.right||[])child(x,'−');return out}
 if(d.type==='feedNet160'){child({type:'feed',uid:d.uid,id:d.id},'+');const f=R.feedList.find(x=>x.uid===d.uid&&x.id===d.id);if(f)input('本股投料损耗',tdQty(tdConvert(f.mass-sum(ev.lines[d.id]||{}),unit),tdUnit(unit)),{kind:'traceSource',uid:d.uid},'整股投入 − 净入釜','计算引用');return out}
 if(d.type==='feed'){
  const f=R.feedList.find(x=>x.uid===d.uid&&x.id===d.id);if(!f)return out;
  const c=u?.mx?.cols.find(x=>x.id===d.id),z=stats.get(d.uid),v=z?.flows[d.id],s=u?.mx?.supp?.find(x=>x.id===d.id),loc={kind:'traceSource',uid:d.uid};
  if(d.sid){child({type:'feed',uid:d.uid,id:d.id},'',f.name+' · 整股投入量');const m=f.comp[d.sid]||0;input(sn(d.sid)+' · 组分占比',fmt(f.mass?m/f.mass*100:0,4)+'%',loc,'取自本股实际组成；定位原料组分设置',c?.sid===d.sid||c?.others?.some(x=>x.sid===d.sid)?'原始参数':'组成计算值');}
  else if(d.metric){child({type:'feed',uid:d.uid,id:d.id},'',f.name+' · 整股投入量');for(const [sid,m] of Object.entries(f.comp))if(m>0)child({type:'feed',uid:d.uid,id:d.id,sid},'+',sn(sid)+' · 投入组分');}
  else if(c&&v&&u?.mx?.reactionMode==='step')input('分步模式核定整股量',tdQty(tdConvert(v.gross,unit),tdUnit(unit)),loc);
  else if(u?.mx?.reactionMode==='step'&&u.mx.step.doses.some(q=>d.id===q.id||d.id.startsWith(q.id+'_'))){const dose=u.mx.step.doses.find(q=>d.id===q.id||d.id.startsWith(q.id+'_')),p=z.stepPlan.details[dose.id];if(p){for(const it of p.items)input(u.mx.step.steps.find(r=>r.id===it.rid)?.name+' 消耗需求',tdQty(tdConvert(it.need,unit),tdUnit(unit)),{kind:'traceBasis',uid:d.uid},'本步计量需求','计算引用');input('有效带入量',tdQty(tdConvert(p.credit,unit),tdUnit(unit)),loc);input('总体过量系数',fmt(dose.k,4),{kind:'traceBasis',uid:d.uid});input('有效含量',fmt(p.ret*100,4)+'%',loc);}}
  else if(c&&v){const x=u.mx,b=x.cols.find(p=>p.id===x.basis);if(b===c&&x.rx.length){input('基准物质纯量',tdQty(tdConvert(x.base,unit),tdUnit(unit)),{kind:'traceBasis',uid:d.uid});input('主组分纯度',fmt(c.purity,4)+'%',loc)}else if(v.linked){if(c.actual!==''&&c.feedAuthority!=='coefficient')input('手动核定量',tdQty(tdConvert(Number(c.actual),unit),tdUnit(unit)),loc,c.overridePure?'核定纯量':'核定整股量');else{input('过量系数',fmt(c.excess,4),{kind:'traceBasis',uid:d.uid});if(b)child({type:'feed',uid:d.uid,id:b.id},'', '共同基准物料');input('实际加权质量比',fmt(v.ratio,4),{kind:'traceBasis',uid:d.uid},'原反应矩阵计算引用','计算引用')}}else input('投料输入量',tdQty(tdConvert(Number(c.qty),unit),tdUnit(unit)),loc)}
  else if(s)input('独立新增投料量',tdQty(tdConvert(Number(s.qty),unit),tdUnit(unit)),loc);else input('原投料记录',tdQty(tdConvert(f.mass,unit),tdUnit(unit)),loc,'直接引用原记录');
 }else if(d.type==='arrival'){const st=R.streams.find(x=>x.key===d.key);if(st){child({type:'stream',key:d.key,...baseProps},'',st.unitName+' / '+st.name);const a=ev?.arrivals.find(x=>x.key===d.key);input('实际转入比例',fmt(a?.pct??st.pct,4)+'%',{kind:'traceDest',uid:st.uid},'已计算流转比例','计算引用')}}
 else if(d.type==='stream'){
  const st=R.streams.find(x=>x.key===d.key);if(!st)return out;
  if(!st.isEmis&&!st.isLoss){child({type:'stage',uid:st.uid,key:st.uid+':stage:pending',...baseProps},'','分配前待分配物料');input('流向比例',fmt(st.pct,4)+'%',{kind:'traceDest',uid:st.uid},'取自当前流股去向','配置或计算值')}
  else {const phase=st.key.endsWith('|pre')?'pre':'post';child({type:'unit',uid:st.uid,field:phase==='pre'?'inlet':'postSource',...baseProps},'','扣除前物料（可能按指定来料计）');}
 }else if(d.type==='stage'){
  const stage=d.key.split(':').at(-1);
  const part=(field,sign,n)=>child({type:'unit',uid:d.uid,field,...baseProps},sign,n);
  if(stage==='source'){part('pre','+','入釜物料');part('con','−','反应消耗');part('gen','+','反应生成')}
  else if(stage==='pending'){part('postSource','+','反应后釜内物料');part('postGas','−','分配前扣除');part('loss','−','其他损耗')}
  else if(stage==='inlet'){part('inlet','+','全部来料');part('preGas','−','投料废气')}
 }else if(d.type==='unit'&&ev){
  const field=d.field;
  if(field==='inlet'||field==='up'||field==='feed'){if(field!=='up')for(const f of R.feedList.filter(x=>x.uid===u.id))child({type:'feed',uid:u.id,id:f.id,...baseProps},'+');if(field!=='feed')for(const a of ev.arrivals)child({type:'arrival',uid:u.id,key:a.key,...baseProps},'+')}
  else if(field==='pre')child({type:'stage',uid:d.uid,key:d.uid+':stage:inlet',...baseProps});
  else if(field==='postSource')child({type:'stage',uid:d.uid,key:d.uid+':stage:source',...baseProps});
  else if(field==='cur')child({type:'stage',uid:d.uid,key:d.uid+':stage:pending',...baseProps});
  else if(field==='gen'||field==='con'){for(const r of ev.rlog)child({type:'rx',uid:d.uid,rid:r.rid,field:field==='gen'?'made':'used',...baseProps},'+')}
  else if(['preGas','postGas','lossEmis','outs','loss'].includes(field)){for(const st of R.streams.filter(st=>st.uid===d.uid&&(field==='preGas'?st.isEmis&&st.key.endsWith('|pre'):field==='postGas'?st.isEmis&&st.key.endsWith('|post'):field==='loss'?st.isLoss:field==='lossEmis'?st.isEmis||st.isLoss:!st.isEmis&&!st.isLoss)))child({type:'stream',key:st.key,...baseProps},'+')}
 }else if(d.type==='rx'){
  const r=R.rlogs.find(x=>x.uid===d.uid&&x.rid===d.rid);if(r){const loc={kind:'traceBasis',uid:d.uid};input(r.stepSource?'本步基准物质':'共同基准物质',sn(r.key),loc);
  if(r.stepSource){const cfg=u.mx.step.steps.find(s=>s.id===r.rid),before=(r.before||{})[r.key]||0;input('本步基准量',tdQty(tdConvert(r.nKeyIn*R.S[r.key].M,unit),tdUnit(unit)),loc,cfg.source==='manual'?'原始手动核定量':'本步可用生成量或库存','计算引用');input('反应前可用库存',tdQty(tdConvert(before,unit),tdUnit(unit)),loc,'扣除未到投料时点及不参与组分','计算引用');if(cfg.source!=='stock'&&cfg.source!=='manual')for(const prev of ev.rlog.slice(0,ev.rlog.findIndex(l=>l.rid===r.rid)).filter(l=>(cfg.source==='generated'||l.rid===cfg.source)&&l.made[r.key]>0))child({type:'rx',uid:d.uid,rid:prev.rid,field:'made',sid:r.key},'','前序生成来源 · '+prev.name);}
  input('基准入釜摩尔量',fmt(r.nKeyIn,4),loc,'原反应计算量','计算引用');input('反应进度',fmt(r.xi,4),loc,'原反应计算量','计算引用');input('有效转化率',fmt(r.X*100,4)+'%',loc,'原反应记录','计算引用');if(d.sid){const term=(d.field==='made'?r.P:r.R).find(x=>x.sid===d.sid);if(term)input('摩尔系数 ν',fmt(term.nu,4),loc);input('摩尔质量',fmt(R.S[d.sid]?.M,4)+' g/mol',{kind:'traceLib'})}}
 }
 return out
}
function tdInfo(item){return traceData151(item.ref,item.unit)}
function tdAction(x){return tracePreview.actions.push(x)-1}
function tdBtn(text,a,cls=''){return '<button type="button" class="'+cls+'" data-td="'+tdAction(a)+'">'+h(text)+'</button>'}
function tdLocator(loc){if(!loc)return '';return tdBtn(({traceBasis:'定位反应矩阵',traceSource:'定位投料区',traceDest:'定位分配区',traceLib:'定位装置物质',traceUnit151:'定位本工序'})[loc.kind]||'定位数据',{kind:'loc',loc},'td-loc')}
function tdRowDetails(row,item){return {kind:'detail',title:row.source||row.group,value:row.result,formula:row.formula,detail:row.detail,loc:row.loc,unit:item.unit,category:row.group}}
function tdRowTable(rows,item){let last='';return '<table class="td-table"><colgroup><col style="width:34%"><col><col style="width:23%"></colgroup><thead><tr><th>数据来源</th><th>公式 / 数值代入</th><th class="num">结果</th></tr></thead><tbody>'+rows.map(r=>{const group=r.group!==last?'<tr class="td-group"><td colspan="3">'+h(r.group)+'</td></tr>':'';last=r.group;return group+'<tr><td>'+tdBtn(r.source||r.group,tdRowDetails(r,item))+'</td><td>'+h(r.formula)+(r.detail?'<div class="td-details">'+h(r.detail)+'</div>':'')+'</td><td class="num">'+h(r.result)+'</td></tr>'}).join('')+'</tbody></table>'}
function tdRender(){const body=document.getElementById('traceDemoBody');if(!body||!tracePreview.stack.length)return;tracePreview.actions=[];const item=tracePreview.stack.at(-1),isDetail=item.kind==='detail';const path=tracePreview.stack.map((x,i)=>i===tracePreview.stack.length-1?'<span class="cur">'+h(x.title||tdRefTitle(x.ref))+'</span>':tdBtn(x.title||tdRefTitle(x.ref),{kind:'backTo',index:i})).join(' <span>›</span> ');
 const top='<div class="td-nav">'+(tracePreview.stack.length>1?tdBtn('← 返回上一级',{kind:'back'}):'<span>当前选中数据</span>')+'<span>第 '+tracePreview.stack.length+' 级</span></div><div class="td-path">'+path+'</div>';
 if(isDetail){body.innerHTML=top+'<div class="td-hero"><div class="td-context">'+h(item.category||'来源数据')+'</div><h2>'+h(item.title)+'</h2><div class="qty">'+h(item.value||'—')+'</div><div class="expr">'+h(item.formula||'原始输入')+'</div></div>'+(item.detail?'<div class="td-section"><h3>取数说明</h3><div class="td-muted">'+h(item.detail)+'</div></div>':'')+'<div class="td-section">'+tdLocator(item.loc)+'</div>';return}
 let info;try{info=tdInfo(item)}catch(e){body.innerHTML=top+'<p class="bad">当前引用无法展开，请返回原表重新选取。'+h(e.message)+'</p>';return}
 const primary=tdPrimary(info),raw=item.raw===undefined?info.actual:item.raw,check=Math.abs(info.actual-raw)<=Math.max(1e-9,Math.abs(raw)*1e-12),title=item.title||tdRefTitle(item.ref),mode=tracePreview.mode;
 const hero='<div class="td-hero"><div class="td-context">'+h(tdContext(item.ref))+'</div><h2>'+h(title)+'</h2><div class="qty">'+h(fmt(raw,4))+' <small>'+h(info.unit)+'</small></div>'+(primary?'<div class="expr">'+h(primary.formula)+'</div>':'')+'<div class="td-status '+(!check?'bad':'')+'">'+(check?'✓ 与原表取数一致':'追踪结果差值 '+h(String(raw-info.actual))+'，请核查')+'</div></div>';
 let content='';
 if(mode==='up'){
  const deps=tdDeps(item.ref,item.unit);const depRows=deps.map(x=>{let v=x.value,err=false;if(x.ref)try{v=tdQty(tdInfo({ref:x.ref,unit:item.unit}).actual,info.unit)}catch{v='无法取数';err=true}return '<tr><td>'+tdBtn((x.sign?x.sign+' ':'')+x.title,x.ref?{kind:'push',ref:x.ref,title:x.title,unit:item.unit}:{kind:'detail',title:x.title,value:v,formula:x.formula,loc:x.loc,category:x.kind})+'<span class="src-type">'+h(x.kind)+'</span></td><td class="num">'+h(v||'—')+'</td></tr>'}).join('');
  const rows=info.rows.filter(x=>!['结果引用','前置工序'].includes(x.group));const chain=rows.filter(x=>x!==primary);
  content=(deps.length?'<section class="td-section"><h3>数据来源 <small> · 点击展开下一级</small></h3><table class="td-table"><colgroup><col><col style="width:35%"></colgroup><thead><tr><th>来源 / 参数</th><th class="num">数值</th></tr></thead><tbody>'+depRows+'</tbody></table></section>':'')+(primary?'<section class="td-section"><h3>本步计算</h3>'+tdRowTable([primary],item)+'</section>':'')+(chain.length?'<details class="td-collapse" '+(chain.length<=2?'open':'')+'><summary>其他计算过程（'+chain.length+' 项）</summary><div class="td-inner">'+tdRowTable(chain,item)+'</div></details>':'')+(info.missing.length?'<p class="bad">元素占比缺失：'+h(info.missing.join('；'))+'，不能按零处理。</p>':'')+'<div class="td-section">'+tdLocator(primary?.loc||tdLocateKind(item.ref))+'</div>';
 }else{
  const rr=traceDependents151(item.ref);content='<section class="td-section"><h3>关联流股及去向</h3><div class="td-muted">按工序或流股编号查看关联去向，不把混合后物料强行归因到单一原料。</div><table class="td-table"><colgroup><col style="width:43%"><col><col style="width:28%"></colgroup><thead><tr><th>流股</th><th>去向</th><th class="num">整股量</th></tr></thead><tbody>'+rr.map(x=>'<tr><td>'+tdBtn(x.name,{kind:'push',ref:{type:'stream',key:x.key},unit:item.unit})+'</td><td>'+h(x.where)+'</td><td class="num">'+h(tdQty(tdConvert(x.value,item.unit),info.unit))+'</td></tr>').join('')+'</tbody></table></section>'+(rr.length?'':'<div class="td-muted">当前引用未检索到关联流股。</div>')}
 body.innerHTML=top+hero+'<div class="td-tabs" role="tablist">'+tdBtn('追踪来源',{kind:'mode',mode:'up'},mode==='up'?'on':'')+tdBtn('追踪去向',{kind:'mode',mode:'down'},mode==='down'?'on':'')+'</div>'+content;
}
function tdHighlight(){document.querySelectorAll('.trace-selected-demo').forEach(x=>x.classList.remove('trace-selected-demo'));const t=tracePreview.stack[0];if(!t?.ref)return;for(const el of document.querySelectorAll('[data-trace151]')){const k=traceMap151.get(el.dataset.trace151);if(k&&k.unit===t.unit&&tdRefKey(k.ref)===tdRefKey(t.ref))el.classList.add('trace-selected-demo')}}
function tdWidth(n){const w=Math.max(24,Math.min(56,n));tracePreview.width=w;document.documentElement.style.setProperty('--trace-demo-width',w+'vw');const tag=document.getElementById('traceDemoRatio');if(tag)tag.textContent=Math.round(100-w)+'% / '+Math.round(w)+'%';const handle=document.getElementById('traceDemoHandle');if(handle)handle.setAttribute('aria-valuenow',Math.round(w));}
function tdHideHover(){clearTimeout(tracePreview.hoverTimer);tracePreview.hoverTimer=null;tracePreview.hoverEl=null;const x=document.getElementById('traceDemoHover');if(x)x.hidden=true}
function tdClose(){tdHideHover();tracePreview.open=false;tracePreview.stack=[];document.body.classList.remove('trace-demo-open');document.getElementById('traceDemoPane').hidden=true;tdHighlight()}
function traceOpen151(id,down=false){if(!document.getElementById)return traceModal151(id,down);const t=traceMap151.get(id);if(!t)return toast('请返回结果表，重新点击数字');tdHideHover();tracePreview.project=P().id;tracePreview.lastResult=U.R;tracePreview.open=true;tracePreview.mode=down?'down':'up';tracePreview.stack=[{ref:tdCopy(t.ref),raw:t.raw,unit:t.unit}];document.getElementById('traceDemoPane').hidden=false;document.body.classList.add('trace-demo-open');tdWidth(tracePreview.width);tdRender();tdHighlight();document.getElementById('traceDemoBody').scrollTop=0;}
function tdNavigate(loc){if(!loc)return;const unit=loc.uid&&P().units.find(x=>x.id===loc.uid);lib=false;if(loc.kind==='traceLib'){UI.tab='subs'}else{if(unit)UI.unit=unit.id;UI.tab='proc';panel=loc.kind==='traceBasis'?0:loc.kind==='traceDest'?3:1}render()}
function tdEvent(a){if(!a)return;const b=document.getElementById('traceDemoBody');if(a.kind==='mode'){tracePreview.mode=a.mode;tdRender();return}if(a.kind==='loc'){tdNavigate(a.loc);return}if(a.kind==='back'){tracePreview.stack.pop()}else if(a.kind==='backTo')tracePreview.stack.splice(a.index+1);else if(a.kind==='push'){const key=tdRefKey(a.ref),old=tracePreview.stack.findIndex(x=>x.ref&&tdRefKey(x.ref)===key&&x.unit===a.unit);if(old>=0)tracePreview.stack.splice(old+1);else tracePreview.stack.push({ref:tdCopy(a.ref),title:a.title,unit:a.unit})}else if(a.kind==='detail')tracePreview.stack.push(a);tracePreview.mode='up';tdRender();b.scrollTop=0;tdHighlight()}
function tdHover(el){if(tracePreview.drag)return;tdHideHover();tracePreview.hoverEl=el;tracePreview.hoverTimer=setTimeout(()=>{if(!el.isConnected||tracePreview.hoverEl!==el)return;const t=traceMap151.get(el.dataset.trace151);if(!t)return;const x=document.getElementById('traceDemoHover');let info;try{info=traceData151(t.ref,t.unit)}catch{return}const p=tdPrimary(info);x.innerHTML='<b>'+h(tdRefTitle(t.ref))+' · '+h(tdQty(t.raw,info.unit))+'</b>'+h(p?p.formula:'直接引用原计算结果')+'<small>点击查看完整来源与去向</small>';x.hidden=false;const r=el.getBoundingClientRect(),w=x.offsetWidth,hh=x.offsetHeight;x.style.left=Math.max(8,Math.min(window.innerWidth-w-8,r.left))+'px';x.style.top=(r.bottom+hh+9<window.innerHeight?r.bottom+7:Math.max(8,r.top-hh-7))+'px'},600)}
function tdInstall(){if(typeof document.createElement!=='function'||!document.body?.appendChild||typeof window.MutationObserver!=='function')return;
 const pane=document.createElement('aside');pane.id='traceDemoPane';pane.hidden=true;pane.setAttribute('aria-label','数据追踪');pane.innerHTML='<div id="traceDemoHandle" role="separator" aria-orientation="vertical" aria-label="调整追踪窗格宽度" aria-valuemin="24" aria-valuemax="56" tabindex="0"></div><header id="traceDemoHead"><strong>数据追踪</strong><small id="traceDemoRatio">65% / 35%</small><button type="button" class="td-icon" id="traceDemoReset" title="恢复65/35">重置</button><button type="button" class="td-icon" id="traceDemoClose" aria-label="关闭数据追踪">×</button></header><div id="traceDemoBody"></div><footer class="td-footer">按当前装置实际计算结果取数 · 拖动左边线调整宽度</footer>';document.body.appendChild(pane);
 const hover=document.createElement('div');hover.id='traceDemoHover';hover.hidden=true;hover.setAttribute('role','tooltip');document.body.appendChild(hover);
 pane.addEventListener('click',e=>{const x=e.target.closest('[data-td]');if(x)tdEvent(tracePreview.actions[+x.dataset.td]);else if(e.target.closest('#traceDemoClose'))tdClose();else if(e.target.closest('#traceDemoReset'))tdWidth(35)});
 const handle=document.getElementById('traceDemoHandle');handle.addEventListener('pointerdown',e=>{e.preventDefault();tracePreview.drag=true;tdHideHover();handle.classList.add('dragging');handle.setPointerCapture(e.pointerId)});handle.addEventListener('pointermove',e=>{if(tracePreview.drag)tdWidth((innerWidth-e.clientX)/innerWidth*100)});const stop=()=>{tracePreview.drag=false;handle.classList.remove('dragging')};handle.addEventListener('pointerup',stop);handle.addEventListener('pointercancel',stop);handle.addEventListener('lostpointercapture',stop);handle.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();tdWidth(e.key==='Home'?35:e.key==='End'?56:tracePreview.width+(e.key==='ArrowLeft'?2:-2))}});
 document.addEventListener('pointerover',e=>{const el=e.target.closest?.('[data-trace151]');if(el&&el!==tracePreview.hoverEl)tdHover(el)});document.addEventListener('pointerout',e=>{const el=e.target.closest?.('[data-trace151]');if(el&&(!e.relatedTarget||!el.contains(e.relatedTarget)))tdHideHover()});document.addEventListener('scroll',tdHideHover,true);window.addEventListener('resize',tdHideHover);document.addEventListener('keydown',e=>{if(e.key==='Escape'&&tracePreview.open&&!document.getElementById('modal')?.open)tdClose()});

 document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.trace151){e.preventDefault();traceOpen151(e.target.dataset.trace151)}});
 const after=new MutationObserver(()=>{tdHideHover();if(!tracePreview.open)return;if(P().id!==tracePreview.project){tdClose();return}if(tracePreview.lastResult!==U.R){tracePreview.stack.splice(1);tracePreview.lastResult=U.R;}const t=tracePreview.stack[0];if(t?.ref){let current;for(const el of document.querySelectorAll('[data-trace151]')){const x=traceMap151.get(el.dataset.trace151);if(x&&x.unit===t.unit&&tdRefKey(x.ref)===tdRefKey(t.ref)){current=x;break}}if(current)t.raw=current.raw;else try{t.raw=traceData151(t.ref,t.unit).actual}catch{}tdRender();tdHighlight()}});after.observe(document.getElementById('app'),{childList:true,subtree:true});
 tdWidth(35);
}
function tdAutoOpen(){const r=[...traceMap151].find(([id,t])=>t.ref.type==='feed'&&t.ref.id==='f2'&&t.ref.sid==='s_etoh'&&t.unit==='batch');if(r)traceOpen151(r[0]);else{const a=[...traceMap151].find(([id,t])=>t.raw>0);if(a)traceOpen151(a[0])}}
