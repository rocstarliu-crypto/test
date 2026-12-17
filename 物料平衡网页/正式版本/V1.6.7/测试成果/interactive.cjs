const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});p.setDefaultTimeout(12000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);await p.waitForFunction(()=>window.EIAUI?.R);
 async function setControl(sel,value){let q=p.locator('#modal '+sel);await q.fill(String(value));await q.press('Tab')}
 const prepared=await p.evaluate(()=>{const w=D13.archiveState151().enterprise,d=w.ds.find(d=>d.id==='d5x218')||w.ds.find(d=>d.units.some(u=>!u.mx.rx.length&&u.mx.cols.some(c=>!c.product&&!c.noFeed&&c.mix))),u=d.units.find(u=>!u.mx.rx.length&&u.mx.cols.some(c=>!c.product&&!c.noFeed&&c.mix));w.active=d.id;localStorage.setItem(EIAUI.KEY,JSON.stringify(w));return {uid:u.id,cid:u.mx.cols.find(c=>!c.product&&!c.noFeed&&c.mix).id}});
 await p.evaluate(()=>{location.hash='#process'});await p.reload();
 await p.evaluate(uid=>{EIAUI.UI.tab='proc';EIAUI.UI.unit=uid;EIAUI.render()},prepared.uid);
 await p.locator('[data-do=jump][data-a="1"]').click();
 const before=await p.evaluate(()=>EIAUI.R.totalIn);
 await p.locator('button[data-do=r160Feed][data-a="'+prepared.cid+'"]').filter({visible:true}).first().click();
 await setControl('[data-r160="feed|title"]','核查改名测试');
 await p.locator('#modal button[type=submit]').click();await p.locator('#modal').waitFor({state:'hidden'});
 const read=()=>p.evaluate(({uid,cid})=>({title:EIAUI.P.units.find(u=>u.id===uid).mx.cols.find(c=>c.id===cid).title,feed:EIAUI.R.feedList.find(f=>f.id===cid).name,total:EIAUI.R.totalIn}),prepared);
 let x=await read();assert.equal(x.title,'核查改名测试');assert.equal(x.feed,x.title);assert.equal(x.total,before);
 await p.reload();await p.evaluate(uid=>{EIAUI.UI.tab='proc';EIAUI.UI.unit=uid;EIAUI.render()},prepared.uid);await p.locator('[data-do=jump][data-a="1"]').click();assert.equal((await read()).title,'核查改名测试');console.log('PASS rename actual visible control and reload, no mass change');
 await p.locator('button[data-do=r160Feed][data-a=""]').filter({visible:true}).first().click();
 await p.locator('#modal [data-r160="feed|kind"]').selectOption('mix');
 await setControl('[data-r160="feed|title"]','新增混合物测试');
 await setControl('[data-r160="feed|qty"]',10);
 await setControl('[data-r160="part|0|pct"]',95);
 await p.locator('#modal button[type=submit]').click();await p.locator('#modal').waitFor({state:'hidden'});
 let f=await p.evaluate(()=>EIAUI.P.units.find(u=>u.id===EIAUI.UI.unit).mx.supp.find(c=>c.title==='新增混合物测试'));assert.equal(f.qty,10);assert.equal(f.parts.length,2);assert.equal(f.parts[1].pct,5);console.log('PASS new mixture 95/5 and zero loss');
 await p.locator('button[data-do=r160Feed][data-a="'+f.id+'"]').filter({visible:true}).first().click();
 await setControl('[data-r160="feed|title"]','混合物再次改名');
 await setControl('[data-r160="part|0|pct"]',90);
 await p.locator('#modal button[type=submit]').click();await p.locator('#modal').waitFor({state:'hidden'});
 let changed=await p.evaluate(id=>EIAUI.P.units.find(u=>u.id===EIAUI.UI.unit).mx.supp.find(c=>c.id===id),f.id);assert.equal(changed.title,'混合物再次改名');assert.equal(changed.parts[1].pct,10);console.log('PASS edit newly added mixture');
 await p.screenshot({path:'feed167.png'});
 for(const uid of await p.evaluate(()=>EIAUI.P.units.map(u=>u.id))){
  await p.evaluate(id=>{EIAUI.UI.unit=id;EIAUI.UI.tab='proc';EIAUI.render()},uid);
  if(await p.locator('[data-do=jump][data-a="3"]').count()){
   await p.locator('[data-do=jump][data-a="3"]').click();
   assert.equal(await p.locator('#area3').count(),1);
   assert.equal(await p.locator('#area1,.r160top,.r160bottom').count(),0);
   assert.equal(await p.locator('#area3 h3').filter({hasText:'分配小计'}).count(),0);
   assert.equal(await p.locator('#area3 h3').filter({hasText:'B1 分配前工艺废气及其他损耗'}).count(),1);
   await p.locator('[data-do=jump][data-a="4"]').click();
   assert.equal(await p.locator('#area4 h3').filter({hasText:'分配小计'}).count(),1);
   const ex=p.locator('#area4 .wide146 [data-act=xlsxTable]');
   const dw=p.waitForEvent('download');await ex.click();const dl=await dw;assert(dl.suggestedFilename().endsWith('.xlsx'));await dl.delete();
  }
 }
 console.log('PASS unified allocation via same tab, no duplicate, subtotal Excel downloads');
 // load approved public sequential fixture
 const fixture=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));
 await p.evaluate(data=>localStorage.setItem(EIAUI.KEY,JSON.stringify(data)),fixture);await p.reload();
 const su=await p.evaluate(()=>EIAUI.P.units.find(u=>u.mx.reactionMode==='step').id);
 await p.evaluate(id=>{EIAUI.UI.unit=id;EIAUI.UI.tab='proc';EIAUI.render()},su);
 await p.locator('[data-do=jump][data-a="2"]').click();
 assert(await p.locator('.stepResults166').count());assert(await p.locator('.stepResults166').getByText('反应后剩余或生成物的量').count());
 await p.screenshot({path:'step167.png'});console.log('PASS sequential horizontal table');
 await p.locator('[data-do=jump][data-a="0"]').click();
 await p.locator('[data-r160="mode166|normal"]').check();
 assert.equal(await p.evaluate(id=>EIAUI.P.units.find(u=>u.id===id).mx.reactionMode,su),'step');
 await p.locator('[data-do=r160ModeApply]').click();
 assert.equal(await p.evaluate(id=>EIAUI.P.units.find(u=>u.id===id).mx.reactionMode,su),'normal');console.log('PASS mode checkbox preview then apply');
 assert.deepEqual(errors,[]);console.log('PASS no page exceptions');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)})
