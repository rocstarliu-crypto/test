// V1.4.7: copy the device only. Substance and intra-unit IDs remain scoped, but
// device/unit IDs are new, and every unit/stream reference is remapped.
function copyName147(source){
 const suffix='（副本）';
 for(let i=1;;i++){const tail=i===1?suffix:'（副本'+i+'）',name=source.name.slice(0,45-tail.length)+tail;
  if(!W.ds.some(d=>d.name===name))return name}
}
function cloneDevice147(source,name){
 const used=new Set(W.ds.flatMap(d=>[d.id,...d.units.map(u=>u.id)]));
 const fresh=p=>{let id;do{id=uid(p)}while(used.has(id));used.add(id);return id};
 const dev=copy(source),unitIds=new Map(source.units.map(u=>[u.id,fresh('u')]));
 dev.id=fresh('d');dev.name=name;delete dev.example;
 const unitRef=v=>typeof v==='string'?(unitIds.get(v)||v):v;
 const destRef=v=>typeof v==='string'&&v.startsWith('unit:')?'unit:'+unitRef(v.slice(5)):v;
 const streamRef=v=>{
  if(typeof v!=='string')return v;
  const i=v.indexOf(':');if(i<0)return v;
  const a=v.slice(0,i);return unitIds.has(a)?unitIds.get(a)+v.slice(i):v;
 };
 const keyed=(o,fn)=>Object.fromEntries(Object.entries(o).map(([k,v])=>[fn(k),v]));
 const out=o=>{if('dest'in o)o.dest=destRef(o.dest);for(const q of o.routes||[])q.uid=unitRef(q.uid)};
 const bound=e=>{if('bf'in e)e.bf=streamRef(e.bf);if(typeof e.id==='string'&&e.id.startsWith('arrival:'))e.id='arrival:'+streamRef(e.id.slice(8))};
 for(const u of dev.units){
  u.id=unitRef(u.id);const x=u.mx;
  for(const o of [...(u.outlets||[]),...(x?.three||[]),...(x?.native||[])])out(o);
  for(const e of u.emis||[])bound(e);
  for(const f of u.feeds||[]){if('ref'in f)f.ref=streamRef(f.ref)}
  if(!x)continue;
  if(x.emisLinks)x.emisLinks=Object.fromEntries(Object.entries(x.emisLinks).map(([k,v])=>[k,unitRef(v)]));
  if(x.arrivalGas)x.arrivalGas=keyed(x.arrivalGas,streamRef);
  if(x.exclude)x.exclude=keyed(x.exclude,streamRef);
  for(const e of [...(x.sourceGas||[]),...(x.originalGas||[])])bound(e);
 }
 return dev;
}
function copyDeviceDialog147(source){
 if(!source)return;
 dialog('创建装置副本',nameField(copyName147(source),'新装置名称')+'<p class="muted">复制该装置全部物质、工序、反应、投料、分配及内部流股关联。副本加入生产装置，原装置不变。</p>',f=>{
  if(W.ds.some(d=>d.name===f.label))return fail('已有同名装置');
  if(f.label.length>45)return fail('装置名称最多45字');
  save();const dev=cloneDevice147(source,f.label);W.ds.push(dev);treeOpen.add('group:production');gotoDevice(dev.id,dev.units.length?'proc':'subs');toast('已创建装置副本');
 },'创建副本');
}

