// 输出层：样例版式物料平衡表、图上数字、单元素平衡表、一致性自检、凑整折算
(function () {
'use strict';
const U = window.EIAUI;
const { E, UI, esc } = U;
const { CATS, CAT_LABEL } = E;
const sum = E.sum, EPS = 1e-12;
const fa = (x, d = 2) => U.fa(x, d);
const R = () => U.R;
const LB = () => U.unitL() + '/批次';
const ordSids = (keys) => { const idx = {}; U.P.substances.forEach((s, i) => { idx[s.id] = i; });
  return keys.slice().sort((a, b) => ((idx[a] == null ? 1e6 : idx[a]) - (idx[b] == null ? 1e6 : idx[b])) || String(a).localeCompare(String(b))); };
const sn = (sid) => R().S[sid] ? R().S[sid].name : '?';
const b = (x) => fa(U.toB(x)), a = (x) => fa(U.toA(x));
const isNum = (s) => /^-?\d+(\.\d+)?(e-?\d+)?$/.test(String(s));
const ELORD = ['C', 'H', 'O', 'N', 'S', 'P', 'Cl', 'F', 'Br', 'I', 'Na', 'K', 'Ca', 'Mg', 'Al', 'Fe', 'Cu', 'Zn', 'Mn', 'Cr', 'Ni', 'Pb', 'Hg', 'Cd', 'As'];
const elCmp = (x, y) => { const i = ELORD.indexOf(x), j = ELORD.indexOf(y); return (i < 0 ? 100 : i) - (j < 0 ? 100 : j) || x.localeCompare(y); };
const toastU = (m) => { if (U.toast) U.toast(m); };

// D41: report output only. Never round the solver, input, storage, or on-screen table.
function roundOutput164(x){
 if(!Number.isFinite(x))return x;
 const [m,e='0']=String(Math.abs(x)).split('e');
 const shifted=Number(m+'e'+(Number(e)+2));
 if(!Number.isFinite(shifted)||shifted>=Number.MAX_SAFE_INTEGER)return x;
 const n=Math.round(shifted),v=Number(n+'e-2');
 return v===0?0:x<0?-v:v;
}
function outputText164(x){return String(roundOutput164(x))}
function outputCell164(c){
 const o=typeof c==='object'&&c!==null?c:{t:c};
 return Number.isFinite(o.raw)?outputText164(o.raw):o.t;
}
function outputSheet164(ws,rawLedger=false){
 for(const c of Object.values(ws)){
  if(!c||typeof c!=='object')continue;
  if(c.t==='s'&&/^(?:[-−])?[＜<]0\.0001$/.test(String(c.v))){c.t='n';c.v=0;delete c.w;}
  if(c.t!=='n'||!Number.isFinite(c.v))continue;
  const percent=typeof c.z==='string'&&c.z.includes('%'),scale=percent?100:1;
  const rounded=roundOutput164(c.v*scale);
  if(!rawLedger)c.v=rounded/scale;
  c.z=(Number.isInteger(rounded)?'0':'0.##')+(percent?'%':'');
  delete c.w;
 }
 return ws;
}
U.output164={round:roundOutput164,text:outputText164,cell:outputCell164,sheet:outputSheet164};

/* ---------- 通用表格模型渲染 ---------- */
function renderGrid(m, styled) {
  const cell = (c, tag) => { const o = typeof c === 'object' && c !== null ? c : { t: c }; const num = isNum(o.t)||Number.isFinite(o.raw);
    const st = styled ? ` style="border:1px solid #000;padding:2px 6px;text-align:center;${tag === 'th' ? 'font-weight:bold;' : ''}"` : (num ? ' class="num"' : '');
    return `<${tag}${o.span ? ` colspan="${o.span}"` : ''}${!styled&&Number.isFinite(o.raw)?` data-t="n" data-v="${o.raw}"`: ''}${st}${!styled&&o.ref?window.D13.registerTrace151(o.ref,o.raw,o.unit):''}>${esc(styled?outputCell164(o):o.t)}</${tag}>`; };
  const tr = (r, tag, cls) => `<tr${cls && !styled ? ` class="${cls}"` : ''}>${r.map(c => cell(c, tag)).join('')}</tr>`;
  const open = styled ? `<table border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;font-family:宋体,SimSun,serif;font-size:10.5pt">`
    : `<table class="t res mb" id="${m.id}" data-sheet="${esc(m.sheet)}">`;
  return open + `<thead>${m.header.map(r => tr(r, 'th')).join('')}</thead><tbody>${m.rows.map(r => tr(r, 'td')).join('')}${m.foot ? m.foot.map(r => tr(r, 'td', 'tot')).join('') : ''}</tbody></table>`;
}
const MODELS = {};
const rawcell=(x,d=4,ref,unit)=>({t:fa(x,d),raw:x,...(ref?{ref,unit}:{})});const rb=(x,ref)=>rawcell(U.toB(x),4,ref,"batch"),ra=(x,ref)=>rawcell(U.toA(x),4,ref,"year");

/* ---------- 样例版式：物料平衡表（左投入 右产出） ---------- */
function matItemsIn() {
  const groups=new Map(),items=[];
  for(const f of R().feedList){
   const key=window.D13.mergeSignature160(f),merge=!!U.P.mergeFeedGroups160?.[key]&&f.mass>0,ref={type:'feed',uid:f.uid,id:f.id};
   if(!merge){items.push({name:f.name||'(未命名)',total:sum(f.comp),expand:UI.mbExpandIn!==false,dash:true,ref,comps:Object.keys(f.comp).filter(k=>f.comp[k]>EPS).map(k=>[sn(k),f.comp[k],{...ref,sid:k}])});continue;}
   let it=groups.get(key);if(!it){it={name:f.name||'(未命名)',total:0,expand:UI.mbExpandIn!==false,dash:true,ref:{type:'sum',items:[]},comps:[],sources:[],parts:{}};groups.set(key,it);items.push(it);}
   it.total+=sum(f.comp);it.ref.items.push(ref);it.sources.push(f.unitName+' / '+f.name);
   for(const [sid,v]of Object.entries(f.comp)){if(v<=EPS)continue;let c=it.parts[sid];if(!c){c=it.parts[sid]=[sn(sid),0,{type:'sum',items:[]}];it.comps.push(c)}c[1]+=v;c[2].items.push({...ref,sid});}
  }
  for(const it of groups.values())if(it.sources.length>1)it.name+='（'+it.sources.length+'次投料合并）';
  return items;
}
function matItemsOut() {
  const out = [];
  CATS.forEach(c => R().terminals.filter(s => s.dest.cat === c[0]).forEach(s => {
    const comps = s.pols ? Object.keys(s.pols).filter(k => s.pols[k] > EPS).map(k => [k, s.pols[k],{type:"stream",key:s.key,pollutant:k}])
      : ordSids(Object.keys(s.comp)).filter(k => s.comp[k] > EPS).map(k => [sn(k), s.comp[k],{type:"stream",key:s.key,sid:k}]);
    const prodLike = c[0] === 'product' || c[0] === 'byproduct';
    out.push({ name: s.isLoss ? `${s.unitName}损耗/逸散` : s.name, total: sum(s.comp), comps, cat: c[0],ref:{type:"stream",key:s.key},
      expand: s.pols ? true : prodLike ? UI.mbExpandProd !== false : !!UI.mbExpandAll });
  }));
  return out;
}
function sideRows(items) {
  const rows = [];
  items.forEach(it => {
    const cs = it.comps.filter(c => c[1] > EPS);
    if (it.dash && cs.length <= 1) rows.push([it.name, '-', rb(it.total,it.ref), ra(it.total,it.ref)]);
    else if (it.expand && cs.length === 1) rows.push([it.name, cs[0][0], rb(it.total,it.ref), ra(it.total,it.ref)]);
    else { rows.push([it.name, '-', rb(it.total,it.ref), ra(it.total,it.ref)]); if (it.expand) cs.forEach(c => rows.push(['-', c[0], rb(c[1],c[2]), ra(c[1],c[2])])); }
  });
  return rows;
}
function matModel() {
  const r = R(), L = sideRows(matItemsIn()), Rr = sideRows(matItemsOut());
  const n = Math.max(L.length, Rr.length), pad = ['-', '-', '-', '-'], rows = [];
  for (let i = 0; i < n; i++) rows.push([String(i + 1)].concat(L[i] || pad, Rr[i] || pad));
  return { id: 'mbTable', sheet: '物料平衡表', file: '物料平衡表',
    header: [['序号', { t: '名称', span: 2 }, LB(), 't/a', { t: '名称', span: 2 }, LB(), 't/a']],
    rows, foot: [['-', '合计', '-', rb(r.totalIn,{type:"sum",items:matItemsIn().map(x=>x.ref)}), ra(r.totalIn,{type:"sum",items:matItemsIn().map(x=>x.ref)}), '合计', '-', rb(r.totalOut,{type:"sum",items:matItemsOut().map(x=>x.ref)}), ra(r.totalOut,{type:"sum",items:matItemsOut().map(x=>x.ref)})]] };
}
function roundNote(){return '所有合计按未舍入值加和后显示（最多4位小数）；逐行显示数相加可能有尾差，实际物料量不变。复制及报表导出最多2位小数。'}
function viewMat3() {
  const m = matModel(); MODELS.mb = m;
  const ck = (id, key, def, label) => `<label class="chkl sm"><input type="checkbox" id="${id}" data-ui="${key}" data-bool="1" data-r="1" data-fk="${id}" ${(def ? UI[key] !== false : !!UI[key]) ? 'checked' : ''}> ${label}</label>`;
  return `<section class="panel"><div class="row between"><h3>物料平衡表 <small>版式同样例：左投入 右产出，${LB()} 与 t/a 两列</small></h3>
    <div class="row wrap"><button class="btn primary" data-act="copyTable" data-m="mb">复制表格（粘贴到 Word）</button><button class="ghost" data-act="xlsxTable" data-m="mb">导出本表 Excel</button></div></div>
    <div class="row wrap ctr chks">${ck('mbIn', 'mbExpandIn', true, '投入展开到组分')}${ck('mbProd', 'mbExpandProd', true, '产品展开到组分')}${ck('mbAll', 'mbExpandAll', false, '固废、废水等也展开')}</div>
    <div class="scroll">${renderGrid(m, false)}</div>
    <p class="hint small">${esc(roundNote())} ${LB()} 与 t/a 来自同一套全精度结果：批量 = 年值 ÷ ${U.batches()} 批。废气下面按“污染因子”分项；在来源工序的投料或产出分配区修改对应流股名称。</p></section>`;
}


/* V1.4.3: results display only. The accepted material-balance grid is reused unchanged. */
const pairHead=()=>[['序号',{t:'名称',span:2},LB(),'t/a',{t:'名称',span:2},LB(),'t/a']];
const pairCells=(x)=>x?[x[0],x[1]||'-',rb(x[2],x[3]),ra(x[2],x[3])]:['-','-','-','-'];
const pairLine=(n,L,R)=>[n,...pairCells(L),...pairCells(R)];
function pairModel(key,title,L,Rr,ti,to,extraFoot=[]){
  const rows=Array.from({length:Math.max(L.length,Rr.length)},(_,i)=>pairLine(String(i+1),L[i],Rr[i]));
  const refs=a=>a.filter(x=>x[0]!=='-'&&x[3]).map(x=>x[3]),l=refs(L),rr=refs(Rr);
  const lf=l.length?{type:'sum',items:l}:null,rf=rr.length?{type:'sum',items:rr}:null;
  // Element summary rows can share a parent name; each row reference identifies its own distinct contribution.
  if(extraFoot.length&&extraFoot[0][1]==='投入 − 产出'&&(lf||rf))for(const n of [3,4]){const c=extraFoot[0][n];if(typeof c==='object'&&!c.ref){c.ref={type:'difference',left:l,right:rr};c.unit=n===3?'batch':'year'}}
  return {id:key,sheet:title,file:title,header:pairHead(),rows,foot:[pairLine('-',['合计','-',ti,lf],['合计','-',to,rf]),...extraFoot],ti,to};
}
const pairCheck=(ti,to)=>{
  const diff=ti-to,ok=Math.abs(diff)<=Math.max(1e-9,Math.abs(ti)*1e-12);
  return [pairLine('-',['投入 − 产出','-',diff],null).map((x,i)=>i===5?'校核':i===6?(ok?'平衡':'不平衡'):x)];
};
const pairToggle=(id,def,label)=>`<label class="chkl sm"><input type="checkbox" id="${esc(id)}" data-ui="${esc(id)}" data-bool="1" data-r="1" data-fk="${esc(id)}" ${(def?UI[id]!==false:!!UI[id])?'checked':''}> ${esc(label)}</label>`;
function pairPanel(m,controls='',note='',title=m.sheet){
  MODELS[m.id]=m;
  return `<section class="panel"><div class="row between"><h3>${esc(title)} <small>左投入 右产出，${LB()} 与 t/a 两列</small></h3>
    <div class="row wrap"><button class="btn primary" data-act="copyTable" data-m="${esc(m.id)}">复制表格（粘贴到 Word）</button><button class="ghost" data-act="xlsxTable" data-m="${esc(m.id)}">导出本表 Excel</button></div></div>
    ${controls?`<div class="row wrap ctr chks">${controls}</div>`:''}<div class="scroll">${renderGrid(m,false)}</div>${note}</section>`;
}

/* ---------- 图上数字 ---------- */
const cp = (txt, label) => `<button class="cp" data-act="copyTxt" data-t="${esc(txt)}" title="点击复制">${esc(label == null ? txt : label)}</button>`;
const lines = (items, f) => items.filter(c => c[1] > EPS).map(c => `${c[0]}${f(c[1])}`);
function numsData() {
  const r = R(), res = [];
  r.units.forEach((un, i) => {
    const ev = r.ev[un.id], rows = [];
    const push = (label, total, comp, o) => {
      if (!(total > EPS)) return;
      const items = o && o.pols ? Object.keys(o.pols).map(k => [k, o.pols[k]]) : (o && o.raw ? Object.keys(comp) : ordSids(Object.keys(comp))).map(k => [sn(k), comp[k]]);
      rows.push({ label, total, items, note: o && o.note });
    };
    r.feedList.filter(f => f.uid === un.id).forEach(f => push('进料：' + f.name, sum(f.comp), f.comp, { raw: true }));
    if (sum(ev.up) > EPS) push('上游转入（含循环回用）', sum(ev.up), ev.up);
    push('进入本工序合计', ev.inTot, ev.inlet, { note: '图中工序方块前面汇合后的合计线' });
    const gw = Object.keys(ev.gen).filter(k => r.S[k] && r.S[k].isWater).reduce((t, k) => t + ev.gen[k], 0);
    if (gw > EPS) rows.push({ label: '反应生成水', total: gw, items: [], note: '出料线上括注“含反应生成水”用', gwater: true });
    un.outlets.forEach((o, k) => { for(const st of r.streams.filter(st=>st.uid===un.id&&st.oid===o.id)){const ds=st.dest;push('出料：'+st.name+(ds.kind==='unit'?' → 工序'+(ds.idx+1):' → '+CAT_LABEL[ds.cat]),sum(st.comp),st.comp)} });
    ev.emis.forEach(e => push('产污：' + e.name + ' → ' + CAT_LABEL[e.dest], sum(e.comp), e.comp, { pols: e.pols }));
    if (sum(ev.loss) > EPS) push('损耗/逸散 → ' + CAT_LABEL[un.lossDest || 'fugitive'], sum(ev.loss), ev.loss);
    res.push({ i, un, rows });
  });
  return res;
}
function viewNums() {
  const data = numsData(), u = U.unitL(); const allB = [], allA = []; let cards = '';
  data.forEach(({ i, un, rows }) => {
    let h = '';
    rows.forEach(x => {
      const sh = (v) => v.toString();
      const vb = b(x.total), va = a(x.total),ob=outputText164(U.toB(x.total)),oa=outputText164(U.toA(x.total));
      const cb = lines(x.items, U.toB), ca = lines(x.items, U.toA);
      const fb = (arr,out) => arr.length ? `<div class="boxtxt">${esc(arr.join('、'))}</div>${cp(out.join('\n'), '复制（分行）')}${cp(out.join('、'), '复制（顿号）')}` : '<span class="z">—</span>';
      const fmtLines = (arr, f) => arr.map(s => s);
      if (x.gwater) { h += `<tr><td>${esc(x.label)}<br><small class="muted">${esc(x.note || '')}</small></td><td>${cp(ob,vb)}</td><td>${cp(oa,va)}</td><td>${cp('含反应生成水' + ob,'含反应生成水' + vb)}</td><td>${cp('含反应生成水' + oa,'含反应生成水' + va)}</td></tr>`; return; }
      const cbT = x.items.filter(c => c[1] > EPS).map(c => `${c[0]}${b(c[1])}`), caT = x.items.filter(c => c[1] > EPS).map(c => `${c[0]}${a(c[1])}`);
      const cbO=lines(x.items,v=>outputText164(U.toB(v))),caO=lines(x.items,v=>outputText164(U.toA(v)));
      h += `<tr><td>${esc(x.label)}${x.note ? `<br><small class="muted">${esc(x.note)}</small>` : ''}</td><td>${cp(ob,vb)}</td><td>${cp(oa,va)}</td><td>${fb(cbT,cbO)}</td><td>${fb(caT,caO)}</td></tr>`;
      allB.push(`${un.name}｜${x.label}｜${ob} ${u}/批次｜${cbO.join('、')}`); allA.push(`${un.name}｜${x.label}｜${oa} t/a｜${caO.join('、')}`);
    });
    cards += `<section class="panel"><h3>工序 ${i + 1}　${esc(un.name)} <small>${esc(E.UNIT_TYPES[un.type].label)}</small></h3>
      <div class="scroll"><table class="t res nums"><thead><tr><th>位置</th><th>线上数字（${u}/批次）</th><th>线上数字（t/a）</th><th>虚线框（${u}/批次）</th><th>虚线框（t/a）</th></tr></thead><tbody>${h || '<tr><td colspan="5" class="empty">本工序没有物料。</td></tr>'}</tbody></table></div></section>`;
  });
  return `<section class="panel"><div class="row between"><div><h3>物料平衡图需要的数字</h3>
    <p class="hint">按工序列出图上每条线、每个虚线框要写的数字，${u}/批次 和 t/a 各一套。点击任一数字即复制；虚线框的文字可按“分行”或“顿号”连接复制。数字与物料平衡表同源，不会对不上。</p></div>
    <div class="row wrap"><button class="btn" data-act="copyTxt" data-t="${esc(allB.join('\n'))}">复制全部（${u}/批次）</button><button class="btn" data-act="copyTxt" data-t="${esc(allA.join('\n'))}">复制全部（t/a）</button></div></div></section>` + cards;
}
function numsExportHtml() {
  const u = U.unitL(); let rows = '';
  numsData().forEach(({ i, un, rows: rs }) => rs.forEach(x => {
    const cb = x.items.filter(c => c[1] > EPS).map(c => `${c[0]}${outputText164(U.toB(c[1]))}`).join('、'), ca = x.items.filter(c => c[1] > EPS).map(c => `${c[0]}${outputText164(U.toA(c[1]))}`).join('、');
    rows += `<tr><td>${i + 1} ${esc(un.name)}</td><td>${esc(x.label)}</td><td>${outputText164(U.toB(x.total))}</td><td>${outputText164(U.toA(x.total))}</td><td>${esc(x.gwater ? '含反应生成水' + outputText164(U.toB(x.total)) : cb)}</td><td>${esc(x.gwater ? '含反应生成水' + outputText164(U.toA(x.total)) : ca)}</td></tr>`;
  }));
  return `<h3>物料平衡图需要的数字</h3><table><thead><tr><th>工序</th><th>位置</th><th>线上数字（${u}/批次）</th><th>线上数字（t/a）</th><th>虚线框（${u}/批次）</th><th>虚线框（t/a）</th></tr></thead><tbody>${rows}</tbody></table>`;
}

/* ---------- 单元素平衡表（样例版式） ---------- */
function elementsPresent() {
  const set = {}; R().feedList.forEach(f => { const e = R().elOf(f.comp).el; for (const k in e) set[k] = (set[k] || 0) + e[k]; });for(const s of R().subs)for(const k of Object.keys(s.frac))set[k]??=0;
  return Object.keys(set).sort(elCmp).map(k => [k, set[k]]);
}
function effEl() { const list = elementsPresent(); const t = U.P.elTarget; if (t && list.some(x => x[0] === t)) return t; return list.length ? list.slice().sort((x, y) => y[1] - x[1])[0][0] : ''; }
function elModel(el) {
  const r = R(), S = r.S; const skip = {}; const srcMap = {}, dst = [];
  r.feedList.forEach(f => Object.keys(f.comp).forEach(sid => { const m = f.comp[sid]; if (!(m > EPS)) return; const s = S[sid];
    if (!(s.mode==='formula'||Object.prototype.hasOwnProperty.call(s.frac,el))) { skip[s.name+'（投入缺 '+el+'）'] = 1; return; } const fr = s.frac[el] || 0; if (fr > 0) { const x = srcMap[sid] || (srcMap[sid] = { n1: s.name, n2: '-', pct: fr * 100, amt: 0, sid }); x.amt += m * fr; (x.refs??=[]).push({type:'feed',uid:f.uid,id:f.id,sid,metric:'element',el}); } }));
  const src = ordSids(Object.keys(srcMap)).map(k => srcMap[k]);
  const dmap = {}; const dkeys = [];
  const addD = (key, n1, n2, pct, amt, cat, ref) => { if (!(amt > EPS)) return; const x = dmap[key] || (dmap[key] = (dkeys.push(key), { n1, n2, pct, amt: 0, cat })); x.amt += amt; (x.refs??=[]).push(ref); };
  CATS.forEach(c => r.terminals.filter(s => s.dest.cat === c[0]).forEach(s => {
    for(const [sid,m] of Object.entries(s.comp))if(m>0&&!(S[sid].mode==='formula'||Object.prototype.hasOwnProperty.call(S[sid].frac,el)))skip[S[sid].name+'（产出缺 '+el+'）']=1;
    const nm = s.isLoss ? `${s.unitName}损耗/逸散` : s.name;
    if (s.pols) {
      Object.keys(s.pols).forEach(k => { let m = 0, t = 0; for (const sid in s.polComp[k]) { const x = s.polComp[k][sid]; if (!(x > 0)) continue; t += x; m += x * ((S[sid].frac && S[sid].frac[el]) || 0); }
        addD(s.key + '|' + k, nm, k, t ? m / t * 100 : 0, m, c[0],{type:'stream',key:s.key,pollutant:k,metric:'element',el}); });
    } else {
      const prodLike = c[0] === 'product' || c[0] === 'byproduct';
      ordSids(Object.keys(s.comp)).forEach(sid => { const x = s.comp[sid]; if (!(x > 0)) return; const fr = (S[sid].frac && S[sid].frac[el]) || 0; if (!(fr > 0)) return;
        if (prodLike) addD('p|' + sid, S[sid].name, '-', fr * 100, x * fr, c[0],{type:'stream',key:s.key,sid,metric:'element',el}); else addD(s.key + '|' + sid, nm, S[sid].name, fr * 100, x * fr, c[0],{type:'stream',key:s.key,sid,metric:'element',el}); });
    }
  }));
  const dd = dkeys.map(k => dmap[k]);
  const elementRow = x => [x.n1, (x.n2==='-'?'':x.n2+' · ')+'占比 '+fa(x.pct,4)+'%', x.amt,{type:'sum',items:x.refs}];
  const tS = src.reduce((t, x) => t + x.amt, 0), tD = dd.reduce((t, x) => t + x.amt, 0);
  const use = dd.filter(x => x.cat === 'product' || x.cat === 'byproduct').reduce((t, x) => t + x.amt, 0);
  return {...pairModel('elTable',el+'元素平衡表',src.map(elementRow),dd.map(elementRow),tS,tD),skip:Object.keys(skip),tS,tD,use:tS>0?use/tS*100:0,el};
}
function viewElement3() {
  const list = elementsPresent();
  if (!list.length) return `<section class="panel"><p class="empty">投料中没有填写了元素组成的物质，无法编制元素平衡表。请在“物质”页填写化学式或元素占比。</p></section>`;
  const el = effEl(), m = elModel(el); MODELS.el = m;
  const diff = Math.abs(m.tS - m.tD) / (m.tS || 1);
  const sentence = `由上表可知，${el}元素的综合利用率能够达到${fa(m.use, 2)}%。`;
  const opts = list.map(x => `<option value="${x[0]}" ${x[0] === el ? 'selected' : ''}>${x[0]}</option>`).join('');
  return `<section class="panel"><div class="row between"><h3>${el}元素平衡表 <small>左投入 右产出，${LB()} 与 t/a 两列</small></h3>
    <div class="row wrap ctr"><label class="pf">选择元素<select id="elTarget" data-p="elTarget" data-fk="elTarget" data-t="s" data-r="1">${opts}</select></label>
    <button class="btn primary" data-act="copyTable" data-m="el">复制表格（粘贴到 Word）</button><button class="ghost" data-act="xlsxTable" data-m="el">导出本表 Excel</button></div></div>
    <div class="scroll">${renderGrid(m, false)}</div>
    <p class="${!m.skip.length&&Math.abs(m.tS-m.tD)<1e-9 ? 'okt' : 'bad'}">${m.skip.length?'数据不完整（仅已知小计，不判定平衡）':Math.abs(m.tS-m.tD)<1e-9?'平衡':'不平衡'} · 来源合计 ${fa(U.toA(m.tS))}，去向合计 ${fa(U.toA(m.tD))}，相差 ${fa(U.toA(m.tS - m.tD), 3)} t/a（${(diff * 100).toFixed(3)}%）。</p>
    <p>${esc(sentence)} ${cp(sentence, '复制这句话')}</p>
    <p class="hint small">占比% = 该物质（或废气污染因子）中 ${el} 的质量分数；批次量、年度量均为对应物料量 × 占比。综合利用率 = 进入产品和副产品中的 ${el} ÷ 投料带入的 ${el}。${m.skip.length ? `没有填元素组成、未计入的物质：${esc(m.skip.join('、'))}。` : ''}元素占比按“物质”页填写的化学式或元素占比计算。</p></section>`;
}

/* ---------- 一致性自检 ---------- */
function selfChecks() {
  const r = R(), out = [];
  const rel = (x, y) => Math.abs(x - y) / Math.max(Math.abs(x), 1e-12);
  out.push({ ok: rel(r.totalIn, r.totalOut) < 1e-6, t: '总物料闭合', d: `投入 ${fa(U.toA(r.totalIn))} t/a，产出 ${fa(U.toA(r.totalOut))} t/a` });
  let worst = 0, wu = ''; r.units.forEach(un => { const ev = r.ev[un.id]; const d = ev.inTot > 0 ? rel(ev.inTot, ev.outTot) : 0; if (d > worst) { worst = d; wu = un.name; } });
  out.push({ ok: worst < 1e-6, t: '各工序进出闭合', d: worst < 1e-6 ? `共 ${r.units.length} 个工序均闭合` : `${wu} 偏差 ${(worst * 100).toFixed(4)}%` });
  const eIn = {}, eOut = {}; let nIn = 0;
  r.feedList.forEach(f => { const x = r.elOf(f.comp); for (const k in x.el) eIn[k] = (eIn[k] || 0) + x.el[k]; nIn += x.none; });
  r.terminals.forEach(t => { const x = r.elOf(t.comp); for (const k in x.el) eOut[k] = (eOut[k] || 0) + x.el[k]; });
  const bad = []; Object.keys(eIn).forEach(k => { if (eIn[k] > 1e-9 && rel(eIn[k], eOut[k] || 0) > 5e-4) bad.push(`${k} ${(rel(eIn[k], eOut[k] || 0) * 100).toFixed(2)}%`); });
  out.push({ ok: !bad.length, t: '各元素守恒', d: bad.length ? `偏差：${bad.join('、')}（多因元素占比取整，或摩尔质量与化学式不一致）` : `${Object.keys(eIn).sort(elCmp).join('、')} 来源与去向一致（容差 0.05%）` });
  const gen = Object.keys(r.genAll).filter(k => r.S[k].isWater).reduce((t, k) => t + r.genAll[k], 0), con = Object.keys(r.conAll).filter(k => r.S[k].isWater).reduce((t, k) => t + r.conAll[k], 0);
  const wIn = r.feedList.reduce((t, f) => t + r.waterOf(f.comp), 0), wOut = r.terminals.reduce((t, s) => t + r.waterOf(s.comp), 0);
  out.push({ ok: rel(wIn + gen - con, wOut) < 1e-6 || (wIn + gen < 1e-9), t: '水平衡闭合', d: `带入 ${fa(U.toA(wIn))} + 生成 ${fa(U.toA(gen))} − 消耗 ${fa(U.toA(con))} = 带出 ${fa(U.toA(wOut))} t/a` });
  if (nIn > 1e-9) out.push({ ok: false, info: true, t: '仅计入总质量', d: `${fa(U.toA(nIn))} t/a 的投料按“未填组成”处理，不进入元素平衡` });
  return out;
}
function viewCheck() {
  const rows = selfChecks().map(c => `<li class="${c.ok ? 'okt' : c.info ? 'amber' : 'bad'}"><b>${c.ok ? '✓' : c.info ? '！' : '✗'} ${esc(c.t)}</b>　<span class="muted">${esc(c.d)}</span></li>`).join('');
  return `<section class="panel"><h3>一致性自检</h3><ul class="checks">${rows}</ul><p class="hint small">物料平衡表、图上数字、元素表和水平衡都由同一份计算结果生成，不会出现“图与表不一致”。当旧资料里两处数字对不上时，这里一律以质量、元素守恒为准。</p></section>`;
}

/* ---------- 凑整折算 ---------- */
function scaleOptions() {
  const r = R(), opts = [{ v: 'all', t: '全部产品合计', cur: sum(r.byCat.product) }];
  r.terminals.filter(s => s.dest.cat === 'product').forEach(s => opts.push({ v: 's:' + s.key, t: '产品流股：' + s.name, cur: sum(s.comp) }));
  const pm = r.byCat.product; ordSids(Object.keys(pm)).forEach(k => { if (pm[k] > EPS) opts.push({ v: 'm:' + k, t: '产品中的 ' + sn(k), cur: pm[k] }); });
  return opts;
}
function scaleInfo() {
  const r = R(), t = parseFloat(UI.scaleT), target = isFinite(t) && t > 0 ? t : null;
  if (UI.scaleMode === 'feed') {
    const f = r.feedList.find(x => x.id === UI.scaleFeed) || r.feedList[0]; if (!f) return null;
    const cur = U.toA(f.mass);
    return { mode: 'feed', cur, label: f.name, target, factor: target && cur > 0 ? target / cur : null, feedId: f.id, sug: cur > 0 ? +Number(cur.toPrecision(2)) : null };
  }
  const opts = scaleOptions(), o = opts.find(x => x.v === UI.scaleSel) || opts[0], cur = U.toA(o.cur);
  return { mode: 'prod', cur, label: o.t, target, factor: target && cur > 0 ? target / cur : null, sug: cur > 0 ? +Number(cur.toPrecision(2)) : null };
}
function scaleTargetValue() {
  const i = scaleInfo(); if (!i) return null; if (i.target) return i;
  if ((UI.scaleT === '' || UI.scaleT == null) && i.sug && i.cur > 0) return Object.assign({}, i, { target: i.sug, factor: i.sug / i.cur });
  return i;
}
function viewScale() {
  const r = R(), i0 = scaleInfo(); if (!i0) return '';
  const info = scaleTargetValue(), mode = UI.scaleMode === 'feed' ? 'feed' : 'prod';
  const sel = mode === 'prod'
    ? `<label class="pf">折算对象<select id="scaleSel" data-ui="scaleSel" data-r="1" data-fk="scaleSel">${scaleOptions().map(o => `<option value="${esc(o.v)}" ${o.v === (UI.scaleSel || 'all') ? 'selected' : ''}>${esc(o.t)}</option>`).join('')}</select></label>`
    : `<label class="pf">按哪一项投料定标<select id="scaleFeed" data-ui="scaleFeed" data-r="1" data-fk="scaleFeed">${r.feedList.map(f => `<option value="${esc(f.id)}" ${f.id === i0.feedId ? 'selected' : ''}>${esc(f.unitName)} · ${esc(f.name)}</option>`).join('')}</select></label>`;
  const f = info.factor;
  return `<section class="panel"><h3>凑整折算 <small>所有系数不变，只把全部投料等比例放大或缩小</small></h3>
    <div class="row wrap ctr scalebox"><label class="pf">方式<select id="scaleMode" data-ui="scaleMode" data-r="1" data-fk="scaleMode"><option value="prod" ${mode === 'prod' ? 'selected' : ''}>按目标产量折算</option><option value="feed" ${mode === 'feed' ? 'selected' : ''}>按某项投料量折算</option></select></label>
      ${sel}
      <div class="pf">现在是<b class="cur">${fa(i0.cur)} t/a</b></div>
      <label class="pf">目标（t/a）<input id="scaleT" data-ui="scaleT" data-r="1" data-fk="scaleT" type="number" step="any" inputmode="decimal" class="w-num mono" value="${esc(UI.scaleT == null ? '' : UI.scaleT)}" placeholder="${i0.sug ? i0.sug : ''}"></label>
      <button class="btn primary" data-act="applyScale" ${i0.cur > 0 ? '' : 'disabled'}>折算投料</button></div>
    <p class="hint small">${i0.cur > 0 ? (f ? `点“折算投料”：全部投料 × ${f.toFixed(6)}，折算后“${esc(info.label)}”为 ${fa(info.target)} t/a；废气、废水、固废和各元素同比例变化，转化率、选择性、产污系数都不动。` : '填目标数后点“折算投料”。') + ' 目标留空则用输入框里灰色的建议数（取两位有效数字）。折算前会自动存档，可用页头“撤销”回到折算前。' : '当前没有“产品”类去向的物料，无法按产量折算。请在出料口把成品的去向设为“产品”，或改用“按某项投料量折算”。'}</p></section>`;
}
function applyScale() {
  const inp = document.getElementById('scaleT'); if (inp && inp.value !== '') UI.scaleT = inp.value;
  const info = scaleTargetValue();
  if (!info || !(info.factor > 0) || !isFinite(info.factor)) { toastU('请先填写大于 0 的目标数（当前值为 0 时无法折算）'); return; }
  const f = info.factor, before = info.cur, label = info.label;
  let nAbs = 0; U.P.units.forEach(un => un.feeds.forEach(fd => { if (fd.mode !== 'mol' && fd.mode !== 'stoich') nAbs++; }));
  if (!nAbs) { toastU('所有投料都是“按比例投料”，没有可折算的基准投料。请至少把一项改为“手填投料量”'); return; }
  U.snap();
  U.P.units.forEach(un => un.feeds.forEach(fd => { if (fd.mode === 'mol' || fd.mode === 'stoich') return; const x = Number(fd.mass); if (fd.mass !== '' && isFinite(x)) fd.mass = +(x * f).toPrecision(12); }));
  window.D13.scale(f); UI.scaleT = '';
  U.structural();
  const after = scaleInfo();
  toastU(`已折算：全部投料 × ${f.toFixed(6)}，“${label}”由 ${fa(before)} 变为 ${after ? fa(after.cur) : '—'} t/a（可撤销）`);
}

/* ---------- 复制 / 导出本表 ---------- */
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); ta.remove(); return ok; } catch (e) { return false; }
}
async function copyModel(key) {
  const m = MODELS[key]; if (!m) return;
  const parts=m.local146?(m.exportParts||[m]):[m];const html=parts.map(p=>renderGrid(p,true)).join('<p style="margin:4pt 0"></p>'), tsv=parts.map(p=>[].concat(p.header,p.rows,p.foot||[]).map(r=>r.flatMap(c=>m.local146&&typeof c==='object'&&c.span?[outputCell164(c),...Array(c.span-1).fill('')]:[outputCell164(c)]).join('\t')).join('\n')).join('\n\n');
  try { if (window.ClipboardItem && navigator.clipboard && navigator.clipboard.write) { await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([tsv], { type: 'text/plain' }) })]); toastU('已复制表格，到 Word 里粘贴即可'); return; } } catch (e) {}
  try { const box = document.createElement('div'); box.innerHTML = html; box.style.cssText = 'position:fixed;left:-9999px;top:0;background:#fff;color:#000'; document.body.appendChild(box);
    const sel = getSelection(), rg = document.createRange(); rg.selectNodeContents(box); sel.removeAllRanges(); sel.addRange(rg); const ok = document.execCommand('copy'); sel.removeAllRanges(); box.remove();
    if (ok) { toastU('已复制表格，到 Word 里粘贴即可'); return; } } catch (e) {}
  if (await copyText(tsv)) toastU('已复制为制表符文本，粘贴到 Excel 或 Word 后可转为表格'); else toastU('复制被浏览器拦截，请改用“导出本表 Excel”');
}
async function xlsxModel(key) {
  const m = MODELS[key]; if (!m) return; if (!UI.dl) { toastU('请在浏览器中打开本地文件后导出，或使用本地版'); return; }
  try { await U.loadXlsx(); } catch (e) { toastU('Excel 组件加载失败，请检查网络后重试'); return; }
  let ws;if(m.local146){ws=window.D13.localSheet146(m)}else{const c = document.createElement('div'); c.innerHTML = renderGrid(m, false); const tb = c.querySelector('table');
  ws=XLSX.utils.table_to_sheet(tb);if(key==='mb')window.D13.formatMain(ws);ws['!cols']=[{wch:6},{wch:22},{wch:18},{wch:12},{wch:12},{wch:22},{wch:18},{wch:12},{wch:12}];}
  outputSheet164(ws);const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,m.sheet.slice(0,30));
  const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  U.save(`${m.file}.xlsx`, new Blob([out], { type: 'application/octet-stream' }));
}
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  const act = el.dataset.act;
  if (act === 'copyTxt') { const t = el.dataset.t || ''; const ok = await copyText(t); toastU(ok ? '已复制：' + t.split('\n')[0].slice(0, 40) + (t.indexOf('\n') >= 0 ? '…' : '') : '复制被浏览器拦截，请手动选取'); }
  else if (act === 'copyTable') copyModel(el.dataset.m);
  else if (act === 'xlsxTable') xlsxModel(el.dataset.m);
  else if (act === 'applyScale') applyScale();
});

