/* 真实 UI：独立浏览器，从空白装置实际录入。evaluate 只读取，不直接写项目、求解器或页面状态。 */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const [html,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
(async()=>{const b=await chromium.launch({headless:true});const c=await b.newContext({viewport:{width:1440,height:900},locale:'zh-CN',timezoneId:'Asia/Shanghai',acceptDownloads:true});const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(6000);
let current='startup';const check=(id,msg)=>{current=id;console.log('PASS '+id+' '+msg)};
const click=(s,a)=>p.locator('[data-do="'+s+'"]'+(a===undefined?'':'[data-a="'+a+'"]')).filter({visible:true}).first().click();
const m=p.locator('#modal');const fill=async(s,v)=>{const e=p.locator(s).first();await e.fill(String(v));await e.press('Tab')};
const submit=async()=>{await m.locator('button[type=submit]').click();assert.equal(await m.isVisible(),false,await m.locator('#invalid').textContent().catch(()=>''))};
const state=()=>p.evaluate(()=>({p:EIAUI.P,r:EIAUI.R,w:JSON.parse(localStorage.getItem(EIAUI.KEY))}));
const shot=n=>p.screenshot({path:path.join(dir,n+'.png'),fullPage:true});
try{
 await p.goto(pathToFileURL(path.resolve(html)).href);await p.waitForFunction(()=>window.EIAUI?.R);current='E01 D09/D37';
 // 当前系统没有另一个"新建企业"按钮；用新会话改企业名称，再全新建空装置。
 await click('company');await m.locator('[name=label]').fill('自动验收企业');await submit();
 await click('newDevice');await m.locator('[name=label]').fill('自动验收空白装置');await submit();let s=await state();assert.equal(s.w.company,'自动验收企业');assert.equal(s.p.name,'自动验收空白装置');assert.equal(s.p.units.length,0);assert.equal(s.p.substances.length,0);const dev=s.p.id;
 check(current,'新会话企业名称及新空白装置');
 current='E02 D11/D17/D47';await click('library');
 for(const [name,comp,M] of [['验收氢','H2',2],['验收氧','O2',32],['验收水','H2O',18]]){
   await click('newChem');await m.locator('[name=label]').fill(name);await m.locator('[name=comp]').fill(comp);await m.locator('[name=M]').fill(String(M));if(name==='验收水')await m.locator('[name=water]').check();await submit()
 }
 await p.locator('[data-k=target]').selectOption(dev);
 for(const name of ['验收氢','验收氧','验收水'])await p.getByRole('checkbox',{name:'选择'+name,exact:true}).check();
 await click('send');s=await state();assert.equal(s.p.substances.length,3);const ids=Object.fromEntries(s.p.substances.map(x=>[x.name,x.id]));check(current,'从公共物质库逐一新增，导入指定装置');
 current='E03 D27/D51';await click('tab','proc');await click('newUnit');await m.locator('.orderbar168 [data-do=r160Insert]').first().click();await fill('#modal [data-r160="ord|0|name"]','实际录入反应');await m.locator('[data-r160="ord|0|m1"]').check();assert(await m.locator('[data-r160="ord|0|m3"]').isChecked());await submit();s=await state();assert.equal(s.p.units.length,1);assert.deepEqual([...s.p.units[0].mx.modules].sort(),[1,2,3,4]);await click('jump','0');
 current='E04 D12/D39/D48/D53';await click('startRx');await m.locator('[name=sid]').selectOption(ids['验收氢']);await submit();
 for(const [side,n] of [['in','验收氧'],['out','验收水']]){await click('column',side);await m.locator('[name=sid]').selectOption(ids[n]);await submit()}
 for(let i=0;i<3;i++)await fill('[data-k="nu.'+i+'"]',[2,1,2][i]);
 await fill('[data-k=base]',4);await fill('[data-k=X]',100);s=await state();assert.equal(s.r.blocked,false,JSON.stringify(s.r.problems));assert(Math.abs(s.r.totalIn-36)<1e-8);assert(Math.abs(s.r.totalOut-36)<1e-8);
 await click('jump','2');assert(await p.locator('.compact168').count());await shot('reaction-normal');
 await click('jump','0');const normal=JSON.stringify((await state()).p.units[0].mx.rx);await p.locator('[data-r160="mode166|step"]').check();assert.notEqual((await state()).p.units[0].mx.reactionMode,'step');await click('r160ModeApply','step');s=await state();assert.equal(s.p.units[0].mx.reactionMode,'step');const step=s.p.units[0].mx.step.steps[0].id;await fill('[data-r160="step|'+step+'|X"]',100);s=await state();assert(!s.r.blocked,JSON.stringify(s.r.problems));assert.equal(s.r.totalOut,36);await click('jump','2');assert(await p.locator('.compact168').count());await shot('reaction-step');
 await click('jump','0');await p.locator('[data-r160="mode166|normal"]').check();assert.equal((await state()).p.units[0].mx.reactionMode,'step');await click('r160ModeApply','normal');s=await state();assert.equal(JSON.stringify(s.p.units[0].mx.rx),normal);assert.equal(s.r.totalOut,36);check(current,'4+32=36，实际配平、两模式互斥应用与真实求解');
 current='E05 D38/D52';await click('jump','3');await fill('[data-k="a.'+ids['验收水']+'.0"]',25);s=await state();const u=s.p.units[0],r=s.r.ev[u.id];assert(Math.abs((r.outs[0][ids['验收水']]||0)-9)<1e-8);assert(Math.abs((r.outs[2][ids['验收水']]||0)-27)<1e-8);assert.equal(u.mx.three.length,3);await shot('fresh-distribution');
 await fill('[data-k="a.'+ids['验收水']+'.0"]',50);assert.equal((await state()).p.units[0].mx.alloc[ids['验收水']][0],50);await click('undoGlobal161');s=await state();assert.equal(s.p.units[0].mx.alloc[ids['验收水']][0],25);await p.reload();await p.waitForFunction(()=>window.EIAUI?.R);s=await state();assert.equal(s.p.id,dev);assert.equal(s.p.units[0].mx.alloc[ids['验收水']][0],25);assert(Math.abs(s.r.totalOut-36)<1e-8);check(current,'气固液真实比例、撤销、刷新恢复');
 current='E06 D36/D51/D52';await click('tab','proc');await click('jump','1');const prev=await state(),types=await (async()=>{await click('editUnit');const v=await m.locator('[name=type] option').evaluateAll(es=>es.map(e=>e.value));await click('cancel');return v})();assert(types.length>=7);
 for(const t of types){
  await click('editUnit');await m.locator('[name=type]').selectOption(t);for(const k of [1,2,3,4])assert(await m.locator('[name=mod'+k+']').isChecked(),t+' '+k);await submit();let st=await state();assert.deepEqual([...st.p.units[0].mx.modules].sort(),[1,2,3,4]);assert.equal(st.r.totalOut,prev.r.totalOut);
  for(const tab of ['1','3']){await click('jump',tab);assert.equal(await p.locator('.r160top > .r160box').count(),3);assert.equal(await p.locator('.r160bottom > .r160box').count(),2);assert.equal(await p.locator('.split13 thead th').count(),6);assert.equal(await p.locator('.phase13 thead th').count(),9)}
 }
 check(current,'逐个名称参考类型 '+types.join('、')+'，投料/分配统一模板、模块组合和计算不变');
 current='E07 D34/D41';await click('tab','res');const mat=p.locator('[data-act=rtab][data-v=mat]');if(await mat.count())await mat.click();else await click('result','mat');const number=p.locator('.work [data-trace151]').filter({visible:true}).first();await number.scrollIntoViewIfNeeded();const rail=p.locator('#rail'),before=await rail.boundingBox();await number.hover();assert.equal(await p.locator('#traceDemoHover').isVisible(),false);await p.locator('#traceDemoHover').waitFor({state:'visible',timeout:2000});await number.click();await p.locator('#traceDemoPane').waitFor({state:'visible'});const rail2=await rail.boundingBox(),pane=await p.locator('#traceDemoPane').boundingBox();assert(Math.abs(rail2.width-before.width)<2);assert(Math.abs(pane.width/1440-.35)<.03);await shot('trace-open');const handle=p.locator('#traceDemoHandle');await handle.focus();await handle.press('ArrowLeft');assert(Number(await handle.getAttribute('aria-valuenow'))>35);await p.locator('#traceDemoClose').click();assert.equal(await p.locator('#traceDemoPane').isVisible(),false);assert(Math.abs((await rail.boundingBox()).width-before.width)<2);await shot('trace-closed');check(current,'600ms悬停、右窗格35%、左栏不缩、调宽和关闭');
 assert.deepEqual(errs,[]);fs.writeFileSync(path.join(dir,'fresh-result.json'),JSON.stringify({device:dev,totalIn:s.r.totalIn,totalOut:s.r.totalOut,types}));console.log('PASS fresh end-to-end; no page errors');
}catch(e){await shot('FAILED-'+current.replaceAll('/','-').replaceAll(' ','-')).catch(()=>{});fs.writeFileSync(path.join(dir,'failed.txt'),current+'\n'+e.stack+'\n'+errs.join('\n'));throw e}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
