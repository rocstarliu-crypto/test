
/* eslint-disable */
// 环评物料平衡计算引擎 (pure JS, runs in browser and Node)
(function (root) {
'use strict';

// Exact decimal arithmetic for stoichiometric sums. Keep source digits, including scientific notation.
function decTerm(value){
 const [s,exp='0']=String(value).toLowerCase().split('e'),[i,f='']=s.split('.')
 return [BigInt(i+f),f.length-Number(exp)]
}
function sumProducts(pairs){
 const terms=pairs.map(([v,w])=>{const [a,p]=decTerm(v),[b,q]=decTerm(w);return [a*b,p+q]})
 const d=Math.max(0,...terms.map(t=>t[1])),n=terms.reduce((t,[k,e])=>t+k*10n**BigInt(d-e),0n)
 return Number(String(n)+'e-'+d)
}

// V1.2 uses products as the denominator. Compare decimal sums before display rounding.
function massRule(mR,mP,rawDiff=sumProducts([[1,mR],[-1,mP]])){
 const valid=Number.isFinite(mR)&&Number.isFinite(mP)&&Number.isFinite(rawDiff)&&mR>0&&mP>0;
 const dev=valid?rawDiff/mP:NaN;
 const allowed=valid&&rawDiff===0;
 const corrected=false;
 const scaleP=1;
 return {allowed,dev,scaleP,corrected,rawDiff,mR,mP};
}
function reactionMass(left,right){
 const input=sumProducts(left),output=sumProducts(right);
 const difference=sumProducts([...left,...right.map(([n,m])=>[-n,m])]);
 return massRule(input,output,difference);
}
const AW = { H:1.008, He:4.0026, Li:6.94, Be:9.0122, B:10.81, C:12.011, N:14.007, O:15.999, F:18.998, Ne:20.18,
  Na:22.99, Mg:24.305, Al:26.982, Si:28.085, P:30.974, S:32.06, Cl:35.45, Ar:39.948, K:39.098, Ca:40.078,
  Ti:47.867, V:50.942, Cr:51.996, Mn:54.938, Fe:55.845, Co:58.933, Ni:58.693, Cu:63.546, Zn:65.38, Ga:69.723,
  Ge:72.63, As:74.922, Se:78.971, Br:79.904, Rb:85.468, Sr:87.62, Zr:91.224, Mo:95.95, Ag:107.868, Cd:112.414,
  Sn:118.71, Sb:121.76, I:126.904, Cs:132.905, Ba:137.327, W:183.84, Pt:195.084, Au:196.967, Hg:200.592,
  Pb:207.2, Bi:208.98 };

const CATS = [
  ['product', '产品'], ['byproduct', '副产品'], ['wastewater', '废水'], ['wastegas', '废气'],
  ['solid', '固体废物'], ['liquidwaste', '废液'], ['fugitive', '无组织逸散/损耗'], ['reuse', '回收/回用'], ['pending','待流转'],['remain','釜内留存'],['other','其他']
];
const CAT_LABEL = {}; CATS.forEach(c => CAT_LABEL[c[0]] = c[1]);
const PHASE_LABEL = { s: '固', l: '液', g: '气' };
const FEED_CATS = { raw: '原辅料', water: '新鲜水/工艺水', gas: '空气/气体' };

const UNIT_TYPES = {
  reactor: { label: '反应器/反应釜', fixedN: 0, params: {}, loss: { s: 0, l: 0.2, g: 0.5 },
    outlets: [{ name: '反应产物', dest: 'next', accept: ['s', 'l', 'g'] }] },
  phase: { label: '相分离/沉降/气液分离', fixedN: 0, params: {}, loss: { s: 0.1, l: 0.1, g: 0.2 },
    outlets: [{ name: '固液相', dest: 'next', accept: ['s', 'l'] }, { name: '气相', dest: 'cat:wastegas', accept: ['g'] }] },
  ratio: { label: '混合/分流', fixedN: 0, params: {}, loss: { s: 0, l: 0, g: 0 },
    outlets: [{ name: '出料', dest: 'next', ratio: 100 }] },
  filter: { label: '过滤/离心/压滤', fixedN: 2, params: { capture: 99.5, cakeLiq: 30, cakeMode: 'all' }, loss: { s: 0.2, l: 0.1, g: 0 },
    outlets: [{ name: '滤饼', dest: 'next' }, { name: '滤液', dest: 'cat:wastewater' }] },
  distill: { label: '蒸馏/精馏/蒸发', fixedN: 2, params: { cutT: 100, recLight: 98, heavyCarry: 1 }, loss: { s: 0, l: 0.3, g: 0.5 },
    outlets: [{ name: '馏出液', dest: 'next' }, { name: '釜残', dest: 'cat:liquidwaste' }] },
  dry: { label: '干燥', fixedN: 2, params: { eff: 95 }, loss: { s: 0.5, l: 0, g: 0 },
    outlets: [{ name: '干燥产品', dest: 'next' }, { name: '干燥废气', dest: 'cat:wastegas' }] },
  absorb: { label: '气体吸收/洗涤塔', fixedN: 2, params: { removal: 90 }, loss: { s: 0, l: 0.1, g: 0.2 },
    outlets: [{ name: '净化尾气', dest: 'cat:wastegas' }, { name: '吸收液', dest: 'next' }] },
  extract: { label: '萃取/分层', fixedN: 2, params: { recOrg: 98, carry: 2 }, loss: { s: 0, l: 0.2, g: 0 },
    outlets: [{ name: '有机相', dest: 'next' }, { name: '水相', dest: 'cat:wastewater' }] }
};

let _seq = 0;
const uid = (p) => (p || 'x') + (++_seq).toString(36) + Math.random().toString(36).slice(2, 5);
const num = (v, d = null) => { if (v === '' || v == null) return d; const x = +v; return isFinite(x) ? x : d; };
const sum = (o) => { let t = 0; for (const k in o) t += o[k]; return t; };

/* ---------- 化学式 / 元素占比解析 ---------- */
function parseFormula(raw) {
  let s = String(raw).replace(/\s+/g, '').replace(/[₀-₉]/g, c => String(c.charCodeAt(0) - 0x2080))
    .replace(/（/g, '(').replace(/）/g, ')');
  if (!s) throw new Error('化学式为空');
  const parts = s.split(/[·•*]|\.(?=\d|[A-Z(\[])/);
  const total = {};
  for (let part of parts) {
    if (!part) continue;
    let mult = 1; const m = part.match(/^(\d+)(?=[A-Z(\[])/);
    if (m) { mult = +m[1]; part = part.slice(m[0].length); }
    const r = parseGroup(part);
    for (const k in r) total[k] = (total[k] || 0) + r[k] * mult;
  }
  if (!Object.keys(total).length) throw new Error('化学式无效');
  return total;
}
function parseGroup(s) {
  let i = 0;
  const readNum = () => { const m = s.slice(i).match(/^\d+/); if (m) { i += m[0].length; return +m[0]; } return 1; };
  function seq(close) {
    const res = {};
    while (i < s.length) {
      const ch = s[i];
      if (ch === '(' || ch === '[') {
        i++; const inner = seq(ch === '(' ? ')' : ']'); const k = readNum();
        for (const e in inner) res[e] = (res[e] || 0) + inner[e] * k;
      } else if (ch === ')' || ch === ']') {
        if (close !== ch) throw new Error('括号不匹配');
        i++; return res;
      } else if (/[A-Z]/.test(ch)) {
        let el = ch; i++;
        while (i < s.length && /[a-z]/.test(s[i])) el += s[i++];
        if (!AW[el]) throw new Error('未知元素 ' + el);
        const k = readNum(); res[el] = (res[el] || 0) + k;
      } else throw new Error('非法字符 “' + ch + '”');
    }
    if (close) throw new Error('括号不匹配');
    return res;
  }
  return seq(null);
}
function isFractionMode(str) { return /[:=%,;，；\s]/.test(String(str).trim()); }
function parseFractions(raw) {
  const s = String(raw).trim();
  const re = /([A-Z][a-z]?)\s*[:=]?\s*(\d+(?:\.\d+)?)\s*%?/g;
  let m, total = 0; const out = {};
  while ((m = re.exec(s))) {
    if (!AW[m[1]]) throw new Error('未知元素 ' + m[1]);
    out[m[1]] = (out[m[1]] || 0) + (+m[2]) / 100; total += +m[2];
  }
  const left = s.replace(re, '').replace(/[,;，；\s%]/g, '');
  if (left || !Object.keys(out).length) throw new Error('元素占比写法：C 92.26, H 7.74（质量%）');
  if (total > 100 + 1e-10) throw new Error('元素占比合计超过 100%');
  return out;
}

/* ---------- 物质解析 ---------- */
function resolveSubstance(s) {
  const out = { id: s.id, name: (s.name || '').trim() || '(未命名)', phase: s.phase || 'l', bp: num(s.bp),
    layer: s.layer || '', err: [], warn: [], frac: {}, atoms: {}, M: 0, hasComp: false, mode: '', virtual: false };
  const comp = (s.comp || '').trim();
  let Mf = null;
  if (comp) {
    try {
      if (isFractionMode(comp)) { out.frac = parseFractions(comp); out.mode = 'frac'; out.hasComp = true; }
      else {
        const at = parseFormula(comp); out.atoms = at; out.mode = 'formula'; out.hasComp = true;
        Mf = sumProducts(Object.keys(at).map(e=>[AW[e],at[e]]));
        for (const e in at) out.frac[e] = AW[e] * at[e] / Mf;
      }
    } catch (e) { out.err.push('元素组成：' + e.message); }
  }
  if(s.elementFractions&&String(s.elementFractions).trim()){try{const f=parseFractions(s.elementFractions);out.frac={...out.frac,...f};out.hasComp=true;out.explicitFractions=true;if(Object.values(out.frac).reduce((a,b)=>a+b,0)>1+1e-10)out.err.push('元素质量占比合计超过100%');}catch(e){out.err.push(e.message)}}
  const Mu = num(s.M);
  out.M = Mu > 0 ? Mu : (Mf || 0);
  out.Mformula = Mf;
  if (!(out.M > 0) && comp && out.mode!=='frac') out.err.push('请填写摩尔质量');
  if (out.mode === 'frac' && out.M > 0) for (const e in out.frac) out.atoms[e] = out.frac[e] * out.M / AW[e];
  if (out.mode === 'formula' && Mu > 0 && Mf && Math.abs(Mu - Mf) / Mf > 0.01)
    out.warn.push('填写的摩尔质量与化学式计算值 ' + Mf.toFixed(2) + ' 相差超过 1%');
  let w = s.isWater;
  if (w === undefined || w === null) {
    const nm = out.name.toLowerCase();
    w = (out.mode === 'formula' && Object.keys(out.atoms).length === 2 && out.atoms.H === 2 && out.atoms.O === 1) || nm === '水' || nm === 'water';
  }
  out.isWater = !!w;
  return out;
}

/* ---------- 配平 ---------- */
const gcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { [a, b] = [b, a % b]; } return a; };
const F = (n, d = 1n) => { if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d) || 1n; return [n / g, d / g]; };
const fsub = (a, b) => F(a[0] * b[1] - b[0] * a[1], a[1] * b[1]);
const fmul = (a, b) => F(a[0] * b[0], a[1] * b[1]);
const fdiv = (a, b) => F(a[0] * b[1], a[1] * b[0]);

function balanceExact(spec, els) {
  const n = spec.length;
  const A = els.map(e => spec.map(s => F(BigInt((s.atoms[e] || 0) * s.sign))));
  const m = A.length; let row = 0; const piv = [];
  for (let c = 0; c < n && row < m; c++) {
    let p = -1; for (let r = row; r < m; r++) if (A[r][c][0] !== 0n) { p = r; break; }
    if (p < 0) continue;
    [A[row], A[p]] = [A[p], A[row]];
    const pv = A[row][c]; for (let j = 0; j < n; j++) A[row][j] = fdiv(A[row][j], pv);
    for (let r = 0; r < m; r++) if (r !== row && A[r][c][0] !== 0n) {
      const f = A[r][c]; for (let j = 0; j < n; j++) A[r][j] = fsub(A[r][j], fmul(f, A[row][j]));
    }
    piv.push(c); row++;
  }
  const free = [...Array(n).keys()].filter(c => !piv.includes(c));
  if (free.length === 0) return { ok: false, msg: '无法配平：元素不守恒，请检查物质与元素组成' };
  if (free.length > 1) return { ok: false, msg: '反应物/产物含多个独立反应，请拆成多个反应，或勾选“手动系数”' };
  const f = free[0]; const v = Array.from({ length: n }, () => F(0n)); v[f] = F(1n);
  piv.forEach((pc, ri) => { v[pc] = fsub(F(0n), A[ri][f]); });
  let L = 1n; for (const x of v) L = L * x[1] / gcdB(L, x[1]);
  let ints = v.map(x => x[0] * L / x[1]); let g = 0n; for (const x of ints) g = gcdB(g, x);
  ints = ints.map(x => x / (g || 1n));
  if (ints.every(x => x <= 0n)) ints = ints.map(x => -x);
  if (ints.some(x => x <= 0n)) return { ok: false, msg: '无法配平：物质搭配不合理（有物质系数为 0 或为负），请检查反应物与产物' };
  return { ok: true, coef: ints.map(Number), exact: true };
}

function balanceLS(spec, els) {
  const n = spec.length;
  const A = els.map(e => spec.map(s => (s.atoms[e] || 0) * s.sign));
  const scale = Math.max(...A.flat().map(Math.abs), 1e-9);
  const M = A.map(r => r.slice()); const tol = 0.03 * scale; let rank = 0, row = 0;
  for (let c = 0; c < n && row < M.length; c++) {
    let p = row, best = Math.abs(M[row][c]);
    for (let r = row + 1; r < M.length; r++) if (Math.abs(M[r][c]) > best) { best = Math.abs(M[r][c]); p = r; }
    if (best < tol) continue;
    [M[row], M[p]] = [M[p], M[row]];
    for (let r = row + 1; r < M.length; r++) { const f = M[r][c] / M[row][c]; for (let j = c; j < n; j++) M[r][j] -= f * M[row][j]; }
    row++; rank++;
  }
  const nullity = n - rank;
  if (nullity === 0) return { ok: false, msg: '无法配平：元素不守恒（元素占比误差太大或物质搭配不对）' };
  if (nullity > 1) return { ok: false, msg: '反应物/产物含多个独立反应，请拆成多个反应，或勾选“手动系数”' };
  // 令第一个物质系数为 1，最小二乘求其余
  const m = A.length, k = n - 1;
  const B = A.map(r => r.slice(1)), b = A.map(r => -r[0]);
  const N = Array.from({ length: k }, () => Array(k + 1).fill(0));
  for (let i = 0; i < k; i++) {
    for (let j = 0; j < k; j++) { let t = 0; for (let e = 0; e < m; e++) t += B[e][i] * B[e][j]; N[i][j] = t; }
    let t = 0; for (let e = 0; e < m; e++) t += B[e][i] * b[e]; N[i][k] = t;
  }
  for (let c = 0; c < k; c++) {
    let p = c; for (let r = c + 1; r < k; r++) if (Math.abs(N[r][c]) > Math.abs(N[p][c])) p = r;
    if (Math.abs(N[p][c]) < 1e-12) return { ok: false, msg: '无法配平：方程组奇异，请检查物质' };
    [N[c], N[p]] = [N[p], N[c]];
    for (let r = 0; r < k; r++) if (r !== c) { const f = N[r][c] / N[c][c]; for (let j = c; j <= k; j++) N[r][j] -= f * N[c][j]; }
  }
  const nu = [1]; for (let i = 0; i < k; i++) nu.push(N[i][k] / N[i][i]);
  if (nu.some(x => !(x > 1e-6))) return { ok: false, msg: '无法配平：解出的系数不全为正，请检查反应物与产物' };
  let rn = 0, bn = 0;
  for (let e = 0; e < m; e++) { let t = 0, a = 0; for (let j = 0; j < n; j++) { t += A[e][j] * nu[j]; a += Math.abs(A[e][j] * nu[j]); } rn += t * t; bn += a * a; }
  const rel = Math.sqrt(rn / (bn || 1));
  if (rel > 0.05) return { ok: false, msg: '无法配平：元素守恒偏差 ' + (rel * 100).toFixed(1) + '%，请检查元素占比' };
  let coef = null;
  for (let kk = 1; kk <= 24 && !coef; kk++) {
    const c = nu.map(x => x * kk);
    if (c.every(x => Math.round(x) >= 1 && Math.abs(x - Math.round(x)) / Math.round(x) < 0.02)) coef = c.map(Math.round);
  }
  if (!coef) { const mn = Math.min(...nu); coef = nu.map(x => +(x / mn).toFixed(4)); }
  return { ok: true, coef, exact: false, resid: rel };
}

function balance(spec) {
  if (spec.length < 2) return { ok: false, msg: '至少需要一个反应物和一个产物' };
  const els = [...new Set(spec.flatMap(s => Object.keys(s.atoms)))];
  if (!els.length) return { ok: false, msg: '请先填写各物质的元素组成' };
  const allInt = spec.every(s => Object.values(s.atoms).every(v => Number.isInteger(v)));
  return allInt ? balanceExact(spec, els) : balanceLS(spec, els);
}

function balanceReaction(r, S) {
  const R = (r.reactants || []).filter(x => x.sid), P = (r.products || []).filter(x => x.sid);
  if (!R.length || !P.length) return { ok: false, msg: '请至少选择一个反应物和一个产物' };
  const bad = [...R, ...P].find(x => !S[x.sid] || !S[x.sid].hasComp || !Object.keys(S[x.sid].atoms).length);
  if (bad) return { ok: false, msg: '“' + (S[bad.sid] ? S[bad.sid].name : '?') + '”未填写元素组成，无法自动配平，请直接填写摩尔系数' };
  const spec = R.map(x => ({ atoms: S[x.sid].atoms, sign: 1 })).concat(P.map(x => ({ atoms: S[x.sid].atoms, sign: -1 })));
  const b = balance(spec);
  if (!b.ok) return b;
  return { ok: true, coefR: b.coef.slice(0, R.length), coefP: b.coef.slice(R.length), exact: b.exact };
}

/* ---------- 投料组分：余量组分自动补足 ---------- */
// 标记 bal 的那一行 = 100% − 其余各行之和（不小于 0）。没有 bal 行时按填写值原样使用。
function feedPcts(f) {
  const rows = f.comp || [], bal = rows.find(c => c.bal) || null, val = {}; let others = 0;
  rows.forEach(c => { if (c === bal) return; const p = Math.max(0, num(c.pct, 0)); val[c.id] = p; others += p; });
  let over = false;
  if (bal) { let b = 100 - others; if (b < 0) { b = 0; over = true; } val[bal.id] = b; }
  let total = 0; for (const k in val) total += val[k];
  return { val, total, balId: bal ? bal.id : null, over, others };
}
/* ---------- 投料量：手填 / 按摩尔比 / 按化学计量×过量系数 ---------- */
function resolveFeeds(units, S, prep, warn) {
  const all = [], byId = {}, eff = {}, info = {};
  units.forEach(u => (u.feeds || []).forEach(f => { const x = { u, f }; all.push(x); byId[f.id] = x; }));
  const linked = all.filter(x => x.f.mode === 'mol' || x.f.mode === 'stoich');
  all.forEach(x => { eff[x.f.id] = linked.indexOf(x) >= 0 ? 0 : (num(x.f.mass, 0) || 0); });
  const wOf = (f, sid) => { const fp = feedPcts(f); let t = 0; (f.comp || []).forEach(c => { if (c.sid === sid) t += (fp.val[c.id] || 0) / 100; }); return t; };
  const molOf = (f, sid) => (S[sid] && S[sid].M > 0) ? eff[f.id] * wOf(f, sid) / S[sid].M : 0;
  const calc = (x) => {
    const f = x.f, own = f.own, so = S[own];
    if (!so) return { mass: 0, msg: '请选择本投料中的计量物质' };
    const wo = wOf(f, own); if (!(wo > 0)) return { mass: 0, msg: '本投料的组分里没有“' + so.name + '”' };
    if (f.mode === 'mol') {
      const rx = byId[f.ref]; if (!rx || rx.f.id === f.id) return { mass: 0, msg: '请选择参照投料' };
      const sr = S[f.refSid]; if (!sr) return { mass: 0, msg: '请选择参照物质' };
      const ratio = num(f.ratio, null); if (ratio == null || ratio < 0) return { mass: 0, msg: '请填写摩尔比' };
      const nRef = molOf(rx.f, f.refSid), n = ratio * nRef;
      return { mass: n * so.M / wo, n, nRef, msg: nRef > 0 ? '' : '参照物质的量为 0（参照投料没有填量或没有该组分）' };
    }
    const ex = num(f.excess, 1); if (ex == null || ex < 0) return { mass: 0, msg: '请填写过量系数' };
    let dem = 0, skipped = false;
    (prep[x.u.id] || []).forEach(pr => {
      const ri = pr.R.find(a => a.sid === own); if (!ri) return;
      if (pr.key === own) { skipped = true; return; }
      let nk = 0; (x.u.feeds || []).forEach(g => { if (g.id !== f.id) nk += molOf(g, pr.key); });
      dem += ri.nu / pr.nuKey * nk * pr.X;
    });
    const n = ex * dem;
    return { mass: n * so.M / wo, n, demand: dem, demandMass: dem * so.M, msg: dem > 0 ? '' : (skipped ? '“' + so.name + '”是该反应的关键组分，请改用其他方式' : '本工序没有以“' + so.name + '”为反应物的反应，或这些反应的关键组分没有投料') };
  };
  // 循环依赖检测：A 依赖 B、B 又依赖 A（含经过多项的环）
  const deps = (x) => x.f.mode === 'mol' ? (byId[x.f.ref] ? [byId[x.f.ref]] : []) : (() => { const ks = {}; (prep[x.u.id] || []).forEach(pr => { if (pr.key !== x.f.own && pr.R.some(a => a.sid === x.f.own)) ks[pr.key] = 1; });
    return (x.u.feeds || []).filter(g => g.id !== x.f.id && (g.comp || []).some(c => ks[c.sid])).map(g => byId[g.id]); })();
  const state = {}; let cyc = false;
  const dfs = (x) => { state[x.f.id] = 1; deps(x).forEach(y => { if (!y || linked.indexOf(y) < 0) return; if (state[y.f.id] === 1) cyc = true; else if (!state[y.f.id]) dfs(y); }); state[x.f.id] = 2; };
  linked.forEach(x => { if (!state[x.f.id]) dfs(x); });
  let changed = true, pass = 0;
  for (; pass < linked.length + 2 && changed; pass++) {
    changed = false;
    linked.forEach(x => { const r = calc(x); info[x.f.id] = r; if (Math.abs(r.mass - eff[x.f.id]) > 1e-12 * Math.max(1, Math.abs(r.mass))) { eff[x.f.id] = r.mass; changed = true; } });
  }
  if (changed || cyc) warn('err', '按比例投料出现循环引用（A 依赖 B、B 又依赖 A），请检查“参照投料”');
  linked.forEach(x => { const r = info[x.f.id]; if (r && r.msg) warn('warn', '投料“' + (x.f.name || '未命名') + '”（' + x.u.name + '）：' + r.msg, x.u.id); });
  return { eff, info };
}

/* ---------- 工厂函数 ---------- */
const newSubstance = (name) => ({ id: uid('s'), name: name || '', comp: '', M: '', phase: 'l', bp: '', layer: '' });
const newFeed = () => ({ id: uid('f'), name: '新物料', cat: 'raw', mass: 100, comp: [], mode: 'abs', ref: '', refSid: '', own: '', ratio: '', excess: '' });
const newEmis = () => ({ id: uid('e'), bf: '', sid: '', when: 'pre', coef: '', cu: 'pct', pol: '', dest: 'wastegas', sname: '' });
const newReaction = () => ({ id: uid('r'), name: '反应', reactants: [], products: [], key: '', X: 100, Y: '', manual: false, refSid: '' });
function newUnit(type, name) {
  const t = UNIT_TYPES[type] || UNIT_TYPES.reactor;
  return {
    id: uid('u'), name: name || t.label, type, params: Object.assign({}, t.params), loss: Object.assign({}, t.loss),
    lossDest: 'fugitive', lossOv: {}, feeds: [], reactions: [], emis: [],
    outlets: t.outlets.map(o => Object.assign({ id: uid('o') }, o)), split: {}
  };
}

/* ---------- 分离规则 ---------- */


/* ---------- 主求解 ---------- */
function solve(proj) {
  const W = [];
  const warn = (lvl, msg, unit) => W.push({ lvl, msg, unit: unit || null });
  const bs = Object.assign({ period: 'batch', unit: 'kg', batchesPerYear: 300 }, proj.basis || {});
  if (bs.period !== 'year') bs.period = 'batch'; if (bs.unit !== 't') bs.unit = 'kg';
  const N = num(bs.batchesPerYear, 0) > 0 ? num(bs.batchesPerYear) : 1;
  if (!(num(bs.batchesPerYear, 0) > 0)) warn('warn', '年生产批次未填写或不大于 0，按 1 批/年计算');
  const yr = (x) => bs.period === 'year' ? x : x * N, bt = (x) => bs.period === 'year' ? x / N : x;
  const S = {}; const subs = (proj.substances || []).map(resolveSubstance); subs.forEach(s => { S[s.id] = s; });
  subs.forEach(s => { s.err.forEach(m => warn('err', '物质“' + s.name + '”：' + m)); s.warn.forEach(m => warn('warn', '物质“' + s.name + '”：' + m)); });
  const units = proj.units || [];
  const idxOf = {}; units.forEach((u, i) => { idxOf[u.id] = i; });

  /* 反应预处理 */
  const prep = {};
  for (const u of units) {
    prep[u.id] = [];
    for (const r of (u.reactions || [])) {
      const R = (r.reactants || []).filter(x => S[x.sid]), P = (r.products || []).filter(x => S[x.sid]);
      const label = '反应“' + (r.name || '未命名') + '”';
      if (!R.length || !P.length) { warn('warn', label + '未选择完整的反应物/产物，已忽略', u.id); continue; }
      let cR, cP;
      if (r.manual) {
        cR = R.map(x => num(x.nu, 0)); cP = P.map(x => num(x.nu, 0));
        if ([...cR, ...cP].some(x => !(x > 0))) { warn('err', label + '手动系数必须为正数，已忽略', u.id); continue; }
      } else {
        const b = balanceReaction(r, S);
        if (!b.ok) { warn('err', label + '：' + b.msg + '（该反应已忽略）', u.id); continue; }
        cR = b.coefR; cP = b.coefP;
      }
      const key = (r.key && R.find(x => x.sid === r.key)) ? r.key : R[0].sid;
      const kIdx = R.findIndex(x => x.sid === key);
      const X = Math.max(0, Math.min(100, num(r.X, 100))) / 100;
      const Y = X;
      const rule=reactionMass(R.map((x,i)=>[cR[i],S[x.sid].M]),P.map((x,i)=>[cP[i],S[x.sid].M]));
      const {scaleP,dev}=rule;
      if(!rule.allowed&&!u.mx)warn('err',label+'计量质量差 '+rule.mR+' − '+rule.mP+' = '+rule.rawDiff+' g/mol，超出修正范围',u.id);
      const pr = { id: r.id, name: r.name || '反应', R: R.map((x, i) => ({ sid: x.sid, nu: cR[i] })), P: P.map((x, i) => ({ sid: x.sid, nu: cP[i] })),
        key, nuKey: cR[kIdx], X, Y, scaleP, dev, rule, vid: null, ...(r.stepSource?{stepSource:r.stepSource,stepManual:r.stepManual}:{}) };
      prep[u.id].push(pr);
    }
  }

  /* 去向解析 */
  const dest = units.map((u, i) => (u.outlets || []).map(o => {
    const d = o.dest || 'next';
    if (d === 'next') {
      if (i < units.length - 1) return { kind: 'unit', idx: i + 1 };
      warn('warn', '最后一道工序“' + u.name + '”的出料“' + o.name + '”设为“下一工序”，已按产品处理', u.id);
      return { kind: 'cat', cat: 'product' };
    }
    if (d.indexOf('unit:') === 0) {
      const j = idxOf[d.slice(5)];
      if (j == null) { warn('err', '工序“' + u.name + '”的出料“' + o.name + '”指向的工序不存在，已按无组织损耗处理', u.id); return { kind: 'cat', cat: 'fugitive' }; }
      return { kind: 'unit', idx: j };
    }
    if (d.indexOf('cat:') === 0 && CAT_LABEL[d.slice(4)]) return { kind: 'cat', cat: d.slice(4) };
    return { kind: 'cat', cat: 'product' };
  }));
  const paths=units.map((u,i)=>u.outlets.flatMap((o,k)=>{
    const routes=o.routes||[],left=100-routes.reduce((a,q)=>a+q.pct,0);
    return [{d:dest[i][k],pct:left,key:u.id+':'+o.id,k},...routes.map(q=>({d:{kind:'unit',idx:idxOf[q.uid]},pct:q.pct,key:u.id+':'+o.id+':'+q.id,k}))].filter(q=>q.pct>1e-12)
  }));
  // Split a physical quantity once. The largest remaining share absorbs any minimum-quantity bookkeeping; if the source cannot cover it, reject the split.
  function physicalShares(total,weights){const wsum=weights.reduce((a,b)=>a+b,0);if(!(total>0)||!(wsum>0))return weights.map(()=>0);const vals=weights.map(w=>total*w/wsum);let extra=0;for(let i=0;i<vals.length;i++)if(vals[i]>0&&vals[i]<.0001){extra+=.0001-vals[i];vals[i]=.0001;}if(extra){const order=vals.map((v,i)=>i).sort((a,b)=>vals[b]-vals[a]);for(const i of order){const give=Math.min(extra,Math.max(0,vals[i]-.0001));vals[i]-=give;extra-=give;}if(extra>1e-12)return null;}return vals;}
  const part=(comp,pct)=>pct===100?comp:Object.fromEntries(Object.entries(comp).map(([s,v])=>[s,v*pct/100]));
  // Route percentages are split together, not independently rounded on receipt.
  function routed(i,k,comp){const list=paths[i].filter(a=>a.k===k);const result=Object.fromEntries(list.map(a=>[a.key,{}]));for(const [sid,m] of Object.entries(comp)){const v=list.length===1?[m]:physicalShares(m,list.map(a=>a.pct));if(!v)return null;list.forEach((a,j)=>{if(v[j]>0)result[a.key][sid]=v[j]});}return result;}

  const emisPaths=units.map((u,i)=>Object.entries(u.mx?.emisLinks||{}).map(([tail,target])=>({key:u.id+':emis:'+tail,idx:idxOf[target],tail})));
  const hasBack=paths.some((ds,i)=>ds.some(({d})=>d.kind==='unit'&&d.idx<=i))||emisPaths.some((list,i)=>list.some(p=>p.idx<=i));

  /* 单元计算 */
  const EMIS_LABEL = { '*s': '颗粒物', '*l': 'VOCs', '*g': '废气', '*': '污染物' };
  function evalUnit(u, inlet, arrivals, upstreamError) {
    const cur = Object.assign({}, inlet); const gen = {}, con = {}, rlog = [], shortages = [];
    const add = (o, k, v) => { o[k] = (o[k] || 0) + v; };
    const emisS = {}, emisRows = {}, microAdjust=[], preGas={},postGas={},byRow={}, faults=[...(u.mx?.faults||[])];
    if(Object.entries(u.mx?.emisLinks||{}).some(([k,v])=>idxOf[v]==null||v===u.id))faults.push('扣除流股去向不存在或指向本工序');
    if(upstreamError) faults.push('上游工序「'+upstreamError+'」尚未通过校核，已停止接收。')
    let postSource = {};
    const tolerance=(a,b=0)=>Math.max(1e-10,64*Number.EPSILON*Math.max(Math.abs(a),Math.abs(b)));
    const failQ=(sid,origin,d)=>faults.push((S[sid]?.name||sid)+' · '+origin+'，差值 '+Number(d.toPrecision(11))+' '+bs.unit+(bs.period==='year'?'/a':'/批'));
    
    const applyEmis = (when) => {
      for (const row of (u.emis || [])) {
        if ((row.when || 'pre') !== when) continue;
        const frac = num(row.coef, 0) / (row.cu === 'kgt' ? 1000 : 100); const sel = row.sid || '';
        if (!(frac > 0) || !sel) continue;
        const match = (sid) => sel === '*' || sel === sid || (sel === '*s' && S[sid].phase === 's') || (sel === '*l' && S[sid].phase === 'l') || (sel === '*g' && S[sid].phase === 'g');
        const take = {}; const fc = row.bf && (feedComp[u.id]?.[row.bf] || arrivals.find(a=>a.key===row.bf)?.comp);
        if(row.bf&&!fc){faults.push('产污系数引用的物料来源不存在：'+row.bf);continue;}
        if (fc) {
          const E = frac * (row.componentBasis && sel[0]!=='*' ? (fc[sel]||0) : sum(fc));
          if (sel[0] !== '*') take[sel] = E;
          else { let w = 0; for (const sid in fc) if (S[sid] && match(sid)) w += fc[sid]; if (w > 0) for (const sid in fc) if (S[sid] && match(sid)) take[sid] = E * fc[sid] / w; }
        } else { const base = when === 'pre' ? inlet : postSource; for (const sid in base) if (S[sid] && match(sid)) take[sid] = frac * base[sid]; }
        const dest = CAT_LABEL[row.dest] ? row.dest : 'wastegas'; const sname = ((row.sname || '').trim()) || (u.name + CAT_LABEL[dest]);
        for (const sid in take) {
          if (!S[sid]) continue; const raw=take[sid]; if(raw>0&&raw<0.0001){take[sid]=0.0001;microAdjust.push({row:row.id,sid,raw,booked:.0001});} const sourceAvailable=fc?Math.max(0,(fc[sid]||0)-(Object.entries(byRow).filter(([id])=>(u.emis||[]).some(e=>e.id===id&&e.bf===row.bf)).reduce((a,[id,parts])=>a+(parts[sid]||0),0))):Infinity; const m = Math.min(take[sid], sourceAvailable, Math.max(0, cur[sid] || 0)); if(take[sid]-m>tolerance(take[sid],m))failQ(sid,when==='post'?'产出分配前 · 废气合计超过可用量':'投料废气超量',m-take[sid]);
          if (!(m > 0)) continue;
          add(when==='pre'?preGas:postGas,sid,m);add(byRow[row.id]??={},sid,m);
          cur[sid] -= m; const k = dest + '|' + (row.group||sname) + '|' + when;
          const st = emisS[k] || (emisS[k] = { key: u.id + ':emis:' + k, name: sname, dest, comp: {}, pols: {}, polComp: {} });
          const label = ((row.pol || '').trim()) || (sel[0] === '*' ? EMIS_LABEL[sel] || '污染物' : S[sid].name);
          add(st.comp, sid, m); add(st.pols, label, m); add(st.polComp[label] || (st.polComp[label] = {}), sid, m); add(emisRows, row.id, m);
        }
      }
    };
    applyEmis('pre');
    const pre = Object.assign({}, cur);
    // Exclusions limit reaction stock only. Every inlet remains in the vessel ledger.
    const locked={}, eligibleUp={}, lines={}, preBound={};
    const incoming=[...Object.entries(feedComp[u.id]),...arrivals.map(a=>[a.key,a.comp])];
    for (const [id,comp] of incoming) lines[id]={...comp};
    for(const row of u.emis||[]) if(row.when==='pre' && lines[row.bf]){
      for(const [sid,q] of Object.entries(byRow[row.id]||{})){
        add(lines[row.bf],sid,-q);add(preBound,sid,q);
        if(lines[row.bf][sid]<-tolerance(q))failQ(sid,'投料区 · 本股原料不足',lines[row.bf][sid])
      }
    }
    for(const [id,comp] of incoming){
      for(const sid in comp){
        const den=(inlet[sid]||0)-(preBound[sid]||0);
        const net=lines[id][sid]=Math.max(0,lines[id][sid])*(den>0?(pre[sid]||0)/den:0);
        if(u.mx?.exclude?.[id+'|'+sid])add(locked,sid,net);
        else if(!feedComp[u.id][id]) add(eligibleUp,sid,net)
      }
    }
    const usable = (k,stock)=>Math.max(0,(stock[k]||0)-(locked[k]||0));
    
    const isStep=u.mx?.reactionMode==='step',lots=[],future={};
    if(isStep)for(const f of u.feeds||[])if(f.stepAt){for(const [sid,q]of Object.entries(lines[f.id]||{}))add(future,sid,q);}
    const activeStock=()=>{const a={};for(const [sid,q]of Object.entries(cur))a[sid]=Math.max(0,q-(locked[sid]||0)-(future[sid]||0));return a;};
    for (const pr of prep[u.id]) {
      if(faults.length)break;
      if(isStep)for(const f of u.feeds||[])if(f.stepAt===pr.id){for(const [sid,q]of Object.entries(lines[f.id]||{}))add(future,sid,-q);}
      if(!pr.rule.allowed){faults.push(pr.name+' · 计量质量差 '+pr.rule.rawDiff+' g/mol，人工配平后继续');break;}
      const ks = S[pr.key]; const ss=isStep?activeStock():null,preStep=isStep?{...ss}:null;
      let basis=isStep?root.EIAStep.basisOf({basis:pr.key,source:pr.stepSource,manual:pr.stepManual},ss,lots):usable(pr.key,pre);
      if(isStep&&(!Number.isFinite(basis)||basis<0||basis>(ss[pr.key]||0)+tolerance(basis,ss[pr.key]||0))){faults.push(pr.name+' · 基准量 '+basis+' 超出本步可用量 '+(ss[pr.key]||0));break}
      const nKeyIn = basis / ks.M;
      const consKey = pr.X * nKeyIn; const sel = pr.X > 0 ? pr.Y / pr.X : 1;
      let xi = sel * consKey / pr.nuKey, side = (1 - sel) * consKey, factor = 1, limiter = null;
      for (const x of pr.R) {
        const need = x.nu * xi + (x.sid === pr.key ? side : 0); const avail = (isStep?(ss[x.sid]||0):usable(x.sid,cur)) / S[x.sid].M;
        if (need > 1e-15 && avail < need * factor - 1e-15) { factor = avail / need; limiter = x.sid; }
      }
      if(factor<1-1e-9){
        for(const x of pr.R){
          const need=(x.nu*xi+(x.sid===pr.key?side:0))*S[x.sid].M,available=isStep?(ss[x.sid]||0):usable(x.sid,cur),gap=need-available;
          if(gap>tolerance(need,available)){
          // Ordinary shared-basis branches consume the same pool; calculate the total remaining planned demand for this component without running later reactions.
          const pending=prep[u.id].slice(prep[u.id].indexOf(pr));
          const comparable=!isStep&&!u.mx?.independent&&pending.every(q=>q.key===pr.key&&q.rule.allowed);
          const remainingNeed=comparable?pending.reduce((acc,q)=>{
            const item=q.R.find(z=>z.sid===x.sid);if(!item)return acc;
            return acc+(item.nu*q.Y*nKeyIn/q.nuKey+(x.sid===q.key?(q.X-q.Y)*nKeyIn:0))*S[x.sid].M;
          },0):need;
          shortages.push({rid:pr.id,sid:x.sid,need,available,gap,remainingNeed,remainingGap:Math.max(0,remainingNeed-available),base:nKeyIn*ks.M,conversion:pr.X,nu:x.nu,nuKey:pr.nuKey,ratio:x.nu*S[x.sid].M/(pr.nuKey*ks.M)});
          const qfmt=v=>v>0&&v<.0001?'<0.0001':String(Number(v.toFixed(4)));faults.push(pr.name+' · '+S[x.sid].name+' 原料不足：需要 '+qfmt(need)+'，可用 '+qfmt(available)+'，缺 '+qfmt(gap)+'；剩余各反应合计需要 '+qfmt(remainingNeed)+'、缺 '+qfmt(Math.max(0,remainingNeed-available))+' '+bs.unit+(bs.period==='year'?'/a':'/批'));}
        }break;
      }
      xi *= factor; side *= factor;
      const used = {}, made = {}; let sumR = 0;
      for (const x of pr.R) { const dm = x.nu * xi * S[x.sid].M; if(isStep)root.EIAStep.lotUse(lots,ss,x.sid,dm,pr.stepSource,pr.key); add(cur, x.sid, -dm); add(con, x.sid, dm); add(used, x.sid, dm); sumR += dm; }
      for (const x of pr.P) { const dm = x.nu * xi * S[x.sid].M * pr.scaleP; add(cur, x.sid, dm); add(gen, x.sid, dm); add(made, x.sid, dm); }
      if(isStep)lots.push({id:pr.id,comp:{...made}});
      rlog.push({ rid: pr.id, name: pr.name, key: pr.key, X: pr.X, Y: pr.Y, nKeyIn, xi, side, factor, limiter,
        convAct: nKeyIn > 0 ? (xi * pr.nuKey + side) / nKeyIn : 0, yieldAct: nKeyIn > 0 ? xi * pr.nuKey / nKeyIn : 0,
        used, made, R: pr.R, P: pr.P, scaleP: pr.scaleP, rule: pr.rule,...(isStep?{stepSource:pr.stepSource,before:preStep,after:activeStock()}:{}) });
      if (factor < 1 - 1e-9 && nKeyIn > 0) warn('warn', '工序“' + u.name + '”反应“' + pr.name + '”：' + S[limiter].name + ' 不足，实际转化量按可用量限制', u.id);
    }
    for (const k in cur) if (Math.abs(cur[k]) < 1e-12) cur[k] = 0;
    postSource={...cur};
    if(!faults.length)applyEmis('post');
    /* 损耗/逸散 */
    const loss = {};
    for (const sid in cur) {
      if(faults.length)break;
      const ov = u.lossOv && num(u.lossOv[sid]);
      const f = Math.max(0, Math.min(100, ov != null ? ov : num((u.loss || {})[S[sid].phase], 0))) / 100;
      loss[sid] = cur[sid] * f; cur[sid] -= loss[sid];
    }
    // Two independent sides: material ledger versus the stock passed to separation.
    const audit=[],origin=(u.mx?.rx.length||rlog.length)?'反应区 · 反应后剩余或生成物的量':'投料区 · 入釜量';
    const ids=new Set([...Object.keys(inlet),...Object.keys(gen),...Object.keys(con),...Object.keys(cur)]);
    for(const sid of ids){
      const start=(inlet[sid]||0)-(preGas[sid]||0),used=con[sid]||0,made=gen[sid]||0;
      const source=start-used+made,gas=postGas[sid]||0,other=loss[sid]||0,q=cur[sid]||0;
      const diff=source-gas-other-q;
      audit.push({sid,start,used,made,source,gas,other,q,diff});
      if(!Number.isFinite(diff)||Math.abs(diff)>tolerance(source,q)||q< -tolerance(q))failQ(sid,origin,diff);
    }
    const rxDiff=sum(pre)-sum(postSource), preDiff=sum(postSource)-sum(postGas)-sum(loss)-sum(cur);
    // Only carry an independently calculated, unscaled residual in the V1.2 noise band.
    const roundDiff=rlog.reduce((v,l)=>v+(l.rule.allowed&&!l.rule.corrected?l.xi*l.rule.rawDiff:0),0);
    if(Math.abs(rxDiff-roundDiff)>tolerance(sum(pre),sum(postSource)))failQ('整釜','反应区 · 入釜与反应后',rxDiff);
    if(Math.abs(preDiff)>tolerance(sum(postSource),sum(cur)))failQ('合计',origin,preDiff);
    for(const [sid,values] of Object.entries(u.mx?.mode==='three'?u.mx.alloc:{})){
      if(values.some(x=>x<0||!Number.isFinite(x))||values[0]+values[1]>100+1e-10)failQ(sid,'气固液分配比例超限',(cur[sid]||0)*(1-(values[0]+values[1])/100));
    }
    for(const o of u.outlets)if((o.routes||[]).some(q=>!(q.pct>0)||idxOf[q.uid]==null)||(o.routes||[]).reduce((a,q)=>a+q.pct,0)>100+1e-10)faults.push(o.name+' 分流去向或比例有误');
    /* 分离 */
    const n = u.outlets.length;
    const outs = u.outlets.map(() => ({})); const eff = {};
    for (const sid in cur) {
      if (faults.length||!(cur[sid] > 0)) continue;
      let w; const ov = u.split && u.split[sid];
      if (ov) w = u.outlets.map(o => Math.max(0, num(ov[o.id], 0))); else w = u.outlets.map((o,i)=>i===n-1?100:0);
      let t = 0; w.forEach(x => { t += x; });
      if (!(t > 0)||w.some(v=>v<0||!Number.isFinite(v))) {failQ(sid,'分离权重无效',cur[sid]);continue}
      eff[sid] = w.map(x => x / t * 100);
      const values=w.filter(x=>x>0).length===1?w.map(x=>x>0?cur[sid]:0):physicalShares(cur[sid],w);if(!values){failQ(sid,'微量流股最低量超过可用库存',cur[sid]);continue;}values.forEach((x,k)=>{if(x>0)outs[k][sid]=x});eff[sid]=values.map(x=>x/cur[sid]*100);
    }
    if(!faults.length)for(const a of audit){
       const out=outs.reduce((v,o)=>v+(o[a.sid]||0),0);
       if(Math.abs(a.q-out)>tolerance(a.q,out))failQ(a.sid,'分离后各去向',a.q-out);
    }
    if(faults.length){for(let i=0;i<outs.length;i++)outs[i]={};for(const k in eff)delete eff[k]}
    return { audit,microAdjust,shortages,origin,roundDiff,rxDiff,preDiff,pre,postSource,postGas,preGas,byRow,eligibleUp,locked,lines,arrivals,faults,cur, gen, con, rlog, loss, outs, eff, emis: Object.keys(emisS).map(k => emisS[k]), emisRows };
  }

  /* 迭代求解（支持循环物流） */
  const feedIn = {}, feedComp = {}, feedMass = {}; const feedList = [];
  const RF = resolveFeeds(units, S, prep, warn); const feedInfo = RF.info;
  let scale = 0;
  for (const u of units) {
    const fi = {}; feedIn[u.id] = fi; feedComp[u.id] = {};
    for (const f of (u.feeds || [])) {
      const comp = {}; const fp = feedPcts(f), fraw = RF.eff[f.id] || 0, fmass=fraw>0&&fraw<.0001?.0001:fraw;
      for (const c of (f.comp || [])) {
        if (!S[c.sid]) continue; const m = fmass * (fp.val[c.id] || 0) / 100;
        comp[c.sid] = (comp[c.sid] || 0) + m; fi[c.sid] = (fi[c.sid] || 0) + m;
      }
      scale += sum(comp); feedComp[u.id][f.id] = comp; feedMass[f.id] = fmass;
      if (fp.over) warn('warn', '投料“' + f.name + '”（' + u.name + '）：除余量组分外其余组分合计 ' + fp.others.toFixed(2) + '%，已超过 100%，余量组分按 0 计', u.id);
      else if ((f.comp || []).length && !fp.balId && Math.abs(fp.total - 100) > 0.01) warn('warn', '投料“' + f.name + '”（' + u.name + '）组分合计 ' + fp.total.toFixed(2) + '%，不是 100%（可把一个组分设为“余量”自动补足）', u.id);
      if (!(f.comp || []).length) warn('warn', '投料“' + f.name + '”（' + u.name + '）尚未填写组分', u.id);
      feedList.push({ uid: u.id, unitName: u.name, id: f.id, name: f.name, cat: f.cat || 'raw', mass: fmass, mode: f.mode === 'mol' || f.mode === 'stoich' ? f.mode : 'abs', comp });
    }
  }
  const outsCur = {}; units.forEach(u => { outsCur[u.id] = u.outlets.map(() => ({})); });
  const ev = {}; const upIn = {},emisCur={};
  let it = 0, converged = !hasBack; const MAXIT = hasBack ? 800 : 1;
  while (it < MAXIT) {
    it++; let delta = 0;
    units.forEach((u, i) => {
      const up = {},arrivals=[];let upstreamError='';
      units.forEach((v,j)=>paths[j].forEach(({d,pct,key,k})=>{
        if(d.kind!=='unit'||d.idx!==i)return;
        const comp=routed(j,k,outsCur[v.id][k])?.[key]||{};
        if(ev[v.id]?.faults?.length) upstreamError=v.name;
        arrivals.push({key,uid:v.id,oid:v.outlets[k].id,pct,comp});
        for(const sid in comp)up[sid]=(up[sid]||0)+comp[sid]
      }));
      units.forEach((v,j)=>emisPaths[j].forEach(({key,idx})=>{
        if(idx!==i)return;const comp=emisCur[key]||{};
        if(ev[v.id]?.faults?.length)upstreamError=v.name;
        arrivals.push({key,uid:v.id,oid:'emis',pct:100,comp});
        for(const sid in comp)up[sid]=(up[sid]||0)+comp[sid];
      }));
      const inlet = Object.assign({}, feedIn[u.id]); for (const sid in up) inlet[sid] = (inlet[sid] || 0) + up[sid];
      const r = evalUnit(u, inlet, arrivals, upstreamError);r.outs.forEach((o,k)=>{if(routed(i,k,o)===null)r.faults.push(u.outlets[k].name+' · 微量分送最低量超过可用库存')});if(r.faults.length)r.outs=r.outs.map(()=>({})); r.inlet = inlet; r.up = up; ev[u.id] = r;
      for(const p of emisPaths[i]){const comp=r.faults.length?{}:(r.emis.find(e=>e.key===p.key)?.comp||{}),old=emisCur[p.key]||{};for(const sid of new Set([...Object.keys(comp),...Object.keys(old)]))delta+=Math.abs((comp[sid]||0)-(old[sid]||0));emisCur[p.key]=comp;}
      r.outs.forEach((o, k) => {
        const prev = outsCur[u.id][k]; const keys = new Set([...Object.keys(o), ...Object.keys(prev)]);
        keys.forEach(sid => { delta += Math.abs((o[sid] || 0) - (prev[sid] || 0)); }); outsCur[u.id][k] = o;
      });
    });
    if (hasBack && delta < 1e-13 * Math.max(scale, 1)) { converged = true; break; }
  }
  if (hasBack && !converged) warn('warn', '循环物流迭代 ' + MAXIT + ' 次仍未收敛，结果仅供参考');

  /* 结果整理 */
  const streams = [];
  units.forEach((u, i) => {
    paths[i].forEach(({d,pct,key,k})=>{const o=u.outlets[k]; streams.push({key,uid:u.id,unitIdx:i,unitName:u.name,oid:o.id,name:o.name||'出料',phase:o.phase,customDest:o.customDest||'',pct,dest:d,comp:routed(i,k,ev[u.id].outs[k])?.[key]||{}})});
    ev[u.id].emis.forEach(e => streams.push({ key: e.key, uid: u.id, unitIdx: i, unitName: u.name, oid: 'emis', name: e.name, isEmis: true,
      dest: emisPaths[i].some(p=>p.key===e.key&&p.idx!=null)?{kind:'unit',idx:emisPaths[i].find(p=>p.key===e.key).idx}:{ kind: 'cat', cat: e.dest }, comp: e.comp, pols: e.pols, polComp: e.polComp }));
    streams.push({ key: u.id + ':loss', uid: u.id, unitIdx: i, unitName: u.name, oid: 'loss', name: '损耗/逸散', isLoss: true,
      dest: { kind: 'cat', cat: CAT_LABEL[u.lossDest] ? u.lossDest : 'fugitive' }, comp: ev[u.id].loss });
  });
  const terminals = streams.filter(s => s.dest.kind === 'cat' && sum(s.comp) > 1e-12);
  const byCat = {}; CATS.forEach(c => { byCat[c[0]] = {}; });
  terminals.forEach(t => { const bc = byCat[t.dest.cat]; for (const sid in t.comp) bc[sid] = (bc[sid] || 0) + t.comp[sid]; });
  const totalIn = feedList.reduce((t, f) => t + sum(f.comp), 0);
  const totalOut = terminals.reduce((t, s) => t + sum(s.comp), 0);
  const genAll = {}, conAll = {}, rlogs = [];
  units.forEach(u => {
    const r = ev[u.id];
    for (const k in r.gen) genAll[k] = (genAll[k] || 0) + r.gen[k];
    for (const k in r.con) conAll[k] = (conAll[k] || 0) + r.con[k];
    r.rlog.forEach(l => rlogs.push(Object.assign({ uid: u.id, unitName: u.name }, l)));
    r.inTot = sum(r.inlet); r.outTot = sum(r.loss) + r.outs.reduce((t, o) => t + sum(o), 0) + r.emis.reduce((t, e) => t + sum(e.comp), 0);
  });

  const elOf = (comp) => {
    const out = {}; let none = 0, other = 0;
    for (const sid in comp) {
      const s = S[sid], m = comp[sid]; if (!(m > 0)) continue;
      if (!s.hasComp) { none += m; continue; }
      let t = 0; for (const e in s.frac) { out[e] = (out[e] || 0) + m * s.frac[e]; t += s.frac[e]; }
      if (t < 0.9999) other += m * (1 - t);
    }
    return { el: out, none, other };
  };
  const waterOf = (comp) => { let t = 0; for (const sid in comp) if (S[sid] && S[sid].isWater) t += comp[sid]; return t; };

  if (!units.some(u=>ev[u.id].faults.length)&&Math.abs(totalIn - totalOut) > 1e-6 * Math.max(totalIn, 1)) warn('warn', '总物料不闭合：投入 ' + totalIn.toFixed(3) + '，产出 ' + totalOut.toFixed(3));

  return { S, subs, units, ev, dest, streams, terminals, byCat, feedList, totalIn, totalOut, genAll, conAll, rlogs,
    warnings: W, iterations: it, converged, hasBack, elOf, waterOf, basis: bs, N, yr, bt, feedInfo };
}

/* ---------- 示例项目：乙酸乙酯（含循环物流） ---------- */
function exampleProject() {
  const sub = (id, name, comp, M, phase, bp, layer) => ({ id, name, comp, M, phase, bp, layer });
  const substances = [
    sub('s_h2o', '水', 'H2O', 18.02, 'l', 100, 'aq'),
    sub('s_hac', '乙酸', 'C2H4O2', 60.05, 'l', 118, 'aq'),
    sub('s_etoh', '乙醇', 'C2H6O', 46.07, 'l', 78.4, 'aq'),
    sub('s_etoac', '乙酸乙酯', 'C4H8O2', 88.11, 'l', 77.1, 'org'),
    sub('s_ether', '乙醚', 'C4H10O', 74.12, 'l', 34.6, 'org'),
    sub('s_h2so4', '硫酸', 'H2SO4', 98.08, 'l', 337, 'aq'),
    sub('s_na2co3', '碳酸钠', 'Na2CO3', 105.99, 's', '', 'aq'),
    sub('s_naoac', '乙酸钠', 'C2H3NaO2', 82.03, 's', '', 'aq'),
    sub('s_co2', '二氧化碳', 'CO2', 44.01, 'g', -78.5, '')
  ];
  const feed = (id, name, cat, mass, comp) => ({ id, name, cat, mass, comp: comp.map((c, i) => ({ id: id + '_c' + i, sid: c[0], pct: c[1], bal: comp.length > 1 && i === comp.length - 1 })), mode: 'abs', ref: '', refSid: '', own: '', ratio: '', excess: '' });
  const rx = (id, name, R, P, key, X, Y) => ({ id, name, reactants: R.map((s, i) => ({ id: id + '_r' + i, sid: s, nu: '' })),
    products: P.map((s, i) => ({ id: id + '_p' + i, sid: s, nu: '' })), key, X, Y, manual: false });
  const mk = (type, id, name) => { const u = newUnit(type, name); u.id = id; u.outlets.forEach((o, i) => { o.id = id + '_o' + (i + 1); }); return u; };

  const u1 = mk('reactor', 'u1', 'R1 酯化反应釜');
  u1.outlets[0].name = '反应液';
  u1.feeds = [
    feed('f1', '冰醋酸', 'raw', 600, [['s_hac', 99.5], ['s_h2o', 0.5]]),
    feed('f2', '95%乙醇', 'raw', 500, [['s_etoh', 95], ['s_h2o', 5]]),
    feed('f3', '98%硫酸(催化剂)', 'raw', 20, [['s_h2so4', 98], ['s_h2o', 2]])
  ];
  u1.reactions = [
    rx('r1', '酯化', ['s_hac', 's_etoh'], ['s_etoac', 's_h2o'], 's_hac', 70, 68),
    rx('r2', '乙醇脱水副反应', ['s_etoh'], ['s_ether', 's_h2o'], 's_etoh', 1.5, '')
  ];
  const u2 = mk('distill', 'u2', 'D1 粗馏塔');
  u2.params = { cutT: 105, recLight: 98, heavyCarry: 1 }; u2.outlets[0].name = '馏出液'; u2.outlets[1].name = '釜残(废酸液)'; u2.outlets[1].dest = 'cat:liquidwaste';
  const u3 = mk('reactor', 'u3', 'R2 碱洗中和釜');
  u3.feeds = [feed('f4', '10%碳酸钠溶液', 'water', 150, [['s_na2co3', 10], ['s_h2o', 90]])];
  u3.reactions = [rx('r3', '中和残酸', ['s_na2co3', 's_hac'], ['s_naoac', 's_h2o', 's_co2'], 's_hac', 100, '')];
  u3.outlets = [{ id: 'u3_o1', name: '洗涤液', dest: 'next', accept: ['s', 'l'] }, { id: 'u3_o2', name: '中和尾气', dest: 'cat:wastegas', accept: ['g'] }];
  const u4 = mk('extract', 'u4', 'E1 静置分层');
  u4.params = { recOrg: 99, carry: 2 }; u4.outlets[0].name = '有机相'; u4.outlets[1].name = '洗涤废水';
  const u5 = mk('distill', 'u5', 'D2 精馏塔');
  u5.params = { cutT: 77.5, recLight: 99.5, heavyCarry: 1.5 };
  u5.outlets[0].name = '成品乙酸乙酯'; u5.outlets[0].dest = 'cat:product'; u5.outlets[1].name = '釜液(回用至R1)'; u5.outlets[1].dest = 'unit:u1';
  return { version: 2, name: '乙酸乙酯生产线（示例）', basis: { batchesPerYear: 300 }, substances, units: [u1, u2, u3, u4, u5] };
}

/* ---------- 示例项目 2：聚合氯化铝（年值基准，盐酸-氢氧化铝法） ---------- */
function examplePAC() {
  const sub = (id, name, comp, M, phase, bp, layer) => ({ id, name, comp, M, phase, bp, layer });
  const substances = [
    sub('s_oh', '氢氧化铝', 'Al(OH)3', 78.0, 's', '', ''), sub('s_al2o3', '氧化铝', 'Al2O3', 101.96, 's', '', ''),
    sub('s_cao', '氧化钙', 'CaO', 56.08, 's', '', ''), sub('s_mgo', '氧化镁', 'MgO', 40.3, 's', '', ''),
    sub('s_pac', '聚合氯化铝', 'Al 20.24, Cl 79.76', 133.34, 'l', '', 'aq'), sub('s_w', '水', 'H2O', 18.02, 'l', 100, 'aq'),
    sub('s_ins', '不溶物', '', 100, 's', '', ''), sub('s_cacl2', '氯化钙', 'CaCl2', 110.98, 'l', '', 'aq'),
    sub('s_mgcl2', '氯化镁', 'MgCl2', 95.21, 'l', '', 'aq'), sub('s_hcl', '氯化氢', 'HCl', 36.46, 'l', '', 'aq')
  ];
  const feed = (id, name, cat, mass, comp) => ({ id, name, cat, mass, comp: comp.map((c, i) => ({ id: id + '_c' + i, sid: c[0], pct: c[1], bal: comp.length > 1 && i === comp.length - 1 })), mode: 'abs', ref: '', refSid: '', own: '', ratio: '', excess: '' });
  const rx = (id, name, R, P, key) => ({ id, name, reactants: R.map((s, i) => ({ id: id + '_r' + i, sid: s, nu: '' })),
    products: P.map((s, i) => ({ id: id + '_p' + i, sid: s, nu: '' })), key, X: 100, Y: '', manual: false });
  const u1 = newUnit('reactor', '酸溶、反应（反应釜）'); u1.id = 'u1'; u1.outlets = [{ id: 'u1_o1', name: '反应料浆', dest: 'next', accept: ['s', 'l', 'g'] }];
  u1.loss = { s: 0, l: 0, g: 0 };
  u1.feeds = [
    feed('f1', '氢铝粉', 'raw', 1400.7, [['s_oh', 99], ['s_w', 1]]),
    feed('f2', '铝酸钙粉', 'raw', 2001, [['s_al2o3', 55], ['s_cao', 30], ['s_mgo', 3], ['s_ins', 12]]),
    feed('f3', '31%盐酸', 'raw', 16767.4, [['s_hcl', 31], ['s_w', 69]]),
    feed('f4', '新鲜水', 'water', 217.49, [['s_w', 100]])
  ];
  u1.reactions = [
    rx('r1', '氢氧化铝酸溶', ['s_oh', 's_hcl'], ['s_pac', 's_w'], 's_oh'),
    rx('r2', '氧化铝酸溶', ['s_al2o3', 's_hcl'], ['s_pac', 's_w'], 's_al2o3'),
    rx('r3', '氧化钙酸溶', ['s_cao', 's_hcl'], ['s_cacl2', 's_w'], 's_cao'),
    rx('r4', '氧化镁酸溶', ['s_mgo', 's_hcl'], ['s_mgcl2', 's_w'], 's_mgo')
  ];
  const em = (id, bf, sid, when, coef, cu, pol, sname) => ({ id, bf, sid, when, coef, cu, pol, dest: 'wastegas', sname });
  u1.emis = [
    em('e1', 'f1', '*s', 'pre', 0.05, 'pct', '颗粒物', 'G8-1废气'),
    em('e2', 'f2', '*s', 'pre', 0.05, 'pct', '颗粒物', 'G8-1废气'),
    em('e3', 'f3', 's_hcl', 'pre', 0.1, 'kgt', 'HCl', 'G8-1废气')
  ];
  const u2 = newUnit('filter', '过滤、压滤'); u2.id = 'u2'; u2.params = { capture: 95.9, cakeLiq: 40, cakeMode: 'water' };
  u2.loss = { s: 0, l: 0, g: 0 };
  u2.outlets = [{ id: 'u2_o1', name: 'S滤渣', dest: 'cat:solid' }, { id: 'u2_o2', name: '聚合氯化铝产品', dest: 'cat:product' }];
  u2.emis = [em('e4', '', 's_hcl', 'pre', 0.18, 'pct', 'HCl', 'G8-2废气')];
  return { version: 3, name: '聚合氯化铝生产线（盐酸-氢氧化铝法，示例）', basis: { period: 'year', unit: 't', batchesPerYear: 330 }, elTarget: 'Al', substances, units: [u1, u2] };
}

const API = { massRule, reactionMass, AW, CATS, CAT_LABEL, PHASE_LABEL, FEED_CATS, UNIT_TYPES, uid, num, sum, parseFormula, parseFractions, isFractionMode,
  resolveSubstance, balance, balanceReaction, feedPcts, newSubstance, newFeed, newReaction, newEmis, newUnit, solve, exampleProject, examplePAC };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.EIA = API;
})(typeof window !== 'undefined' ? window : globalThis);



