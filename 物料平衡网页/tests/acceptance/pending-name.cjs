const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
const [old,newer,fixture,dir]=process.argv.slice(2);fs.mkdirSync(dir,{recursive:true});
const W=JSON.parse(fs.readFileSync(fixture,'utf8'));
(async()=>{const b=await chromium.launch({headless:true});try{
 const check=async(file,isNew)=>{const c=await b.newContext({viewport:{width:1440,height:900}}),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(6000);
 try{
  await p.goto(pathToFileURL(path.resolve(file)).href);await p.waitForFunction(()=>window.EIAUI?.R);
  await p.evaluate(w=>{localStorage.setItem(EIAUI.KEY,JSON.stringify(w));location.hash='#process'},W);await p.reload();await p.waitForFunction(()=>window.EIAUI?.R);
  // Historical fixture initialization only. All edits below use real inputs/clicks.
  const ids=await p.evaluate(()=>EIAUI.P.units.map(x=>x.id));
  const jump=async n=>p.locator('.tabs14 [data-do=jump][data-a="'+n+'"]').click();
  const selectUnit=async uid=>{await p.evaluate(uid=>{EIAUI.UI.tab='proc';EIAUI.UI.unit=uid;EIAUI.render()},uid)};
  const name=p.locator('.r160top .local146-name label input[data-k="pendingName"]');
  const data=()=>p.evaluate(()=>{const u=EIAUI.P.units.find(x=>x.id===EIAUI.UI.unit),r=EIAUI.R.ev[u.id],s=D13.stage146(u,r);return {name:u.mx.pendingName,first:s.first.R.at(-1).name,second:s.second.L[0].name,cur:r.cur,outs:r.outs,blocked:EIAUI.R.blocked,faults:r.faults,totalIn:EIAUI.R.totalIn,totalOut:EIAUI.R.totalOut}});
  for(const uid of ids){await selectUnit(uid);for(const tab of ['1','3']){await jump(tab);assert.equal(await p.locator('input[data-k="pendingName"]').count(),1);assert.equal(await name.count(),1);assert.equal(await name.getAttribute('maxlength'),'80');assert(await name.isEditable());}}
  await selectUnit(ids[0]);await jump('3');let before=await data();
  await name.fill('验收待分配液');await name.press('Tab');let after=await data();
  assert.equal(after.name,'验收待分配液');assert.equal(after.first,after.name);assert.equal(after.second,after.name);
  for(const k of ['cur','outs','totalIn','totalOut'])assert.deepEqual(after[k],before[k],k);
  await jump('1');assert.equal(await name.inputValue(),'验收待分配液');
  await p.reload();await p.waitForFunction(()=>window.EIAUI?.R);await selectUnit(ids[0]);await jump('3');assert.equal(await name.inputValue(),'验收待分配液');
  await jump('0');const coef=p.locator('[data-k="nu.0"]').first();const saved=await coef.inputValue();await coef.fill(String(Number(saved)+1));await coef.press('Tab');
  await jump('3');const broken=await data();assert(broken.blocked&&broken.faults.length,JSON.stringify(broken));assert.equal(await p.locator('input[data-k="pendingName"]').count(),1);
  if(!isNew){assert.equal(await name.count(),0,'旧版应当暴露缺少统一标签与限制的缺陷');await p.screenshot({path:path.join(dir,'original-error.png'),fullPage:true});return}
  assert.equal(await name.count(),1);assert.equal(await name.getAttribute('maxlength'),'80');assert(await name.isEditable());await name.fill('故障状态仍可命名');await name.press('Tab');
  assert.equal((await data()).name,'故障状态仍可命名');assert((await data()).blocked,'不得绕开计算校核');await p.screenshot({path:path.join(dir,'repaired-error.png'),fullPage:true});
  await jump('0');const restore=p.locator('[data-k="nu.0"]').first();await restore.fill(saved);await restore.press('Tab');await jump('3');const restored=await data();assert(!restored.blocked,JSON.stringify(restored.faults));assert.equal(restored.name,'故障状态仍可命名');assert.equal(restored.first,restored.name);assert.equal(restored.second,restored.name);for(const k of ['cur','outs','totalIn','totalOut'])assert.deepEqual(restored[k],before[k],k);
  await p.screenshot({path:path.join(dir,'repaired-normal.png'),fullPage:true});
 }finally{assert.deepEqual(errors,[]);await c.close()}};
 await check(old,false);console.log('PASS A07 old V1.6.8 reproduces error-state inconsistent editor');
 await check(newer,true);console.log('PASS A07 all entry points; actual edit, both stage names, reload, faulty and recovered; no mass change');
}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
