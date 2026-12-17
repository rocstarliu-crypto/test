// 物料平衡网页 回归快照程序
// 用法: node snapshot.js <网页HTML路径> <输出目录>
// 在真实 Chromium 中载入完整网页，记录：全部装置的计算结果、各页面HTML、整页截图、Excel导出内容、微量异常情形。
// 新旧版本各运行一次，再用 compare.js 逐项对照。
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), crypto = require('crypto');

const [, , htmlArg, outArg] = process.argv;
if (!htmlArg || !outArg) { console.error('用法: node snapshot.js <html> <outdir>'); process.exit(2); }
const html = path.resolve(htmlArg), out = path.resolve(outArg);
for (const d of ['solve', 'html', 'png', 'xlsx', 'micro', 'scen']) fs.mkdirSync(path.join(out, d), { recursive: true });
// 数值容差比较（仅用于消除机器浮点误差）
const close = (a, b) => {
  if (typeof a === 'number' && typeof b === 'number') return Math.abs(a - b) <= 1e-9 + 1e-9 * Math.max(Math.abs(a), Math.abs(b));
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ks = new Set([...Object.keys(a), ...Object.keys(b)]);
    for (const k of ks) if (!close(a[k], b[k])) return false;
    return true;
  }
  return a === b;
};
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const manifest = { html: path.basename(html), htmlSha256: sha(fs.readFileSync(html)), files: {}, notes: [] };
const put = (rel, buf) => { fs.writeFileSync(path.join(out, rel), buf); manifest.files[rel] = sha(buf); };

// 固定随机数，保证页面生成的内部编号可重复
const SEED = `(()=>{let s=123456789;Math.random=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return ((s>>>0)%1000000)/1000000}})();`;
const RT = ['overview', 'mat', 'p4', 'water', 'element', 'nums', 'batch', 'dest', 'streams'];
const RT_YR = new Set(['overview', 'p4', 'batch', 'water', 'element', 'dest', 'streams']); // 有 批/年 切换的页签

async function newPage(browser) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, acceptDownloads: true, locale: 'zh-CN', timezoneId: 'Asia/Shanghai' });
  await ctx.addInitScript(SEED);
  const page = await ctx.newPage();
  const errs = [];
  page.on('pageerror', e => errs.push(e.message));
  await page.goto('file://' + html);
  await page.waitForTimeout(1200);
  return { ctx, page, errs };
}

