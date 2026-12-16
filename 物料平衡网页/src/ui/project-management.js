function examples(){return copy(migratedExamples)}
function upgrade(w){
 w.v='14.0';for(const d of w.ds){d.correctMass=false;for(const u of d.units){const x=u.mx;
 if(x.mode==='native'||x.independent){x.legacyMigration={matrix:copy(x),loss:copy(u.loss||{}),lossOv:copy(u.lossOv||{})};x.migrationIssues=['旧版独立反应或设备分离需人工迁移；原参数已保存在 legacyMigration 中，不套用预设示例参数。请填写共同基准、总转化率、选择性及分配比例后确认。'];}
 x.independent=false;x.rx.forEach(r=>{delete r.X;delete r.Y;delete r.key});x.mode='three';x.native=[];x.nativesplit={};x.three.forEach((o,i)=>o.phase??=['g','s','l'][i%3]);u.loss={s:0,l:0,g:0};u.lossOv={};
 }}return w;
}
const deviation=rule=>Number.isFinite(rule.dev)?String(+(rule.dev*100).toPrecision(12))+'%':'—'
function massStatus(rule){return rule.allowed?'平衡':'不平衡'}
function mDefault(s){
 const src=W.pool.find(v=>v.id===s.id)||W.pool.find(v=>v.name===s.name&&v.comp===s.comp)
 if(s.originalM>0)return s.originalM
 return src?.M>0?src.M:''
}
function independentBase(x,r){return x.independent?x.cols.find(c=>c.sid===r?.key):x.cols.find(c=>c.id===x.basis)}
function streamNames(){
 return P().units.flatMap(u=>{let x=u.mx;return [x.preName,x.postName,...(x.groups||[]).map(g=>g.name),...u.outlets.map(o=>o.name)]})
}
const streamCode=n=>String(n||'').trim().normalize('NFKC').toUpperCase().match(/^[A-Z]+[-_ ]?\d+(?:[-_.]\d+)*/)?.[0].replaceAll(' ','')
function canName(old,n){
 const code=streamCode(n)
 if(!n.trim()){toast('请填写流股名称或编号');return false}
 if(code&&code!==streamCode(old)&&streamNames().some(s=>streamCode(s)===code)){toast('编号 '+code+' 已被其他流股使用，原名称已保留');return false}
 return true
}
function addContact(x,sid){
 if(x.cols.some(c=>c.sid===sid))return
 const i=x.cols.filter(c=>!c.product).length,c=column(sid);c.noFeed=true;x.cols.splice(i,0,c)
 for(const r of x.rx)r.nu.splice(i,0,0)
 if(!x.basis){x.basis=c.id;x.base=0}
}
function chooseSource(){
 const u=V(),prev=P().units.slice(0,P().units.indexOf(u))
 if(!prev.length)return toast('请先在本工序前建立来源工序')
 const options=v=>v.outlets.map(o=>opt(o.id,o.name+' · '+fmt(sum(U.R.ev[v.id].outs[v.outlets.indexOf(o)]))+' '+amount(),null)).join('')
 dialog('选择上游来料',`<label>来源工序<select name="src" id="src14">${prev.map(v=>opt(v.id,v.name,null)).join('')}</select></label><label>来源流股<select name="out" id="out14">${options(prev[0])}</select></label><label>本工序接收比例 %<input type="number" name="pct" min="0.0000001" max="100" step="any" value="100" required></label><p class="muted" id="routeNote"></p>`,f=>{
   const v=U.unit(f.src),o=v?.outlets.find(a=>a.id===f.out),q=+f.pct
   if(!o||!(q>0&&q<=100))return fail('请检查流股和比例')
   const main=U.R.dest[P().units.indexOf(v)][v.outlets.indexOf(o)]
   if(main.kind==='unit'&&P().units[main.idx]===u){
     if(q===100&&!(o.routes?.length))return fail('此流股已全部转入，不会重复接收。')
     return fail('本工序已接收余量。请在来源流股设置其他分流比例。')
   }
   const others=(o.routes||[]).filter(a=>a.uid!==u.id)
   if(others.reduce((a,b)=>a+b.pct,0)+q>100+1e-10)return fail('合计超过 100%，请先调整其他去向。')
   U.snap()
   if(q===100){o.dest='unit:'+u.id;o.routes=[]}
   else o.routes=[...others,{uid:u.id,id:o.routes?.find(a=>a.uid===u.id)?.id||uid('r'),pct:q}]
   redraw()
 },'接入本工序')
 const source=$('#src14'),out=$('#out14')
 const hint=()=>{const v=U.unit(source.value),o=v.outlets.find(a=>a.id===out.value),d=U.R.dest[P().units.indexOf(v)][v.outlets.indexOf(o)]
   $('#routeNote').textContent='当前主去向为「'+(d.kind==='unit'?P().units[d.idx].name:E.CAT_LABEL[d.cat])+'」。接收 100% 将更改该去向，部分接收时余量保留原去向。'}
 source.onchange=()=>{out.innerHTML=options(U.unit(source.value));hint()};out.onchange=hint;hint()
}
function divideOutlet(j){
 const u=V(),o=u.outlets[j],d=U.R.dest[P().units.indexOf(u)][j]
 const choices=P().units.filter((v,i)=>v!==u&&!(d.kind==='unit'&&d.idx===i))
 if(!choices.length&&!o.routes?.length)return toast('请先增加另一道接收工序')
 dialog('流股分送 · '+h(o.name),`<p>输入各工序接收的百分比，余量按主去向流转。填 0 取消对应分流。</p>`+choices.map(v=>`<label>${h(v.name)} %<input type="number" name="${v.id}" step="any" min="0" max="100" value="${o.routes?.find(q=>q.uid===v.id)?.pct||0}"></label>`).join(''),f=>{
   let routes=choices.map(v=>({uid:v.id,id:o.routes?.find(q=>q.uid===v.id)?.id||uid('r'),pct:+f[v.id]})).filter(q=>q.pct>0)
   if(routes.reduce((a,b)=>a+b.pct,0)>100+1e-10)return fail('分送比例合计不能超过 100%')
   U.snap();o.routes=routes;redraw()
 },'保存分流')
}

