const {chromium}=require('playwright'),fs=require('fs'),assert=require('assert'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{
 const browser=await chromium.launch({headless:true});try{
 const p=await browser.newPage();await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);
 const fixture=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
 await p.evaluate(data=>{localStorage.setItem(EIAUI.KEY,JSON.stringify(data))},fixture);await p.reload();
 await p.locator('[data-do=device][data-a=d1zrf]').first().click();
 await p.evaluate(()=>{EIAUI.UI.tab='res';EIAUI.UI.rtab='overview';EIAUI.render()});
 const before=await p.evaluate(()=>JSON.stringify(EIAUI.P));
 await p.locator('select[data-mt=key][data-i="0"]').selectOption('u9lcxy:oawmny|cb');
 await p.locator('select[data-mt=key][data-i="1"]').selectOption('uadbe4:obtyhk|ald');
 await p.locator('input[data-mt=goal][data-i="0"]').fill('2000');
 await p.locator('input[data-mt=goal][data-i="1"]').fill('2500');
 await p.locator('[data-do=mtPreview]').click();
 await p.getByText('联合折算 · 正向复算预览',{exact:true}).waitFor();
 assert.equal(await p.evaluate(()=>JSON.stringify(EIAUI.P)),before);
 await p.getByRole('button',{name:'应用全部建议',exact:true}).click();
 const vals=await p.evaluate(()=>{let r=EIAUI.R;return {cb:r.streams.find(s=>s.key==='u9lcxy:oawmny').comp.cb,ald:r.streams.find(s=>s.key==='uadbe4:obtyhk').comp.ald,diff:r.totalIn-r.totalOut}});
 assert(Math.abs(vals.cb-2000)<1e-7&&Math.abs(vals.ald-2500)<1e-7&&Math.abs(vals.diff)<1e-7,JSON.stringify(vals));
 console.log('PASS real Chromium preview nonmutation and apply',vals);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
