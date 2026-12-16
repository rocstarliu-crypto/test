const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const source=path.resolve(process.argv[2]),dir=path.resolve(process.argv[3]||'browser151');fs.mkdirSync(dir,{recursive:true});
 const server=http.createServer((req,res)=>{if(!req.url.startsWith('/base')&&!req.url.startsWith('/archive')){res.writeHead(204);return res.end()}let p= req.url.startsWith('/base')?source:path.join(dir,'archive.html');res.setHeader('Content-Type','text/html; charset=utf-8');res.end(fs.readFileSync(p))});await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port;
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}),ctx=await b.newContext({acceptDownloads:true,viewport:{width:1440,height:900}}),page=await ctx.newPage(),errs=[];
 page.on('pageerror',e=>errs.push(e.message));page.on('console',msg=>{if(msg.type()==='error')console.log('console',msg.text())});
 const act=(p,a,v)=>p.locator('[data-do="'+a+'"]'+(v===undefined?'':'[data-a="'+v+'"]')).first().click();
 const download=async(p,fn,loc)=>{const d=p.waitForEvent('download');await fn();const item=await d;await item.saveAs(path.join(dir,loc));return item};
 const ready=p=>p.waitForFunction(()=>window.EIAUI?.UI?.dl&&window.EIAUI.R);
 try{
  await page.goto(url+'/base');await ready(page);const original=await page.evaluate(()=>EIAUI.R.totalIn);assert.equal(original,30364.7);
  for(const tab of ['mat','p4','water','element']){
   await act(page,'tab','res');await page.locator('[data-act=rtab][data-v="'+tab+'"]').click();
   const cell=page.locator('[data-trace151]').first();await cell.click();
   await page.locator('#modal').getByText('结果数据追踪').waitFor();assert.equal(await page.locator('#modal').getByText('追踪来源合计与该结果不一致',{exact:false}).count(),0);
   await act(page,'traceDown151');await page.locator('#modal').getByText('关联流股',{exact:true}).waitFor();await act(page,'traceUp151');await act(page,'cancel');await page.screenshot({path:path.join(dir,tab+'.png'),fullPage:true});
  }
  console.log('PASS browser 08 all four result tabs, upstream/downstream click');
  await act(page,'tab','subs');await act(page,'atom151','device');
  const modal=page.locator('#modal');assert(await modal.getByText('统一原子量核查',{exact:false}).count()>0);
  await modal.locator('input[name="mass_cl2"]').check();await modal.getByRole('button',{name:'预览所选修改'}).click();await modal.getByText('核定前预览',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>EIAUI.R.totalIn),original);await modal.getByRole('button',{name:'确认更新'}).click();assert.equal(await page.evaluate(()=>EIAUI.R.totalIn),original);
  console.log('PASS browser 10 actual selection, preview and confirm');
  // Modify a real source value independently, recalc and save. This is not a release-default change.
  await page.evaluate(()=>{EIAUI.P.units[0].mx.base*=1.01;EIAUI.recalc();D13.save()});const changed=await page.evaluate(()=>EIAUI.R.totalIn);assert.notEqual(changed,original);
  await act(page,'backupMenu');
  await download(page,()=>act(page,'backout'),'enterprise.json');let j=JSON.parse(fs.readFileSync(path.join(dir,'enterprise.json'),'utf8'));assert.equal(j._eia151.results[j.active].calculation.totalIn,changed);assert(j.ds.length>=6);
  await act(page,'archive151');await download(page,()=>modal.getByRole('button',{name:'保存完整网页',exact:true}).click(),'archive.html');
  const isolated=await b.newContext({acceptDownloads:true}),other=await isolated.newPage();other.on('pageerror',e=>errs.push(e.message));await other.goto('file://'+path.join(dir,'archive.html'));await ready(other);assert.equal(await other.evaluate(()=>EIAUI.R.totalIn),changed);
  await isolated.close();
  // Further change local canonical source. Opening the downloaded file on the same origin must present an explicit conflict.
  await page.evaluate(()=>{EIAUI.P.units[0].mx.base*=1.01;EIAUI.recalc();D13.save()});const local=await page.evaluate(()=>EIAUI.R.totalIn);assert.notEqual(local,changed);
  await page.goto(url+'/archive');await ready(page);await modal.getByText('打开随网页保存的项目',{exact:true}).waitFor();assert(await modal.locator('[name=mode][value=file]').isChecked());await modal.locator('[name=mode][value=copy]').check();await modal.getByRole('button',{name:'确认打开'}).click();assert.equal(await page.evaluate(()=>EIAUI.R.totalIn),changed);
  await page.goto(url+'/base');await ready(page);assert.equal(await page.evaluate(()=>EIAUI.R.totalIn),local);
  // Restore the complete JSON from actual download. Snapshots must not become source inputs.
  await act(page,'backupMenu');await page.locator('#backup').setInputFiles(path.join(dir,'enterprise.json'));await modal.getByRole('button',{name:'确认恢复'}).click();assert.equal(await page.evaluate(()=>EIAUI.R.totalIn),changed);
  console.log('PASS browser 07 actual JSON/HTML downloads, new offline context, conflict choice, original protected, restore');
  assert.deepEqual(errs,[]);console.log('PASS all real Chromium approved 7/8/10');
 }finally{await b.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