function resetFilter(){chosen.clear();filter='';search='';page=1}
function dialog(title,content,action,ok='确定',cx=''){
 modalOK=action;pop.className=cx;pop.innerHTML=`<form id="modalform"><div class="modalhead"><h2>${h(title)}</h2>${mini('cancel','关闭','close')}</div><div class="modalbody">${content}<p id="invalid" role="alert" class="bad"></p></div>${action?`<div class="modalfoot">${btn('cancel','取消')}<button class="btn primary" type="submit">${ok}</button></div>`:''}</form>`
 if(!pop.open)pop.showModal()
}
function close(){if(holdArchive151){return fail('请先确认网页或本机数据的打开方式')}if(pick){pick=false;resetFilter()}pop.close()}
const nameField=(v,title='名称')=>`<label>${title}<input name="label" required maxlength="45" autocomplete="off" value="${h(v)}"></label>`
function fail(msg){$('#invalid').textContent=msg;return false}
function confirm13(title,text,done){dialog(title,`<p>${h(text)}</p>`,done,'确认删除')}
pop.addEventListener('submit',e=>{e.preventDefault();if(!modalOK)return
 const fields=Object.fromEntries(new FormData(e.target));if('label'in fields){fields.label=fields.label.trim();if(!fields.label)return fail('名称不可为空')}
 if(modalOK(fields)!==false)close()
})
pop.addEventListener('cancel',e=>{e.preventDefault();close()})
function loadPicker(){
 pick=true;resetFilter();target=W.active
 dialog('从物质库导入',filters()+`<div id="librarytable">${libraryTable()}</div>`,null,'','bigdlg')
}
function send(){
 const d=W.ds.find(t=>t.id===target);if(!d)return
 let add=W.pool.filter(s=>chosen.has(s.id)&&!d.substances.some(z=>z.id===s.id||z.name===s.name))
 if(!add.length)return toast('已选物质均在装置中')
 if(pick&&d.id===W.active)U.snap()
 d.substances.push(...copy(add));chosen.clear()
 if(pick){close();redraw()}else gotoDevice(d.id,'subs')
 toast('已导入 '+add.length+' 种物质至'+d.name)
}
function chem(s){
 const c=s||{id:uid('s'),name:'',comp:'',M:'',phase:'l',bp:'',layer:'',isWater:false}
 dialog(s?'编辑物质':'新增物质',`<div class="form13">${nameField(c.name,'物质名称')}<label>化学式或元素占比<input name="comp" value="${h(c.comp)}" placeholder="H2O"></label>
 <label>元素质量占比 %（可空）<input name="elementFractions" value="${h(c.elementFractions||'')}" placeholder="C 0, Al 20.24"></label><label>摩尔质量 g/mol<input name="M" type="number" step="any" min="0" placeholder="按化学式自动计算" value="${h(c.M)}"></label>
 <label>相态<select name="phase">${['l','s','g'].map(p=>opt(p,E.PHASE_LABEL[p]+'相',c.phase)).join('')}</select></label>
 <label>沸点 ℃<input name="bp" type="number" step="any" value="${h(c.bp)}"></label><label>倾向相<select name="layer">${[['','自动'],['aq','水相'],['org','有机相']].map(([k,n])=>opt(k,n,c.layer)).join('')}</select></label></div>
 <label class="ck13"><input name="water" type="checkbox" ${c.isWater?'checked':''}>计入水平衡</label><p class="muted">库内修改仅用于后续导入，已导入装置的物质保留原值。</p>`,f=>{
   let data={...c,name:f.label,comp:f.comp.trim(),elementFractions:f.elementFractions.trim(),M:f.M,phase:f.phase,bp:f.bp,layer:f.layer,isWater:!!f.water}
   if(W.pool.some(y=>y.name===f.label&&y.id!==data.id))return fail('已有同名物质')
   let parsed=E.resolveSubstance(data);if((data.comp||data.elementFractions)&&parsed.err.length)return fail(parsed.err.join('，'))
   if(s)Object.assign(s,data);else W.pool.unshift(data)
   resetFilter();commit()
 },'保存物质')
}
function unitForm(u){
 let k=P().units.indexOf(u)
 dialog(u?'工序设置':'新增工序',`${nameField(u?.name||'工序 '+(P().units.length+1),'工序名称')}<label>单元类型<select name="type">${Object.entries(E.UNIT_TYPES).map(([k,x])=>opt(k,x.label,u?.type||'reactor')).join('')}</select></label>
 <p class="muted">统一气固液分配。勾选启用模块，隐藏仅影响展示。</p>${u?'<div class="line">'+['反应矩阵','投料','反应','分配'].map((n,i)=>`<label><input type="checkbox" name="mod${i+1}" ${enabled(u,i+1)?'checked':''}>${n}</label><label><input type="checkbox" name="hide${i+1}" ${(u.mx.hiddenModules||[]).includes(i+1)?'checked':''}>隐藏</label>`).join('')+'</div>':''}
 ${u?`<div class="line">${btn('shift','上移','','ghost',-1,k===0?'disabled':'')}${btn('shift','下移','','ghost',1,k===P().units.length-1?'disabled':'')}${btn('delUnit','删除工序','trash','ghost danger right')}</div>`:''}`,f=>{
  U.snap()
  if(u){u.name=f.label;u.type=f.type;u.mx.modules=[1,2,3,4].filter(i=>f['mod'+i]);u.mx.hiddenModules=[1,2,3,4].filter(i=>f['hide'+i]);if(u.mx.modules.includes(3)&&!u.mx.rx.length){u.mx.rx=[reaction('主反应',100,u.mx.cols.map(()=>0))];u.mx.basis=u.mx.cols.find(c=>!c.product)?.id||'';}}
  else{let a=makeUnit(f.type,f.label);if(f.type==='reactor')a.mx.rx=[reaction('主反应',100,[])];P().units.push(a);UI.unit=a.id;branch=0}
  redraw()
 },'保存工序')
}
function addColumn(side){
 if(!names().length)return loadPicker()
 let x=M(),left=names().filter(s=>{const j=x.cols.findIndex(c=>c.sid===s.id),c=x.cols[j];return j<0||side==='out'&&!c.product&&c.id!==x.basis&&!c.mix&&!c.loss&&x.rx.every(r=>!r.nu[j])})
 if(!left.length)return loadPicker()
 dialog('添加'+(side==='in'?'反应物或助剂':'生成物'),`<label>本装置物质<select name="sid">${left.map(s=>opt(s.id,s.name+'　'+s.comp,'')).join('')}</select></label>
 <p class="muted">每种物质一列，参与不同反应时填写对应摩尔系数。系数为零的原料可以只作辅助投料。</p>`,f=>{
  U.snap()
  if(side==='out'){
    const idx=x.cols.findIndex(a=>a.sid===f.sid&&!a.product)
    if(idx>=0){
      const prev=x.cols[idx],q=stats.get(V().id).flows[prev.id].gross
      if(!prev.noFeed)(x.supp??=[]).push({id:prev.id,sid:prev.sid,qty:q,title:prev.title||sn(prev.sid),cat:U.R.S[prev.sid].isWater?'water':'raw'})
      x.cols.splice(idx,1);for(const a of x.rx)a.nu.splice(idx,1)
    }
  }
  let c=column(f.sid,side==='out'),i=side==='out'?x.cols.length:x.cols.filter(a=>!a.product).length
  x.cols.splice(i,0,c);if(!x.basis&&!c.product)x.basis=c.id
  for(let [k,r] of x.rx.entries())r.nu.splice(i,0,0)
  redraw()
 },'添加到矩阵')
}
function rxForm(add){
 const x=M(),r=x.rx[branch]
 if(!x.cols.some(c=>!c.product))return addColumn('in')
 dialog(add?'添加副反应':'反应设置',nameField(add?'副反应 '+x.rx.length:r.name,'反应名称')+(add?'<label>选择性 %<input name="S" type="number" min="0" max="100" step="any" value="0" required></label><p class="muted">从主反应中扣除这一比例。新增后按反应式修改系数。</p>':btn('deleteRx',x.rx.length===1?'关闭反应，仅分配':'删除此反应','trash','ghost danger')),f=>{
  if(add&&+f.S>x.rx[0].S)return fail('超过主反应可分配的比例')
  U.snap()
  if(add){x.rx[0].S-=+f.S;x.rx.push(reaction(f.label,+f.S,x.cols.map(c=>c.id===x.basis?1:0)));branch=x.rx.length-1}
  else r.name=f.label;redraw()
 },'保存')
}
function autoBalance(){
 const x=M(),r=x.rx[branch],active=x.cols.map((c,i)=>({c,i,sid:c.sid})).filter(q=>r.nu[q.i]>0)
 const pick={reactants:active.filter(v=>!v.c.product),products:active.filter(v=>v.c.product)}
 let b=E.balanceReaction(pick,U.R.S);if(!b.ok)return toast(b.msg)
 let values=b.coefR.concat(b.coefP);U.snap();active.forEach((v,i)=>r.nu[v.i]=values[i]);redraw();toast('已按当前非零系数的物质配平')
}
function importSheet(){
 dialog('导入物质表',`<p>支持 Excel 与 CSV。优先取“物质库”或“物质清单”工作表，否则取首表。名称必填。重复名称跳过。</p><div class="rule">名称、元素组成、摩尔质量、相态、沸点、倾向相、计入水平衡</div><div class="line">${btn('template','下载模板','down')}${btn('openSheet','选择文件','upload','btn primary')}</div>`,null)
}
function template(){
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet([['名称','元素组成','摩尔质量','相态','沸点','倾向相','计入水平衡'],['水','H2O','','液',100,'水相','是']]),'物质库');U.save('物质导入模板.xlsx',new Blob([XLSX.write(wb,{type:'array',bookType:'xlsx'})]))
}
$('#upl').addEventListener('change',async e=>{
 const f=e.target.files[0];if(!f)return
 try{const csv=f.name.toLowerCase().endsWith('.csv'),wb=XLSX.read(csv?await f.text():await f.arrayBuffer(),{type:csv?'string':'array',raw:true})
 const rows=XLSX.utils.sheet_to_json(wb.Sheets['物质库']||wb.Sheets['物质清单']||wb.Sheets[wb.SheetNames[0]],{header:1,defval:''}),hi=rows.findIndex(r=>r.some(v=>/^(物质)?名称$/.test(String(v).trim())))
 if(hi<0)return fail('未找到名称列')
 if(rows[hi].filter(v=>/^(物质)?名称$/.test(String(v).trim())).length!==1)return fail('找到了多个名称列，请选择物质清单或按模板整理。')
 let [i,j,k,l,m,n,o]=[/^(物质)?名称$/,/^(元素组成|化学式)/,/^摩尔质量/,/^相态/,/^沸点/,/^倾向相/,/^(计入)?水平衡/].map(p=>rows[hi].findIndex(v=>p.test(String(v).trim())))
 let fresh=[],dups=0,errors=[]
 for(let [idx,r]of rows.slice(hi+1).entries()){
  let name=String(r[i]??'').trim();if(!name)continue
  if(W.pool.concat(fresh).some(s=>s.name===name)){dups++;continue}
  let s={id:uid('s'),name,comp:String(r[j]||'').trim(),M:r[k]||'',bp:r[m]??'',phase:({固:'s',液:'l',气:'g',s:'s',l:'l',g:'g'})[String(r[l]||'液')[0]]||'l',layer:({水相:'aq',有机相:'org',aq:'aq',org:'org'})[r[n]]||'',isWater:o<0||r[o]===''?name==='水':/^(1|是|true|计入)$/i.test(''+r[o])}
  if((s.M!==''&&!(s.M>0))||(s.bp!==''&&!Number.isFinite(+s.bp))||(s.comp&&E.resolveSubstance(s).err.length)){errors.push(idx+hi+2);continue}
  fresh.push(s)
 }
 if(errors.length)return fail('第 '+errors.join('、')+' 行数据需核对，本次未导入。')
 W.pool.unshift(...fresh);resetFilter();close();commit();toast('新增 '+fresh.length+' 种，跳过重复 '+dups+' 种')
 }catch(err){fail('无法读取，请检查文件格式')}finally{e.target.value=''}
})
function backMenu(){
 dialog('企业数据',`<p>本地独立保存本企业的物质库、装置、工序及输入参数。请在更换电脑或浏览器前导出备份。</p><div class="line">${btn('backout','导出企业 JSON','down','btn primary')}${btn('backin','恢复企业 JSON','upload')}${btn('saveCurrent160','保存网页','file','ghost')+btn('archive151','另存为网页','down','ghost')}</div>${cacheNotice151?'<p class="bad">'+h(cacheNotice151)+'</p>':''}${!lib?'<p class="muted">各装置完整报表请在对应装置右上角导出 Excel。</p>':''}`,null)
}
$('#backup').addEventListener('change',async e=>{
 try{
 const f=e.target.files[0];if(!f)return
 const w=JSON.parse(await f.text());delete w._eia151;
 if(!['13.demo1','13.1','13.2','14.0'].includes(w.v)||!Array.isArray(w.ds)||!Array.isArray(w.pool))throw Error()
 const ids=(v,k)=>{if(k==='carry'&&typeof v==='number')return;if(k==='sid'&&['*s','*g','*l','*'].includes(v))return;if(['id','sid','uid','rid','carry','oid'].includes(k)||(k==='basis'&&typeof v==='string')){if(typeof v!=='string'||!/^[a-zA-Z0-9_-]*$/.test(v))throw Error()}if(typeof v==='object'&&v)Object.entries(v).forEach(([a,b])=>{if(['__proto__','constructor','prototype'].includes(a))throw Error();ids(b,a)})}
 ids(w,'');for(let d of w.ds){if(!d.units.every(u=>u.mx&&u.mx.cols.every(c=>d.substances.some(s=>s.id===c.sid))))throw Error()}
 dialog('恢复企业备份','恢复将覆盖当前版本的数据。已选 '+h(w.company)+'，共 '+w.ds.length+' 套装置。',()=>{W=w.v==='14.0'?w:upgrade(w);lib=true;resetFilter();target=W.ds[0]?.id;U.P=D()||W.ds[0]||blank('空装置');UI.hist=[];document.documentElement.dataset.theme=W.theme;redraw()},'确认恢复')
 }catch{fail('请选择 V1.3、V1.3.1、V1.3.2 或 V1.4.0/V1.4.1 导出的企业 JSON 备份。')}finally{e.target.value=''}
})


