const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url');
(async()=>{const browser=await chromium.launch({headless:true});try{
const p=await browser.newPage({viewport:{width:1440,height:900},acceptDownloads:true});const err=[];p.on('pageerror',e=>err.push(e.message));
await p.goto(pathToFileURL(path.resolve(process.argv[2])).href);await p.waitForFunction(()=>window.EIAUI?.R);
const fixture=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));await p.evaluate(w=>{localStorage.setItem(EIAUI.KEY,JSON.stringify(w));location.hash="#process"},fixture);await p.reload();
await p.evaluate(()=>{EIAUI.UI.tab='proc';EIAUI.render()});
const ids=await p.evaluate(()=>EIAUI.P.units.map(u=>u.id));
let failures=0;async function check(n,f){try{await f();console.log('PASS '+n)}catch(e){failures++;console.log('FAIL '+n+' '+e.message)}}
for(const id of ids)await check('A02 '+id,async()=>{await p.evaluate(id=>{EIAUI.UI.unit=id;EIAUI.render()},id);for(const tab of ['1','3']){await p.locator('[data-do=jump][data-a="'+tab+'"]').click();const top=p.locator('.r160top'),bottom=p.locator('.r160bottom');assert.equal(await top.locator(':scope > .r160box').count(),3);assert.equal(await bottom.locator(':scope > .r160box').count(),2);assert.equal(await bottom.locator('.split13 thead th').count(),6);assert.equal(await bottom.locator('.phase13 thead th').count(),9);const geom=await bottom.evaluate(e=>{const a=e.children[0].getBoundingClientRect(),b=e.children[1].getBoundingClientRect();return {a:a.width,b:b.width,y:Math.abs(a.y-b.y)}});assert(geom.y<5);assert(Math.abs(geom.a/(geom.a+geom.b)-.4)<.04);await p.screenshot({path:'layout-'+id+'-'+tab+'.png'})}});
await check('A08 fixed toolbar repeated insertion',async()=>{await p.locator("[data-do=editUnit]").click();await p.locator("#modal [data-do=r160Order]").click();const b=p.locator('#modal [data-do=r160Insert][data-a="-1"]');const first=await b.boundingBox();for(let k=0;k<5;k++){await b.click();const next=await b.boundingBox();assert(Math.abs(first.y-next.y)<2)}});
assert.deepEqual(err,[]);process.exitCode=failures?1:0;
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