(async () => {
  const browser = await chromium.launch();

  // ---------- 阶段A：计算结果与微量情形 ----------
  {
    const { ctx, page, errs } = await newPage(browser);
    const devs = await page.evaluate(() => {
      window.D13.save();
      const W = JSON.parse(localStorage.getItem(window.EIAUI.KEY));
      return W.ds.map(d => ({ id: d.id, name: d.name, units: d.units.map(u => ({ id: u.id, name: u.name })) }));
    });
    manifest.devices = devs;
    for (const d of devs) {
      const res = await page.evaluate(id => {
        window.D13.save();
        const W = JSON.parse(localStorage.getItem(window.EIAUI.KEY));
        const p = JSON.parse(JSON.stringify(W.ds.find(x => x.id === id)));
        window.EIAUI.P = p;
        const R = window.D13.solve(p);
        let s; try { s = JSON.stringify(R, (k, v) => typeof v === 'function' ? undefined : v); } catch (e) { s = JSON.stringify({ serializeError: e.message }); }
        return s;
      }, d.id);
      put(`solve/${d.id}.json`, Buffer.from(res));
    }
    // 微量情形：按比例缩小全部投料，记录当前行为（含已知会被阻断的情形）
    const micro = {};
    for (const d of devs.filter(x => x.units.length)) {
      for (const f of [1, 1e-3, 1e-5, 1e-6]) {
        micro[`${d.id}@${f}`] = await page.evaluate(([id, f]) => {
          const W = JSON.parse(localStorage.getItem(window.EIAUI.KEY));
          const p = JSON.parse(JSON.stringify(W.ds.find(x => x.id === id)));
          p.units.forEach(u => { if (!u.mx) return; u.mx.base *= f; (u.mx.cols || []).forEach(c => { if (c.qty) c.qty *= f; if (c.actual !== '' && c.actual != null) c.actual *= f; }); (u.mx.supp || []).forEach(c => c.qty *= f); (u.feeds || []).forEach(x => { if (x.mass) x.mass *= f; }); });
          window.EIAUI.P = p;
          try {
            const R = window.D13.solve(p);
            return { blocked: !!R.blocked, totalIn: R.totalIn, totalOut: R.totalOut, problems: (R.problems || []).map(x => x.msg) };
          } catch (e) { return { error: e.message }; }
        }, [d.id, f]);
      }
    }
    put('micro/micro.json', Buffer.from(JSON.stringify(micro, null, 1)));
    if (errs.length) manifest.notes.push('阶段A页面报错: ' + errs.join(' | '));
    await ctx.close();
  }

  // ---------- 阶段B：页面、截图、Excel ----------
  {
    const { ctx, page, errs } = await newPage(browser);
    const click = async sel => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('找不到 ' + s); e.click(); }, sel); await page.waitForTimeout(220); };
    const tryClick = async sel => { try { await click(sel); return true; } catch { return false; } };
    const grab = async (key, shot = true) => {
      // 导出Excel后的“已保存”提示框会在数秒内自动消失，截图前先隐藏，避免偶发差异
      await page.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.hidden = true; });
      const h = await page.evaluate(() => document.querySelector('#app').innerHTML);
      put(`html/${key}.html`, Buffer.from(h));
      if (shot) put(`png/${key}.png`, await page.screenshot({ fullPage: true }));
    };
    await page.evaluate(() => { });
    // 打开分组
    await tryClick('[data-do=tree][data-a="group:sample"]');
    await tryClick('[data-do=tree][data-a="group:production"]');
    // 物质库页
    await tryClick('[data-do=library]');
    await grab('library');
    for (const d of manifest.devices) {
      const dk = d.id;
      await tryClick(`[data-do=tree][data-a="group:sample"]`) && false;
      if (!(await tryClick(`[data-do=device][data-a=${dk}]`))) {
        // 分组可能被折叠：再次展开
        await tryClick('[data-do=tree][data-a="group:sample"]'); await tryClick('[data-do=tree][data-a="group:production"]');
        if (!(await tryClick(`[data-do=device][data-a=${dk}]`))) { manifest.notes.push('无法打开装置 ' + d.name); continue; }
      }
      // 装置物质
      await tryClick('[data-do=tab][data-a=subs]');
      await grab(`${dk}__subs`);
      if (!d.units.length) continue;
      // 工艺与反应：逐工序、逐模块
      for (const u of d.units) {
        await page.evaluate(id => { window.EIAUI.UI.unit = id; window.EIAUI.UI.tab = 'proc'; window.EIAUI.requestRender(); }, u.id);
        await page.waitForTimeout(250);
        await tryClick('[data-do=tab][data-a=proc]');
        for (const m of [0, 1, 2, 3, 4]) {
          await tryClick(`[data-do=jump][data-a="${m}"]`);
          await grab(`${dk}__unit_${u.id}__m${m}`);
        }
      }
      // 平衡结果：各页签，批次/年度
      await tryClick('[data-do=tab][data-a=res]');
      for (const t of RT) {
        await tryClick(`[data-act=rtab][data-v=${t}]`);
        if (RT_YR.has(t)) {
          await tryClick('[data-act=yr][data-v="0"]'); await grab(`${dk}__res_${t}_batch`);
          await tryClick('[data-act=yr][data-v="1"]'); await grab(`${dk}__res_${t}_year`);
        } else await grab(`${dk}__res_${t}`);
      }
      // 展开左侧导航的全部层级（装置→物质/生产单元/平衡结果→工序→模块），记录导航树
      for (let pass = 0; pass < 8; pass++) {
        const n = await page.evaluate(() => { const els = [...document.querySelectorAll('#rail [data-do=tree]')].filter(e => /^\s*▸/.test(e.innerText) && !/^group:/.test(e.dataset.a)); els.forEach(e => e.click()); return els.length; });
        await page.waitForTimeout(200);
        if (!n) break;
      }
      await grab(`${dk}__tree_open`);
      // Excel 导出
      try {
        const [dl] = await Promise.all([
          page.waitForEvent('download', { timeout: 15000 }),
          page.evaluate(() => { const e = document.querySelector('[data-act=exportXlsx]'); e.click(); })
        ]);
        const p = await dl.path();
        const buf = fs.readFileSync(p);
        const sheets = await page.evaluate(b64 => {
          const wb = window.XLSX.read(b64, { type: 'base64' });
          return wb.SheetNames.map(n => ({ name: n, rows: window.XLSX.utils.sheet_to_json(wb.Sheets[n], { header: 1, raw: true, defval: null }) }));
        }, buf.toString('base64'));
        put(`xlsx/${dk}.json`, Buffer.from(JSON.stringify(sheets)));
        manifest.files[`xlsx/${dk}.filename`] = dl.suggestedFilename();
      } catch (e) {
        put(`xlsx/${dk}.json`, Buffer.from(JSON.stringify({ exportFailed: String(e.message).slice(0, 120) })));
      }
    }
    if (errs.length) manifest.notes.push('阶段B页面报错: ' + errs.join(' | '));
    await ctx.close();
  }

  // ---------- 阶段C：操作场景（模拟用户修改数据、复制装置、撤销、备份） ----------
  {
    manifest.scenarios = [];
    const SCEN = [
      { name: 'A_转化率', dev: 'd1zrf', unit: 0, module: 0, key: 'X', value: '95' },
      { name: 'A_选择性', dev: 'd1zrf', unit: 0, module: 0, key: 'S', value: '30' },
      { name: 'A_摩尔质量失衡', dev: 'd1zrf', unit: 0, module: 0, key: 's.1.M', value: '71.5' },
      { name: 'A_核定投料量', dev: 'd1zrf', unit: 0, module: 1, key: 'c.1.actual', value: '5000' },
      { name: 'A_纯度', dev: 'd1zrf', unit: 0, module: 1, key: 'c.1.purity', value: '98' },
      { name: 'A_投料废气名称', dev: 'd1zrf', unit: 0, module: 1, key: 'preName', value: '测试投料废气' },
      { name: 'A_反应尾气比例', dev: 'd1zrf', unit: 0, module: 3, key: 'p.1.rate', value: '90' },
      { name: 'A_气相分配', dev: 'd1zrf', unit: 0, module: 3, key: 'a.hcl.0', value: '50' },
      { name: 'A_待分配名称', dev: 'd1zrf', unit: 0, module: 3, key: 'pendingName', value: '测试待分配名' },
      { name: 'A_出口改名', dev: 'd1zrf', unit: 0, module: 3, key: 'o.0.name', value: '测试出口' },
      { name: 'EA_转化率', dev: 'd2klqi', unit: 0, module: 0, key: 'X', value: '80' },
      { name: 'EA_分配', dev: 'd2klqi', unit: 1, module: 3, key: null, value: null },
    ];
    const stamp = R => { try { return JSON.stringify(R, (k, v) => typeof v === 'function' ? undefined : v); } catch (e) { return '"序列化失败"'; } };
    for (const sc of SCEN) {
      const { ctx, page, errs } = await newPage(browser);
      const click = async sel => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('找不到 ' + s); e.click(); }, sel); await page.waitForTimeout(250); };
      const meta = { name: sc.name, dev: sc.dev, key: sc.key, value: sc.value };
      try {
        for (const g of ['sample', 'production']) { try { await click(`[data-do=tree][data-a="group:${g}"]`); } catch {} }
        await click(`[data-do=device][data-a=${sc.dev}]`);
        await click('[data-do=tab][data-a=proc]');
        const uid = await page.evaluate(i => window.EIAUI.P.units[i] && window.EIAUI.P.units[i].id, sc.unit);
        await page.evaluate(id => { window.EIAUI.UI.unit = id; window.EIAUI.UI.tab = 'proc'; window.EIAUI.requestRender(); }, uid);
        await page.waitForTimeout(250);
        await click('[data-do=tab][data-a=proc]');
        await click(`[data-do=jump][data-a="${sc.module}"]`);
        
        const rBefore = await page.evaluate(() => JSON.stringify(window.EIAUI.R, (k, v) => typeof v === 'function' ? undefined : v));
        if (sc.key) {
          const found = await page.evaluate(([k, v]) => {
            const el = document.querySelector(`#app [data-k="${k}"]`);
            if (!el) return false;
            el.value = v;
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
            return true;
          }, [sc.key, sc.value]);
          meta.inputFound = found;
          await page.waitForTimeout(600);
        }
        const info = await page.evaluate(() => { const R = window.EIAUI.R; return R ? { blocked: !!R.blocked, totalIn: R.totalIn, totalOut: R.totalOut, problems: (R.problems || []).map(x => x.msg), warnings: (R.warnings || []).length } : { noResult: true }; });
        Object.assign(meta, info);
        put(`scen/${sc.name}.R.json`, Buffer.from(await page.evaluate(() => JSON.stringify(window.EIAUI.R, (k, v) => typeof v === 'function' ? undefined : v))));
        await page.evaluate(() => { const t = document.querySelector('#toast'); if (t) t.hidden = true; });
        put(`scen/${sc.name}.module.html`, Buffer.from(await page.evaluate(() => document.querySelector('#app').innerHTML)));
        put(`scen/${sc.name}.module.png`, await page.screenshot({ fullPage: true }));
        // 结果页：总览、物料平衡
        await click('[data-do=tab][data-a=res]');
        for (const t of ['overview', 'mat', 'p4']) {
          try { await click(`[data-act=rtab][data-v=${t}]`); } catch {}
          put(`scen/${sc.name}.res_${t}.html`, Buffer.from(await page.evaluate(() => document.querySelector('#app').innerHTML)));
        }
        // 撤销：应回到修改前的计算结果
        if (sc.key) {
          try { await click('[data-act=undo]'); await page.waitForTimeout(500); } catch {}
          const rAfter = await page.evaluate(() => JSON.stringify(window.EIAUI.R, (k, v) => typeof v === 'function' ? undefined : v));
          meta.undoRestores = close(JSON.parse(rBefore), JSON.parse(rAfter));
        }
      } catch (e) { meta.error = String(e.message).slice(0, 160); }
      if (errs.length) meta.pageErrors = errs;
      put(`scen/${sc.name}.json`, Buffer.from(JSON.stringify(meta, null, 1)));
      manifest.scenarios.push(sc.name);
      await ctx.close();
    }

    // 复制装置
    {
      const { ctx, page, errs } = await newPage(browser);
      const meta = { name: '复制装置' };
      const click = async sel => { await page.evaluate(s => { const e = document.querySelector(s); if (!e) throw new Error('找不到 ' + s); e.click(); }, sel); await page.waitForTimeout(300); };
      try {
        await click('[data-do=tree][data-a="group:production"]');
        await click('[data-do=copyDevice][data-a=d1zrf]');
        put('scen/复制装置.dialog.html', Buffer.from(await page.evaluate(() => document.querySelector('#modal') ? document.querySelector('#modal').innerHTML : '')));
        await page.evaluate(() => { const i = document.querySelector('#modalform input[name=label]'); i.value = '回归副本'; i.dispatchEvent(new Event('input', { bubbles: true })); });
        await page.evaluate(() => { document.querySelector('#modalform').requestSubmit(); });
        await page.waitForTimeout(800);
        meta.state = await page.evaluate(() => { window.D13.save(); const W = JSON.parse(localStorage.getItem(window.EIAUI.KEY)); return { devices: W.ds.map(d => d.name), activeName: (W.ds.find(d => d.id === W.active) || {}).name }; });
        // 副本与原装置求解结果对比；改副本后原装置不变
        const cmp = await page.evaluate(() => {
          const W = JSON.parse(localStorage.getItem(window.EIAUI.KEY));
          const o = W.ds.find(d => d.name === '对氯氯苄联产对氯苯甲醛'), c = W.ds.find(d => d.name === '回归副本');
          const run = d => { const p = JSON.parse(JSON.stringify(d)); window.EIAUI.P = p; const R = window.D13.solve(p); return { totalIn: R.totalIn, totalOut: R.totalOut, blocked: !!R.blocked, streams: R.streams.length }; };
          return { original: o && run(o), copy: c && run(c), sameUnitIds: o && c ? o.units.some(u => c.units.some(v => v.id === u.id)) : null };
        });
        Object.assign(meta, cmp);
        put('scen/复制装置.png', await page.screenshot({ fullPage: true }));
      } catch (e) { meta.error = String(e.message).slice(0, 160); }
      if (errs.length) meta.pageErrors = errs;
      put('scen/复制装置.json', Buffer.from(JSON.stringify(meta, null, 1)));
      manifest.scenarios.push('复制装置');
      await ctx.close();
    }

    // 企业JSON备份
    {
      const { ctx, page, errs } = await newPage(browser);
      const meta = { name: '企业JSON备份' };
      try {
        await page.evaluate(() => document.querySelector('[data-do=backupMenu]').click());
        await page.waitForTimeout(300);
        const [dl] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.evaluate(() => document.querySelector('[data-do=backout]').click())]);
        const txt = fs.readFileSync(await dl.path(), 'utf8');
        meta.filename = dl.suggestedFilename();
        const j = JSON.parse(txt);
        meta.keys = Object.keys(j);
        meta.deviceNames = (j.ds || []).map(d => d.name);
        meta.poolCount = (j.pool || []).length;
        put('scen/企业JSON备份.json.txt', Buffer.from(txt));
      } catch (e) { meta.error = String(e.message).slice(0, 160); }
      if (errs.length) meta.pageErrors = errs;
      put('scen/企业JSON备份.json', Buffer.from(JSON.stringify(meta, null, 1)));
      manifest.scenarios.push('企业JSON备份');
      await ctx.close();
    }
  }

  await browser.close();
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 1));
  console.log(`完成：${Object.keys(manifest.files).length} 个记录；备注 ${manifest.notes.length} 条`);
  manifest.notes.forEach(n => console.log(' -', n));
})().catch(e => { console.error(e); process.exit(1); });