U.v3 = { matModel, viewMat3, viewNums, numsExportHtml, viewElement3, viewCheck, viewScale, scaleInfo, scaleTargetValue, applyScale, renderGrid, elModel, effEl, elementsPresent, selfChecks, MODELS, pairModel, pairLine, pairPanel, pairToggle, pairCheck };
})();



/* eslint-disable */
(function () {
'use strict';
const U = window.EIAUI;
const { E, UI, esc, fmt:screenFmt, $, $$ } = U;
let exporting164=false;
const fmt=(v,d)=>exporting164&&Number.isFinite(v)?U.output164.text(v):screenFmt(v,d);
const { CATS, CAT_LABEL, PHASE_LABEL, FEED_CATS, UNIT_TYPES } = E;
const sum = E.sum, EPS = 1e-9;
const V = (x) => UI.yr ? U.toA(x) : U.toB(x);
const UL = () => UI.yr ? 't/a' : U.unitL() + '/批';
const det = (id, title, inner) => `<details class="more" id="${id}" ${(UI.open || {})[id] ? 'open' : ''}><summary>${title}</summary>${inner}</details>`;
const nz = (kg, d) => kg > EPS ? fmt(V(kg), d == null ? 3 : d) : '<span class="z">—</span>';
const nzc = (kg,d) => `<td class="num" data-v="${Number(V(kg))}" data-t="n">${kg===0?'0':fmt(V(kg),d==null?4:d)}</td>`;
const sname = (sid) => U.R.S[sid] ? esc(U.R.S[sid].name) : '?';
const phs = (sid) => U.R.S[sid] ? (PHASE_LABEL[U.R.S[sid].phase] || '') : '';
const cut = (s, k) => { const a = Array.from(String(s)); return a.length > k ? a.slice(0, k).join('') + '…' : String(s); };
const pctOf = (a, b) => b > EPS ? fmt(a / b * 100, 2) : '—';
const wrap = (inner, cls) => `<div class="scroll"><table class="t res ${cls || ''}">${inner}</table></div>`;
const ordSids = (keys) => { const idx = {}; U.P.substances.forEach((s, i) => { idx[s.id] = i; });
  return keys.slice().sort((a, b) => ((idx[a] == null ? 1e6 : idx[a]) - (idx[b] == null ? 1e6 : idx[b])) || String(a).localeCompare(String(b))); };
const destLabel = (d) => d.kind === 'unit' ? `→ 工序${d.idx + 1} ${U.R.units[d.idx].name}` : `→ ${CAT_LABEL[d.cat]}`;
const ELORD = ['C', 'H', 'O', 'N', 'S', 'P', 'Cl', 'F', 'Br', 'I', 'Na', 'K', 'Ca', 'Mg', 'Al', 'Fe', 'Cu', 'Zn', 'Mn', 'Cr', 'Ni', 'Pb', 'Hg', 'Cd', 'As'];
const elCmp = (a, b) => { const x = ELORD.indexOf(a), y = ELORD.indexOf(b); return (x < 0 ? 100 : x) - (y < 0 ? 100 : y) || a.localeCompare(b); };
const eqText = (l) => { const co = (c) => (Math.abs(c - 1) < 1e-9 ? '' : (Number.isInteger(c) ? c : +c.toFixed(3)) + ' ');
  return l.R.map(x => co(x.nu) + esc(U.R.S[x.sid].name)).join(' + ') + ' → ' + l.P.map(x => co(x.nu) + esc(U.R.S[x.sid].name)).join(' + '); };

/* ================= 结果：总览 ================= */
function flowSvg() {
  const R = U.R, units = R.units, n = units.length; if (!n) return '';
  const bw = 156, bh = 64, gx = 74, x0 = 24;
  const links = {};
  R.streams.forEach(s => { if (s.dest.kind !== 'unit') return; const t = sum(s.comp); if (t < EPS) return; const k = s.unitIdx + '>' + s.dest.idx; links[k] = (links[k] || 0) + t; });
  const arcs = Object.keys(links).map(k => { const p = k.split('>').map(Number); return { a: p[0], b: p[1], m: links[k] }; }).filter(l => l.b !== l.a + 1);
  arcs.sort((p, q) => Math.abs(p.b - p.a) - Math.abs(q.b - q.a));
  const y0 = 78 + arcs.length * 17;
  const left = (i) => x0 + i * (bw + gx), cx = (i) => left(i) + bw / 2;
  const tags = units.map((u, i) => R.streams.filter(s => s.unitIdx === i && s.dest.kind === 'cat' && sum(s.comp) > EPS).map(s => ({ s, t: sum(s.comp) })));
  const maxT = Math.max(0, ...tags.map(t => t.length));
  const W = x0 * 2 + n * bw + (n - 1) * gx, H = y0 + bh + 18 + maxT * 30 + 10;
  let g = `<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="arh"/></marker></defs>`;
  units.forEach((u, i) => {
    const fm = R.feedList.filter(f => f.uid === u.id).reduce((t, f) => t + sum(f.comp), 0);
    if (fm > EPS) g += `<text x="${cx(i)}" y="${y0 - 28}" class="smut" text-anchor="middle">投料 ${fmt(V(fm), 1)}</text><line x1="${cx(i)}" y1="${y0 - 22}" x2="${cx(i)}" y2="${y0 - 2}" class="fl" marker-end="url(#ar)"/>`;
    const r = R.ev[u.id];
    g += `<g><title>${esc(u.name)}｜${esc(UNIT_TYPES[u.type].label)}｜入 ${fmt(V(r.inTot), 3)} / 出 ${fmt(V(r.outTot), 3)} ${UL()}</title><rect x="${left(i)}" y="${y0}" width="${bw}" height="${bh}" rx="6" class="ubox"/>`
      + `<text x="${cx(i)}" y="${y0 + 24}" class="stxt b" text-anchor="middle">${esc(cut(u.name, 11))}</text>`
      + `<text x="${cx(i)}" y="${y0 + 41}" class="smut" text-anchor="middle">${esc(UNIT_TYPES[u.type].label.split('/')[0])}</text>`
      + `<text x="${cx(i)}" y="${y0 + 56}" class="smut" text-anchor="middle">入 ${fmt(V(r.inTot), 1)}</text></g>`;
  });
  Object.keys(links).forEach(k => {
    const p = k.split('>').map(Number); if (p[1] !== p[0] + 1) return;
    const ya = y0 + bh / 2, xa = left(p[0]) + bw, xb = left(p[1]);
    g += `<line x1="${xa}" y1="${ya}" x2="${xb - 1}" y2="${ya}" class="fl" marker-end="url(#ar)"/><text x="${(xa + xb) / 2}" y="${ya - 6}" class="smut" text-anchor="middle">${fmt(V(links[k]), 1)}</text>`;
  });
  arcs.forEach((l, k) => {
    const yt = y0 - 46 - k * 17, xs = cx(l.a) + 52, xt = cx(l.b) - 52;
    g += `<path d="M${xs} ${y0} V${yt} H${xt} V${y0 - 2}" class="fl arc" marker-end="url(#ar)"/><text x="${(xs + xt) / 2}" y="${yt - 4}" class="smut" text-anchor="middle">${l.b <= l.a ? '循环' : '转入'} ${fmt(V(l.m), 1)}</text>`;
  });
  tags.forEach((arr, i) => {
    if (!arr.length) return;
    const lx = left(i) + 12, last = y0 + bh + 14 + (arr.length - 1) * 30 + 12;
    g += `<line x1="${lx}" y1="${y0 + bh}" x2="${lx}" y2="${last}" class="fl thin"/>`;
    arr.forEach((o, k) => {
      const ty = y0 + bh + 14 + k * 30;
      g += `<g class="tg tg-${o.s.dest.cat}"><title>${esc(o.s.unitName)}·${esc(o.s.name)} → ${esc(CAT_LABEL[o.s.dest.cat])} ${fmt(V(o.t), 3)} ${UL()}</title><line x1="${lx}" y1="${ty + 12}" x2="${lx + 10}" y2="${ty + 12}" class="fl thin"/>`
        + `<rect x="${lx + 10}" y="${ty}" width="${bw - 22}" height="24" rx="4" class="tgbox"/><text x="${lx + 17}" y="${ty + 16}" class="tgtx">${esc(cut(o.s.name, 5))} ${U.fa(V(o.t), 1)}</text></g>`;
    });
  });
  return `<svg class="flowsvg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="工艺物料流向图">${g}</svg>`;
}
function rxnTable(){
const r=U.R;if(!r.rlogs.length)return '<p class="hint">本装置没有化学反应。</p>';
const body=r.rlogs.map(l=>{const u=U.unit(l.uid), x=u.mx,branch=x?.rx.find(q=>q.id===l.rid),b=l.nKeyIn*r.S[l.key].M;
const summary=o=>Object.keys(o).map(s=>sname(s)+' '+fmt(V(o[s]),4)).join(' · ');
return `<tr><td>${esc(u.name)}</td><td>${esc(l.name)}<br>${eqText(l)}${l.rule.corrected?'<br><small>生成量 × '+Number(l.scaleP.toPrecision(12))+'</small>':''}</td><td>${sname(l.key)}</td><td>${fmt(V(b),3)}</td><td>${fmt(x&&x.reactionMode!=='step'&&!x.independent?x.X:l.X*100,2)}</td><td>${x?.reactionMode==='step'?'—':fmt(x?.independent?(l.X?l.Y/l.X*100:100):branch?branch.S:100,2)}</td><td>${fmt(l.convAct*100,2)}</td><td>${summary(l.used)}</td><td>${summary(l.made)}</td></tr>`}).join('');
return wrap(`<thead><tr><th>工序</th><th>反应</th><th>基准组分</th><th>入釜 ${UL()}</th><th>总转化率 %</th><th>选择性 %</th><th>该反应实际转化占入釜 %</th><th>消耗 ${UL()}</th><th>生成 ${UL()}</th></tr></thead><tbody>${body}</tbody>`);
}
function wasteTable() {
  const R = U.R, prod = sum(R.byCat.product); let rows = '';
  CATS.forEach(c => {
    const o = R.byCat[c[0]], t = sum(o); if (t <= EPS) return;
    rows += `<tr class="cat tg-${c[0]}"><td><b>${c[1]}</b></td><td class="num b">${fmt(U.toB(t), 3)}</td><td class="num b">${fmt(U.toA(t), 3)}</td><td class="num b">${pctOf(t, R.totalIn)}</td><td class="num b">${pctOf(t, R.totalOut)}</td><td class="num">${c[0] === 'product' || prod <= EPS ? '—' : fmt(t / prod * 1000, 2)}</td></tr>`;
    U.sumO && ordSids(Object.keys(o)).sort((a, b) => o[b] - o[a]).forEach(sid => { if (!(o[sid] > EPS)) return;
      rows += `<tr class="sub"><td>　${sname(sid)}</td><td class="num">${fmt(U.toB(o[sid]), 3)}</td><td class="num">${fmt(U.toA(o[sid]), 3)}</td><td class="num">${pctOf(o[sid], R.totalIn)}</td><td class="num">${pctOf(o[sid], R.totalOut)}</td><td class="num">${c[0] === 'product' || prod <= EPS ? '—' : fmt(o[sid] / prod * 1000, 2)}</td></tr>`; });
  });
  return wrap(`<thead><tr><th>最终去向 / 物质</th><th>${U.unitL()}/批</th><th>t/a</th><th>占总投料 %</th><th>占总产出 %</th><th>单位产品排放量 kg/t产品</th></tr></thead><tbody>${rows}</tbody>`);
}
function viewOverview() {
  const R = U.R, bc = R.byCat, yb = U.P.basis.period === 'year', ub = U.unitL();
  const diff = R.totalIn - R.totalOut, okc = Math.abs(diff) < 1e-6 * Math.max(1, R.totalIn);
  const kpi = (label, x, cls) => { const A = `${fmt(U.toA(x), 2)}`, B = `${fmt(U.toB(x), 2)}`;
    return `<div class="kpi ${cls}"><span class="kl">${label}</span><b>${yb ? A : B}<small> ${yb ? 't/a' : ub + '/批'}</small></b><span class="ks">${yb ? B + ' ' + ub + '/批' : A + ' t/a'}${cls !== 'k-in' && R.totalIn > EPS ? ` · 占投料 ${fmt(x / R.totalIn * 100, 1)}%` : ''}</span></div>`; };
  let k = kpi('总投料', R.totalIn, 'k-in');
  CATS.forEach(c => { const t = sum(bc[c[0]]); if (t > EPS || c[0] === 'product') k += kpi(c[1], t, 'k-' + c[0]); });
  const legend = CATS.filter(c => R.terminals.some(s => s.dest.cat === c[0])).map(c => `<span class="lg tg-${c[0]}"><i></i>${c[1]}</span>`).join('');
  return `<section class="panel"><div class="kpis">${k}</div>
    <p class="hint">${okc ? '<span class="okt">✓ 总物料闭合</span>' : `<span class="bad">✗ 不闭合，差 ${fmt(V(diff), 4)} ${UL()}</span>`}　投入 ${fmt(V(R.totalIn), 3)} ${UL()}，产出 ${fmt(V(R.totalOut), 3)} ${UL()}；年生产 ${U.batches()} 批，${yb ? '批量 = 年值 ÷ 批数' : '年值 = 批量 × 批数'}。${R.hasBack ? `含循环物流，迭代 ${R.iterations} 次${R.converged ? '收敛' : '未收敛'}。` : ''}</p></section>
    ${window.D13.multiTargetUI()}
    ${U.v3.viewScale()}
    <section class="panel"><h3>工艺物料流向（${UL()}）</h3><div class="scroll flow">${flowSvg()}</div><div class="legend">${legend}</div></section>
    ${U.v3.viewCheck()}
    <section class="panel"><h3>反应过程：转化率与选择性</h3>${rxnTable()}
      <p class="hint small">入釜量已扣除投料废气。各反应按总转化率与选择性计算，实际消耗受库存约束。</p></section>
    <section class="panel"><h3>最终产出与废弃比例系数</h3>${wasteTable()}
      <p class="hint small">占总投料 % 即各类去向的比例系数；单位产品排放量按“产品”类去向的总量折算。</p></section>`;
}

/* ================= 结果：物料平衡表 ================= */
function matIn() {
  const R = U.R, prod = sum(R.byCat.product); let rows = '', no = 0;
  R.feedList.forEach(f => {
    const tot = sum(f.comp); no++;
    rows += `<tr class="grp"><td>${no}</td><td>${esc(f.unitName)}</td><td><b>${esc(f.name)}</b></td><td>${FEED_CATS[f.cat] || ''}</td><td class="num">100.00</td><td class="num b">${fmt(U.toB(tot), 3)}</td><td class="num b">${fmt(U.toA(tot), 3)}</td><td class="num">${pctOf(tot, R.totalIn)}</td><td class="num">${prod > EPS ? fmt(tot / prod * 1000, 2) : '—'}</td></tr>`;
    ordSids(Object.keys(f.comp)).forEach(sid => { const m = f.comp[sid]; if (!(m > EPS)) return;
      rows += `<tr class="sub"><td></td><td></td><td>　└ ${sname(sid)}</td><td>${phs(sid)}</td><td class="num">${pctOf(m, tot)}</td><td class="num">${fmt(U.toB(m), 3)}</td><td class="num">${fmt(U.toA(m), 3)}</td><td class="num">${pctOf(m, R.totalIn)}</td><td class="num">${prod > EPS ? fmt(m / prod * 1000, 2) : '—'}</td></tr>`; });
  });
  rows += `<tr class="tot"><td colspan="4">投入合计</td><td class="num">100.00</td><td class="num">${fmt(U.toB(R.totalIn), 3)}</td><td class="num">${fmt(U.toA(R.totalIn), 3)}</td><td class="num">100.00</td><td class="num">${prod > EPS ? fmt(R.totalIn / prod * 1000, 2) : '—'}</td></tr>`;
  return wrap(`<thead><tr><th>序号</th><th>投料工序</th><th>物料 / 组分</th><th>类别 / 相态</th><th>组分含量 %</th><th>${U.unitL()}/批</th><th>t/a</th><th>占总投入 %</th><th>单耗 kg/t产品</th></tr></thead><tbody>${rows || '<tr><td colspan="9" class="empty">没有投料。</td></tr>'}</tbody>`);
}
function matOut() {
  const R = U.R; let rows = '', no = 0;
  CATS.forEach(c => {
    const ss = R.terminals.filter(s => s.dest.cat === c[0]); if (!ss.length) return;
    const ct = sum(R.byCat[c[0]]); no++;
    rows += `<tr class="cat tg-${c[0]}"><td>${no}</td><td><b>${c[1]}</b></td><td></td><td><b>小计</b></td><td></td><td></td><td class="num b">${fmt(U.toB(ct), 3)}</td><td class="num b">${fmt(U.toA(ct), 3)}</td><td class="num b">${pctOf(ct, R.totalOut)}</td></tr>`;
    ss.forEach(s => { const st = sum(s.comp);
      rows += `<tr class="grp"><td></td><td></td><td>${esc(s.unitName)} · ${esc(s.name)}</td><td>（该流股合计）</td><td></td><td class="num">100.00</td><td class="num">${fmt(U.toB(st), 3)}</td><td class="num">${fmt(U.toA(st), 3)}</td><td class="num">${pctOf(st, R.totalOut)}</td></tr>`;
      ordSids(Object.keys(s.comp)).forEach(sid => { const m = s.comp[sid]; if (!(m > EPS)) return;
        rows += `<tr class="sub"><td></td><td></td><td></td><td>　└ ${sname(sid)}</td><td>${phs(sid)}</td><td class="num">${pctOf(m, st)}</td><td class="num">${fmt(U.toB(m), 3)}</td><td class="num">${fmt(U.toA(m), 3)}</td><td class="num">${pctOf(m, R.totalOut)}</td></tr>`; });
    });
  });
  const diff = R.totalIn - R.totalOut;
  rows += `<tr class="tot"><td colspan="6">产出合计</td><td class="num">${fmt(U.toB(R.totalOut), 3)}</td><td class="num">${fmt(U.toA(R.totalOut), 3)}</td><td class="num">100.00</td></tr>`
    + `<tr class="tot"><td colspan="6">投入 − 产出（应为 0）</td><td class="num">${fmt(U.toB(diff), 4)}</td><td class="num">${fmt(U.toA(diff), 4)}</td><td class="num">${R.totalIn > EPS ? fmt(R.totalOut / R.totalIn * 100, 3) + '%' : ''}</td></tr>`;
  return wrap(`<thead><tr><th>序号</th><th>最终去向</th><th>来源（工序 · 出料口）</th><th>物料 / 组分</th><th>相态</th><th>组分含量 %</th><th>${U.unitL()}/批</th><th>t/a</th><th>占总产出 %</th></tr></thead><tbody>${rows || '<tr><td colspan="9" class="empty">没有产出。</td></tr>'}</tbody>`);
}
function viewMat() {
  return U.v3.viewMat3() + det('more_mat', '明细表：各物料、各组分的含量、占比与单耗', `<section class="panel"><h3>物料平衡表：投入</h3>${matIn()}</section><section class="panel"><h3>物料平衡表：产出</h3>${matOut()}
    <p class="hint small">批次 = 年值 ÷ ${U.batches()} 批（年值基准）；单耗按“产品”类产出总量折算。</p></section>`);
}

/* ================= 结果：批次分工序表 ================= */
function viewBatch() {
  const R = U.R; let out = '';
  R.units.forEach((u, i) => {
    const r = R.ev[u.id]; const keys = new Set();
    [r.inlet, r.gen, r.con, r.loss].forEach(o => Object.keys(o).forEach(k => keys.add(k))); r.outs.forEach(o => Object.keys(o).forEach(k => keys.add(k)));
    const emi = {}; r.emis.forEach(e => { for (const k in e.comp) { keys.add(k); emi[k] = (emi[k] || 0) + e.comp[k]; } });
    const ids = ordSids([...keys]).filter(sid => R.S[sid] && ((r.inlet[sid] || 0) > EPS || (r.gen[sid] || 0) > EPS || (r.loss[sid] || 0) > EPS || (emi[sid] || 0) > EPS || r.outs.some(o => (o[sid] || 0) > EPS)));
    const heads = u.outlets.map((o, k) => `<th>${esc(o.name)}<br><small>${esc(R.streams.filter(s=>s.uid===u.id&&s.oid===o.id).map(s=>destLabel(s.dest)+(s.pct!==100?' '+s.pct+'%':'')).join(' / '))}</small></th>`).join('');
    const T = { feed: 0, up: 0, con: 0, gen: 0, loss: 0, em: 0, outs: u.outlets.map(() => 0), tout: 0, d: 0 };
    let rows = '';
    ids.forEach(sid => {
      const feed = (r.inlet[sid] || 0) - (r.up[sid] || 0), up = r.up[sid] || 0, con = r.con[sid] || 0, gen = r.gen[sid] || 0, loss = r.loss[sid] || 0, em = emi[sid] || 0;
      const os = r.outs.map(o => o[sid] || 0), tout = os.reduce((a, b) => a + b, 0), d = (r.inlet[sid] || 0) + gen - con - loss - em - tout;
      T.feed += feed; T.up += up; T.con += con; T.gen += gen; T.loss += loss; T.em += em; os.forEach((x, k) => { T.outs[k] += x; }); T.tout += tout; T.d += d;
      rows += `<tr><td>${sname(sid)}</td><td>${phs(sid)}</td>${nzc(feed)}${nzc(up)}${nzc(con)}${nzc(gen)}${nzc(loss)}${nzc(em)}${os.map(x => nzc(x)).join('')}${nzc(tout)}<td class="num">${fmt(V(d), 4)}</td></tr>`;
    });
    rows += `<tr class="tot"><td colspan="2">合计</td>${nzc(T.feed)}${nzc(T.up)}${nzc(T.con)}${nzc(T.gen)}${nzc(T.loss)}${nzc(T.em)}${T.outs.map(x => nzc(x)).join('')}${nzc(T.tout)}<td class="num">${fmt(V(T.d), 4)}</td></tr>`;
    const logs = r.rlog.map(l => `<li><b>${esc(l.name)}</b>：${eqText({ R: l.R, P: l.P })}；关键组分 ${sname(l.key)}，转化率 ${l.nKeyIn > 0 ? fmt(l.convAct * 100, 2) : '—'}%（设定 ${fmt(l.X * 100, 2)}%）</li>`).join('');
    out += `<section class="panel"><h3>工序 ${i + 1}　${esc(u.name)} <small>${esc(UNIT_TYPES[u.type].label)}</small></h3>
      <p class="hint small">进料 ${fmt(V(r.inTot), 3)} ${UL()}，出料、产污与损耗 ${fmt(V(r.outTot), 3)} ${UL()}。</p>
      ${wrap(`<thead><tr><th>物质</th><th>相态</th><th>直接投料</th><th>上游转入</th><th>反应消耗</th><th>反应生成</th><th>损耗/逸散</th><th>产污</th>${heads}<th>出料合计</th><th>平衡差</th></tr></thead><tbody>${rows}</tbody>`)}
      ${logs ? `<ul class="rlist">${logs}</ul>` : ''}</section>`;
  });
  return out || '<section class="panel"><p class="empty">没有工序。</p></section>';
}

/* ================= 结果：水平衡表 ================= */

const p4Components=(records,expand)=>{
  const rows=[];
  for(const x of records){
    rows.push([x.name,x.detail,sum(x.comp),x.ref]);
    if(expand)for(const sid of ordSids(Object.keys(x.comp)))if(x.comp[sid]>EPS)rows.push(['-',U.R.S[sid]?.name||sid,x.comp[sid],{...x.ref,sid}]);
  }
  return rows;
}
function viewP4(forExport=false){
  const r=U.R,V3=U.v3;
  return r.units.map((u,i)=>{
    const ev=r.ev[u.id];
    const ins=r.feedList.filter(f=>f.uid===u.id).map(f=>({name:f.name,detail:u.name+' · 新投料',comp:f.comp,ref:{type:'feed',uid:f.uid,id:f.id}}));
    for(const a of ev.arrivals){
      const s=r.streams.find(s=>s.key===a.key);
      if(s&&sum(a.comp)>0)ins.push({name:s.name,detail:s.unitName+' · '+(s.unitIdx>=i?'循环回用':'上游转入'),comp:a.comp,ref:{type:'arrival',uid:u.id,key:a.key}});
    }
    const outs=r.streams.filter(s=>s.uid===u.id&&sum(s.comp)>0).map(s=>({name:s.name,detail:u.name+' · '+destLabel(s.dest),comp:s.comp,ref:{type:'stream',key:s.key}}));
    const ti=ins.reduce((a,x)=>a+sum(x.comp),0),to=outs.reduce((a,x)=>a+sum(x.comp),0);
    const ik='p4In_'+u.id,ok='p4Out_'+u.id;
    const title=String(i+1).padStart(2,'0')+' '+u.name+' · 分工序物料平衡';
    const m=V3.pairModel('p4_'+u.id,title,p4Components(ins,forExport||!!UI[ik]),p4Components(outs,forExport||!!UI[ok]),ti,to,V3.pairCheck(ti,to));
    if(forExport)return `<h3>${esc(title)}</h3>${V3.renderGrid(m,false)}`;
    return V3.pairPanel(m,V3.pairToggle(ik,false,'投入展开到组分')+V3.pairToggle(ok,false,'产出展开到组分'));
  }).join('')+(forExport?'':window.D13.stageResult146('mat'));
}
function viewWater(forExport=false){
  const R=U.R,S=R.S,W=R.waterOf,V3=U.v3;
  if(!Object.keys(S).some(k=>S[k].isWater))return `<section class="panel"><p class="empty">还没有物质被标记为“水”。请在“物质”页给水（H2O）勾选“计入水平衡”。</p></section>`;
  const ins=[],outs=[];
  R.feedList.forEach(f=>{const w=W(f.comp);if(w>EPS)ins.push(['带入水：'+f.name,f.unitName+' · '+(FEED_CATS[f.cat]||''),w,{type:'feed',uid:f.uid,id:f.id,metric:'water'}]);});
  R.rlogs.forEach(l=>{
    let w=0,c=0;
    for(const k in l.made)if(S[k]&&S[k].isWater)w+=l.made[k];
    for(const k in l.used)if(S[k]&&S[k].isWater)c+=l.used[k];
    if(w>EPS)ins.push(['反应生成水：'+l.name,l.unitName+' · 反应生成',w,{type:'rx',uid:l.uid,rid:l.rid,field:'made',metric:'water'}]);
    if(c>EPS)outs.push(['反应消耗水：'+l.name,l.unitName+' · 反应消耗',c,{type:'rx',uid:l.uid,rid:l.rid,field:'used',metric:'water'}]);
  });
  R.terminals.forEach(s=>{const w=W(s.comp);if(w>EPS)outs.push([s.name,s.unitName+' · '+CAT_LABEL[s.dest.cat],w,{type:'stream',key:s.key,metric:'water'}]);});
  const tin=ins.reduce((a,x)=>a+x[2],0),tout=outs.reduce((a,x)=>a+x[2],0);
  let html=V3.pairPanel(V3.pairModel('waterTotal','总水平衡',ins,outs,tin,tout,V3.pairCheck(tin,tout)));
  R.units.forEach((u,i)=>{
    const r=R.ev[u.id],feed=W(r.inlet)-W(r.up),up=W(r.up),gen=W(r.gen),con=W(r.con),loss=W(r.loss)+r.emis.reduce((a,e)=>a+W(e.comp),0),outT=r.outs.reduce((a,o)=>a+W(o),0);
    const I=[['投料带入',u.name,feed,{type:'unit',uid:u.id,field:'feed',metric:'water'}],['上游转入',u.name,up,{type:'unit',uid:u.id,field:'up',metric:'water'}],['反应生成',u.name,gen,{type:'unit',uid:u.id,field:'gen',metric:'water'}]];
    const O=[['反应消耗',u.name,con,{type:'unit',uid:u.id,field:'con',metric:'water'}],['损耗/产污带出',u.name,loss,{type:'unit',uid:u.id,field:'lossEmis',metric:'water'}],['出料带出',u.name,outT,{type:'unit',uid:u.id,field:'outs',metric:'water'}]];
    const ti=feed+up+gen,to=con+loss+outT;
    html+=V3.pairPanel(V3.pairModel('water_'+u.id,String(i+1).padStart(2,'0')+' '+u.name+' · 分工序水平衡',I,O,ti,to,V3.pairCheck(ti,to)));
  });
  // This is supporting stream composition data, not an independent balance.
  // Keep its existing columns and show batch and year quantities together.
  const both=(x,ref)=>`<td class="num" data-t="n" data-v="${U.toB(x)}"${window.D13.registerTrace151(ref,U.toB(x),"batch")}>${fmt(U.toB(x),4)}</td><td class="num" data-t="n" data-v="${U.toA(x)}"${window.D13.registerTrace151(ref,U.toA(x),"year")}>${fmt(U.toA(x),4)}</td>`;
  const srows=R.streams.filter(s=>sum(s.comp)>EPS).map(s=>{const t=sum(s.comp),w=W(s.comp);return `<tr><td>${esc(s.unitName)}</td><td>${esc(s.name)}</td><td>${esc(destLabel(s.dest))}</td>${both(t,{type:"stream",key:s.key})}${both(w,{type:"stream",key:s.key,metric:"water"})}<td class="num">${pctOf(w,t)}</td></tr>`;}).join('');
  return html+`<section class="panel"><h3>各流股含水量</h3>
    ${wrap(`<thead><tr><th rowspan="2">来源工序</th><th rowspan="2">流股</th><th rowspan="2">去向</th><th colspan="2">流股总量</th><th colspan="2">其中水</th><th rowspan="2">含水率 %</th></tr><tr><th>${U.unitL()}/批次</th><th>t/a</th><th>${U.unitL()}/批次</th><th>t/a</th></tr></thead><tbody>${srows}</tbody>`)}
    <p class="hint small">水 = 在“物质”页标记为“计入水平衡”的物质（H2O 会自动识别）。含结晶水或溶液中的水按所填化学式/组分分别计入。</p></section>`+(forExport?'':window.D13.stageResult146('water'));
}

/* ================= 结果：元素平衡表 ================= */

function elTable(ins,outs,title,key){
  const R=U.R,V3=U.v3;
  const calc=it=>{const r=R.elOf(it.comp);return {label:it.label,el:r.el,none:r.none,other:r.other,tot:sum(it.comp),ref:it.ref};};
  const I=ins.map(calc),O=outs.map(calc),all=I.concat(O),set={};
  all.forEach(x=>{for(const e in x.el)if(x.el[e]>1e-12)set[e]=1;});
  const cols=Object.keys(set).sort(elCmp);
  if(all.some(x=>x.none>EPS))cols.push('#none');
  if(all.some(x=>x.other>EPS))cols.push('#other');
  const cn=c=>c==='#none'?'未填组成的物质':c==='#other'?'元素占比未涵盖部分':c;
  const val=(x,c)=>c==='#none'?x.none:c==='#other'?x.other:(x.el[c]||0);
  const flatten=records=>records.flatMap(x=>[[x.label,'物料合计',x.tot,x.ref],...cols.filter(c=>val(x,c)!==0).map(c=>['-',cn(c),val(x,c),{...x.ref,metric:'element',el:c}])]);
  const tI=cols.map(c=>I.reduce((a,x)=>a+val(x,c),0)),tO=cols.map(c=>O.reduce((a,x)=>a+val(x,c),0));
  const TI=I.reduce((a,x)=>a+x.tot,0),TO=O.reduce((a,x)=>a+x.tot,0);
  const extra=[];
  cols.forEach((c,i)=>{
    extra.push(V3.pairLine('-',['元素合计',cn(c),tI[i],{type:'sum',items:I.map(x=>({...x.ref,metric:'element',el:c}))}],['元素合计',cn(c),tO[i],{type:'sum',items:O.map(x=>({...x.ref,metric:'element',el:c}))}]));
    extra.push(V3.pairLine('-',['投入 − 产出',cn(c),tI[i]-tO[i],{type:'difference',left:I.map(x=>({...x.ref,metric:'element',el:c})),right:O.map(x=>({...x.ref,metric:'element',el:c}))}],null).map((x,j)=>j===5?'产出 / 投入':j===6?(tI[i]>EPS?fmt(tO[i]/tI[i]*100,3)+'%':'—'):x));
  });
  extra.push(V3.pairLine('-',['投入 − 产出','物料合计',TI-TO,{type:'difference',left:I.map(x=>x.ref),right:O.map(x=>x.ref)}],null).map((x,j)=>j===5?'产出 / 投入':j===6?(TI>EPS?fmt(TO/TI*100,3)+'%':'—'):x));
  const note=all.some(x=>x.none>EPS||x.other>EPS)?'<p class="bad">元素数据不完整：存在未填组成或元素占比未涵盖部分，仅展示已知元素及缺失量，不判定元素平衡。</p>':'';
  return V3.pairPanel(V3.pairModel(key,title,flatten(I),flatten(O),TI,TO,extra),'',note);
}
function elItems(scope) {
  const R = U.R;
  if (scope === 'all') return { ins: R.feedList.map(f => ({ label: f.unitName + ' · ' + f.name, comp: f.comp,ref:{type:'feed',uid:f.uid,id:f.id} })), outs: R.terminals.map(s => ({ label: s.unitName + ' · ' + s.name + ' → ' + CAT_LABEL[s.dest.cat], comp: s.comp,ref:{type:'stream',key:s.key} })) };
  const u = R.units.find(x => x.id === scope); if (!u) return null; const r = R.ev[u.id];
  const ins = R.feedList.filter(f => f.uid === u.id).map(f => ({ label: '投料 · ' + f.name, comp: f.comp,ref:{type:'feed',uid:f.uid,id:f.id} }));
  if (sum(r.up) > EPS) ins.push({ label: '上游/循环转入', comp: r.up,ref:{type:'unit',uid:u.id,field:'up'} });
  const outs = R.streams.filter(s => s.uid === u.id && sum(s.comp) > EPS).map(s => ({ label: s.name + ' ' + destLabel(s.dest), comp: s.comp,ref:{type:'stream',key:s.key} }));
  return { ins, outs };
}
function viewElementOld(forExport) {
  const R = U.R; let scope = UI.elScope; if (scope !== 'all' && !R.units.some(u => u.id === scope)) scope = UI.elScope = 'all';
  const opts = `<option value="all" ${scope === 'all' ? 'selected' : ''}>全流程（总投料 → 最终去向）</option>` + R.units.map((u, i) => `<option value="${u.id}" ${scope === u.id ? 'selected' : ''}>工序 ${i + 1}　${esc(u.name)}</option>`).join('');
  const it = elItems(scope);
  const head = `<section class="panel"><div class="row wrap ctr"><label class="pf">统计范围<select id="elScope" data-fk="elScope" data-act="elScope">${opts}</select></label></div>
    <p class="hint small">元素质量 = 物料质量 × 该物质的元素质量分数。元素分数来自“物质”页的化学式或元素占比；没有填写元素组成的物质单独列为“未填组成”。</p></section>`;
  if (forExport) {
    let h = elTable(elItems('all').ins,elItems('all').outs,'元素平衡表：全流程','elMulti_all');
    return h;
  }
  return head+elTable(it.ins,it.outs,'元素平衡表：'+(scope==='all'?'全流程':(R.units.find(u=>u.id===scope)||{}).name),'elMulti_'+scope);
}
function viewElement() {
  return U.v3.viewElement3() + det('more_el', '多元素总表：所有元素放在一张表里，可选统计范围（全流程或单个工序）', viewElementOld())+window.D13.stageResult146('element');
}
function elementUnitsExport() {
  const R = U.R; return R.units.map((u, i) => { const it = elItems(u.id); return elTable(it.ins,it.outs,'工序 '+(i+1)+' '+u.name+' · 元素平衡','elMulti_'+u.id); }).join('');
}

/* ================= 结果：物质去向 / 流股 ================= */
function viewDest() {
  const R = U.R, S = R.S, feedBy = {};
  R.feedList.forEach(f => { for (const sid in f.comp) feedBy[sid] = (feedBy[sid] || 0) + f.comp[sid]; });
  const cats = CATS.map(c => c[0]).filter(c => sum(R.byCat[c]) > EPS);
  const keys = new Set([...Object.keys(feedBy), ...Object.keys(R.genAll), ...Object.keys(R.conAll)]); cats.forEach(c => Object.keys(R.byCat[c]).forEach(k => keys.add(k)));
  const ids = ordSids([...keys]).filter(sid => S[sid]);
  const T = { feed: 0, gen: 0, con: 0, cats: cats.map(() => 0), out: 0 }; let rows = '', prow = '';
  ids.forEach(sid => {
    const feed = feedBy[sid] || 0, gen = R.genAll[sid] || 0, con = R.conAll[sid] || 0, cs = cats.map(c => R.byCat[c][sid] || 0), out = cs.reduce((a, b) => a + b, 0);
    if (feed + gen + con + out < EPS) return;
    T.feed += feed; T.gen += gen; T.con += con; cs.forEach((x, k) => { T.cats[k] += x; }); T.out += out;
    rows += `<tr><td>${sname(sid)}</td><td>${phs(sid)}</td>${nzc(feed)}${nzc(gen)}${nzc(con)}${cs.map(x => nzc(x)).join('')}${nzc(out)}<td class="num">${fmt(V(feed + gen - con - out), 4)}</td></tr>`;
    if (out > EPS) prow += `<tr><td>${sname(sid)}</td><td>${phs(sid)}</td>${cs.map(x => `<td class="num">${x > EPS ? fmt(x / out * 100, 2) : '<span class="z">—</span>'}</td>`).join('')}<td class="num">100.00</td></tr>`;
  });
  rows += `<tr class="tot"><td colspan="2">合计</td>${nzc(T.feed)}${nzc(T.gen)}${nzc(T.con)}${T.cats.map(x => nzc(x)).join('')}${nzc(T.out)}<td class="num">${fmt(V(T.feed + T.gen - T.con - T.out), 4)}</td></tr>`;
  const ch = cats.map(c => `<th>${CAT_LABEL[c]}</th>`).join('');
  return `<section class="panel"><h3>各物质的投入、反应与去向 <small>单位 ${UL()}</small></h3>
    ${wrap(`<thead><tr><th>物质</th><th>相态</th><th>总投入</th><th>反应生成</th><th>反应消耗</th>${ch}<th>产出合计</th><th>平衡差</th></tr></thead><tbody>${rows}</tbody>`)}
    <p class="hint small">平衡差 = 投入 + 反应生成 − 反应消耗 − 产出。不自动生成未识别副产物。</p></section>
    <section class="panel"><h3>各物质最终去向比例 <small>占该物质产出 %</small></h3>
    ${wrap(`<thead><tr><th>物质</th><th>相态</th>${ch}<th>合计</th></tr></thead><tbody>${prow}</tbody>`)}</section>`;
}
function streamState(m) {
  const t = m.s + m.l + m.g, has = (k) => m[k] > 0.005 * t; const a = ['s', 'l', 'g'].filter(has).join('');
  return ({ s: '固体', l: '液体', g: '气体', sl: '固液混合', sg: '固气混合', lg: '气液混合', slg: '固液气混合' })[a] || '—';
}
function viewStreams() {
  const R = U.R, S = R.S; let rows = '';
  R.streams.forEach(s => {
    const t = sum(s.comp); if (t < EPS) return; const m = { s: 0, l: 0, g: 0 };
    if(s.phase)m[s.phase]=t;
    const comp = ordSids(Object.keys(s.comp)).filter(k => s.comp[k] > EPS).sort((a, b) => s.comp[b] - s.comp[a]).map(k => `${sname(k)} ${fmt(s.comp[k] / t * 100, 2)}%`).join('；');
    rows += `<tr><td>${esc(s.unitName)}</td><td>${esc(s.name)}</td><td>${esc(destLabel(s.dest))}</td><td class="num b">${fmt(V(t), 3)}</td>${nzc(m.s)}${nzc(m.l)}${nzc(m.g)}<td>${s.phase?PHASE_LABEL[s.phase]+'出口':s.isEmis?(s.key.endsWith('|pre')?'投料扣除':'B1 分配前扣除'):'其他损耗'}</td><td class="small">${comp}</td></tr>`;
  });
  return `<section class="panel"><h3>流股明细与分配出口 <small>单位 ${UL()}</small></h3>
    ${wrap(`<thead><tr><th>来源工序</th><th>流股</th><th>去向</th><th>总量</th><th>固出口</th><th>液出口</th><th>气出口</th><th>出口类别</th><th>组成（质量%）</th></tr></thead><tbody>${rows}</tbody>`)}
    <p class="hint small">气、固、液仅是分配出口编号，不代表物料实际相态；扣除项独立列示，不再按物质相态推定出口。</p></section>`;
}

/* ================= 结果页框架 ================= */
const RT = [['overview','总览与折算',viewOverview], ['mat','物料平衡表',viewMat], ['p4','P4 分工序物料平衡',viewP4], ['water','水平衡表',viewWater], ['element','元素平衡表',viewElement], ['nums','图上数字',()=>U.v3.viewNums()], ['batch','批次分工序表',viewBatch], ['dest', '物质去向', viewDest], ['streams', '流股明细', viewStreams]];
function viewResults() {
  if (!U.R) return `<section class="panel"><p class="bad">计算出错：${esc(UI.msg)}</p></section>`;
  if (!U.R.units.length) return `<section class="panel"><p class="empty">还没有工序。请先在“工艺与反应”里添加工序。</p></section>`;
  if (!RT.some(t => t[0] === UI.rtab)) UI.rtab = 'overview';
  const bar = `<div class="rbar"><div class="subtabs" role="tablist">${RT.map(t => `<button role="tab" class="${UI.rtab === t[0] ? 'on' : ''}" data-act="rtab" data-v="${t[0]}">${t[1]}</button>`).join('')}</div></div>`;
  return bar + RT.find(t => t[0] === UI.rtab)[2]();
}

/* ================= 页面外壳 ================= */
function bodyHtml(){return window.D13.body(viewResults)}
function snapFocus() { const a = document.activeElement; if (!a || !a.dataset || !a.dataset.fk) return null; let s = null, e = null; try { s = a.selectionStart; e = a.selectionEnd; } catch (x) {} return { fk: a.dataset.fk, s, e }; }
function restoreFocus(f) {
  if (UI.focusKey) { f = { fk: UI.focusKey }; UI.focusKey = null; } if (!f) return;
  const el = Array.from(document.querySelectorAll('[data-fk]')).find(x => x.dataset.fk === f.fk); if (!el) return;
  try { el.focus({ preventScroll: true }); if (f.s != null && el.type === 'text') el.setSelectionRange(f.s, f.e); } catch (x) {}
}
function render() {
  const f = snapFocus(), sy = window.scrollY, app = $('#app'); if (!app) return;
  const scs = $$('.scroll').map(n => n.scrollLeft);
  const navY=$('#rail .navscroll')?.scrollTop||0, navFocus=document.activeElement?.dataset?.do==='tree'?document.activeElement.dataset.a:null;
  window.D13.startTrace151();try{app.innerHTML=window.D13.frame(bodyHtml());window.D13.after()}finally{window.D13.endTrace151()}
  $$('.scroll').forEach((n, i) => { if (scs[i]) n.scrollLeft = scs[i]; });
  const navRail=$('#rail .navscroll');if(navRail)navRail.scrollTop=navY;
  if(navFocus){const button=$$('#rail [data-do=tree]').find(n=>n.dataset.a===navFocus);button?.focus({preventScroll:true})}
  window.scrollTo(0, sy); restoreFocus(f);
}
let pending = false, down = false;
function flush() { if (!pending || down) return; pending = false; render(); }
function requestRender() { pending = true; if (!down) setTimeout(flush, 0); }
document.addEventListener('pointerdown', () => { down = true; }, true);
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, () => { down = false; if (pending) setTimeout(flush, 0); }, true));
window.addEventListener('blur', () => { down = false; });
U.render = render; U.requestRender = requestRender;

