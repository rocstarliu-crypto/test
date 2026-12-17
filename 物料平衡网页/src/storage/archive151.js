// D24: enterprise archives; results are non-authoritative snapshots, never solver inputs.
const embeddedEnterprise151=null;
const archiveBase151='eia-v151-case-d1zrf-20261216';
let archiveConflict151=null,cacheNotice151='',holdArchive151=false,cache151={},lastCacheRef151=null,lastCacheKey151='';
const archiveRead151=key=>{try{const x=JSON.parse(localStorage.getItem(key));return x?.v==='14.0'&&Array.isArray(x.ds)&&Array.isArray(x.pool)?x:null}catch{return null}};
function archiveInit151(){
 if(!embeddedEnterprise151)return null;
 const a=embeddedEnterprise151,base=copy(a.enterprise);
 U.KEY='eia-v168-archive-'+a.id;
 let local=archiveRead151(U.KEY),key=U.KEY;
 if(!local){for(const k of ['eia-v168-case-d1zrf-20261216','eia-v168-20261216','eia-v166-archive-'+a.id,'eia-v167-archive-'+a.id,'eia-v165-archive-'+a.id,'eia-v165-case-d1zrf-20261216','eia-v165-20261216','eia-v166-case-d1zrf-20261216','eia-v166-20261216','eia-v164-archive-'+a.id,'eia-v163-archive-'+a.id,'eia-v163-case-d1zrf-20261216','eia-v163-20261216','eia-v164-case-d1zrf-20261216','eia-v164-20261216','eia-v162-archive-'+a.id,'eia-v162-case-d1zrf-20261216','eia-v162-20261216','eia-v161-archive-'+a.id,'eia-v161-case-d1zrf-20261216','eia-v161-20261216','eia-v160-archive-'+a.id,'eia-v160-case-d1zrf-20261216','eia-v160-20261216','eia-v151-library-r1-case-d1zrf-20261216',archiveBase151,'eia-v151-20261216','eia-v150-case-d1zrf-20261216','eia-v150-20261216']){
   const x=archiveRead151(k);if(x&&x.company===base.company&&x.ds.some(d=>base.ds.some(v=>v.name===d.name))){local=x;key=k;break}
 }}
 if(local&&JSON.stringify(local)!==JSON.stringify(base)){
   holdArchive151=true;archiveConflict151={base,local,key,stamp:a.savedAt,archiveKey:U.KEY};return base
 }
 return local||base
}
function archiveConflictDialog151(){
 if(!archiveConflict151)return;
 const a=archiveConflict151;
 dialog('打开随网页保存的项目',`<p class="bad">检测到同名项目且内容不同。选择打开方式，未确认前不写入本地项目。</p><table class="t"><thead><tr><th>数据来源</th><th>装置数</th><th>处理方式</th></tr></thead><tbody><tr><td>此网页（保存于 ${h(a.stamp)}）</td><td>${a.base.ds.length}</td><td><label><input type="radio" name="mode" value="file" checked> 以网页数据打开</label></td></tr><tr><td>本机已有数据</td><td>${a.local.ds.length}</td><td><label><input type="radio" name="mode" value="local"> 保留本机数据</label></td></tr><tr><td>此网页独立副本</td><td>${a.base.ds.length}</td><td><label><input type="radio" name="mode" value="copy"> 作为新副本打开</label></td></tr></tbody></table><p class="hint">默认使用网页数据；已有正式版本不覆盖，不按名称自动合并。若当前存档已被编辑，网页数据另存为独立身份。选择后重新计算。</p>`,f=>{
   if(!['file','local','copy'].includes(f.mode))return fail('请选择打开方式');
   W=copy(f.mode==='local'?a.local:a.base);for(const d of W.ds)window.EIACompute.migrateOutlets161(d);
   if(f.mode==='copy'||(a.key===a.archiveKey&&f.mode==='file'))U.KEY=a.archiveKey+'-copy-'+uid('a');
   else U.KEY=a.archiveKey;
   archiveConflict151=null;holdArchive151=false;cache151={};archiveLoadCache151();
   U.P=D()||W.ds[0]||blank('空装置');W.active=U.P.id;UI.unit=U.P.units[0]?.id;UI.yr=U.P.basis.period==='year';UI.hist=[];UI.tab=U.P.units.length?'proc':'subs';UI.rtab='overview';lib=false;panel=0;document.documentElement.dataset.theme=W.theme||'light';redraw()
 },'确认打开','bigdlg');
}
function archiveLoadCache151(){lastCacheRef151=null;lastCacheKey151='';try{cache151=JSON.parse(localStorage.getItem(U.KEY+'-results'))||{}}catch{cache151={}}}
function archiveCacheActive151(){
 if(!U.R||U.R.units!==U.P?.units||!W.ds.some(d=>d.id===U.P.id))return;
 if(lastCacheRef151===U.R&&lastCacheKey151===U.KEY)return;
 // Keep cached results separate; changes to the cache cannot influence source calculations.
 try{
  cache151[U.P.id]={version:'V1.6.8',computedAt:new Date().toISOString(),calculation:copy(U.R)};
  for(const k of Object.keys(cache151))if(!W.ds.some(d=>d.id===k))delete cache151[k];
  localStorage.setItem(U.KEY+'-results',JSON.stringify(cache151));cacheNotice151='';lastCacheRef151=U.R;lastCacheKey151=U.KEY
 }catch{cacheNotice151='本地计算结果缓存空间不足或不可用；原始输入照常保存，请导出完整网页或企业 JSON。'}
}
function archiveState151(){
 save();
 const enterprise=copy(W),results={};
 // Recalculate each device through the exact same independent forward solver; no global state or input mutation.
 for(const d of enterprise.ds){try{
  const calc=window.EIACompute.solveProject(d);
  results[d.id]={name:d.name,version:'V1.6.8',status:calc.result.blocked?'blocked':'calculated',calculation:copy(calc.result)}
 }catch(e){results[d.id]={name:d.name,version:'V1.6.8',status:'error',error:String(e.message)}}}
 return {format:'eia-enterprise-151',id:uid('archive'),savedAt:new Date().toISOString(),enterprise,results}
}
function archiveJSON151(){const a=archiveState151();return JSON.stringify({...a.enterprise,_eia151:{format:a.format,id:a.id,savedAt:a.savedAt,results:a.results}},null,2)}
function archiveName151(){return 'EIA_Material_Balance_V1.6.8_'+String(W.company||'Project').replace(/[^\p{L}\p{N} ._-]/gu,'').slice(0,40)+'_'+new Date().toISOString().slice(0,10)+'.html'}
function archiveMenu151(){
 if(holdArchive151)return archiveConflictDialog151();
 dialog('另存为网页',`<p>保存当前企业的全部物质、生产／示例装置、工序、反应矩阵、输入参数及重新计算的结果快照。</p><table class="t"><thead><tr><th>保存内容</th><th>范围</th></tr></thead><tbody><tr><td>企业和公共物质库</td><td>${h(W.company)} · ${W.pool.length} 种物质</td></tr><tr><td>全部装置</td><td>${W.ds.length} 套</td></tr><tr><td>计算结果</td><td>逐装置使用原计算程序重新核算，保存状态与结果；打开再计算，不将缓存作为输入</td></tr><tr><td>离线网页</td><td>单个 HTML，换电脑可直接打开</td></tr></tbody></table><label>文件名<input name="filename" value="${h(archiveName151())}" required></label><p class="hint">同名且内容不同则提示选择网页数据、本机数据或独立副本。JSON 导出与恢复保留。</p>`,f=>{let n=String(f.filename||'').trim();if(!n||/[\\/:*?"<>|]/.test(n))return fail('请填写有效文件名');if(!n.toLowerCase().endsWith('.html'))n+='.html';saveEnterpriseHTML151(n,true)},'另存为网页','bigdlg')
}
function replaceEmbedded151(text,data){
 const start='const embeddedEnterprise151=',end=';\nconst archiveBase151=';
 const i=text.indexOf(start),j=text.indexOf(end,i+start.length);
 if(i<0||j<0)throw Error('无法定位企业存档数据');
 return text.slice(0,i+start.length)+JSON.stringify(data).replace(/</g,'\\u003c')+text.slice(j)
}
async function rewriteStandalone151(change){
 if(!crypto.subtle)throw Error('本浏览器未提供安全哈希接口');
 const doc=new DOMParser().parseFromString(standaloneMarkup,'text/html'),sc=[...doc.querySelectorAll('script')].at(-1),old=sc.textContent;
 sc.textContent=change(old);
 const hash=async t=>'sha256-'+btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))));
 const before=await hash(old),after=await hash(sc.textContent),meta=doc.querySelector('meta[http-equiv="Content-Security-Policy"]');
 if(!meta?.content.includes(before))throw Error('源网页安全校验失败');
 meta.content=meta.content.replace(before,after);
 if(!meta.content.includes(after))throw Error('存档安全校验失败');
 // DOM outerHTML keeps the other scripts' bytes intact, including raw text.
 return '<!doctype html>\n'+doc.documentElement.outerHTML
}
async function saveEnterpriseHTML151(name){try{const a=archiveState151(),html=await rewriteStandalone151(s=>replaceEmbedded151(s,a));await U.save(name,new Blob([html],{type:'text/html;charset=utf-8'}))}catch(e){toast('完整网页保存失败：'+e.message+'；可使用企业 JSON备份。')}}

let archiveHandle160=null;
async function saveCurrent160(){
 if(holdArchive151)return archiveConflictDialog151();
 if(!window.showOpenFilePicker){toast('当前浏览器不支持覆盖原文件，将通过另存为下载完整网页');return archiveMenu151()}
 try{
  if(!archiveHandle160){const [handle]=await window.showOpenFilePicker({multiple:false,types:[{description:'物料平衡网页',accept:{'text/html':['.html']}}]});const file=await handle.getFile(),source=await file.text();if(!source.includes('const embeddedEnterprise151=')||!source.includes('V1.6.8'))throw Error('请选择当前 V1.6.8 物料平衡网页，不覆盖历史版本或其他文件');archiveHandle160=handle}
  const a=archiveState151(),html=await rewriteStandalone151(s=>replaceEmbedded151(s,a)),w=await archiveHandle160.createWritable();await w.write(html);await w.close();toast('已保存网页 '+archiveHandle160.name)
 }catch(e){if(e.name!=='AbortError')toast('保存失败：'+e.message+'；可另存为网页')}
}
