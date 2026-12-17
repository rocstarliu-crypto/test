function examples(){return copy(migratedExamples.filter(d=>d.example==='shared'||!['d16h0','d5x218','d6e0cv'].includes(d.id)))}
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