/* ================= 数据操作 ================= */
function toast(msg) { const t = $('#toast'); if (!t) return; t.textContent = msg; t.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => { t.hidden = true; }, 4500); }
UI.hist = []; UI.yr = false; UI.dl = undefined;
function snap() { /* V1.6.1 centrally captures committed enterprise edits in save(). */ }
function setProject(p, tab) {
  U.P = U.normalize(p); UI.unit = U.P.units[0] ? U.P.units[0].id : null; UI.sub = 'feeds'; UI.elScope = 'all'; UI.scaleT = ''; UI.yr = U.P.basis.period === 'year'; if (tab) UI.tab = tab; U.structural();
}
function fixKeys() {
  U.P.units.forEach(u => u.reactions.forEach(r => { const ok = r.reactants.some(x => x.sid && x.sid === r.key); if (!ok) { const f = r.reactants.find(x => x.sid); r.key = f ? f.sid : ''; } }));
}
function parseEq(rid) {
  const u = U.curUnit(), r = u && u.reactions.find(x => x.id === rid), inp = $('#eq_' + rid); if (!r || !inp) return;
  const txt = inp.value.trim(); if (!txt) return;
  const parts = txt.split(/\s*(?:->|=>|→|⟶|⇌|=)\s*/);
  if (parts.length !== 2 || !parts[0] || !parts[1]) { toast('方程式请用 -> 或 = 连接反应物与产物，例如：C6H6 + HNO3 -> C6H5NO2 + H2O'); return; }
  snap(); const created = [];
  const find = (term) => {
    const t = term.trim().replace(/^(\d+(?:\.\d+)?)\s*(?=[A-Z(\[])/, ''), low = t.toLowerCase();
    let s = U.P.substances.find(x => (x.name || '').trim().toLowerCase() === low) || U.P.substances.find(x => (x.comp || '').replace(/\s+/g, '').toLowerCase() === low.replace(/\s+/g, ''));
    if (s) return s.id;
    s = E.newSubstance(t); try { E.parseFormula(t); s.comp = t; } catch (e) {}
    U.P.substances.push(s); created.push(t); return s.id;
  };
  const side = (str) => str.split(/\s*[+＋]\s*/).map(x => x.trim()).filter(Boolean).map(find);
  const R = side(parts[0]), P = side(parts[1]);
  r.reactants = R.map(sid => ({ id: E.uid('p'), sid, nu: '' })); r.products = P.map(sid => ({ id: E.uid('p'), sid, nu: '' })); r.manual = false; fixKeys();
  toast(created.length ? `已新增物质：${created.join('、')}。请到“物质”页补充摩尔质量与元素组成（写了化学式的会自动计算）。` : '方程式已解析，系数由配平功能自动计算。');
  U.structural();
}
function actClick(act, el) {
  const P = U.P, d = el.dataset, u = U.curUnit();
  switch (act) {
    case 'tab': UI.tab = d.v; return requestRender();
    case 'rtab': UI.rtab = d.v; return requestRender();
    case 'sub': UI.sub = d.v; return requestRender();
    case 'yr': UI.yr = d.v === '1'; return requestRender();
    case 'selUnit': UI.unit = d.id; return requestRender();
    case 'undo': return window.D13.undoGlobal161();
    case 'example': snap(); UI.rtab = 'mat'; return setProject(UI.exSel === 'etac' ? E.exampleProject() : E.examplePAC(), 'res');
    case 'newProj': snap(); return setProject({ name: '新项目', basis: { period: 'year', unit: 't', batchesPerYear: 300 }, substances: [], units: [E.newUnit('reactor', '工序1')] }, 'subs');
    case 'importJson': { const f = $('#fileIn'); if (f) { f.value = ''; f.click(); } return; }
    case 'exportJson': return exportJson();
    case 'exportXlsx': return exportXlsx();
    case 'exportEia162': return exportEia162();
    case 'copyJson': return copyJson();
    case 'loadJsonText': { const t = $('#jsonText'); return loadJsonString(t ? t.value : ''); }
    case 'addSub': { snap(); const s = E.newSubstance(''); P.substances.push(s); UI.focusKey = `substances/#${s.id}/name`; return U.structural(); }
    case 'delSub': { if(window.D13.used(d.id))return toast('该物质已被工序引用，请先移除引用。');snap(); const id = d.id; P.substances = P.substances.filter(s => s.id !== id);
      P.units.forEach(un => { un.feeds.forEach(f => f.comp.forEach(c => { if (c.sid === id) c.sid = ''; })); un.reactions.forEach(r => { r.reactants.forEach(x => { if (x.sid === id) x.sid = ''; }); r.products.forEach(x => { if (x.sid === id) x.sid = ''; }); }); (un.emis || []).forEach(r => { if (r.sid === id) r.sid = ''; });
        un.feeds.forEach(f => { if (f.refSid === id) f.refSid = ''; if (f.own === id) f.own = ''; }); un.reactions.forEach(r => { if (r.refSid === id) r.refSid = ''; }); });
      fixKeys(); return U.structural(); }
    case 'addUnit': { snap(); const sel = $('#newUnitType'), t = sel ? sel.value : 'reactor', n = P.units.length + 1; const nu = E.newUnit(t, `${UNIT_TYPES[t].label.split('/')[0]} ${n}`); P.units.push(nu); UI.unit = nu.id; UI.sub = 'feeds'; return U.structural(); }
    case 'delUnit': { snap(); const id = d.id; P.units = P.units.filter(x => x.id !== id); P.units.forEach(x => x.outlets.forEach(o => { if (o.dest === 'unit:' + id) o.dest = 'next'; })); if (UI.unit === id) UI.unit = P.units[0] ? P.units[0].id : null; return U.structural(); }
    case 'moveUnit': { snap(); const i = P.units.findIndex(x => x.id === d.id), j = i + (+d.v); if (i < 0 || j < 0 || j >= P.units.length) return; const t = P.units[i]; P.units[i] = P.units[j]; P.units[j] = t; return U.structural(); }
    case 'addFeed': { if (!u) return; snap(); const nf = E.newFeed(); const w = U.P.substances.find(s => /^(水|纯水|新鲜水|water)$/i.test((s.name || '').trim()) || /^H2O$/i.test((s.comp || '').replace(/\s+/g, '')));
      if (w) nf.comp.push({ id: E.uid('c'), sid: w.id, pct: '', bal: true }); u.feeds.push(nf); return U.structural(); }
    case 'delFeed': { if (!u) return; snap(); u.feeds = u.feeds.filter(f => f.id !== d.id); u.emis = (u.emis || []).filter(r => r.bf !== d.id);
      U.P.units.forEach(un => un.feeds.forEach(g => { if (g.ref === d.id) { g.ref = ''; g.refSid = ''; } })); return U.structural(); }
    case 'addEmis': { if (!u) return; snap(); u.emis.push(E.newEmis()); return U.structural(); }
    case 'delEmis': { if (!u) return; snap(); u.emis = u.emis.filter(x => x.id !== d.id); return U.structural(); }
    case 'addComp': { const f = u && u.feeds.find(x => x.id === d.id); if (!f) return; const nc = { id: E.uid('c'), sid: '', pct: '' }, bi = f.comp.findIndex(x => x.bal); if (bi >= 0) f.comp.splice(bi, 0, nc); else f.comp.push(nc); return U.structural(); }
    case 'delComp': { const f = u && u.feeds.find(x => x.id === d.id); if (!f) return; snap(); f.comp = f.comp.filter(c => c.id !== d.cid); return U.structural(); }
    case 'setBal': { const f = u && u.feeds.find(x => x.id === d.id); if (!f) return; const c = f.comp.find(x => x.id === d.cid); if (!c) return; snap();
      if (c.bal) { const fp = E.feedPcts(f); c.pct = +(fp.val[c.id] || 0).toFixed(4); c.bal = false; }
      else { f.comp.forEach(x => { x.bal = false; }); c.bal = true; c.pct = ''; }
      return U.structural(); }
    case 'addRxn': { if (!u) return; snap(); const r = E.newReaction(); r.name = '反应 ' + (u.reactions.length + 1); u.reactions.push(r); return U.structural(); }
    case 'delRxn': { if (!u) return; snap(); u.reactions = u.reactions.filter(r => r.id !== d.id); return U.structural(); }
    case 'addSpecies': { const r = u && u.reactions.find(x => x.id === d.id); if (!r) return; r[d.side].push({ id: E.uid('p'), sid: '', nu: '' }); return U.structural(); }
    case 'delSpecies': { const r = u && u.reactions.find(x => x.id === d.id); if (!r) return; snap(); r[d.side] = r[d.side].filter(x => x.id !== d.cid); fixKeys(); return U.structural(); }
    case 'parseEq': return parseEq(d.id);
    case 'addOutlet': { if (!u) return; snap(); u.outlets.push({ id: E.uid('o'), name: '出料' + (u.outlets.length + 1), dest: 'next', accept: ['s', 'l', 'g'], ratio: '' }); return U.structural(); }
    case 'delOutlet': { if (!u || u.outlets.length <= 1) return; snap(); u.outlets = u.outlets.filter(o => o.id !== d.id); u.split = {}; if(u.mx){u.mx.native=u.outlets;u.mx.nativesplit=u.split} return U.structural(); }
    case 'resetSplit': { const t = U.unit(d.id); if (t) { delete t.split[d.sid]; } return U.structural(); }
  }
}
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.tagName === 'INPUT' || el.tagName === 'SELECT' || el.disabled) return;
  actClick(el.dataset.act, el);
});
document.addEventListener('toggle', (e) => {
  const t = e.target; if (!t || !t.id) return;
  if (t.id === 'alertsBox') UI.alertsOpen = t.open;
  if (t.id.indexOf('more_') === 0) { UI.open = UI.open || {}; UI.open[t.id] = t.open; }
  if (t.id === 'jsonBox') { UI.jsonOpen = t.open; const ta = $('#jsonText'); if (ta) ta.value = t.open ? JSON.stringify(U.P, null, 1) : ''; }
}, true);
const STRUCT = /(^name$|^basis\/|\/name$|\/comp$)/;
/* 手动系数：以“为1”的物质为基准，把所有系数除以它的系数，使它固定为 1 */
function rescaleRxn(rx) {
  const all = rx.reactants.concat(rx.products).filter(x => x.sid);
  const ref = all.find(x => x.sid === rx.refSid && +x.nu > 0) || rx.reactants.find(x => x.sid === rx.key && +x.nu > 0) || rx.reactants.find(x => x.sid && +x.nu > 0); if (!ref) return;
  const k = +ref.nu; if (!(k > 0) || k === 1) return;
  all.forEach(x => { if (+x.nu > 0) x.nu = +(+x.nu / k).toPrecision(8); });
}
/* 切换投料方式时尽量保持当前投料量不变：先用比例 = 1 试算，再反推比例 */
function feedModeSwitch(un, f, old, cur) {
  if (!un) return; const eff = U.R && U.R.feedList.find(x => x.id === f.id), m0 = eff ? eff.mass : (+f.mass || 0);
  if (cur === 'abs') { if (old === 'mol' || old === 'stoich') f.mass = +(+m0).toPrecision(8); return; }
  const sids = (g) => (g.comp || []).filter(c => c.sid && !c.bal).map(c => c.sid).concat((g.comp || []).filter(c => c.sid && c.bal).map(c => c.sid));
  if (!f.own || !sids(f).includes(f.own)) f.own = sids(f)[0] || '';
  if (cur === 'mol') {
    let rf = U.P.units.reduce((a, x) => a.concat(x.feeds), []).find(g => g.id === f.ref && g.id !== f.id);
    if (!rf) { rf = un.feeds.find(g => g.id !== f.id) || U.P.units.reduce((a, x) => a.concat(x.feeds), []).find(g => g.id !== f.id); f.ref = rf ? rf.id : ''; f.refSid = ''; }
    if (rf && (!f.refSid || !sids(rf).includes(f.refSid))) f.refSid = sids(rf)[0] || '';
    f.ratio = 1;
  } else { f.excess = 1; }
  try { const R1 = E.solve(U.P), inf = R1.feedInfo && R1.feedInfo[f.id];
    if (inf && inf.mass > 0 && m0 > 0) { const k = +(m0 / inf.mass).toPrecision(6); if (cur === 'mol') f.ratio = k; else f.excess = k; } } catch (e) {}
}
document.addEventListener('change', (e) => {
  const t = e.target; if (!t || !t.dataset) return;
  if (t.id === 'fileIn') { const f = t.files && t.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => loadJsonString(String(rd.result)); rd.onerror = () => toast('文件读取失败'); rd.readAsText(f); return; }
  if (t.dataset.ui) { const k = t.dataset.ui; UI[k] = t.dataset.bool ? t.checked : t.value; if (k === 'scaleMode' || k === 'scaleSel' || k === 'scaleFeed') UI.scaleT = ''; if (t.dataset.r) requestRender(); return; }
  if (t.dataset.act === 'showAll') { UI.showAll = t.checked; return requestRender(); }
  if (t.dataset.act === 'elScope') { UI.elScope = t.value; return requestRender(); }
  if (t.dataset.accept) { const a = t.dataset.accept.split('|'), un = U.unit(a[0]), o = un && un.outlets.find(x => x.id === a[1]); if (!o) return;
    const cur = new Set(o.accept || ['s', 'l', 'g']); if (t.checked) cur.add(a[2]); else cur.delete(a[2]); o.accept = ['s', 'l', 'g'].filter(k => cur.has(k)); un.split = {}; if(un.mx)un.mx.nativesplit=un.split; return U.structural(); }
  if (t.dataset.split) {
    const a = t.dataset.split.split('|'), un = U.unit(a[0]); if (!un) return; const row = {};
    $$('input[data-split]').filter(x => x.dataset.split.indexOf(a[0] + '|' + a[1] + '|') === 0).forEach(x => { const oid = x.dataset.split.split('|')[2]; const v = parseFloat(x.value); row[oid] = isFinite(v) && v > 0 ? v : 0; });
    un.split[a[1]] = row; return U.structural();
  }
  const path = t.dataset.p; if (!path) return;
  const r = U.ref(path); if (!r || !r.obj) return;
  let v;
  if (t.dataset.t === 'b') v = t.checked;
  else if (t.dataset.t === 'n') { v = t.value.trim(); if (v !== '') { const x = Number(v); if (!isFinite(x)) { toast('请输入数字'); return; } v = x; } }
  else v = t.value;
  if (path === 'basis/period' || path === 'basis/unit') {
    const old = U.P.basis, N = +old.batchesPerYear > 0 ? +old.batchesPerYear : 1; let f = 1;
    if (path === 'basis/period') { if (old.period === 'batch' && v === 'year') f = N; else if (old.period === 'year' && v === 'batch') f = 1 / N; }
    else { if (old.unit === 'kg' && v === 't') f = 1 / 1000; else if (old.unit === 't' && v === 'kg') f = 1000; }
    if (f !== 1) { snap(); window.D13.scale(f); U.P.units.forEach(un => un.feeds.forEach(fd => { const x = Number(fd.mass); if (fd.mass !== '' && isFinite(x)) fd.mass = +(x * f).toPrecision(12); })); toast('已换算：所有投料量按新基准折算，物理量不变（可用“撤销”还原）'); }
    UI.scaleT = ''; if (path === 'basis/period') UI.yr = v === 'year';
  }
  const fm = path.match(/^units\/#([^/]+)\/feeds\/#([^/]+)\/mode$/), oldMode = r.obj[r.key]; if (fm && oldMode !== v) snap();
  r.obj[r.key] = v;
  if (fm && oldMode !== v) feedModeSwitch(U.unit(fm[1]), r.obj, oldMode, v);
  if (/\/reactions\/#[^/]+\/refSid$/.test(path) && r.obj.manual) rescaleRxn(r.obj);
  const m = path.match(/^units\/#([^/]+)\/type$/);
  if (m) { const un = U.unit(m[1]); if (un) { const d = E.newUnit(v, un.name); un.params = d.params; un.loss = d.loss; un.outlets = d.outlets; un.split = {}; un.lossOv = {}; } }
  if (/\/reactions\/#[^/]+\/manual$/.test(path) && v) {
    const rx = r.obj, b = E.balanceReaction(rx, U.R ? U.R.S : {}); if (b.ok) { rx.reactants.filter(x => x.sid).forEach((x, i) => { x.nu = b.coefR[i]; }); rx.products.filter(x => x.sid).forEach((x, i) => { x.nu = b.coefP[i]; }); rescaleRxn(rx); }
  }
  if (/\/(reactants|products)\/#[^/]+\/sid$/.test(path)) fixKeys();
  if (path.startsWith('units/') || t.dataset.r || m || STRUCT.test(path)||path.startsWith('substances/')||path==='elTarget') U.structural(); else U.edited();
});

/* ================= 导出 / 导入 ================= */
const safeName = (s) => (String(s || '项目').replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || '项目').slice(0, 60);
async function doSave(filename, data) {
  if (!UI.dl) { toast('请在浏览器中打开本地文件后导出'); return; }
  try { const r = await UI.dl.save({ filename, data }); toast(r && r.status === 'delivered' ? '已发送：' + filename : '已保存：' + filename); }
  catch (e) { const c = e && e.code; toast(({ declined: '已取消保存', rate_limited: '操作太频繁，请稍后再试', host_unavailable: '当前应用不支持保存文件，请在浏览器或电脑上打开此页面', too_large: '文件过大' })[c] || ('保存失败：' + ((e && e.message) || c || '未知原因'))); }
}
function exportJson() { doSave(safeName(U.P.name) + '.json', JSON.stringify(U.P, null, 1)); }
function copyJson() {
  const txt = JSON.stringify(U.P, null, 1);
  const fb = () => { UI.jsonOpen = true; requestRender(); toast('已展开 JSON 文本，请手动全选复制'); };
  try { navigator.clipboard.writeText(txt).then(() => toast('已复制项目 JSON'), fb); } catch (e) { fb(); }
}
function loadJsonString(s) {
  let j; try { j = JSON.parse(s); } catch (e) { toast('不是有效的 JSON 文本'); return; }
  if (!j || !Array.isArray(j.substances) || !Array.isArray(j.units)) { toast('不是本工具导出的项目文件（缺少物质或工序）'); return; }
  snap(); setProject(j, 'res'); toast('已载入项目：' + (U.P.name || ''));
}
let xlsxP = null;
function loadXlsx(){return window.XLSX?Promise.resolve():Promise.reject(new Error('缺少内嵌组件'))}
function subsHtml() {
  const rows = U.R.subs.map(s => `<tr><td>${esc(s.name)}</td><td>${esc((U.P.substances.find(x => x.id === s.id) || {}).comp || '')}</td><td>${s.M ? fmt(s.M, 3) : ''}</td><td>${PHASE_LABEL[s.phase] || ''}</td><td>${s.bp == null ? '' : s.bp}</td><td>${s.isWater ? '是' : '否'}</td><td>${s.layer==='aq'?'水相':s.layer==='org'?'有机相':'自动'}</td></tr>`).join('');
  return `<h3>物质清单（用户填写）</h3><table><thead><tr><th>名称</th><th>元素组成</th><th>摩尔质量 g/mol</th><th>相态</th><th>沸点 ℃</th><th>计入水平衡</th><th>倾向相</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function sheetFrom(title, html) {
  const c = document.createElement('div'); c.innerHTML = html;
  const ws = XLSX.utils.aoa_to_sheet([[title]]); let row = 2;
  Array.from(c.querySelectorAll('h3,h4,table')).forEach(n => {
    if (n.tagName === 'TABLE') { XLSX.utils.sheet_add_dom(ws, n, { origin: { r: row, c: 0 } }); row += n.rows.length + 1; }
    else { XLSX.utils.sheet_add_aoa(ws, [[n.textContent.trim()]], { origin: { r: row, c: 0 } }); row += 1; }
  });
  Object.keys(ws).forEach(k => { if (k[0] !== '!' && ws[k] && ws[k].v === '—') delete ws[k]; });
  for(const key of Object.keys(ws)){const c=ws[key];if(c?.t==='n'&&Math.abs(c.v)>0&&Math.abs(c.v)<0.01)c.z='0.0##############'}
  const w = []; Object.keys(ws).forEach(k => { if (k[0] === '!') return; const a = XLSX.utils.decode_cell(k), v = ws[k] && ws[k].v; if (v == null) return; const len = Array.from(String(v)).reduce((t, ch) => t + (ch.charCodeAt(0) > 255 ? 2 : 1), 0); if (a.r > 1 && (w[a.c] || 0) < len) w[a.c] = Math.min(len, 44); });
  ws['!cols'] = w.map(x => ({ wch: Math.max(8, (x || 8) + 2) }));
  return ws;
}
async function exportXlsx() {
  if(U.R?.blocked){toast('请先完成校核，再导出物料平衡表');return}
  if (!U.R) { toast('当前数据无法计算，无法导出'); return; }
  if (!UI.dl) { toast('请在浏览器中打开本地文件后导出'); return; }
  try { await loadXlsx(); } catch (e) { toast('Excel 组件加载失败，请检查网络后重试'); return; }
  const y = UI.yr, sc = UI.elScope; UI.yr = false; const V3 = U.v3; exporting164=true;
  try {
    const wb = XLSX.utils.book_new(), pre = `${window.D13.company()} · ${U.P.name}｜年生产 ${U.batches()} 批｜批次列单位 ${U.unitL()}/批，年值单位 t/a`;
    const add = (name, html) => XLSX.utils.book_append_sheet(wb, sheetFrom(pre, html), name);
    add('物料平衡表', `<h3>物料平衡表</h3>${V3.renderGrid(V3.matModel(), false)}`);
    if (V3.elementsPresent().length) add(V3.elModel(V3.effEl()).sheet, `<h3>${V3.effEl()}元素平衡表</h3>${V3.renderGrid(V3.elModel(V3.effEl()), false)}`);
    add('图上数字', V3.numsExportHtml());
    add('物料平衡表-明细', `<h3>物料平衡表：投入</h3>${matIn()}<h3>物料平衡表：产出</h3>${matOut()}`);
    add('P4分工序物料平衡',viewP4(true));
    add('批次分工序表', viewBatch());
    add('水平衡表', viewWater(true));
    for(const [kind,label]of [['mat','分配阶段物料平衡'],['water','分配阶段水平衡'],['element','分配阶段元素平衡']]){const html=window.D13.stageResult146(kind,true);if(html)add(label,html);}
    add('元素平衡表-多元素', viewElementOld(true));
    add('元素平衡表-分工序', elementUnitsExport());
    add('物质去向', viewDest());
    add('流股明细', viewStreams());
    add('反应与废弃系数', `<h3>反应过程：转化率与选择性</h3>${rxnTable()}<h3>最终产出与废弃比例系数</h3>${wasteTable()}`);
    add('物质清单', subsHtml());
    window.D13.appendSheets(wb);for(const [name,ws] of Object.entries(wb.Sheets))U.output164.sheet(ws,name==='全精度原始台账');
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    UI.yr = y; UI.elScope = sc;
    await doSave(safeName(U.P.name) + '-物料平衡.xlsx', new Blob([out], { type: 'application/octet-stream' }));
  } catch (e) { console.error(e); toast('生成 Excel 失败：' + e.message); }
  finally { UI.yr = y; UI.elScope = sc; exporting164=false; }
}

/* V1.6.4: read-only enterprise EIA workbook; reuse canonical solver and report renderers. */
function buildEia162(){
 const devices=window.D13.production162();
 if(!devices.length)throw Error('没有已建工序的生产装置。示例及空白装置不导出。');
 const results=devices.map(d=>({d,calc:window.EIACompute.solveProject(d)}));
 const bad=results.filter(x=>x.calc.result.blocked||!x.calc.result.converged);
 if(bad.length)throw Error('以下生产装置尚未完成校核：'+bad.map(x=>x.d.name).join('、')+'。请修正后重新导出。');
 const saved={p:U.P,r:U.R,ui:{...UI},models:{...U.v3.MODELS}},wb=XLSX.utils.book_new(), V3=U.v3;
 const titles=new Set();
 try{
  for(const [i,{d,calc}] of results.entries()){
   U.P=calc.projection;U.R=calc.result;UI.yr=false;UI.elScope='all';UI.mbExpandIn=UI.mbExpandProd=UI.mbExpandAll=true;
   const pre=window.D13.company()+' · '+d.name+'｜年生产 '+U.batches()+' 批｜批次列单位 '+U.unitL()+'/批，年值单位 t/a';
   const noWater=!Object.values(U.R.S).some(x=>x.isWater);
   const water=noWater?'<h4>未维护计入水平衡的水物质，无法编制水平衡。</h4>':viewWater(true);
   const elMissing=U.R.feedList.concat(U.R.terminals).some(x=>{const e=U.R.elOf(x.comp);return e.none>EPS||e.other>EPS});
   const element=viewElementOld(true)+(elMissing?'<h4>元素数据不完整：存在未填组成或未涵盖部分，不能判定完整元素平衡。</h4>':'');
   const html='<h3>物料平衡表</h3>'+V3.renderGrid(V3.matModel(),false)+'<h3>P4 分工序物料平衡</h3>'+viewP4(true)+'<h3>水平衡表</h3>'+water+'<h3>元素平衡表</h3>'+element;
   // EIA-only eight-column output. Existing on-screen/report export tables remain unchanged.
   const detached=document.createElement('div');detached.innerHTML=html;
   for(const table of Array.from(detached.querySelectorAll('table'))){
    const header=table.tHead?.rows[0];
    if(!header||header.cells[0]?.textContent.trim()!=='序号'){
     // Only the water-balance auxiliary stream-composition table is not an input/output table.
     const section=table.closest('section');if(section&&section.querySelector('h3')?.textContent.trim()==='各流股含水量')section.remove();else throw Error('环评表发现非标准的左右投入产出表');
     continue;
    }
    for(const row of Array.from(table.rows))row.deleteCell(0);
    header.cells[0].textContent='物料名称/组分';header.cells[3].textContent='物料名称/组分';
    const top=table.tHead.insertRow(0);
    for(const t of ['投入','产出']){const cell=document.createElement('th');cell.colSpan=4;cell.textContent=t;top.appendChild(cell)}
   }
   const ws=sheetFrom(pre,detached.innerHTML);
   ws['!cols']=[24,18,14,14,24,18,14,14].map(wch=>({wch}));
   U.output164.sheet(ws);
   let base=(String(i+1).padStart(2,'0')+' '+d.name).replace(/[\x5b\x5d:*?\/\\]/g,'_').replace(/'+$/,'').slice(0,31).replace(/'+$/,'');let name=base,j=2;
   while(titles.has(name.toLowerCase())){const tail='-'+j++;name=base.slice(0,31-tail.length)+tail}
   titles.add(name.toLowerCase());XLSX.utils.book_append_sheet(wb,ws,name);
  }
  return wb;
 }finally{
  U.P=saved.p;U.R=saved.r;for(const k of Object.keys(UI))if(!Object.hasOwn(saved.ui,k))delete UI[k];Object.assign(UI,saved.ui);
  for(const k of Object.keys(V3.MODELS))delete V3.MODELS[k];Object.assign(V3.MODELS,saved.models);
 }
}
async function exportEia162(){
 if(!UI.dl)return toast('请在浏览器中打开本地文件后导出');
 try{await loadXlsx();const wb=buildEia162();const out=XLSX.write(wb,{bookType:'xlsx',type:'array'});await doSave('环评专用表.xlsx',new Blob([out],{type:'application/octet-stream'}));}
 catch(e){toast('导出环评专用表失败：'+e.message);}
}
/* ================= 启动 ================= */
const localDl = { save: async ({ filename, data }) => {
  const b = data instanceof Blob ? data : new Blob([data], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000); return { status: 'saved' };
} };
function init() {
  U.P=U.loadProject(); UI.unit=U.P.units[0]?.id; UI.yr=U.P.basis.period==='year'; UI.rtab='overview';
  U.recalc(); render();
  (async () => {
    try { UI.dl = window.EIA_LOCAL ? localDl : ((window.claude && window.claude.use) ? await window.claude.use('downloads') : null); } catch (e) { UI.dl = null; }
    if (UI.dl === undefined) UI.dl = null;
    requestRender();
  })();
  setTimeout(() => { loadXlsx().catch(() => {}); }, 2500);
}
U.snap = snap; U.toast = toast; U.save = doSave; U.loadXlsx = loadXlsx;
window.EIAUI.dbg = { toast, parseEq, exportXlsx, buildEia162, sheetFrom, loadXlsx };
window.D13boot=init;
})();