function act(k,a){
 if(k.startsWith('r160'))return action160(k.slice(4),a);
 let u=V(),x=M(),s=W.pool.find(z=>z.id===a),d=W.ds.find(z=>z.id===a)
 switch(k){
 case 'localUnit146':UI.localUnit146=a==='batch'?'batch':'year';return render()
 case 'cancelSelection':selectionDrafts.delete(selectionKey());return render()
 case 'mtAdd':return multiAdd()
 case 'mtRemove':return multiRemove(+a)
 case 'mtPreview':return multiPreview()
 case 'collapse':x.hiddenRows=['技术项目','物料名称','参与反应物质','原料形态','化学式','摩尔质量','摩尔系数 ν','计量质量 ν × M','反应比例','定量基准','过量系数','纯组分投料量'].filter(k=>checkedRow(x,k)&&(x.rx.length||!['摩尔系数 ν','计量质量 ν × M','反应比例','定量基准','过量系数'].includes(k)));return commit()
 case 'expand':x.hiddenRows=[];return commit()
 case 'defaultM':{const q=sp(x.cols[a].sid);U.snap();q.M=mDefault(q);return redraw()}
 case 'source':return sourceOpen160()
 case 'route':return divideOutlet(+a)
 case 'locate':{const st=U.R.streams.find(s=>s.key===a);if(!st)return;UI.unit=st.uid;UI.tab='proc';panel=3;branch=0;render();const el=$('#flow_'+st.oid)||$('#area3');el?.scrollIntoView({block:'center'});el?.classList?.add('highlight14');return}
 case 'inspect':UI.tab='proc';UI.unit=a;branch=0;render();return window.scrollTo(0,0)
 case 'form':W.form=a;openSet.add('feedcalc');return commit()
 case 'addGroup':{U.snap();let n=1;while(streamNames().includes('转运废气 '+n))n++;(x.groups??=[]).push({id:uid('g'),name:'转运废气 '+n,kind:'转运',dest:'wastegas'});return redraw()}
 case 'removeGroup':{U.snap();x.groups=x.groups.filter(g=>g.id!==a);x.post=x.post.filter(e=>e.group!==a);return redraw()}
 case 'removeRawGas':U.snap();x.originalGas.splice(+a,1);return redraw()
 case 'nativePlus':U.snap();x.native.push({...outlet('出料 '+(x.native.length+1),'cat:pending'),ratio:0,accept:[]});x.nativesplit={};return redraw()
 case 'nativeMinus':U.snap();x.native.splice(+a,1);x.nativesplit={};return redraw()
 case 'resetWeights':U.snap();delete x.nativesplit[a];return redraw()
 case 'enableFeed':U.snap();x.cols[a].noFeed=false;return redraw()
 case 'extraFeed':{
  if(!names().length)return loadPicker()
  dialog('新增独立投料',`<label>原料名称<input name="label" placeholder="如清洗水" required></label><label>组分<select name="sid">${sopts().map(([id,n])=>opt(id,n,null)).join('')}</select></label><label>新增量 ${amount()}<input type="number" name="qty" step="any" min="0" required></label><small>同一组分可多次补加。混合原料请用「添加投料」录入含量。</small>`,f=>{U.snap();(x.supp??=[]).push({id:uid('f'),title:f.label,sid:f.sid,qty:+f.qty,cat:U.R.S[f.sid].isWater?'water':'raw'});redraw()},'添加投料');return}
 case 'delExtra':U.snap();x.supp.splice(+a,1);return redraw()
 case 'addChemCol':U.snap();addContact(x,a);return redraw()

 case 'branchFocus':branch=+a;panel=0;render();return $('#area0')?.scrollIntoView({block:'start'})

 case 'theme':W.theme=W.theme==='dark'?'light':'dark';document.documentElement.dataset.theme=W.theme;return commit()
 case 'drawer':drawer=!drawer;return render()
 case 'cancel':return close()
 case 'guide':return dialog('计算口径',`<h3>V1.4.1</h3><p>同组反应共用基准，总转化率 × 选择性。计量质量差必须为0，不自动修正。统一气固液分配；全部来料可计投料废气。底层全精度，汇总后显示最多4位小数。极微量产污量小于0.0001按0.0001扣除，库存不足报错。</p><p>旧示例按原分配比例迁移；若原计量质量不平，人工核对后继续。</p>`,null)
 case 'company':return dialog('修改企业名称',nameField(W.company,'企业名称'),f=>{W.company=f.label;commit()},'保存')
 case 'sample':return gotoDevice(W.sample,'proc')
 case 'library':lib=true;drawer=false;resetFilter();target=W.ds.find(d=>!d.units.length)?.id||W.active;commit();return window.scrollTo(0,0)
 case 'device':return gotoDevice(a)
 case 'copyDevice':return copyDeviceDialog147(d)
 case 'newDevice':case 'manage':return dialog(d?'管理装置':'新增装置',nameField(d?.name||'','装置名称')+(d?btn('removeDevice','删除装置','trash','ghost danger',a):''),f=>{
  if(W.ds.some(y=>y.id!==a&&y.name===f.label))return fail('已有同名装置')
  if(d){d.name=f.label;commit()}else{let dev=blank(f.label);W.ds.push(dev);gotoDevice(dev.id,'subs')}
 },d?'保存名称':'创建装置')
 case 'removeDevice':return confirm13('删除装置','确认删除“'+d.name+'”及其全部工序和物质清单？其他装置和公共库不受影响。',()=>{
  W.ds=W.ds.filter(z=>z.id!==a);drawer=false
  if(W.active===a){lib=true;W.active=W.ds[0]?.id;U.P=D()||blank('空装置');UI.hist=[]}
  target=W.ds[0]?.id||'';chosen.clear();redraw()
 })
 case 'pick':return loadPicker()
 case 'send':return send()
 case 'filter':filter=a;page=1;if(pick)loadFiltered();else render();return
 case 'clear':chosen.clear();return refreshLib()
 case 'prev':case 'next':page+=k==='prev'?-1:1;refreshLib();return
 case 'newChem':case 'editChem':return chem(s)
 case 'deleteChem':return confirm13('移出物质库','确认移除“'+s.name+'”？已导入各装置的副本将保留。',()=>{W.pool.splice(W.pool.indexOf(s),1);chosen.delete(a);commit()})
 case 'import':return importSheet()
 case 'openSheet':return $('#upl').click()
 case 'template':return template()
 case 'backupMenu':return backMenu()
 case 'backout':return U.save('物料平衡_企业备份_V1.6.0.json',archiveJSON151())
 case 'saveCurrent160':return saveCurrent160()
 case 'archive151':return archiveMenu151()
 case 'atomRefresh151':{const q=atomRead151(Object.fromEntries(new FormData($('#modalform'))));return atomDialog151(a,q.weights,q.selected)}
 case 'atomBack151':return atomDialog151(a,atomBackState151?.weights,atomBackState151?.selected)
 case 'atom151':return atomDialog151(a==='library'?'library':'device')
 case 'backin':return $('#backup').click()
 case 'tab':lastTab[W.active]=UI.tab=a;branch=0;if(a==='res')UI.rtab='overview';render();return window.scrollTo(0,0)
 case 'basis':return dialog('装置基准设置',`<div class="form13"><label>数据基准<select name="period">${opt('year','年度',P().basis.period)+opt('batch','批次',P().basis.period)}</select></label><label>数量单位<select name="unit">${opt('t','t',P().basis.unit)+opt('kg','kg',P().basis.unit)}</select></label><label>年生产批次<input name="count" type="number" min="1" required value="${U.batches()}"></label></div><p class="muted">计量质量必须严格相等；有差值时停止计算，人工核对摩尔质量及系数。</p>`,f=>{
  U.snap();const b=P().basis,m=(b.unit==='t'?1000:1)/(f.unit==='t'?1000:1)*(b.period===f.period?1:b.period==='year'?1/+f.count:U.batches())
  scale(m);for(const u of P().units)for(const o of [...u.mx.three,...u.mx.native])if(o.goal>0)o.goal*=m;P().basis={period:f.period,unit:f.unit,batchesPerYear:+f.count};P().correctMass=false;UI.yr=f.period==='year';redraw()
 },'保存设置')
 case 'unit':openSet.clear();UI.tab='proc';UI.unit=a;branch=0;return render()
 case 'newUnit':return orderOpen160()
 case 'editUnit':return orderOpen160()
 case 'delUnit':return confirm13('删除工序','确认删除“'+u.name+'”？直接指向它的出料改为待流转，分送给它的份额归还主去向。',()=>{
  U.snap();P().units=P().units.filter(q=>q!==u);for(let t of P().units)for(let o of [...t.mx.three,...t.mx.native]){if(o.dest==='unit:'+u.id)o.dest='cat:pending';o.routes=o.routes?.filter(a=>a.uid!==u.id)}
  UI.unit=P().units[0]?.id;branch=0;redraw()
 })
 case 'shift':{U.snap();let i=P().units.indexOf(u);P().units.splice(i,1);P().units.splice(i+(+a),0,u);close();return redraw()}
 case 'jump':UI.tab='proc';panel=+a;render();return window.scrollTo(0,0)
 case 'tree':treeOpen.has(a)?treeOpen.delete(a):treeOpen.add(a);return render()
 case 'navTo':{
  const [did,kind,item,mod]=a.split('|');
  if(!W.ds.some(v=>v.id===did))return;
  if(lib||D()?.id!==did)gotoDevice(did,kind==='subs'?'subs':kind==='result'?'res':'proc');
  if(kind==='subs')return act('tab','subs');
  if(kind==='unit')return act('unit',item);
  if(kind==='module'){act('unit',item);return act('jump',mod)}
  if(kind==='result')return act('result',item);
  if(kind==='newUnit')return act('newUnit');
  break;
 }
 case 'result':UI.tab='res';UI.rtab=a;return render()
 case 'ackMigration':U.snap();x.migrationIssues=[];return redraw()
 case 'trace14':return traceDialog()
 case 'targetPreview':return previewTarget(+a)
 case 'knownReaction':return knownReaction()
 case 'sourceGas':return sourceGasForm()
 case 'removeSourceGas':U.snap();x.sourceGas.splice(+a,1);return redraw()
 case 'traceUp151':return traceOpen151(a)
 case 'traceDown151':return traceOpen151(a,true)
 case 'traceUnit151':UI.unit=a;UI.tab='proc';panel=1;render();return traceDialog()
 case 'traceSource':close();UI.unit=a;UI.tab='proc';panel=1;return render()
 case 'traceDest':close();UI.unit=a;UI.tab='proc';panel=3;return render()
 case 'traceLib':close();UI.tab='subs';return render()
 case 'traceResult':close();UI.rtab=a;UI.tab='res';return render()
 case 'traceBasis':close();UI.unit=a;UI.tab='proc';panel=0;return render()
 case 'shareSample':return dialog('分享当前示例',`<p>仅包含当前装置，不包含其他项目。</p><div class="line">${btn('shareJSON','导出示例 JSON','down','btn primary')}${btn('shareHTML','导出离线 HTML','down','ghost')}</div>`,null)
 case 'shareJSON':return U.save('EIA_V1.4.1_Sample.json',JSON.stringify({v:'14.0',company:'示例企业',pool:copy(P().substances),ds:[copy(P())],active:P().id,sample:P().id,theme:W.theme},null,2))
 case 'shareHTML':return shareHTML()
 case 'restoreSample':{const old=copy(migratedExamples.find(d=>d.example===D().example||d.id===D().id));if(!old)return toast('没有原始预设');old.id=D().id;W.ds[W.ds.indexOf(D())]=old;U.P=old;UI.unit=old.units[0]?.id;return redraw()}
 case 'addOutlet14':{U.snap();x.three.push({...outlet('新增流股 '+(x.three.length+1),'cat:pending'),phase:a||'l'});return redraw()}
 case 'removeOutlet14':{const o=x.three[+a];if(x.three.filter(t=>t.phase===o.phase).length<=1)return toast('每相保留至少一个出口');U.snap();x.three.splice(+a,1);return redraw()}
 case 'branch':branch=+a;return render()
 case 'column':return addColumn(a)
 case 'startRx':x.independent=false;if(!x.cols.length){U.snap();x.rx=[reaction('主反应',100,[])];branch=0;redraw();return addColumn('in')}U.snap();x.rx=[reaction('主反应',100,x.cols.map(c=>c.product||selectedIn(x,c.sid)?1:0))];branch=0;
 let first=x.cols.find(c=>!c.product&&selectedIn(x,c.sid))||x.cols.find(c=>!c.product);x.basis=first?.id||'';x.base=first&&!first.noFeed?first.qty*wt(first):0;
 for(const c of x.cols)if(c!==first&&!c.product&&c.qty>0){c.actual=c.qty;c.feedAuthority='amount'};return redraw()
 case 'editRx':return rxForm(false)
 case 'addBranch':if(x.independent){U.snap();let r=reaction('副反应 '+x.rx.length,100,x.cols.map(c=>c.id===x.basis?1:0));r.X=100;r.Y='';r.key=x.cols.find(c=>c.id===x.basis)?.sid;x.rx.push(r);branch=x.rx.length-1;return redraw()}return rxForm(true)
 case 'deleteRx':return confirm13(x.rx.length===1?'关闭反应':'删除反应',x.rx.length===1?'关闭后仅保留原料、投料、分配及小计。':x.independent?'删除该独立反应，保留其他反应。':'删除此反应后，剩余比例补入第一条反应。',()=>{
  U.snap();const old=stats.get(u.id).flows,removed=x.rx.splice(branch,1)[0];if(x.rx.length){if(!x.independent)x.rx[0].S+=removed.S;else x.basis=x.cols.find(c=>c.sid===x.rx[0].key)?.id||''}else{x.independent=false;x.cols=x.cols.filter(c=>!c.product);for(let c of x.cols)c.qty=old[c.id].gross}branch=0;redraw()
 })
 case 'delCol':if(!x.cols[+a].product&&x.cols.filter(c=>!c.product).length<=1&&x.rx.length)return toast('反应至少保留一种反应物')
 return confirm13('删除物质列','从本工序所有反应中删除“'+sn(x.cols[+a].sid)+'”列？',()=>{U.snap();let gone=x.cols.splice(+a,1)[0];x.rx.forEach(r=>r.nu.splice(+a,1));if(x.basis===gone.id)x.basis=x.cols.find(c=>!c.product)?.id||'';redraw()})
 case 'balance':return autoBalance()
 case 'addPart':{
   let c=x.cols[+a],e=names().find(z=>z.id!==c.sid&&z.id!==c.carry&&!c.others?.some(q=>q.sid===z.id))
   if(!e)return loadPicker()
   U.snap();(c.others??=[]).push({sid:e.id,pct:0,lu:'pct',loss:0});return redraw()}
 case 'delPart':{let [i,j]=a.split('-');U.snap();x.cols[i].others.splice(+j,1);return redraw()}
 case 'restoreFeed':U.snap();x.cols[+a].actual='';x.cols[+a].overridePure=false;delete x.cols[+a].feedAuthority;return redraw()
 case 'mode':if(x.mode!==a){U.snap()
 if(a==='three'){x.savedLoss=u.loss;x.savedOv=u.lossOv;u.loss={s:0,l:0,g:0};u.lossOv={}}
 else{u.loss=x.savedLoss||{s:0,l:0,g:0};u.lossOv=x.savedOv||{}}
 x.mode=a;redraw()}return
 case 'addPost':if(!names().length)return loadPicker();U.snap();x.post.push({group:a||'',sid:Object.keys(T().postSource).find(k=>T().postSource[k]>0&&sp(k))||names()[0].id,rate:0,lu:'pct',id:uid('e')});return redraw()
 case 'delPost':U.snap();x.post.splice(+a,1);return redraw()
 }
}
function loadFiltered(){dialog('从物质库导入',filters()+`<div id="librarytable">${libraryTable()}</div>`,null,'','bigdlg')}
function targetInputs(uid0){const ids=new Set([uid0]),all=U.R.streams.filter(s=>s.dest.kind==='unit');let changed=true;while(changed){changed=false;for(const st of all)if(ids.has(P().units[st.dest.idx]?.id)&&!ids.has(st.uid)){ids.add(st.uid);changed=true;}}return P().units.filter(q=>ids.has(q.id)).flatMap(q=>{const x=q.mx,rows=[];for(const c of x.cols){if(c.product||c.noFeed)continue;const z=stats.get(q.id)?.flows[c.id];const path=c.id===x.basis&&x.rx.length?'base':z?.linked?c.actual===''?'': 'actual':'qty';if(path){const value=path==='base'?x.base:c[path];if(value>0)rows.push({uid:q.id,cid:c.id,path,value,label:q.name+' / '+(c.title||sn(c.sid))+(path==='base'?'（基准纯量）':'')});}}for(const c of x.supp||[])if(c.qty>0)rows.push({uid:q.id,cid:c.id,path:'supp',value:c.qty,label:q.name+' / '+c.title});return rows;});}
function writeTarget(p,q,v){const x=p.units.find(u=>u.id===q.uid).mx;if(q.path==='base')x.base=v;else if(q.path==='supp')x.supp.find(c=>c.id===q.cid).qty=v;else {const c=x.cols.find(c=>c.id===q.cid);c[q.path]=v;if(q.path==='actual')c.feedAuthority='amount';}}
function previewTarget(j){const u=V(),o=u.mx.three[j],goal=Number(o.goal),mass=sum(T().outs[j]||{}),candidates=targetInputs(u.id);if(!(goal>0&&mass>0)||!candidates.length)return toast('没有可反算的目标或关联投料');
 dialog('产品目标量试算',`<p>目标 ${fmt(goal)} ${amount()}，当前 ${fmt(mass)}。选择允许调整的原始数据。其他不变。</p>${candidates.map((q,i)=>`<label class="ck13"><input type="checkbox" name="q${i}" checked> ${h(q.label)}　${fmt(q.value)} → ${fmt(q.value*goal/mass)}</label>`).join('')}`,f=>{const chosen=candidates.filter((q,i)=>f['q'+i]);if(!chosen.length)return fail('请选择至少一项');const clone=copy(P()),factor=goal/mass;chosen.forEach(q=>writeTarget(clone,q,q.value*factor));let rr;const old=new Map(stats);try{rr=solve(clone)}catch(e){return fail('试算失败：'+e.message)}finally{stats.clear();old.forEach((v,k)=>stats.set(k,v));}const got=sum(rr.ev[u.id]?.outs[j]||{});if(rr.blocked)return fail('试算未通过校核：'+rr.problems.slice(0,2).map(e=>e.msg).join('；'));if(Math.abs(got-goal)>Math.max(1e-8,goal*1e-8))return fail('比例试算实际产量 '+fmt(got)+'，与目标差 '+fmt(got-goal)+'；存在非线性或固定投料，请手工调整，未写回。');setTimeout(()=>dialog('确认应用试算',`<p>重新核算后的产品量：${fmt(got)} ${amount()}，达到目标。</p>${chosen.map(q=>'<p>'+h(q.label)+'：'+fmt(q.value)+' → '+fmt(q.value*factor)+'</p>').join('')}`,()=>{U.snap();chosen.forEach(q=>writeTarget(P(),q,q.value*factor));redraw()},'应用'),0);},'重新计算验证');}
