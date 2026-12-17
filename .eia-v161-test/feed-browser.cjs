const {chromium}=require('playwright'),assert=require('assert'),{pathToFileURL}=require('url'),path=require('path');
(async()=>{const browser=await chromium.launch({headless:true});try{
 const p=await browser.newPage();p.on('pageerror',e=>console.log('PAGE ERROR',e.message));await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);
 const prepared=await p.evaluate(()=>{const data=D13.archiveState151().enterprise;const d=data.ds.find(d=>d.id==='d5x218'),u=d.units[0];data.active=d.id;localStorage.setItem(EIAUI.KEY,JSON.stringify(data));return {uid:u.id,cid:u.mx.cols.find(c=>!c.product&&!c.noFeed).id}});
 await p.evaluate(()=>{location.hash='#process'});await p.reload();
 await p.evaluate(uid=>{EIAUI.UI.tab='proc';EIAUI.UI.unit=uid;EIAUI.render()},prepared.uid);
 await p.locator('[data-do=jump][data-a="1"]').click();
 const row=p.locator('button[data-do=r160Feed][data-a="'+prepared.cid+'"]');
 const before=await p.evaluate(()=>EIAUI.R.totalIn);
 await row.click();await p.locator('#modal input[name=label]').fill('核查改名测试');
 await p.locator('#modal button[type=submit]').click();await p.locator('#modal').waitFor({state:'hidden',timeout:10000});
 await p.locator('.r160feeds summary').filter({hasText:'核查改名测试'}).waitFor({timeout:10000});
 let after=await p.evaluate(({uid,cid})=>({title:EIAUI.P.units.find(u=>u.id===uid).mx.cols.find(c=>c.id===cid).title,feed:EIAUI.R.feedList.find(f=>f.id===cid).name,total:EIAUI.R.totalIn,storage:JSON.parse(localStorage.getItem(EIAUI.KEY)).ds.find(d=>d.id===EIAUI.P.id).units.find(u=>u.id===uid).mx.cols.find(c=>c.id===cid).title}),prepared);
 assert.equal(after.title,'核查改名测试');assert.equal(after.storage,after.title);assert.equal(after.feed,after.title);assert.equal(after.total,before);console.log('PASS actual Chromium edit, display, flow name and persisted data',after);
 await p.screenshot({path:'feed-edited.png'});await p.reload();await p.evaluate(uid=>{EIAUI.UI.tab='proc';EIAUI.UI.unit=uid;EIAUI.render()},prepared.uid);
 await p.locator('[data-do=jump][data-a="1"]').click();await p.locator('.r160feeds summary').filter({hasText:'核查改名测试'}).waitFor({timeout:10000});console.log('PASS refresh retains rename');
 }finally{await browser.close()}})().catch(e=>{console.error(e);process.exit(1)});
