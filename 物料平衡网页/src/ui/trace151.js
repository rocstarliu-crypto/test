// D25: actual model references, not numeric matching. Register only on-screen tables;
// build the dependency explanation on demand, discard registrations after each render.
let traceMap151=new Map(),traceRender151=false,traceCount151=0;
function startTrace151(){traceMap151=new Map();traceRender151=true;traceCount151=0}
function endTrace151(){traceRender151=false}
function registerTrace151(ref,raw,unit){
 if(!traceRender151||!ref)return '';
 const id='r'+(++traceCount151);traceMap151.set(id,{ref,raw,unit});
 return ' data-trace151="'+id+'" tabindex="0" role="button" title="点击追踪此数字的来源和去向"'
}
function traceData151(ref,unit='year'){
 const R=U.R,rows=[],missing=new Set(),seen=new Set(),convert=unit==='batch'?U.toB:U.toA, label=unit==='batch'?U.unitL()+'/批次':'t/a';
 const value=v=>String(v),q=v=>fmt(convert(v))+' '+label,add=(group,source,formula,result,loc,detail)=>{rows.push({group,source,formula,result,loc,detail})};
 const desc=(d,depth=0)=>{
  if(!d||depth>20)return 0;
  if(d.type==='sum'||d.type==='difference'){
   const l=(d.items||d.left||[]).map(x=>desc(x,depth+1)).reduce((a,b)=>a+b,0),r=(d.right||[]).map(x=>desc(x,depth+1)).reduce((a,b)=>a+b,0),v=l-r;
   add('汇总',d.type==='sum'?'所列原始流股':'左侧投入 / 右侧产出',d.type==='sum'?'不重复计入组分行；全精度相加':q(l)+' − '+q(r),q(v));return v
  }
  let comp={},title='',uid=d.uid,loc='traceSource',u=P().units.find(x=>x.id===uid),ev=R.ev[uid];
  if(d.type==='feed'){
   const f=R.feedList.find(x=>x.uid===uid&&x.id===d.id);if(!f)return 0;comp=f.comp;title=f.unitName+' / '+f.name;
   const c=u?.mx?.cols.find(x=>x.id===d.id),z=stats.get(uid),v=z?.flows[d.id],s=u?.mx?.supp?.find(x=>x.id===d.id);
   if(c&&v){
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
    add('反应',title+' / '+sn(sid),'反应进度 '+value(l.xi)+' × ν '+term?.nu+' × M '+R.S[sid].M,q(m),{kind:'traceBasis',uid},'共同基准 '+sn(l.key)+'；基准入釜摩尔量 '+value(l.nKeyIn)+'；有效转化 '+value(l.X)+'；反应产出比例 '+value(l.Y))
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
function traceOpen151(id,down=false){
 const t=traceMap151.get(id);if(!t)return toast('请返回结果表，重新点击数字');
 const info=traceData151(t.ref,t.unit),check=Math.abs(info.actual-t.raw)<=Math.max(1e-9,Math.abs(t.raw)*1e-12),loc=r=>r.loc?btn(r.loc.kind,r.loc.kind==='traceUnit151'?'继续追踪工序':'定位原始数据','','link',r.loc.uid||''):'—';
 const rows=down?traceDependents151(t.ref).map(r=>row([h(r.name),h(r.where),h(fmt(t.unit==='batch'?U.toB(r.value):U.toA(r.value))+' '+info.unit),r.uid?btn('traceSource','下游投料','','link',r.uid):btn('traceResult','装置平衡结果','','link','mat')])).join(''):info.rows.map(r=>row([h(r.group),h(r.source),h(r.formula)+(r.detail?'<small class="muted">'+h(r.detail)+'</small>':''),h(r.result),loc(r)])).join('');
 dialog('结果数据追踪','<div class="line"><b>'+h(fmt(t.raw)+' '+info.unit)+'</b>'+btn('traceUp151','追踪引用来源','',''+(!down?'btn primary':'ghost'),id)+btn('traceDown151','追踪引用去向','',''+(down?'btn primary':'ghost'),id)+'</div><p class="hint">'+(down?'按同工序及流股编号列出相关去向；不将混合后物料归因于某个单独来源。':'按原始工序、投料及流股标识读取当前已计算数据。括号中的输入值来自同一计算结果。')+'</p>'+(!check?'<p class="bad">追踪来源合计与该结果不一致：差值 '+h(String(t.raw-info.actual))+'，请核查。</p>':'')+(!down&&info.missing.length?'<p class="bad">元素占比缺失：'+h(info.missing.join('；'))+'，仅列已知量。</p>':'')+wrap13(down?['关联流股','去向','整股量','定位']:['分类','来源 / 物料','公式及代入','数量 / 结果','操作'],rows,'traceGrid14'),null,'','bigdlg traceDlg14')
}
document.addEventListener('click',e=>{const el=e.target.closest?.('[data-trace151]');if(el)traceOpen151(el.dataset.trace151)});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.dataset?.trace151){e.preventDefault();traceOpen151(e.target.dataset.trace151)}});
