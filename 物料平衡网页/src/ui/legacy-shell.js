/* eslint-disable */
(function () {
'use strict';
const E = window.EIA;
const { CATS, CAT_LABEL, PHASE_LABEL, FEED_CATS, UNIT_TYPES } = E;
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tiny = n=>Math.abs(n)>=1e-12 && Math.abs(n)<0.01;
const precise = n=>String(+n.toPrecision(10));
const fmt = (x,d=3)=>x==null||!isFinite(x)?'—':x>0&&x<0.0001?'＜0.0001':x<0&&x> -0.0001?'−＜0.0001':String(+Number(x).toFixed(Math.min(4,Math.max(0,d))));
const pct = (x, d = 2) => fmt(x, d);
const KEY = 'eia-v141-20261216';
const UI = { tab: 'proc', unit: null, sub: 'feeds', rtab: 'overview', elScope: 'all', showAll: false, alertsOpen: false, msg: '' };
let P, R, saveT = null;
let dl = null, xlsxReady = false;

/* ---------- 项目数据 ---------- */
function normalize(p) {
  p.name = p.name || '未命名项目';
  p.basis = Object.assign({ period: 'batch', unit: 'kg', batchesPerYear: 300 }, p.basis || {});
  if (p.basis.period !== 'year') p.basis.period = 'batch'; if (p.basis.unit !== 't') p.basis.unit = 'kg';
  p.elTarget = p.elTarget || '';
  p.substances = (p.substances || []).map(s => Object.assign({ id: E.uid('s'), name: '', comp: '', M: '', phase: 'l', bp: '', layer: '' }, s));
  p.units = (p.units || []).map(u => {
    const t = UNIT_TYPES[u.type] ? u.type : 'reactor';
    const d = E.newUnit(t);
    const v = Object.assign(d, u, { type: t });
    v.params = Object.assign({}, UNIT_TYPES[t].params, u.params || {});
    v.loss = Object.assign({}, UNIT_TYPES[t].loss, u.loss || {});
    v.lossOv = u.lossOv || {}; v.split = u.split || {};
    v.emis = (u.emis || []).map(r => Object.assign(E.newEmis(), r));
    v.feeds = (u.feeds || []).map(f => Object.assign({ id: E.uid('f'), name: '', cat: 'raw', mass: 0, mode: 'abs', ref: '', refSid: '', own: '', ratio: '', excess: '' }, f, { comp: (f.comp || []).map(c => Object.assign({ id: E.uid('c') }, c)) }));
    v.reactions = (u.reactions || []).map(r => Object.assign(E.newReaction(), r, {
      reactants: (r.reactants || []).map(x => Object.assign({ id: E.uid('p') }, x)), products: (r.products || []).map(x => Object.assign({ id: E.uid('p') }, x)) }));
    v.outlets = (u.outlets && u.outlets.length ? u.outlets : d.outlets).map(o => Object.assign({ id: E.uid('o') }, o));
    return v;
  });
  return p;
}
function loadProject(){return window.D13.initial()}
function save(){window.D13.save()}
function recalc() { try { R = window.D13.solve(P); } catch (e) { console.error(e); R = null; UI.msg = '计算出错：' + e.message; } }
const unit = (id) => P.units.find(u => u.id === id);
const curUnit = () => unit(UI.unit) || P.units[0] || null;
const batches = () => Math.max(0, +P.basis.batchesPerYear || 0);
const unitB = () => (P && P.basis && P.basis.unit === 't') ? 't' : 'kg';
const mbl = () => unitB() + ((P && P.basis && P.basis.period === 'year') ? '/a' : '/批');
const toB = (x) => R ? R.bt(x) : x;
const toA = (x) => { const y = R ? R.yr(x) : x; return unitB() === 'kg' ? y / 1000 : y; };
const rhu = (x, d) => { const v = Math.round(Number(Math.abs(x).toPrecision(12) + 'e' + d)); return ((x < 0 ? -1 : 1) * Number(v + 'e-' + d)).toFixed(d); };
/* 数字显示：≥0.01 保留 d 位小数（四舍五入，同 Excel）；更小的数保留 1 位有效数字，如 0.005、0.00002 */
const fa=(x,d=4)=>fmt(x,d);
const sName = (sid) => (R && R.S[sid]) ? R.S[sid].name : '?';
const sumO = E.sum;
const nameLink = (sid) => { const s = R && R.S[sid]; return s ? `<span class="ph ph-${s.phase}" title="相态">${PHASE_LABEL[s.phase] || ''}</span> ${esc(s.name)}` : '?'; };
const dkey = (s) => 'f_' + String(s).replace(/[^\w]/g, '_');

/* ---------- 表单控件 ---------- */
function inp(path, val, o) {
  o = o || {}; const t = o.t || 's';
  return `<input id="${dkey(path)}" class="${o.cls || ''}" data-p="${path}" data-fk="${path}" data-t="${t}" ${o.r ? 'data-r="1"' : ''} ${t === 'n' ? 'type="number" step="any" inputmode="decimal"' : 'type="text"'} value="${esc(val)}" ${o.ph != null ? `placeholder="${esc(o.ph)}"` : ''} ${o.title ? `title="${esc(o.title)}"` : ''} ${o.ro ? 'readonly' : ''}>`;
}
function sel(path, html, o) {
  o = o || {};
  return `<select id="${dkey(path)}" class="${o.cls || ''}" data-p="${path}" data-fk="${path}" data-t="s" ${o.r ? 'data-r="1"' : ''}>${html}</select>`;
}
function chk(path, val, o) {
  o = o || {};
  return `<input type="checkbox" id="${dkey(path)}" data-p="${path}" data-fk="${path}" data-t="b" ${o.r ? 'data-r="1"' : ''} ${val ? 'checked' : ''}>`;
}
const opt = (v, label, cur) => `<option value="${esc(v)}" ${String(v) === String(cur) ? 'selected' : ''}>${esc(label)}</option>`;
const subOpts = (cur, blank) => (blank != null ? opt('', blank, cur) : '') + P.substances.map(s => opt(s.id, s.name || '(未命名)', cur)).join('');
const phaseOpts = (cur) => opt('s', '固', cur) + opt('l', '液', cur) + opt('g', '气', cur);

/* ---------- 路径绑定 ---------- */
function ref(path) {
  const segs = path.split('/'); let o = P;
  for (let i = 0; i < segs.length - 1; i++) {
    const s = segs[i];
    if (s[0] === '#') o = Array.isArray(o) ? o.find(x => x.id === s.slice(1)) : null; else o = o == null ? null : o[s];
    if (o == null) return null;
  }
  return { obj: o, key: segs[segs.length - 1] };
}

/* ---------- 动态区（输入时就地刷新，不重建表单） ---------- */
function statusHtml() {
  if (!R) return `<span class="chip err">${esc(UI.msg || '计算出错')}</span>`;
  const diff = R.totalIn - R.totalOut, okc = Math.abs(diff) < 1e-6 * Math.max(1, R.totalIn);
  const ne = R.warnings.filter(w => w.lvl === 'err').length, nw = R.warnings.length - ne;
  return `<span class="chip ${okc ? 'ok' : 'err'}">${okc ? '✓ 质量闭合' : '✗ 质量不闭合'} · 投入 ${fmt(R.totalIn, 2)} / 产出 ${fmt(R.totalOut, 2)} ${mbl()}</span>`
    + (ne ? `<span class="chip err">${ne} 项错误</span>` : '') + (nw ? `<span class="chip warn">${nw} 项提示</span>` : '');
}
function alertsHtml() {
  if (!R || !R.warnings.length) return '';
  const items = R.warnings.map(w => { const u = w.unit && unit(w.unit);
    return `<li class="${w.lvl}">${u ? `<b>${esc(u.name)}</b> · ` : ''}${esc(w.msg)}</li>`; }).join('');
  return `<details id="alertsBox" ${UI.alertsOpen ? 'open' : ''}><summary>校核提示（${R.warnings.length}）</summary><ul>${items}</ul></details>`;
}
function emisAmt(uid, rid) { const ev = R && R.ev[uid]; const v = ev && ev.emisRows ? (ev.emisRows[rid] || 0) : 0; return v > 0 ? fa(v, 4) + ' ' + mbl() : '—'; }
function ustat(uid) {
  const r = R && R.ev[uid]; if (!r) return '';
  const n = R.warnings.filter(w => w.unit === uid).length;
  return `入 ${fmt(r.inTot, 1)} · 出 ${fmt(r.outTot, 1)} ${mbl()}${n ? ` <i class="dot ${R.warnings.some(w => w.unit === uid && w.lvl === 'err') ? 'err' : 'warn'}" title="${n} 项提示"></i>` : ''}`;
}
function subInfo(sid) {
  const s = R && R.S[sid]; if (!s) return '';
  if (s.err.length) return `<span class="bad">${esc(s.err.join('；'))}</span>`;
  const els = Object.keys(s.frac).sort((a, b) => s.frac[b] - s.frac[a]).map(e => `${e} ${(s.frac[e] * 100).toFixed(2)}%`).join(' · ');
  return `<span class="muted">${s.M>0?'M='+s.M.toFixed(3):s.hasComp?'按质量占比':'只计总量'}${els ? ' · ' + esc(els) : ''}</span>` + (s.warn.length ? `<br><span class="amber">${esc(s.warn.join('；'))}</span>` : '');
}
function compSum(uid, fid) {
  const u = unit(uid), f = u && u.feeds.find(x => x.id === fid); if (!f) return '';
  const fp = E.feedPcts(f), em = R && R.feedList.find(x => x.id === fid), wm = (em ? em.mass : (+f.mass || 0)) * fp.total / 100;
  const bal = fp.balId && f.comp.find(c => c.id === fp.balId); let head;
  if (bal) head = fp.over ? `<span class="bad">其余组分合计 ${fmt(fp.others, 2)}% 已超过 100%，余量按 0 计</span>`
    : `<span class="okt">其余 ${fmt(fp.others, 2)}% + 余量“${esc(bal.sid ? sName(bal.sid) : '未选物质')}” ${fmt(fp.val[bal.id], 2)}% = 100% ✓</span>`;
  else { const good = Math.abs(fp.total - 100) < 0.01; head = `<span class="${good ? 'okt' : 'amber'}">组分合计 ${fmt(fp.total, 2)}%${good ? ' ✓' : '（应为 100%，可点某一行的“余量”让它自动补足）'}</span>`; }
  return head + ` <span class="muted">· 折合 ${fmt(wm, 3)} ${mbl()}</span>`;
}
function feedMassHtml(fid) {
  const x = R && R.feedList.find(y => y.id === fid); if (!x) return '';
  const inf = R.feedInfo && R.feedInfo[fid]; let h = `<b>${fmt(x.mass, 4)} ${mbl()}</b>`;
  if (inf && inf.demandMass != null && inf.demand > 0) h += ` <span class="muted">（计量物质的化学计量需求 ${fmt(inf.demandMass, 4)} ${mbl()}）</span>`;
  if (inf && inf.msg) h += ` <span class="amber">${esc(inf.msg)}</span>`;
  return h;
}
/* ---------- 反应：摩尔配平、以谁为 1 ---------- */
const rxnMemo = new Map();
const cfm = (c) => Number.isInteger(c) ? String(c) : String(+c.toFixed(4));
function rxnData(uid, rid) {
  const k = uid + '|' + rid; if (rxnMemo.has(k)) return rxnMemo.get(k);
  const u = unit(uid), r = u && u.reactions.find(x => x.id === rid); let d = null;
  if (r && R) {
    const S = R.S, mk = (arr) => arr.map(x => ({ x, sp: S[x.sid] || null, c: null }));
    d = { r, R: mk(r.reactants), P: mk(r.products), ok: true, msg: '', balanced: false, ref: null, log: null };
    const Rv = d.R.filter(a => a.sp), Pv = d.P.filter(a => a.sp);
    if (!Rv.length || !Pv.length) { d.ok = false; d.msg = '请选择反应物与产物'; }
    else if (r.manual) { Rv.concat(Pv).forEach(a => { const v = +a.x.nu; a.c = v > 0 ? v : null; }); }
    else { const b = E.balanceReaction(r, S); if (!b.ok) { d.ok = false; d.msg = b.msg; } else { Rv.forEach((a, i) => { a.c = b.coefR[i]; }); Pv.forEach((a, i) => { a.c = b.coefP[i]; }); d.balanced = true; } }
    const all = Rv.concat(Pv);
    d.ref = all.find(a => a.x.sid === r.refSid && a.c > 0) || Rv.find(a => a.x.sid === r.key && a.c > 0) || Rv.find(a => a.c > 0) || null;
    d.log = ((R.ev[uid] || {}).rlog || []).find(l => l.rid === rid) || null;
  }
  rxnMemo.set(k, d); return d;
}
function rxnCell(uid, rid, side, i, k) {
  const d = rxnData(uid, rid); if (!d) return '';
  const row = d[side][i]; if (!row || !row.sp) return '';
  const ok = row.c > 0 && d.ref;
  switch (k) {
    case 'coef': return row.c > 0 ? cfm(row.c) : '—';
    case 'ratio': return ok ? cfm(row.c / d.ref.c) : '—';
    case 'M': return fmt(row.sp.M, 3);
    case 'mr': return ok ? cfm(row.c * row.sp.M / (d.ref.c * d.ref.sp.M)) : '—';
    case 'act': { if (!d.log) return '—'; const v = (side === 'R' ? d.log.used : d.log.made)[row.x.sid]; return v > 0 ? fmt(v, 4) : '0'; }
  }
  return '';
}
function rxnFoot(uid, rid, side, k) {
  const d = rxnData(uid, rid); if (!d) return '';
  let t = 0, n = 0;
  d[side].forEach((row) => {
    if (!row.sp) return;
    if (k === 'mr') { if (row.c > 0 && d.ref) { t += row.c * row.sp.M / (d.ref.c * d.ref.sp.M); n++; } }
    else if (d.log) { const v = (side === 'R' ? d.log.used : d.log.made)[row.x.sid]; if (v > 0) t += v; n++; }
  });
  return n ? (k === 'mr' ? String(+t.toFixed(4)) : fmt(t, 4)) : '—';
}
function rxnBal(uid, rid) {
  const u = unit(uid), r = u && u.reactions.find(x => x.id === rid); if (!r || !R) return '';
  const S = R.S;
  const Rr = r.reactants.filter(x => S[x.sid]), Pp = r.products.filter(x => S[x.sid]);
  let cR, cP, status;
  if (r.manual) {
    cR = Rr.map(x => +x.nu || 0); cP = Pp.map(x => +x.nu || 0); status = null;
    if (!Rr.length || !Pp.length) return '<span class="amber">请选择反应物与产物</span>';
  } else {
    const b = E.balanceReaction(r, S);
    if (!b.ok) return `<span class="bad">✗ ${esc(b.msg)}</span>`;
    cR = b.coefR; cP = b.coefP; status = b;
  }
  const co = (c) => (Math.abs(c - 1) < 1e-9 ? '' : (Number.isInteger(c) ? c : +c.toFixed(3)) + ' ');
  const eq = Rr.map((x, i) => co(cR[i]) + esc(S[x.sid].name)).join(' + ') + ' → ' + Pp.map((x, i) => co(cP[i]) + esc(S[x.sid].name)).join(' + ');
  const mR = Rr.reduce((t, x, i) => t + cR[i] * S[x.sid].M, 0), mP = Pp.reduce((t, x, i) => t + cP[i] * S[x.sid].M, 0);
  const dev = mP ? (mR / mP - 1) : 0;
  const mr=E.massRule(mR,mP),mk = mR+' − '+mP+' = '+mr.rawDiff+' g/mol，'+(!mr.allowed?'不平衡':mr.corrected?'修正后平衡':'平衡');
  const X = +r.X || 0, Y = r.Y === '' || r.Y == null ? X : +r.Y;
  const sS = X > 0 ? Math.min(100, Y / X * 100) : 100;
  return `<span class="${status ? 'okt' : 'muted'}">${status ? '✓ 已配平' : '手动系数'}：</span><b class="eq">${eq}</b><br><span class="muted">${mk} · 选择性 S = Y/X = ${sS.toFixed(2)}%${Y > X ? '（收率不应大于转化率）' : ''}</span>`;
}
function refreshLive() {
  rxnMemo.clear();
  const st = $('#status'); if (st) st.innerHTML = statusHtml();
  const al = $('#alerts'); if (al) al.innerHTML = alertsHtml();
  $$('[data-live]').forEach(n => {
    const k = n.dataset.live;
    if (k === 'ustat') n.innerHTML = ustat(n.dataset.uid);
    else if (k === 'subinfo') n.innerHTML = subInfo(n.dataset.sid);
    else if (k === 'compsum') n.innerHTML = compSum(n.dataset.uid, n.dataset.fid);
    else if (k === 'rxnbal') n.innerHTML = rxnBal(n.dataset.uid, n.dataset.rid);
    else if (k === 'smass') { const r = R && R.ev[n.dataset.uid]; n.textContent = r ? fmt(r.cur[n.dataset.sid] || 0, 3) : ''; }
    else if (k === 'ssum') { n.textContent = n.dataset.sum; }
    else if (k === 'emis') { n.textContent = emisAmt(n.dataset.uid, n.dataset.rid); }
    else if (k === 'balpct') { const un = unit(n.dataset.uid), f = un && un.feeds.find(x => x.id === n.dataset.fid); if (f) { const fp = E.feedPcts(f); n.textContent = fp.balId ? fmt(fp.val[fp.balId], 2) : ''; } }
    else if (k === 'fmass') n.innerHTML = feedMassHtml(n.dataset.fid);
    else if (k === 'rx') n.textContent = n.dataset.i === 'foot' ? rxnFoot(n.dataset.uid, n.dataset.rid, n.dataset.s, n.dataset.k) : rxnCell(n.dataset.uid, n.dataset.rid, n.dataset.s, +n.dataset.i, n.dataset.k);
  });
  $$('input[data-split]').forEach(i => {
    const [uid, sid, oid] = i.dataset.split.split('|'); const u = unit(uid); if (!u || !R || !R.ev[uid]) return;
    if (u.split[sid] || document.activeElement === i) return;
    const k = u.outlets.findIndex(o => o.id === oid), eff = R.ev[uid].eff[sid];
    i.value = eff && eff[k] != null ? (+eff[k].toFixed(3)) : '';
  });
}
function structural() { recalc(); save(); window.EIAUI.requestRender(); }
function edited() { recalc(); save(); refreshLive(); }

/* ---------- 物质 ---------- */
function viewSubs() {
  const rows = P.substances.map(s => {
    const rs = R && R.S[s.id];
    const hint = rs && rs.Mformula ? rs.Mformula.toFixed(3) : 'g/mol';
    return `<tr>
      <td>${inp(`substances/#${s.id}/name`, s.name, { ph: '物质名称', cls: 'w-name' })}</td>
      <td>${inp(`substances/#${s.id}/comp`, s.comp, { ph: 'C6H6  或  C 92.26, H 7.74', cls: 'mono w-comp' })}</td>
      <td>${inp(`substances/#${s.id}/elementFractions`, s.elementFractions||'', { ph: 'C 0, Al 20.24', cls: 'mono w-comp' })}</td>
      <td>${inp(`substances/#${s.id}/M`, s.M, { t: 'n', ph: hint, cls: 'mono w-num' })}</td>
      <td>${sel(`substances/#${s.id}/phase`, phaseOpts(s.phase), { cls: 'w-sel' })}</td>
      <td>${inp(`substances/#${s.id}/bp`, s.bp, { t: 'n', ph: '可空', cls: 'mono w-num' })}</td>
      <td>${sel(`substances/#${s.id}/layer`, opt('', '自动', s.layer) + opt('aq', '水相', s.layer) + opt('org', '有机相', s.layer), { cls: 'w-sel' })}</td>
      <td class="c">${chk(`substances/#${s.id}/isWater`, rs ? rs.isWater : false)}</td>
      <td class="info"><span data-live="subinfo" data-sid="${s.id}">${subInfo(s.id)}</span></td>
      <td><button class="x" data-act="delSub" data-id="${s.id}" title="删除该物质">×</button></td></tr>`;
  }).join('');
  return `<section class="panel">
    <div class="phead"><div><h2>物质清单</h2>
    <p class="hint">可从公共物质库多选导入，也可在本装置单独填写<b>摩尔质量</b>和<b>元素组成</b>：元素组成可写化学式（如 <code>C6H6</code>、<code>Ca(OH)2</code>、<code>CuSO4·5H2O</code>），也可写元素质量占比（如 <code>C 92.26, H 7.74</code>）。配平与元素平衡都按这里填写的组成计算；摩尔质量留空时按化学式自动计算。</p></div>
    <div class="line"><button class="ghost" data-act="addSub">＋ 添加物质</button><button class="btn primary" data-do="pick">从物质库导入</button></div></div>
    <div class="scroll"><table class="t form"><thead><tr><th>名称</th><th>化学式 / 旧元素占比</th><th>元素质量占比 %（可空）</th><th>摩尔质量 g/mol</th><th>相态</th><th>沸点 ℃</th><th>倾向相</th><th>计入水平衡</th><th>解析结果</th><th></th></tr></thead>
    <tbody>${rows || '<tr><td colspan="9" class="empty">还没有物质，点右上角“添加物质”。</td></tr>'}</tbody></table></div>
    <p class="hint small">相态、沸点、倾向相为基础信息；所有实际出料比例在统一分配中填写。元素占比未填不等于0。</p>
  </section>`;
}

/* ---------- 工艺 ---------- */
function unitList() {
  const types = Object.keys(UNIT_TYPES).map(k => opt(k, UNIT_TYPES[k].label, 'reactor')).join('');
  return `<div class="ulist" id="unitlist">${P.units.map((u, i) => `
    <button class="uitem ${u.id === (curUnit() || {}).id ? 'on' : ''}" data-act="selUnit" data-id="${u.id}">
      <span class="no">${i + 1}</span><span class="un"><b>${esc(u.name)}</b><small>${esc(UNIT_TYPES[u.type].label)}</small><small class="ustat" data-live="ustat" data-uid="${u.id}">${ustat(u.id)}</small></span></button>`).join('')}
    <div class="uadd"><select id="newUnitType" aria-label="新工序类型">${types}</select><button class="btn" data-act="addUnit">＋ 添加工序</button></div></div>`;
}
function destOpts(u, cur) {
  const i = P.units.indexOf(u), nx = P.units[i + 1];
  let h = opt('next', nx ? `→ 下一工序（${nx.name}）` : '→ 下一工序（无，按产品）', cur);
  h += '<optgroup label="跳转/循环到指定工序">' + P.units.map((v, j) => opt('unit:' + v.id, `→ 工序${j + 1} ${v.name}${j <= i ? '（循环）' : ''}`, cur)).join('') + '</optgroup>';
  h += '<optgroup label="排出系统（终端）">' + CATS.map(c => opt('cat:' + c[0], '→ ' + c[1], cur)).join('') + '</optgroup>';
  return h;
}
function paramFields(u) {
  const p = (k, label, unit_) => `<label class="pf">${label}<span class="inl">${inp(`units/#${u.id}/params/${k}`, u.params[k], { t: 'n', cls: 'w-num mono' })}<em>${unit_}</em></span></label>`;
  switch (u.type) {
    case 'filter': return p('capture', '固体截留率', '%') + p('cakeLiq', '滤饼含液率（占滤饼质量）', '%') + `<label class="pf">滤饼带液方式${sel(`units/#${u.id}/params/cakeMode`, opt('all', '全部液体按比例带出', u.params.cakeMode) + opt('water', '仅带水（溶解物全进滤液）', u.params.cakeMode), { r: 1 })}</label>`;
    case 'distill': return p('cutT', '轻重切割温度', '℃') + p('recLight', '轻组分进馏出液', '%') + p('heavyCarry', '重组分夹带进馏出液', '%');
    case 'dry': return p('eff', '液体组分蒸发率', '%');
    case 'absorb': return p('removal', '可吸收气体去除率', '%');
    case 'extract': return p('recOrg', '有机相物质进有机相', '%') + p('carry', '水相物质夹带进有机相', '%');
    default: return '';
  }
}
function typeNote(t) {
  return ({
    reactor: '反应后按相态把物料分配到各出料口（固/液/气接收相态可勾选）。',
    phase: '按相态分流：每个出料口勾选接收的相态，多个出料口接收同一相态时平均分配，可在下方逐物质改写。',
    ratio: '所有物质按设定比例分流到各出料口，可用于混合（单出料口）或循环分流。',
    filter: '固体按截留率进滤饼；滤饼带走的液体 = 干固体 × 含液率/(1−含液率)，默认按液体组成比例分摊，也可选“仅带水”（溶解的盐全部进滤液）。',
    distill: '沸点 ≤ 切割温度（或气态）的物质为轻组分，按设定比例进馏出液，其余留在釜残。',
    dry: '固体全部留在干燥产品中，液体组分按蒸发率进入干燥废气，气体直接进废气。',
    absorb: '沸点低于 −100 ℃ 的气体视为不被吸收；其余气体按去除率进入吸收液；液/固全部进吸收液。',
    extract: '按各物质的“倾向相”分到有机相或水相，另有设定比例夹带；气体进接收气相的出料口，没有则进第二出料口。'
  })[t] || '';
}
const num0 = (v) => { const x = +v; return isFinite(x) ? x : 0; };

window.EIAUI = { E, UI, esc, fmt, pct, $, $$, inp, sel, chk, opt, subOpts, ref, fmtKey: dkey,
  get P() { return P; }, set P(v) { P = v; }, get R() { return R; }, set R(v) { R = v; },
  normalize, loadProject, save, recalc, unit, curUnit, batches, toA, toB, fa, unitL: unitB, mbl, sName, nameLink, sumO,
  statusHtml, alertsHtml, refreshLive, structural, edited, viewSubs, unitList, paramFields, destOpts, KEY, num0 };
})();



/* eslint-disable */
