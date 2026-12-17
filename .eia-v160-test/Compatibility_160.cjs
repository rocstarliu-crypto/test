const {chromium}=require('playwright'),assert=require('node:assert/strict'),path=require('path');
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']});
 const outputs=[];
 try{
  for(const [file,tab] of [[process.argv[2],3],[process.argv[3],1]]){
   const ctx=await b.newContext(),page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
   await page.goto('file://'+path.resolve(file));await page.waitForFunction(()=>window.EIAUI?.R);
   const click=x=>page.evaluate(s=>{const el=document.querySelector(s);if(!el)throw Error('Missing '+s);el.click()},x);
   await click('[data-do=tree][data-a="group:sample"]');await click('[data-do=device][data-a=d2klqi]');await click('[data-do=tab][data-a=proc]');
   await page.evaluate(()=>{EIAUI.UI.unit=EIAUI.P.units[1].id;EIAUI.render()});
   await click('[data-do=jump][data-a="'+tab+'"]');await page.waitForTimeout(200);
   assert(await page.locator(tab===1?'.r160top': '#area3').count());
   outputs.push(await page.evaluate(()=>JSON.stringify(EIAUI.R, (k,v)=>typeof v==='function'?undefined:v)));
   assert.deepEqual(errs,[]);await ctx.close();
  }
  assert.equal(outputs[0],outputs[1]);
  console.log('PASS original EA_分配 scenario with the approved new combined-page selector; complete solve object identical');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
