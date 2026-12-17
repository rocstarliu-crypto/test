const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path'),fs=require('fs');
(async()=>{const b=await chromium.launch({headless:true,args:['--no-sandbox']}),ctx=await b.newContext({acceptDownloads:true,viewport:{width:1440,height:900}}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
try{
 await p.goto('file://'+path.resolve(process.argv[2]));await p.waitForFunction(()=>EIAUI?.R&&EIAUI.UI.dl);
 const calc=()=>p.evaluate(()=>({I:EIAUI.R.totalIn,O:EIAUI.R.totalOut,P:EIAUI.P.id}));const original=await calc();
 assert.equal(original.I,30364.7);assert.equal(await p.locator('[data-act=exportEia162]').count(),1);assert.equal(await p.locator('[data-act=exportXlsx]').count(),1);
 const initial=await p.evaluate(()=>{const s=localStorage.getItem(EIAUI.KEY),p=EIAUI.P,r=EIAUI.R,w=EIAUI.dbg.buildEia162();return {sheets:w.SheetNames,unchanged:p===EIAUI.P&&r===EIAUI.R&&s===localStorage.getItem(EIAUI.KEY)}});
 assert.equal(initial.sheets.length,1);assert(initial.unchanged);
 // Add real second production device through existing duplication UI.
 if(!await p.locator('[data-do=copyDevice][data-a=d1zrf]').count())await p.locator('[data-do=tree][data-a="group:production"]').click();
 await p.locator('[data-do=copyDevice][data-a=d1zrf]').click();await p.locator('#modal input[name=label]').fill('第二套/对照装置');await p.locator('#modal button[type=submit]').click();await p.waitForTimeout(250);
 assert.equal(await p.evaluate(()=>D13.production162().length),2);
 const before=await p.evaluate(()=>JSON.stringify({p:EIAUI.P,r:EIAUI.R,s:localStorage.getItem(EIAUI.KEY)}));
 fs.mkdirSync('evidence163',{recursive:true});
 const dPromise=p.waitForEvent('download');await p.locator('[data-act=exportEia162]').click();const d=await dPromise;assert.equal(d.suggestedFilename(),'环评专用表.xlsx');await d.saveAs('evidence163/EIA_Special_Tables.xlsx');
 const bytes=fs.readFileSync('evidence163/EIA_Special_Tables.xlsx').toString('base64');
 const info=await p.evaluate(s=>{const wb=XLSX.read(s,{type:'base64'});return wb.SheetNames.map(n=>{const ws=wb.Sheets[n],rows=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});const titles=['物料平衡表','P4 分工序物料平衡','水平衡表','元素平衡表'].map(t=>rows.findIndex(r=>r[0]===t));const range=rows.slice(titles[0],titles[1]);const total=range.find(r=>r[0]==='合计'&&r[4]==='合计');return {name:n,titles,total,rows:rows.length,range:ws['!ref'],groups:rows.filter(r=>r[0]==='投入'&&r[4]==='产出').length,serial:rows.some(r=>r[0]==='序号'),aux:rows.some(r=>r[0]==='各流股含水量'),headers:rows.filter(r=>r[0]==='物料名称/组分'&&r[4]==='物料名称/组分').length}})},bytes);
 assert.equal(info.length,2);for(const x of info){assert(x.titles.every((n,i)=>n>=0&&(!i||n>x.titles[i-1])));assert.equal(x.total[3],30364.7);assert.equal(x.total[7],30364.7);assert(/^A1:H\d+$/.test(x.range));assert(!x.serial&&!x.aux&&x.groups>=17&&x.groups===x.headers);}
 assert.equal(await p.evaluate(()=>JSON.stringify({p:EIAUI.P,r:EIAUI.R,s:localStorage.getItem(EIAUI.KEY)})),before);console.log('PASS real downloaded XLSX two separate sheets, four sections in order, strict eight columns, grouped headers, totals, no state change',JSON.stringify(info));
 // Original export remains operational.
 const origPromise=p.waitForEvent('download');await p.locator('[data-act=exportXlsx]').click();const orig=await origPromise;assert(orig.suggestedFilename().endsWith('-物料平衡.xlsx'));console.log('PASS original Excel button remains');
 await p.screenshot({path:'evidence163/toolbar.png'});
 // Corrupt disposable second clone in browser local state; no silent partial success.
 await p.evaluate(()=>{const w=JSON.parse(localStorage.getItem(EIAUI.KEY)),d=w.ds.find(x=>x.name==='第二套/对照装置');d.units[0].mx.rx[0].nu[0]=999;localStorage.setItem(EIAUI.KEY,JSON.stringify(w));});await p.reload();await p.waitForFunction(()=>EIAUI?.R);
 const failure=await p.evaluate(()=>{try{EIAUI.dbg.buildEia162();return ''}catch(e){return e.message}});assert(failure.includes('第二套/对照装置'));console.log('PASS blocked device prevents partial export',failure);assert.deepEqual(errors,[]);
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1})
