const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{const browser=await chromium.launch({headless:true,args:['--no-sandbox']});console.log('Chromium',browser.version());const ctx=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:900}});const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto('file://'+path.resolve(process.argv[2]));await page.waitForFunction(()=>window.EIAUI?.R&&EIAUI.UI.dl);
await page.evaluate(()=>{window.testClip=[];Object.defineProperty(navigator,'clipboard',{configurable:true,value:{write:async items=>{for(const it of items)for(const t of it.types)window.testClip.push([t,await (await it.getType(t)).text()])},writeText:async t=>window.testClip.push(['text/plain',t])}})});
const actual=await page.evaluate(()=>({devices:D13.production162().map(d=>d.name),calc:D13.archiveState151().results,round:[1.005,2.675,-1.005,0.0049,0.005,100,0.00001].map(EIAUI.output164.round)}));assert.deepEqual(actual.round,[1.01,2.68,-1.01,0,0.01,100,0]);
const initial=await page.evaluate(()=>JSON.stringify({p:EIAUI.P,r:EIAUI.R,s:localStorage.getItem(EIAUI.KEY)}));
const out=process.argv[3];fs.mkdirSync(out,{recursive:true});
async function download(locator,name){const d=page.waitForEvent('download',{timeout:15000});await locator.click();let f=await d;await f.saveAs(path.join(out,name));console.log('download',name,fs.statSync(path.join(out,name)).size)}
await download(page.locator('[data-act=exportEia162]'),'special.xlsx');await download(page.locator('[data-act=exportXlsx]'),'ordinary.xlsx');
const special=await page.evaluate(b64=>{const wb=XLSX.read(b64,{type:'base64'});return wb.SheetNames.map(n=>{const sh=wb.Sheets[n],rows=XLSX.utils.sheet_to_json(sh,{header:1,defval:''});return {n,cols:XLSX.utils.decode_range(sh['!ref']).e.c+1,labels:rows.flat().filter(x=>typeof x==='string'),nums:Object.values(sh).filter(c=>c?.t==='n').map(c=>c.v)}})},fs.readFileSync(path.join(out,'special.xlsx')).toString('base64'));
assert.equal(special.length,actual.devices.length);for(const x of special){assert.equal(x.cols,8);let last=-1;for(const title of ['物料平衡表','P4 分工序物料平衡','水平衡表','元素平衡表']){const i=x.labels.findIndex(l=>l===title);assert(i>last,title);last=i}assert(x.nums.every(n=>Math.abs(n-Math.round(n*100)/100)<1e-9));}console.log('PASS special workbook: eight columns, four ordered tables, two decimal maximum');

assert.equal(initial,await page.evaluate(()=>JSON.stringify({p:EIAUI.P,r:EIAUI.R,s:localStorage.getItem(EIAUI.KEY)})));
await page.evaluate(()=>{const u=EIAUI;u.UI.tab='res';u.UI.rtab='mat';u.render()});
let mat=page.locator('[data-act=copyTable][data-m=mb]');
if(!await mat.count()){await page.evaluate(()=>{document.querySelector('[data-do=result][data-a=mat]')?.click()})}
await mat.click({timeout:5000});await page.waitForFunction(()=>window.testClip.length>=2);
const clips=await page.evaluate(()=>window.testClip);fs.writeFileSync(path.join(out,'copy.html'),clips.find(x=>x[0]==='text/html')[1]);fs.writeFileSync(path.join(out,'copy.tsv'),clips.find(x=>x[0]==='text/plain')[1]);
await download(page.locator('[data-act=xlsxTable][data-m=mb]'),'single.xlsx');
const raw=await page.evaluate(()=>EIAUI.v3.MODELS.mb.rows.flat().filter(c=>Number.isFinite(c?.raw)).map(c=>[c.raw,c.t]));assert(raw.some(([v,t])=>String(t).match(/\.\d{3,}/)));console.log('onscreen still full display',raw.filter(([v,t])=>String(t).match(/\.\d{3,}/)).slice(0,3));
await page.screenshot({path:path.join(out,'balance.png')});
for(const k of ['p4','water','element']){
 await page.evaluate(k=>{EIAUI.UI.tab='res';EIAUI.UI.rtab=k;EIAUI.render()},k);
 const btn=page.locator('[data-act=copyTable]').first();assert(await btn.count(),'no copy '+k);
 const n=await page.evaluate(()=>testClip.length);await btn.click();await page.waitForFunction(n=>testClip.length>n,n);
 const actualClip=await page.evaluate(n=>testClip.slice(n),n);for(const [type,value] of actualClip){if(type==='text/html')fs.writeFileSync(path.join(out,'copy-'+k+'.html'),value);else if(type==='text/plain')fs.writeFileSync(path.join(out,'copy-'+k+'.tsv'),value);}
 await download(page.locator('[data-act=xlsxTable]').first(),k+'.xlsx');
}
await page.evaluate(()=>{EIAUI.UI.tab='proc';EIAUI.UI.unit=EIAUI.P.units[0].id;EIAUI.render()});
await page.screenshot({path:path.join(out,'process.png')});

assert.deepEqual(errors,[]);console.log('PASS clipboard HTML/TSV generated through actual click, single, ordinary and special Excel buttons, full data unchanged',actual.devices);
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(actual.calc));
await browser.close();
})().catch(e=>{console.error(e);process.exit(1)})
