const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']}),ctx=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:900}}),page=await ctx.newPage(),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 const act=async(k,a)=>{const l=page.locator('[data-do="'+k+'"]'+(a===undefined?'':'[data-a="'+a+'"]')).first();await l.click();};
 const ready=()=>page.waitForFunction(()=>window.EIAUI?.R);
 const base=()=>page.evaluate(()=>EIAUI.R.totalIn);
 const modal=page.locator('#modal');
 try{
 await page.goto('file://'+path.resolve(process.argv[2]));await ready();assert.equal(await base(),30364.7);
 await act('tab','res');await page.locator('[data-act=rtab][data-v=mat]').click();let cell=page.locator('[data-trace151]').first();await cell.hover();await page.waitForTimeout(750);await page.locator('#traceDemoHover').waitFor({state:'visible'});
 await cell.click();await page.locator('#traceDemoPane').waitFor({state:'visible'});await page.locator('#traceDemoClose').click();assert(await page.locator('#traceDemoPane').isHidden());
 console.log('PASS actual trace open / close');
 await act('tab','proc');await act('editUnit');await modal.getByText('生产单元设置',{exact:true}).waitFor();
 await act('r160Insert','1');assert.equal(await modal.locator('[data-r160$="|name"]').count(),8);
 await modal.locator('[data-r160="ord|2|name"]').fill('插入测试');await modal.locator('[data-r160="ord|2|name"]').press('Tab');
 await act('r160Remove','2');assert.equal(await modal.locator('[data-r160$="|name"]').count(),7);
 await modal.getByRole('button',{name:'保存工序'}).click();assert.equal(await base(),30364.7);
 console.log('PASS actual batch order table, insert/delete');
 const unit=await page.evaluate(()=>EIAUI.P.units.findLast(u=>!u.mx.rx.length).id);
 await page.evaluate(id=>{EIAUI.UI.unit=id;EIAUI.render()},unit);await act('jump','1');
 await page.locator('.r160top').waitFor();assert(await page.locator('#area1 .local146.single146 .local146-table').first().evaluate(el=>el.scrollWidth<=el.clientWidth+2));assert.equal(await page.locator('[data-do=addOutlet14]').count(),0);
 await page.locator('[data-do=r160Feed][data-a=""]').first().click();await modal.getByText('新增 / 编辑投料',{exact:true}).waitFor();
 await modal.locator('[data-r160="feed|title"]').fill('验证混合物');await modal.locator('[data-r160="feed|title"]').press('Tab');
 await modal.locator('[data-r160="feed|kind"]').selectOption('mix');
 await modal.locator('[data-r160="part|0|pct"]').fill('20');await modal.locator('[data-r160="part|0|pct"]').press('Tab');
 await modal.locator('[data-r160="feed|qty"]').fill('10');await modal.locator('[data-r160="feed|qty"]').press('Tab');
 await modal.getByRole('button',{name:'保存投料'}).click();await page.waitForTimeout(200);
 assert.equal(await base(),30374.7);assert(await page.evaluate(()=>!EIAUI.R.blocked));assert.equal(await page.evaluate(()=>EIAUI.R.feedList.find(f=>f.name==='验证混合物').mass),10);
 console.log('PASS actual pure/mix input and compact page');
 fs.mkdirSync('review160',{recursive:true});await page.screenshot({path:'review160/combined.png',fullPage:true});
 const first=await page.evaluate(()=>EIAUI.P.units[0].id);await page.evaluate(id=>{EIAUI.UI.unit=id;EIAUI.render()},first);await act('jump','0');await act('r160Mode','step');assert(await page.evaluate(()=>EIAUI.P.units[0].mx.reactionMode==='step'&&EIAUI.R.blocked));await act('r160Mode','normal');assert.equal(await base(),30374.7);console.log('PASS actual exclusive step/ordinary mode and restored numerical results');
 await act('backupMenu');await act('archive151');const dl=page.waitForEvent('download');await modal.getByRole('button',{name:'另存为网页',exact:true}).click();const out=await dl;await out.saveAs('review160/project.html');
 const fresh=await browser.newContext(),other=await fresh.newPage();await other.goto('file://'+path.resolve('review160/project.html'));await other.waitForFunction(()=>window.EIAUI?.R);assert.equal(await other.evaluate(()=>EIAUI.R.totalIn),30374.7);await fresh.close();
 console.log('PASS actual save-as and reopen in new context');assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