function knownReaction(){const u=V(),x=u.mx,b=x.cols.find(c=>c.id===x.basis),bi=x.cols.indexOf(b),r=T();if(!b||!x.rx.length)return toast('先完成反应矩阵');const pre=(r.pre[b.sid]||0)-(r.locked[b.sid]||0);if(!(pre>0))return toast('基准有效入釜量须大于0');dialog('已知反应后剩余量及生成量',`<p>共同基准：${h(sn(b.sid))}，有效入釜 ${fmt(pre)} ${amount()}。选择一种方式反算参数，再重新计算验证。</p><label>已知基准剩余量 ${amount()}<input type="number" step="any" min="0" max="${pre}" name="remain" placeholder="可空"></label><p>或填写每条反应中某一种生成物的实际生成量（必须逐反应分别填写）。</p>${x.rx.map((a,i)=>`<div class="line"><label>${h(a.name)}<select name="p${i}">${x.cols.map((c,j)=>c.product&&a.nu[j]>0?opt(j,sn(c.sid),null):'').join('')}</select></label><label>生成量<input name="g${i}" type="number" min="0" step="any"></label></div>`).join('')}`,f=>{if(f.remain!==''){if(x.rx.some((a,i)=>f['g'+i]!==''))return fail('剩余量和生成量任选一种');const remain=+f.remain;if(remain>pre||remain<0)return fail('剩余量超出范围');U.snap();x.X=(pre-remain)/pre*100;return redraw();}if(x.rx.some((a,i)=>f['g'+i]===''||f['p'+i]==null))return fail('请逐反应填写实际生成量');const amounts=x.rx.map((a,i)=>{const j=+f['p'+i];return +f['g'+i]*(a.nu[bi]*U.R.S[b.sid].M)/(a.nu[j]*U.R.S[x.cols[j].sid].M)}),total=sum(amounts);if(!Number.isFinite(total)||total>pre+1e-10||total<0)return fail('反算总消耗量超出基准库存或计量数据不完整');U.snap();x.X=100*total/pre;if(total>0){x.rx.forEach((a,i)=>a.S=100*amounts[i]/total);x.rx.at(-1).S=100-x.rx.slice(0,-1).reduce((a,b)=>a+b.S,0);}redraw();},'应用反算参数');}
function sourceGasForm(){const x=M(),r=T(),records=U.R.feedList.filter(f=>f.uid===V().id).map(f=>[f.id,f.name]),incoming=r.arrivals.map(a=>[a.key,U.R.streams.find(s=>s.key===a.key)?.name||a.key]),list=records.concat(incoming);if(!list.length)return toast('先设置物料来源');dialog('新增来源投料废气',`<label>原料或流股<select name="source">${list.map(([k,n])=>opt(k,n,null)).join('')}</select></label><label>逸散方式<select name="mode"><option value="component">指定组分量 × 系数</option><option value="gross">整股量 × 系数，扣指定物质</option><option value="whole">整股量 × 系数，按组成扣除</option></select></label><label>指定物质（整股同比时不使用）<select name="sid">${sopts().map(([k,n])=>opt(k,n,null)).join('')}</select></label><label>系数 %<input name="coef" type="number" min="0" max="100" step="any" required></label><p>与其他已填写的逸散系数分别扣除；不要重复填写同一个产污环节。</p>`,f=>{U.snap();(x.sourceGas??=[]).push({id:uid('e'),bf:f.source,sid:f.mode==='whole'?'*':f.sid,componentBasis:f.mode==='component',coef:+f.coef,cu:'pct'});redraw()},'保存');}
function traceDialog(){
 const u=V(),x=u.mx,r=T(),R=U.R,z=stats.get(u.id),N=v=>fmt(v||0),A=amount(),q=v=>N(v)+' '+h(A),label=sid=>h(sn(sid)),feeds=R.feedList.filter(f=>f.uid===u.id),outs=R.streams.filter(s=>s.uid===u.id),b=x.cols.find(c=>c.id===x.basis),bi=x.cols.indexOf(b);
 const heading=(n,t)=>'<h3 class="traceHead14">'+n+'　'+t+'</h3>', tab=(head,rs)=>wrap13(head,rs.join(''),'traceGrid14'), ct=(title,body,open=false)=>'<details class="traceDetail14"'+(open?' open':'')+'><summary>'+title+'</summary>'+body+'</details>';
 const compRows=(comp,base)=>Object.entries(comp||{}).filter(([k,v])=>v!==0).map(([sid,v])=>row([label(sid),N(v),base?N(v/base*100)+'%':'—'],'child13'));
 const inbound=r.arrivals.map(a=>{const st=R.streams.find(s=>s.key===a.key),m=sum(a.comp);return row([st?btn('traceDest',h(st.unitName),'','link',st.uid):'上游',h(st?.name||a.key),st?.unitIdx>=P().units.indexOf(u)?'循环回用':'上游转入',N(m)])}).concat(feeds.map(f=>row([btn('traceSource','本工序投料','','link',u.id),h(f.name),Object.keys(f.comp).length>1?'新投混合物':'新投纯物质',N(f.mass)])));
 const feedRows=[],calcRows=[];
 for(const [i,c] of x.cols.entries()){
   if(c.product||c.noFeed)continue;const f=z?.flows[c.id];if(!f)continue;
   const manual=f.linked&&c.actual!=='',basis=c===b&&x.rx.length,mode=basis?'基准投料':f.linked?(manual?(c.feedAuthority==='coefficient'?'系数核定':'手动核定'):'自动补投'):'直接手填';
   feedRows.push(row([h(c.title||sn(c.sid)),label(c.sid),mode,N(f.f*100)+'%',f.linked?N(c.excess):'—',f.linked?q(f.suggested):'—',manual?q(c.actual)+(c.overridePure?'（纯量）':'（整股）'):'—','<b>'+q(f.gross)+'</b>'],manual?'traceManual14':''));
   if(f.linked){
      const expr=x.rx.map(br=>'('+N(br.nu[i])+' × '+N(R.S[c.sid].M)+' ÷ ('+N(br.nu[bi])+' × '+N(R.S[b.sid].M)+')) × '+N(br.S)+'%').join(' + ');
      const group=h(c.title||sn(c.sid)),loss=rate(c.loss,c.lu);
      [
       ['加权理论质量比','反应矩阵 · 摩尔系数、摩尔质量、选择性',expr, N(f.ratio)],
       ['目标纯量','基准有效量 '+q(z.pure)+'；过量系数 '+N(c.excess),'基准有效量 × 加权质量比 × 过量系数',q(f.target)],
       ['自动建议整股','扣上游 '+q(f.upstream)+'、其他带入 '+q(f.other)+'；纯度 '+N(f.f*100)+'%；逸散 '+N(loss*100)+'%','MAX(0, 目标纯量 − 上游 − 其他带入) ÷ (1 − 逸散率) ÷ 纯度',q(f.suggested)],
       ['实际采用整股',manual?(c.feedAuthority==='coefficient'?'最后核定过量系数':'最后核定实际量'):'自动建议值',manual?(c.feedAuthority==='coefficient'?'按系数反算并同步实际量':c.overridePure?'手动纯量 ÷ 纯度':'直接采用手动整股量'):'自动建议量',q(f.gross)]
      ].forEach(a=>calcRows.push(row([group,...a])));
   }else if(basis)calcRows.push(row([h(c.title||sn(c.sid)),'基准整股','基准纯量 '+q(x.base)+'；纯度 '+N(f.f*100)+'%','基准纯量 ÷ 纯度',q(f.gross)]));
   else calcRows.push(row([h(c.title||sn(c.sid)),'实际新增','投料区直接手填','直接引用',q(f.gross)]));
 }
 const ids=Object.keys(R.S).filter(s=>[r.inlet,r.pre,r.con,r.gen,r.postSource,r.postGas,r.cur].some(o=>o?.[s]));
 const used=r.rlog.map(l=>h(l.name)+' 消耗'),made=r.rlog.map(l=>h(l.name)+' 生成');
 const ledger=ids.map(s=>row([label(s),N(r.inlet[s]),N(r.preGas[s]),N(r.pre[s]),...r.rlog.map(l=>N(l.used[s])),...r.rlog.map(l=>N(l.made[s])),N(r.postSource[s]),N(r.postGas[s]),N(r.loss[s]),N(r.cur[s])]));
 const logs=r.rlog.map(l=>{
   const br=x.rx.find(k=>k.id===l.rid),key=R.S[l.key],coef=l.R.find(k=>k.sid===l.key)?.nu;
   return row([h(l.name),label(l.key),q(l.nKeyIn*key.M),N(x.X)+'% × '+N(br?.S)+'%',N(coef)+' × '+N(key.M),'有效入釜量 × 总转化率 × 选择性 ÷ (基准摩尔系数 × 摩尔质量)',N(l.xi)]);
 });
 const stocks=[...r.arrivals.map(a=>({name:(R.streams.find(s=>s.key===a.key)?.name||a.key),comp:a.comp})),...feeds].map(f=>ct(h(f.name)+'　'+q(sum(f.comp)),tab(['组分','数量 ('+h(A)+')','质量占比'],compRows(f.comp,sum(f.comp)))));
 const routing=outs.map(s=>{let m=sum(s.comp),dest=s.dest.kind==='unit'?btn('traceSource','定位下游投料','','link',P().units[s.dest.idx].id):btn('traceResult','平衡结果','','link','mat');return row([h(s.name),h(outLabel(s)),N(m),dest])});
 let splitDetails=outs.filter(s=>sum(s.comp)>0).map(s=>ct(h(s.name)+' → '+h(outLabel(s))+'　'+q(sum(s.comp)),tab(['组分','数量 ('+h(A)+')','质量占比'],compRows(s.comp,sum(s.comp)))));
 const totals=row(['投入合计',q(r.inTot),'产出合计',q(r.outTot),'差值',q(r.inTot-r.outTot)],'total13');
 const errors=r.faults.length?'<p class="bad">'+h(r.faults.join('；'))+'</p>':'';
 const body='<div class="trace14"><p class="hint">当前工序 · 按来源 → 投料 → 反应 → 分配 → 去向追踪；数值随上一次重新计算同步。</p>'+errors+
 tab(['输入','数量','输出','数量','校核','输入−输出'],[totals])+
 heading('01','物料来源')+tab(['来源','物料 / 流股','分类','投料量 ('+h(A)+')'],inbound)+ct('展开各股投料组分',stocks.join(''))+
 heading('02','投料参数及实际取数')+tab(['物料','主组分','取数模式','纯度','过量系数','自动建议','手动核定','实际采用'],feedRows)+
 ct('展开投料计算链（来源 / 公式 / 结果）',tab(['物料','计算环节','引用数据','计算公式','结果'],calcRows),true)+
 '<div class="line">'+btn('traceSource','定位投料区（手动核定 / 恢复自动）','','ghost',u.id)+(b?btn('traceBasis','定位反应矩阵（过量系数）','','ghost',u.id):'')+btn('traceLib','物质基础数据','','ghost')+'</div>'+
 heading('03','反应与分配前扣除')+(logs.length?ct('各条反应计算依据',tab(['反应','共同基准','有效入釜量','转化率 × 选择性','基准 ν × M','反应进度公式','反应进度'],logs)):'')+
 tab(['组分','投入量','投料废气','入釜量',...used,...made,'反应后量','分配前扣除','其他损耗','待分配量'],ledger)+
 heading('04','流股去向及下游')+tab(['流股','去向','数量 ('+h(A)+')','定位'],routing)+ct('展开各股产出组分',splitDetails.join(''))+
 '<div class="line">'+btn('traceDest','定位本工序分配','','ghost',u.id)+btn('traceResult','装置物料平衡表','','ghost','mat')+'</div></div>';
 dialog('数据追踪 · '+u.name,body,null,'','bigdlg traceDlg14')
}
function update(t){
 let key=t.dataset.k,[k,i,prop]=key.split('.'),v=t.type==='number'?(t.value===''?'':Math.max(0,val(t.value))):t.type==='checkbox'?t.checked:t.value
 if(k==='target'){target=v;chosen.clear();return refreshLib()}
 const x=M();if(!x)return;let r=x.rx[branch]
 if(k==='pendingName'){const next=String(v).trim();if(!next||next.length>80){toast('请输入1—80字的待分配物料名称');return render()}if(next===pending146(V(),T()).name)return render();U.snap();x.pendingName=next;return commit()}
 if(k==='S')return editSelection(x,t.value);
 if(k==='c'&&prop==='sid'&&x.cols.some((c,j)=>j!==+i&&c.sid===v)){t.value=x.cols[i].sid;return toast('该物质已经在矩阵中')}
 U.snap()
 switch(k){
 case 'tick':(x.checks??={})[i]=v;save();return
 case 'participate':{
  const sid=prop,key=i+'|'+sid
  const col=x.cols.find(c=>c.id===i&&c.sid===sid)
  if(col&&stats.get(V().id).flows[i]?.linked&&!v)col.qty=stats.get(V().id).flows[i].gross
  ;(x.exclude??={})[key]=!v
  if(v&&!isStep160(V())&&!U.R.S[sid]?.virtual)addContact(x,sid)
  break}
 case 'perX':r.X=cut(v);if(r.Y!=='')r.Y=Math.min(r.Y,r.X);break
 case 'perY':r.Y=v===''?'':cut(v,0,r.X);break
 case 'preName':case 'postName':if(!canName(x[k],v))return render();x[k]=v.trim();break
 case 'group':{const g=x.groups[i];if(prop==='name'&&!canName(g.name,v))return render();g[prop]=v;break}
 case 'orig':{const e=x.originalGas[i];if(prop==='cu')e.coef*=v==='pct'?.1:10;e[prop]=prop==='coef'?cut(v,0,e.cu==='pct'?100:1000):v;break}
 case 'sourceGas':x.sourceGas[i][prop]=cut(v);break
 case 'arrival':{const [id,sid]=i.split('|');(x.arrivalGas??={})[id]??={};x.arrivalGas[id][sid]=cut(v);break}
 case 'supp':x.supp[i][prop]=v;break
 case 'phaseWeight':{(x.phaseWeights??={})[i]??={};x.phaseWeights[i][prop]=Math.max(0,val(v));break}
 case 'wt':{let a=x.nativesplit[i]??=Object.fromEntries(x.native.map((o,j)=>[o.id,T().eff[i]?.[j]||0]));a[x.native[prop].id]=val(v);break}
 case 'accept':{const o=x.native[i],values=new Set(o.accept||['g','s','l']);if(v)values.add(prop);else values.delete(prop);o.accept=Array.from(values);x.nativesplit={};break}
 case 'ovLoss':V().lossOv[i]=v===''?'':cut(v);break
 case 'loss14':V().loss[i]=cut(v);break
 case 'lossDest14':V().lossDest=v;break


 case 'base':x.base=val(v);break
 case 'X':x.X=cut(v);break
 
 case 'basis':{if(x.independent){r.key=x.cols.find(c=>c.id===v).sid;break}if(x.rx.some(b=>!b.nu[x.cols.findIndex(c=>c.id===v)]&&b.S>0)){toast('基准必须参与所有有选择性的反应。请先调整副反应的系数或选择性。');return render()}x.basis=v;if(x.cols.find(c=>c.id===v)?.noFeed)x.base=0;break}
 case 'nu':r.nu[i]=val(v);break
 case 's':{const s=sp(x.cols[i].sid);if(prop==='M'&&v!==''&&!(v>0)){toast('摩尔质量须为正数');return render()}s[prop]=prop==='M'&&v===''?mDefault(s):v;break}
 case 'component':{
   const c=x.cols[i],e=c.others?.[prop],op=key.split('.')[3],prev=e?e.lu:(c.carryLu||'pct')
   if(op==='pct')e.pct=cut(v,0,e.pct+restPct(c))
   if(op==='sid'&&v)e.sid=v
   if(op==='loss'){const n=cut(v,0,prev==='kgt'?1000:100);if(e)e.loss=n;else c.carryLoss=n}
   if(op==='lu'){const k=v==='kgt'?10:.1;if(e){e.lu=v;e.loss*=k}else{c.carryLu=v;c.carryLoss=(c.carryLoss||0)*k}}
   break}
 case 'c':{
   let c=x.cols[i]
   if(prop==='mix'){c.mix=v==='1';if(c.mix){if(!c.carry)c.carry=(names().find(q=>q.id!==c.sid&&U.R.S[q.id].isWater)||names().find(q=>q.id!==c.sid))?.id||'';c.purity= c.purity===100?99:c.purity}else{c.carry='';c.purity=100;c.others=[];c.carryLoss=0}}
   else if(prop==='pureInput'||prop==='actual'){c.overridePure=prop==='pureInput'&&v!=='';c.actual=v;c.feedAuthority='amount'}
   else if(prop==='purity')c.purity=cut(v,.000001,c.purity+restPct(c))
   else if(prop==='excess'){if(v===''||!Number.isFinite(+t.value)||+t.value<0){toast('请输入非负过量系数');return render()}const f=stats.get(V().id).flows[c.id],den=f.ratio*stats.get(V().id).pure;if(den>0&&+v*den+1e-9<f.upstream+f.other){toast('不能低于既有带入量，最小系数 '+exact((f.upstream+f.other)/den));return render()}c.excess=+v;c.feedAuthority='coefficient'}
   else if(prop==='loss')c.loss=cut(v,0,c.lu==='kgt'?999.999:99.9999)
   else if(prop==='lu'){c.loss=v==='pct'?c.loss/10:c.loss*10;c.lu=v}
   else if(prop==='sid'){if(c.carry===v||c.others?.some(e=>e.sid===v)){toast('该物质已作为混合物其他组分');break}if(x.independent)for(const br of x.rx)if(br.key===c.sid)br.key=v;c.title='';c.sid=v}
   else if(prop==='carry'&&!v){toast('请保留余量组分')}
   else{c[prop]=v;if(prop==='qty'&&isStep160(V()))(x.step.raw??={})[c.id]=v}break}
 case 'p':{let e=x.post[i];if(prop==='lu')e.rate=v==='pct'?e.rate/10:e.rate*10
 e[prop]=prop==='rate'?cut(v,0,e.lu==='kgt'?1000:100):v;break}
 case 'a':{let a=x.alloc[i]??=[0,0];a[prop]=cut(v,0,100-a[1-prop]);if(a[prop]!==+v)toast('已按剩余可分配比例限制到 '+a[prop]+'%');break}
 case 'o':{const o=uOutlet(x,i);if(prop==='name'&&!canName(o.name,v))return render()
   if(prop==='dest'&&o.routes?.some(q=>v==='unit:'+q.uid||v==='next'&&q.uid===P().units[P().units.indexOf(V())+1]?.id)){toast('该工序已经分流，请先取消重复分流');return render()}
   if(prop==='dest')delete o.linkOrigin;o[prop]=v;break}
 default:x[k]=v
 }
 redraw()
}
document.addEventListener('input',e=>{if(e.target.id==='find13'){search=e.target.value;page=1;refreshLib()}})
document.addEventListener('toggle',e=>{const k=e.target.dataset?.sec;if(k&&e.target.isConnected){if(e.target.open)openSet.add(k);else openSet.delete(k)}},true)
document.addEventListener('click',e=>{
 let b=e.target.closest('[data-do]');if(b&&!b.disabled){act(b.dataset.do,b.dataset.a);return}
 let tr=e.target.closest('[data-row]');if(tr&&!e.target.closest('input,button'))tr.querySelector('input')?.click()
})
document.addEventListener('change',e=>{
 let t=e.target
 if(t.dataset.r160)return change160(t)
 if(t.dataset.lb){localExpand146.set(t.dataset.lb,!!t.checked);return render()}
 if(t.dataset.mt)return multiEdit(t)
 if(t.dataset.k)return update(t)
 if(t.dataset.pick){t.checked?chosen.add(t.dataset.pick):chosen.delete(t.dataset.pick);return refreshLib()}
 if(t.id==='checkpg'){$$('[data-pick]',pick?pop:document).forEach(c=>{if(!c.disabled)t.checked?chosen.add(c.dataset.pick):chosen.delete(c.dataset.pick)});refreshLib()}
})
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[data-k],input[data-p]')){e.preventDefault();e.target.blur()}if(e.key==='Escape'&&drawer){drawer=false;render()}})
