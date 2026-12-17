const icons={
logo:'M5 7l7-4 7 4v10l-7 4-7-4Z M5 7l7 4 7-4m-7 4v10M9 5l7 4M8 12v3l2 1',
bank:'M3 5c0-4 18-4 18 0s-18 4-18 0v14c0 4 18 4 18 0V5M3 12c0 4 18 4 18 0',
plant:'M3 21V5h4v9l6-4v4l7-4v11ZM7 18h1m4 0h1m4 0h1',
flask:'M9 3h6M10 3v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M8 14q3-2 5 0t4 0',
edit:'M14 6l4 4M4 20l5-1L21 7l-4-4L5 15z',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',plus:'M12 4v16M4 12h16',search:'M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',upload:'M4 15v5h16v-5M12 16V3m-5 5 5-5 5 5',down:'M4 15v5h16v-5M12 3v13m-5-5 5 5 5-5',
gear:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h5m4 0h9M8 4h4v4H8zM14 10h4v4h-4zM8 16h4v4H8z',
box:'M4 7l8-4 8 4v10l-8 4-8-4ZM4 7l8 4 8-4m-8 4v10',
l:'M12 3Q5 12 5 15a7 7 0 0 0 14 0q0-3-7-12ZM8 15q0 2 2 3',g:'M3 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h10a3 3 0 1 1-3 3',
network:'M4 3h6v6H4zM14 15h6v6h-6zM7 9v9h7M10 6h7v5',chart:'M4 3v18h17M8 17v-6m5 6V5m5 12V8',moon:'M21 14a9 9 0 0 1-11-11A9 9 0 1 0 21 14Z',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
menu:'M3 5h18M3 12h18M3 19h18',check:'M4 12l5 5 11-11',close:'M6 6l12 12M6 18L18 6',file:'M5 3h10l4 4v14H5ZM14 3v5h5M9 12h6m-6 4h4',reset:'M4 5v6h6M4 11a8 8 0 1 1 2 7',back:'M15 6l-6 6 6 6',next:'M9 6l6 6-6 6',help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 5 2q-2 1-2 3m0 3h.01',copy:'M9 8h12v13H9zM16 8V3H3v13h6',dots:'M5 12h.1m6.9 0h.1m6.9 0h.1'}
const ico=(n,size=17)=>`<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${n==='dots'?3.5:1.75}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[n]||icons.box}"/></svg>`
const btn=(doit,label,i='',cl='ghost',a='',attr='')=>`<button type="button" class="${cl}" data-do="${doit}" data-a="${h(a)}" ${attr}>${i?ico(i):''}${label}</button>`
const mini=(task,title,i,a='',cx='')=>btn(task,'',i,'iconbtn '+cx,a,`title="${title}" aria-label="${title}"`)
const field=(path,v,lab,num=true,attr='')=>`<input data-k="${h(path)}" aria-label="${h(lab)}" title="${h(lab)}" value="${h(v)}" ${num?'inputmode="decimal" type="number" step="any" min="0"':'type="text"'} ${attr}>`
const sel=(path,v,opts,lab,ext='')=>`<select data-k="${h(path)}" aria-label="${h(lab)}" title="${h(lab)}" ${ext}>${opts.map(([k,n])=>opt(k,n,v)).join('')}</select>`
const note=(txt,ok=true)=>`<span class="mark ${ok?'yes':'no'}">${ok?ico('check',15):'!'}${txt}</span>`
const tag=(p)=>`<span class="phase ${p}">${ico(p,14)}${E.PHASE_LABEL[p]}相</span>`
const devices=()=>W.ds.map(d=>[d.id,d.name]),sopts=()=>names().map(s=>[s.id,s.name||'未命名'])

// Sidebar presentation only: branches open on demand and do not change the selected data/page.
const navMods=[['0','反应矩阵'],['1','投料'],['2','反应'],['3','分配'],['4','工序小计']];
const navResults=[['overview','总览与折算'],['mat','物料平衡'],['p4','分工序平衡'],['water','水平衡'],['element','元素平衡']];
const navKey=(d,kind,item='')=>d.id+':'+kind+(item?':'+item:'');
const navIsOpen=k=>treeOpen.has(k);
const navToggle=(k,label,cls='')=>btn('tree',navIsOpen(k)?'▾':'▸','','navToggle '+cls,k,'aria-expanded="'+navIsOpen(k)+'" aria-label="'+h((navIsOpen(k)?'折叠':'展开')+label)+'" title="'+h((navIsOpen(k)?'折叠':'展开')+label)+'"');
const navLeaf=(label,a,level,active=false)=>btn('navTo',h(label),'','navLeaf navL'+level+(active?' navSelected':''),a,active?'aria-current="page"':'');
function navBranch(k,label,cls=''){
 return btn('tree','<span class="navCaret">'+(navIsOpen(k)?'▾':'▸')+'</span><span class="navText">'+h(label)+'</span>','','navBranch '+cls,k,'aria-expanded="'+navIsOpen(k)+'"');
}
function treeDevice(d){
 const is=d.id===W.active&&!lib,kind=(d.example||d.id===W.sample)?'sample':'production',dk=navKey(d,'device'),uk=navKey(d,'units'),rk=navKey(d,'results');
 return `<div class="navDev navDev-${kind}">
 <div class="deviceLink navL2 ${is?'navCurrent':''}">${navToggle(dk,d.name)}${btn('device',h(d.name),'','navDeviceName',d.id,is?'aria-current="true"':'')}${mini('copyDevice','创建装置副本','copy',d.id)}${mini('manage','管理装置','dots',d.id)}</div>
 ${navIsOpen(dk)?`<div class="navNest navNest3">
 ${navLeaf('本装置化学物质',d.id+'|subs',3,is&&UI.tab==='subs')}
 ${navBranch(uk,'生产单元','navL3')}
 ${navIsOpen(uk)?`<div class="navNest navNest4">${d.units.map((u,i)=>{
  const ukey=navKey(d,'unit',u.id),act=is&&UI.tab==='proc'&&UI.unit===u.id;
  return `<div class="navUnit"><div class="navUnitRow navL4 ${act?'navSelected':''}">${navToggle(ukey,u.name)}${btn('navTo',String(i+1).padStart(2,'0')+' '+h(u.name),'','navUnitName',d.id+'|unit|'+u.id,act?'aria-current="page"':'')}</div>
  ${navIsOpen(ukey)?`<div class="navNest navNest5">${navMods.filter(([n])=>visiblePanel(u,+n)).map(([n,l])=>navLeaf(l,d.id+'|module|'+u.id+'|'+n,5,act&&panel===+n)).join('')}</div>`:''}</div>`
 }).join('')}${btn('navTo','＋ 新增工序','','navAddUnit',d.id+'|newUnit')}</div>`:''}
 ${navBranch(rk,'平衡结果','navL3')}
 ${navIsOpen(rk)?`<div class="navNest navNest4">${navResults.map(([k,l])=>navLeaf(l,d.id+'|result|'+k,4,is&&UI.tab==='res'&&UI.rtab===k)).join('')}</div>`:''}
 </div>`:''}</div>`;
}
function navGroup(kind,label,items){
 const key='group:'+kind;
 return `<section class="navGroup navGroup-${kind}"><div class="navGroupHead">${navBranch(key,label,'navL1')}${kind==='production'?mini('newDevice','添加装置','plus'):''}</div>${navIsOpen(key)?`<div class="navGroupChildren">${items.map(treeDevice).join('')}</div>`:''}</section>`;
}
function visiblePanel(u,i){return i===4||enabled(u,i+1)}
function frame(main){
 const d=D(),libHead=`<div class="navtop"><div class="marklogo">${ico('logo',29)}</div><div><strong>物料平衡</strong><small>环评编制　V1.6.8</small></div></div>`
 return `<div class="app13 ${drawer?'shown':''}">
 ${drawer?'<button class="veil" data-do="drawer" aria-label="关闭导航"></button>':''}
 <aside id="rail">${libHead}
 <div class="company">${ico('plant',18)}<button data-do="company" title="修改企业名称">${h(W.company)}</button>${mini('company','修改企业名称','edit')}</div>
 ${btn('library','化学品物质库','bank','navbtn '+(lib?'active':''))}
 <div class="navscroll">${navGroup('sample','示例装置',W.ds.filter(d=>d.example||d.id===W.sample))}${navGroup('production','生产装置',W.ds.filter(d=>!d.example&&d.id!==W.sample))}</div>
 ${btn('newDevice','新增装置','plus','addDev')}
 <div class="railbottom">${btn('guide','计算口径','help','navbtn')}<div>${ico('check',15)} ${storageOK?'数据保存在本机':'存储不可用，请导出备份'}</div></div></aside>
 <div class="work"><header class="top13"><div class="line crumb">${mini('drawer','展开导航','menu','','mobile')}<span>${h(W.company)}</span>${ico('next',15)}<b>${lib?'物质库':h(d?.name)}</b><small>V1.6.8</small></div>
 <div class="line topAct">${btn('undoGlobal161','撤销','reset','ghost','',undo161History.length?'':'disabled')}${mini('theme','切换深色或浅色',W.theme==='dark'?'sun':'moon')}${btn('backupMenu','企业数据','file','ghost')}${!lib&&(d.example||d.id===W.sample)?btn('shareSample','分享示例','down','ghost')+btn('restoreSample','恢复示例','reset','ghost'):''}${`<button class="btn ghost" data-act="exportEia162">${ico('down')}导出环评专用表</button>`}${!lib?`<button class="btn primary" data-act="exportXlsx" ${U.R?.blocked?`disabled title="请先核平各工序"`:""}>${ico('down')}导出 Excel</button>`:''}</div>
 </header><div class="content">
 ${lib?'':`<div class="tabs13"><nav class="devTabs">${[['subs','装置物质','flask'],['proc','工艺与反应','network'],['res','平衡结果','chart']].map(([k,label,i])=>btn('tab',label,i,UI.tab===k?'selected':'',k)).join('')}</nav><div class="line settings">${btn('basis',`${U.batches()} 批/年　·　${amount()}`,'gear','subtle')}</div></div>`}
 ${lib?'':`<div id="alerts">${U.alertsHtml()}</div>`}
 ${main}</div></div></div>`
}
function visible(){
 let q=search.trim().toLowerCase().replace(/[\s]/g,'')
 return W.pool.filter(s=>(!filter||s.phase===filter)&&(!q||(s.name+' '+s.comp).replace(/\s/g,'').toLowerCase().includes(q)))
}
function libraryTable(){
 const list=visible(),count=list.length,limit=Math.max(1,Math.ceil(count/pageSize)),dev=W.ds.find(d=>d.id===target)
 page=cut(page,1,limit);const win=list.slice((page-1)*pageSize,page*pageSize),includes=s=>dev?.substances.some(z=>z.id===s.id||z.name===s.name),able=win.filter(s=>!includes(s))
 return `<div class="libtip"><div class="line"><span>已选 <b>${chosen.size}</b> 项</span>${chosen.size?btn('clear','清空','','link'):''}</div>
 <div class="line"><label>导入至</label>${sel('target',target,devices(),'目标装置')}${btn('send','导入所选','down','btn primary','',(!chosen.size||!dev)?'disabled':'')}</div></div>
 <div class="scroll"><table class="ltable"><thead><tr><th><input type="checkbox" id="checkpg" aria-label="选择本页可用物质" ${able.length&&able.every(s=>chosen.has(s.id))?'checked':''} ${able.length?'':'disabled'}></th><th>物质名称</th><th>化学式 / 组成</th><th class="num">摩尔质量 <small>g/mol</small></th><th>相态</th>${pick?'':'<th class="num">沸点 ℃</th><th>倾向相</th><th>水平衡</th><th>操作</th>'}</tr></thead><tbody>
 ${win.map((s,i)=>{let z=E.resolveSubstance(s),old=includes(s)
 return `<tr class="${chosen.has(s.id)?'checked':''}" data-row="${s.id}"><td><input type="checkbox" data-pick="${s.id}" aria-label="选择${h(s.name)}" ${chosen.has(s.id)?'checked':''} ${old?'disabled':''}></td><td><b>${h(s.name)}</b>${old?'<small class="added">已导入</small>':''}</td><td class="chem">${s.comp?(z.mode==='formula'?fn(s.comp):h(s.comp)):'—'}${s.elementFractions?'<small> · '+h(s.elementFractions)+'</small>':''}</td><td class="num">${z.M?z.M.toFixed(3):'—'}</td><td>${tag(s.phase)}</td>${pick?'':`<td class="num">${h(s.bp===''?'—':s.bp)}</td><td>${({aq:'水相',org:'有机相'})[s.layer]||'<span class="muted">自动</span>'}</td><td>${s.isWater?note('计入'):'—'}</td><td>${mini('editChem','编辑物质','edit',s.id)}${mini('deleteChem','移出物质库','trash',s.id,'discard')}</td>`}</tr>`}).join('')||'<tr><td colspan="9" class="empty">没有匹配的物质</td></tr>'}</tbody></table></div>
 <div class="paging"><span>共 ${count} 种 · 第 ${page} / ${limit} 页</span><div class="line">${btn('prev','上一页','','ghost','',page<=1?'disabled':'')}${btn('next','下一页','','ghost','',page>=limit?'disabled':'')}</div></div>`
}
function filters(){return `<div class="toolbar"><label class="find">${ico('search',19)}<input type="search" id="find13" placeholder="搜索物质名称或化学式" aria-label="搜索物质名称或化学式" value="${h(search)}"></label><div class="phasefilters">${[['','全部'],['l','液相'],['s','固相'],['g','气相']].map(([k,n])=>btn('filter',n+' <small>'+W.pool.filter(s=>!k||s.phase===k).length+'</small>','',k===filter?'active':'',k)).join('')}</div></div>`}
function library(){
 return `<div class="pgtitle"><div><h1>常用物质库</h1><p>在此统一维护物质信息，勾选后导入指定装置。</p></div><div class="line">${W.ds.some(d=>d.id===W.sample)?btn('sample','示例工序','flask','btn'):''}${btn('import','导入表格','upload')}${btn('atom151','统一原子量核查','','ghost','library')}${btn('newChem','新增物质','plus','btn primary')}</div></div>
 <section class="paper">${filters()}<div id="librarytable">${libraryTable()}</div></section><div class="footline">化学式可自动计算摩尔质量。示例物性仅供试用，空值需按项目资料补充。</div>`
}
function body(view){
 if(lib)return library()
 if(UI.tab==='subs')return '<div class="substances">'+U.viewSubs().replace('物质清单','装置物质清单 · '+names().length+' 种').replace('<button class="ghost" data-act="addSub">',btn('atom151','统一原子量核查','','ghost','device')+'<button class="ghost" data-act="addSub">')+'</div>'
 if(UI.tab==='res'&&U.R.blocked)return problemPanel()
 if(UI.tab==='res')return `${wholeLedger()}<div id="status" class="resstatus">${U.statusHtml()}</div>${view()}`
 return process()
}
function after(){
 if(typeof document.addEventListener==='function')for(const el of $$('.same14'))el.onscroll=()=>{for(const cell of $$('.same14'))if(cell!==el&&cell.scrollLeft!==el.scrollLeft)cell.scrollLeft=el.scrollLeft}
 for(let d of $$('details[data-sec]'))d.open=openSet.has(d.dataset.sec)}
const valbox=(label,s,cl='')=>`<div class="value13 ${cl}"><span>${label}</span><b>${s}</b></div>`
const fold=(key,title,body)=>`<details data-sec="${key}"><summary>${title}</summary><div class="detailinner">${body}</div></details>`
function process(){
 const u=V();if(!u)return `<section class="paper empty13"><h2>创建第一道工序</h2>${btn('pick','从物质库导入','bank')}${btn('newUnit','新增工序','plus','btn primary')}</section>`;
 const x=u.mx,r=T(),z=stats.get(u.id), choices=[[0,'反应矩阵'],[1,'投料'],[2,'反应'],[3,'分配'],[4,'工序小计']].filter(([i])=>visiblePanel(u,i));if(!choices.some(([i])=>i===panel))panel=choices[0]?.[0]??4;
 const pages=[()=>modeBar160(u)+(isStep160(u)?stepMatrix160(u,x,r):matrix(u,x,z)),()=>combinedPage160(u,x,z,r),()=>area(2,'反应','消耗为正值',isStep160(u)?stepReaction160(u,x,r):reactUI(u,x,z,r)),()=>combinedPage160(u,x,z,r),()=>area(4,'工序小计','左投入右产出',r.faults.length?boxErr(r.faults):subtotal(u,x,r))];
 return `<div class="phead13"><div class="line"><h1>${h(u.name)}</h1><span class="devtype">${h(E.UNIT_TYPES[u.type]?.label||u.type||'')}</span>${mini('editUnit','工序设置','gear')}${btn('trace14','数据追踪','network','ghost')}</div></div><div class="tabs14">${choices.map(([i,t])=>btn('jump',t,'',panel===i?'btn primary':'ghost',i)).join('')}</div>${x.migrationIssues?.length?'<div class="error14">'+h(x.migrationIssues.join('；'))+btn('ackMigration','已核对迁移参数','','ghost')+'</div>':''}${pages[panel]()}`;
}
function area(i,name,tip,detail){return `<section id="area${i}" class="paper stage"><div class="sectionhead"><h2><span class="step">${i}</span>${name}</h2><span class="muted">${tip}</span></div><div class="inside">${detail}</div></section>`}
const fixedRows=['技术项目','参与反应物质','反应比例','过量系数','纯组分投料量','']
const checkedRow=(x,key)=>x.checks?.[key]??!fixedRows.includes(key)
function colGroup(cols){return '<colgroup><col style="width:174px">'+cols.map((c,i)=>(c.product&&!cols[i-1]?.product?'<col style="width:24px">':'')+'<col>').join('')+'<col style="width:145px"></colgroup>'}
const widthMx=C=>Math.max(648,343+C.length*116)
function mxHead(C,head='技术项目',foot='校核 / 说明',edit=true,inactive=()=>false){
 return colGroup(C)+'<thead><tr><th class="label13">'+head+'</th>'+C.map((c,i)=>(c.product&&!C[i-1]?.product?'<th class="divide">→</th>':'')+`<th class="${inactive(i)?'nuZero':c.product?'prod':'reac'}"${inactive(i)?' title="当前反应摩尔系数为0，不参与此反应"':''}>${ABC(i)} · ${edit?c.product?'生成':c.noFeed?'带入':'投入':h(sn(c.sid))}${edit?(i>0&&C[i-1].product===c.product?mini('r160MoveCol','左移','back',i+'|-1'):'')+(i<C.length-1&&C[i+1].product===c.product?mini('r160MoveCol','右移','next',i+'|1'):'')+mini('delCol','删除此物质列','close',i):''}</th>`).join('')+'<th class="verify">'+foot+'</th></tr></thead>'
}
function sameRow(C,lab,fn,hint,attr='',inactive=()=>false){
 return '<tr '+attr+'><th>'+lab+'</th>'+C.map((c,i)=>(c.product&&!C[i-1]?.product?'<td class="divide"></td>':'')+'<td class="'+(inactive(i)?'nuZero':c.product?'prod':'reac')+'">'+fn(c,i)+'</td>').join('')+'<td class="verify">'+hint+'</td></tr>'
}
function tick(x,k){return `<label class="tick"><input type="checkbox" data-k="tick.${h(k)}" aria-label="勾选隐藏 ${h(k)}" ${checkedRow(x,k)?'checked':''}>${k}</label>`}
function mxTable(C,body,head,tail,editable=false,cls='',inactive=()=>false){return `<div class="matrixwrap scroll same14 ${cls}"><table class="mx" style="min-width:${widthMx(C)}px">${mxHead(C,head,tail,editable,inactive)}<tbody>${body}</tbody></table></div>`}
function matrix(u,x,z){
 branch=Math.min(branch,Math.max(0,x.rx.length-1))
 const draft=selectionDraft(x),C=x.cols,r=x.rx[branch],base=independentBase(x,r),b=C.indexOf(base),a=z.validation[branch],ind=x.independent
 const noReaction=j=>!!r&&r.nu[j]!==''&&r.nu[j]!=null&&Number(r.nu[j])===0;
 const hide=k=>x.hiddenRows?.includes(k),table=(k,cell,hint)=>hide(k)?'':sameRow(C,tick(x,k),cell,hint,'',noReaction)
 const mm=j=>U.R.S[C[j].sid]?.M||0,den=r&&b>=0?r.nu[b]*mm(b):0
 const eq=prod=>C.map((c,j)=>({c,j})).sort((a,b)=>r.order?r.order.indexOf(a.c.sid)-r.order.indexOf(b.c.sid):0).map(({c,j})=>c.product===prod&&r.nu[j]?`<span>${r.nu[j]===1?'':ratio4(r.nu[j])}${sp(c.sid)?.comp&&U.R.S[c.sid]?.mode==='formula'?fn(sp(c.sid).comp):h(sn(c.sid))}</span>`:'').filter(Boolean).join('<i>+</i>')||'…'
 const delta=a?a.rawDiff:0,log=T().rlog.find(l=>l.rid===r?.id)
 let details='',bars=''
 if(r){
  const valid=a.known&&a.valid&&!a.bad.length
  const massOK=a.valid&&a.rule.allowed
  const rhs=massRuleText(a.rule)?'<br>'+massRuleText(a.rule):''
  bars=`<div class="reactionbar"><div class="rxns">${x.rx.map((v,j)=>btn('branch',`<strong>${j?'副反应 '+j:'主反应'}</strong>${v.name===(j?'副反应 '+j:'主反应')?'':h(v.name)}<b>${ind?'X '+fmt(v.X,2):fmt(draft?draft.values[j]:v.S,4)}%</b>`,'',j===branch?'on':'',j)).join('')}${btn('addBranch','副反应','plus','link')}</div>
  <div class="line conv">${ind?`<label>本反应转化率 ${field('perX',r.X,'本反应转化率')} %</label><label>收率 ${field('perY',r.Y,'本反应收率',true,'placeholder="同转化率"')} %</label>`:`<label>总转化率 ${field('X',x.X,'总转化率')} %</label><label>本反应选择性 ${field('S',draft?draft.values[branch]:r.S,'本反应选择性',true,branch===x.rx.length-1?'readonly title="末项自动补足"':'')} %</label>`}${mini('editRx','反应设置','edit')}${mini('r160CopyRx','复制当前反应','copy')}${mini('deleteRx','删除当前反应','trash')}</div></div>${draft?'<div class="error14">选择性编辑中：前项合计 '+exact(100-draft.values.at(-1))+'%，末项余数 '+exact(draft.values.at(-1))+'%。请继续调整前项至合计不超过 100%；未提交，其他计算保留上次有效数据。 '+btn('cancelSelection','取消本次编辑','','ghost')+'</div>':''}
  <div class="formula13"><div class="equation">${eq(false)}<i>⟶</i>${eq(true)}</div><div class="line">${a.known?note(valid?'元素已配平':'请检查配平',valid):'<small>按已填组成校核质量</small>'}${btn('balance','自动配平','','link')}</div></div>
  <div class="math14 ${massOK?'ok14':'error14'}">反应物质量合计 ${molFmt(a.mass[0])} g/mol − 生成物质量合计 ${molFmt(a.mass[1])} g/mol = ${molFmt(delta)} g/mol，<b>${!a.valid?'反应式未完成':a.rule.corrected?'原始有差':massStatus(a.rule)}</b>${rhs}</div>`
 }
 if(C.length){
  const optM=(c,j)=>`<span class="massedit">${field('s.'+j+'.M',mm(j)?(Number(mm(j).toFixed(3))===mm(j)?fmtM(mm(j)):String(mm(j))):'','摩尔质量 '+ABC(j))}${mini('defaultM','恢复默认摩尔质量','reset',j)}</span>`
  const first=table('物料名称',(c,j)=>c.noFeed?h(sn(c.sid)):field('c.'+j+'.title',c.title||sn(c.sid),'物料名称 '+ABC(j),false),'原料或物料名称')+
  table('参与反应物质',(c,j)=>sel('c.'+j+'.sid',c.sid,sopts(),'组分 '+ABC(j)),btn('pick','从库选料','bank','link'))+
  table('原料形态',(c,j)=>c.product?'生成物':c.noFeed?'上游 / 伴随':sel('c.'+j+'.mix',c.mix?1:0,[[0,'纯物质'],[1,'混合物']],'原料形态 '+ABC(j)),'混合物在投料区拆分')+
  table('化学式',(c,j)=>field('s.'+j+'.comp',sp(c.sid)?.comp||'','化学式 '+ABC(j),false),'可填元素质量占比')+
  table('摩尔质量',(c,j)=>optM(c,j),'g/mol · ↺ 恢复默认')
  const rest=r?table('摩尔系数 ν',(c,j)=>field('nu.'+j,r.nu[j],'摩尔系数 '+ABC(j)),'0 表示不参与（黑白列）')+
   table('计量质量 ν × M',(c,j)=>fmt(mm(j)*r.nu[j],5),'g/mol · 分侧合计')+
   table('反应比例',(c,j)=>den?ratio4(r.nu[j]*mm(j)/den):'—','质量比 · 基准为 1')+
   table('定量基准',(c,j)=>c.product?'—':`<label class="basisRadio"><input type="radio" name="basis" data-k="basis" value="${c.id}" ${b===j?'checked':''}>${b===j?'已选基准':'选择'}</label>`,ind?'各反应独立基准':'主副反应共用')+
   table('过量系数',(c,j)=>c.product||c.noFeed||ind||b===j?'—':field('c.'+j+'.excess',c.excess,'过量系数 '+ABC(j)),'1 为计量配比'):''
  const pure=table('纯组分投料量',(c,j)=>{
   if(c.product)return '—'
   const f=z.flows[c.id]
   if(c.noFeed)return '仅带入'
   if(!r||ind)return fmt(f.gross*f.f)
   if(j===b)return field('base',x.base,'基准纯组分投料量')
   return f.linked?field('c.'+j+'.pureInput',c.overridePure?c.actual:'','纯组分核定投料量 '+ABC(j),true,'placeholder="'+fmt(f.gross*f.f)+'"'):fmt(f.gross*f.f)
  },amount()+' · 扣逸散前')
  details=`<div class="line collapse14">${btn('collapse','一键隐藏','','ghost')}${btn('expand','恢复显示','','link')}<small>${x.hiddenRows?.length?'已隐藏 '+x.hiddenRows.length+' 行':'勾选需要隐藏的行'} · 计算和导出不变</small></div>`+mxTable(C,first+rest+pure,hide('技术项目')?'':tick(x,'技术项目'),'校核 / 说明',true,'',noReaction)
  if(r)details+=`<div class="basisline"><b>${h(sn(base?.sid))}</b>　可反应入釜量 ${fmt((T().pre[base?.sid]||0)-(T().locked[base?.sid]||0))} ${amount()}<span>${ind?'按原例各反应独立计量':'按基准量自动配料'} · ${btn('jump','查看投料','','link',1)}</span></div>`
 }
 return `<section id="area0" class="paper matbox"><div class="sectionhead"><h2>基础数据区</h2><span class="muted">${r?'反应物 / 生成物 / 主副反应':'仅投料与分离'}</span><div class="line right">${btn('column',r?'添加反应物':'投料','plus','ghost','in')}${r?btn('column','添加生成物','plus','ghost','out'):btn('startRx','启用反应','flask','btn')}</div></div>${bars}${details||'<div class="empty">从下方选择上游来料，或添加本工序投料。</div>'}</section>`
}

const rUp=(u,id)=>U.R.ev[u.id]?.up[id]||0


function wrap13(head,rows,cl=''){return `<div class="scroll"><table class="grid13 ${cl}"><thead><tr>${head.map(x=>'<th>'+x+'</th>').join('')}</tr></thead><tbody>${rows||`<tr><td class="empty" colspan="${head.length}">暂无记录</td></tr>`}</tbody></table></div>`}
const row=(a,cl='')=>`<tr class="${cl}">${a.map(s=>'<td>'+s+'</td>').join('')}</tr>`
const amountList=o=>Object.entries(o).filter(([id,v])=>v>1e-10).map(([id,v])=>`<span>${h(sn(id))} <b>${fmt(v)}</b></span>`).join('')||'<span class="muted">无</span>'
const rUnits=[['pct','%'],['kgt','kg/t']]
const rateField=(prefix,v,k,label)=>`<div class="rate13">${field(prefix+(k==='post'?'rate':'loss'),k==='post'?v.rate:v.loss,label)}${sel(prefix+'lu',v.lu,rUnits,'系数单位')}</div>`
const entries=o=>Object.entries(o||{}).filter(([,v])=>Math.abs(v)>1e-12)
const qv=n=>exact(n)+' '+amount()
const boxErr=lines=>`<div class="error14" role="alert"><b>不平衡，已停止分配</b>${[...new Set(lines)].map(m=>'<div>'+h(m)+'</div>').join('')}</div>`
const outLabel=s=>s.dest.kind==='unit'?P().units[s.dest.idx]?.name:(s.customDest||E.CAT_LABEL[s.dest.cat])
const uOutlet=(x,i)=>(x.mode==='three'?x.three:x.native)[i]
const selectedIn=(x,sid)=>[...T().arrivals.map(f=>[f.key,f.comp]),...U.R.feedList.filter(f=>f.uid===V().id).map(f=>[f.id,f.comp])].some(([id,a])=>sid in a&&x.exclude?.[id+'|'+sid]===false)
function joinEq(o){return entries(o).map(([sid,v])=>h(sn(sid))+' '+exact(v)).join(' + ')||'0'}
function stepTrace(rows){return wrap13(['来源 / 组分','代入数值与计算结果 · '+amount(),'下一步'],rows.map(r=>row(r)).join(''),'traces14')}
function trace(key,html){return fold(key,'查看计算',html)}
function resultLine(txt,diff,ok=Math.abs(diff)<=1e-10){return `<div class="math14 ${ok?'ok14':'error14'}">${txt} = ${qv(diff)}，<b>${ok?'平衡':'不平衡'}</b></div>`}
function rxEquation(r){
 if(r.faults.length)return `<div class="error14">反应未全部执行，暂停整釜反应结果校核。</div>`;
 return resultLine('入釜合计（输入） '+qv(sum(r.pre))+' − 反应后釜内合计（输出） '+qv(sum(r.postSource)),r.rxDiff,Math.abs(r.rxDiff-r.roundDiff)<=Math.max(1e-10,64*Number.EPSILON*sum(r.pre)))
}
function problemPanel(){
 return `<section class="paper blocked14"><h2>校核未通过，暂停生成平衡表</h2>${P().units.map(u=>{
   const r=U.R.ev[u.id]
   if(!r.faults.length)return ''
   return `<div class="line"><h3>${h(u.name)}</h3>${btn('inspect','回到本工序','','link',u.id)}</div>${boxErr(r.faults)}${u.mx.rx.length?rxEquation(r):''}`
 }).join('')}${U.R.problems.filter(e=>!e.unit).map(e=>boxErr([e.msg])).join('')}</section>`
}
function participate(x,id,sid){
 if(U.R.S[sid]?.virtual)return '—'
 const chosen=x.exclude?.[id+'|'+sid]===false||rxUses(x,sid)
 return `<label class="check14"><input type="checkbox" data-k="participate.${id}.${sid}" aria-label="${h(sn(sid))} 是否参与反应" ${active(x,id,sid)&&chosen?'checked':''}>${active(x,id,sid)&&chosen&&!rxUses(x,sid)?'待填反应式':''}</label>`
}
function tdInline(v,ref){const unit=P().basis.period==='batch'?'batch':'year';return '<span'+registerTrace151(ref,tdConvert(v,unit),unit)+'>'+h(fmt(v,4))+'</span>'}
function feedUI(u,x,z,r,partsOnly=false){
 let incoming='',feed='',gas='',back=[],calcs=[],added=0
 const records=U.R.feedList.filter(f=>f.uid===u.id),fromRef=key=>U.R.streams.find(s=>s.key===key)
 for(const it of r.arrivals){
  const st=fromRef(it.key),qty=sum(it.comp),n=h(st.unitName)+' / '+h(st.name)
  incoming+=row([btn('locate',n,'','link',it.key),fmt(it.pct)+'%',tdInline(qty,{type:'arrival',uid:u.id,key:it.key}),st.unitIdx>=P().units.indexOf(u)?'循环回用':'上游转入',releaseBtn160(st)||'—'],'feedparent')
  for(const [sid,m] of entries(it.comp)){
   incoming+=row(['↳ '+h(sn(sid)),qty?fmt(m/qty*100)+'%':'—',tdInline(m,{type:'arrival',uid:u.id,key:it.key,sid}),'组分 · 逸散 % '+field('arrival.'+it.key+'|'+sid,x.arrivalGas?.[it.key]?.[sid]||0,'转入组分投料废气系数'),participate(x,it.key,sid)],'child13')
   const v=U.unit(st.uid),idx=v.outlets.findIndex(o=>o.id===st.oid),source=st.isEmis?(st.comp[sid]||0):(U.R.ev[v.id].outs[idx]?.[sid]||0)
   calcs.push([btn('locate',n,'','link',it.key)+' · '+h(sn(sid)),exact(source)+' × '+exact(it.pct)+'% = '+qv(m),'上游转入 → 入釜'])
  }
  for(const [id,m] of entries(it.comp))calcs.push([n+' · '+h(sn(id))+'组成',exact(m)+' ÷ '+exact(qty)+' × 100% = '+exact(m/qty*100)+'%','上游转入组成'])
  calcs.push([n,joinEq(it.comp)+' = '+qv(qty),'按组分计入一次'])
 }
 if(incoming)incoming+=row(['上游转入小计','',fmt(sum(r.up)),'',''],'total13')
 const addCalc=(f,sid,pct,link)=>{
   const m=f.comp[sid]||0,net=r.lines[f.id]?.[sid]||0
   calcs.push([h(f.name)+' / '+h(sn(sid)),`投料量 ${exact(f.mass)} × 含量 ${exact(pct)}% = ${qv(m)}<br>纯组分 ${exact(m)} − 投料废气 ${exact(m-net)} = 入釜 ${qv(net)}`,link])
 }
 const sideName=sid=>rxUses(x,sid)?'整釜核算 / 反应':'保留至分配'
 x.cols.forEach((c,i)=>{
  if(c.product)return
  if(c.noFeed){feed+=row(['<b class="abc">'+ABC(i)+'</b> '+h(sn(c.sid)),'仅带入','—','—','—','—','—',btn('enableFeed','启用本列投料','','link',i)],'child13');return}
  const f=z.flows[c.id],base=!isStep160(u)&&!x.independent&&x.rx.length&&c.id===x.basis,pre='c.'+i+'.',rec=records.find(v=>v.id===c.id)
  const edit=isStep160(u)?r160Input('stepRaw|'+c.id,x.step.raw?.[c.id]??c.qty):base?tdInline(f.gross,{type:'feed',uid:u.id,id:c.id}):f.linked?`<div class="gross">${field(pre+'actual',c.overridePure?'':c.actual,'实际整股投料量 '+ABC(i),true,'placeholder="'+fmt(f.gross)+'"')}${c.actual!==''?mini('restoreFeed','恢复自动','reset',i):''}</div>`:field(pre+'qty',c.qty,'投料量 '+ABC(i))
  const loss=rateField(pre,c,'pre','投料逸散系数 '+ABC(i)),net=r.lines[c.id]||{}
  added+=rec.mass
  feed+=row(['<b class="abc">'+ABC(i)+'</b> '+field(pre+'title',c.title||sn(c.sid),'投料名称 '+ABC(i),false)+r160Btn('Feed','编辑',c.id,'link'),c.mix?'混合物':'纯物质',edit,c.mix?sel(pre+'scope',c.scope,[['active','分组分逸散'],['whole','整股同比']],'逸散范围'):loss,fmt(f.gross-sum(net)),fmt(sum(net)),c.mix?'见组分':participate(x,c.id,c.sid),base?'基准纯量':f.linked?(c.actual===''?'自动补投':(c.feedAuthority==='coefficient'?'系数核定':'手动核定')):'手填'],'feedparent')
  if(f.linked&&c.actual!==''&&c.overridePure)calcs.push([ABC(i)+' · 手动纯量',exact(c.actual)+' ÷ '+exact(f.f*100)+'% = '+qv(f.gross),'外投整股'])
  if(base)calcs.push([ABC(i)+' · 基准投料',exact(x.base)+' ÷ '+exact(f.f*100)+'% = '+qv(f.gross),'整股投料'])
  addCalc(rec,c.sid,f.f*100,sideName(c.sid))
  if(c.mix){
   const m=f.gross*f.f
   feed+=row(['↳ '+h(sn(c.sid)),`<div class="rate13">${field(pre+'purity',c.purity,'纯度 '+ABC(i))}%</div>`,tdInline(m,{type:'feed',uid:u.id,id:c.id,sid:c.sid}),loss,fmt(m-(net[c.sid]||0)),fmt(net[c.sid]||0),participate(x,c.id,c.sid),'主组分'],'child13')
   const list=c.others||[]
   ;[...list,{sid:c.carry,pct:restPct(c),loss:c.carryLoss||0,lu:c.carryLu||'pct'}].forEach((e,j)=>{
    const rem=j===list.length,pk='component.'+i+'.'+j+'.',opts=sopts().filter(([id])=>id!==c.sid&&(id===e.sid||id!==c.carry&&!list.some(q=>q.sid===id))),m=f.gross*e.pct/100
    const control=sel(rem?pre+'carry':pk+'sid',e.sid,[['','选择组分'],...opts],rem?'余量组分 '+ABC(i):'其他组分 '+ABC(i)+j)
    feed+=row([control,rem?fmt(e.pct)+'%':`<div class="rate13">${field(pk+'pct',e.pct,'其他组分占比 '+ABC(i)+j)}%</div>`,tdInline(m,{type:'feed',uid:u.id,id:c.id,sid:e.sid}),c.scope==='whole'?'随整股':rateField(pk,e,'pre','组分逸散系数 '+ABC(i)+j),fmt(m-(net[e.sid]||0)),fmt(net[e.sid]||0),participate(x,c.id,e.sid),rem?btn('addPart','组分','plus','link',i):mini('delPart','移除此组分','trash',i+'-'+j)],'child13')
    if(rem)calcs.push([h(sn(e.sid))+' · 余量','100% − '+[c.purity,...list.map(q=>q.pct)].map(a=>exact(a)+'%').join(' − ')+' = '+exact(e.pct)+'%','混合物拆分'])
    addCalc(rec,e.sid,e.pct,sideName(e.sid))
   })
  }
  if(f.linked){
   const bi=x.cols.findIndex(q=>q.id===x.basis),b=x.cols[bi],k=rate(c.loss,c.lu),other=f.upstream+f.other
   const weight=x.rx.map(br=>'('+exact(br.nu[i])+' × '+exact(U.R.S[c.sid].M)+') ÷ ('+exact(br.nu[bi])+' × '+exact(U.R.S[b.sid].M)+') × '+exact(br.S)+'%').join(' + ')
   const goal=`<b>${h(sn(c.sid))} · 建议补投</b><br>加权质量比 ${weight} ≈ ${ratio4(f.ratio)}<br>目标入釜量 ${exact(z.pure)} × ${exact(f.ratio)} × ${exact(c.excess)} ≈ ${qv(f.target)}`
   const pos=`<b>正写</b>　新增整股 ${exact(f.suggested)} × ${exact(f.f*100)}% × (1 − ${exact(k*100)}%) + 上游 ${exact(f.upstream)} + 其他原料带入 ${exact(f.other)} ≈ ${qv(f.suggested*f.f*(1-k)+other)}`
   const neg=`<b>倒写</b>　MAX(0, ${exact(f.target)} − ${exact(f.upstream)} − ${exact(f.other)}) ÷ ${exact(f.f*100)}% ÷ (1 − ${exact(k*100)}%) ≈ ${qv(f.suggested)}`
   const override=c.actual!==''?`<br>手动核定整股 ${exact(f.gross)} × ${exact(f.f*100)}% × (1 − ${exact(k*100)}%) + ${exact(other)} = ${qv(f.active+other)}，与目标相差 ${qv(f.active+other-f.target)}。`:''
   back.push(wrap13(['取数环节','引用及计算','结果'],[
    row(['加权质量比',weight,ratio4(f.ratio)]),
    row(['目标纯量',exact(z.pure)+' × '+exact(f.ratio)+' × '+exact(c.excess),qv(f.target)]),
    row(['自动建议整股',(W.form||defaultView)==='forward'?pos:neg,qv(f.suggested)]),
    row(['取数模式',c.actual!==''?'手动核定 · 投料量与过量系数双向同步（最后有效编辑为准）':'自动补投 · 随过量系数联动',qv(f.gross)],c.actual!==''?'traceManual14':'')
   ].join(''),'traceGrid14'))
  }
 })
 for(const [j,c] of (x.supp||[]).entries()){
   const f=records.find(v=>v.id===c.id),v=sum(r.lines[c.id])
   if(!f)continue;added+=f.mass
   if(c.parts){
    feed+=row([h(f.name),c.parts.length>1?'混合物':'纯物质',tdInline(f.mass,{type:'feed',uid:u.id,id:f.id}),c.parts.length>1?'按组分':'见下',fmt(f.mass-v),fmt(v),c.parts.length>1?'见组分':participate(x,c.id,c.sid),r160Btn('Feed','编辑',c.id,'link')+r160Btn('FeedDel','删除',c.id,'link')],'feedparent');
    for(const p of c.parts){const m=f.comp[p.sid]||0,net=r.lines[f.id]?.[p.sid]||0;feed+=row(['↳ '+h(sn(p.sid)),fmt(p.pct)+'%',tdInline(m,{type:'feed',uid:u.id,id:f.id,sid:p.sid}),fmt(p.loss)+'%',fmt(m-net),fmt(net),participate(x,c.id,p.sid),'—'],'child13');addCalc(f,p.sid,p.pct,sideName(p.sid))}continue}
   feed+=row([field('supp.'+j+'.title',c.title,'补料名称',false),h(sn(c.sid)),field('supp.'+j+'.qty',c.qty,'补料量'),rateField('supp.'+j+'.',c,'pre','补料逸散系数'),fmt(c.qty-v),fmt(v),participate(x,c.id,c.sid),r160Btn('Feed','编辑',c.id,'link')+mini('delExtra','删除补料','trash',j)],'feedparent')
   addCalc(f,c.sid,100,sideName(c.sid))
 }
 added=records.reduce((a,f)=>a+f.mass,0);
 feed+=row(['本工序新增小计','',fmt(added),'',fmt(added-records.reduce((a,f)=>a+sum(r.lines[f.id]),0)),fmt(records.reduce((a,f)=>a+sum(r.lines[f.id]),0)),'',''],'total13')
 for(const e of u.emis.filter(a=>a.when==='pre'&&!(x.sourceGas||[]).some(q=>q.id===a.id))){
  const rec=records.find(f=>f.id===e.bf),m=rec?rec.mass:r.inlet[e.sid]||0,j=x.originalGas?.findIndex(z=>z.id===e.id)??-1,kind=e.cu==='kgt'?' kg/t':'%',num=r.emisRows[e.id]||0
  const formula=exact(m)+' × '+exact(e.coef)+(kind==='%'?'%':' ÷ 1000')+' = '+qv(num)
  const label=(rec?h(rec.name):'本工序来料')+' / '+h(e.sid==='*s'?'颗粒物':sn(e.sid))
  gas+=row([label,fmt(m),j<0?fmt(e.coef,9)+kind:`<div class="rate13">${field('orig.'+j+'.coef',e.coef,'原例产污系数')}${sel('orig.'+j+'.cu',e.cu,rUnits,'原例单位')}${mini('removeRawGas','移除原例系数','trash',j)}</div>`,fmt(num)],'child13')
  calcs.push([h(x.preName)+' · '+label,formula+'<br>'+joinEq(r.byRow[e.id]||{}),'投料废气小计 → 扣减入釜量'])
 }
 gas+=row(['小计（合计）','','',fmt(sum(r.preGas))],'total13')
 const addBtn=r160Btn('Feed','新增投料','','ghost','plus')
 const stream=`<div class="line bar14"><h3>上游转入／循环回用</h3><b>${fmt(sum(r.up))} ${amount()}</b>${P().units.length>1?btn('source','选择来源工序与流股','plus','ghost'):''}</div>${incoming?wrap13(['来源工序 / 流股','分送 / 组成','转入量','层级','是否参与反应'],incoming,'incoming14'):''}`
 const legacy=wrap13(['物料 / 组分','含量','投料量','逸散范围 / 系数','投料废气','入釜量','是否参与反应','方式'],feed,'feed13');
 const newfeed=`<div class="line bar14"><h3>本工序新增投料</h3><b>${fmt(added)} ${amount()}</b>${addBtn}</div>${legacy}${duplicate160(u,records)}${isStep160(u)?autoDoses160(u,x):''}`
 const customGas=(x.sourceGas||[]).map((e,j)=>row([h(records.find(f=>f.id===e.bf)?.name||fromRef(e.bf)?.name||e.bf)+' / '+h(e.sid==='*'?'整股同比':sn(e.sid)),e.componentBasis?'组分':'整股',field('sourceGas.'+j+'.coef',e.coef,'逸散系数 %'),fmt(r.emisRows[e.id]||0)+mini('removeSourceGas','删除系数','trash',j)])).join('');
 const pre=`<div class="line gasedit"><strong>投料废气</strong>${btn('sourceGas','新增来源逸散系数','plus','ghost')}${field('preName',x.preName,'投料废气名称或编号',false)}${sel('destPre',x.destPre,E.CATS,'投料废气去向')}</div>${wrap13(['原料 / 物质','计量基数','对应基数的系数','投料废气量'],customGas+gas,'gas14')}`
 const micro=''; // D46: fmt marks micro values; calculation is unrounded.
 const baseRow=!isStep160(u)&&x.cols.length?mxTable(x.cols,sameRow(x.cols,'新增纯组分量',c=>c.product||c.noFeed?'—':fmt(z.flows[c.id].gross*z.flows[c.id].f),'不含上游')+sameRow(x.cols,'入釜的量',c=>fmt(r.pre[c.sid]||0),'含上游'),'投料核对',amount()):''
 for(const a of r.audit){const s=a.sid;calcs.push([h(sn(s))+' · 入釜',exact((r.inlet[s]||0)-(r.up[s]||0))+' + 上游 '+exact(r.up[s]||0)+' − 投料废气 '+exact(r.preGas[s]||0)+' = '+qv(a.start),x.rx.length?'反应区':'产出分配'])}
 const switches=back.length?`<div class="line bar14"><b>自动配料</b><div class="phasefilters">${[['forward','正写'],['back','倒写']].map(([k,n])=>btn('form',n,'',(W.form||defaultView)===k?'active':'',k)).join('')}</div><small>显示值取位，计算保留原精度</small></div>`:''
 const trialNote=P().example?.startsWith('trial')?'<p class="muted">验收数据 · 每批母液 100 t（水 60 t、乙醇 25 t、乙酸 15 t），分离比例仅用于验证内部流转。</p>':''
 if(partsOnly)return {stream,newfeed,pre,micro,legacy,balance:feedBalance146(u,r)};
 return trialNote+stream+newfeed +pre+micro+`<div class="math14 ok14">上游转入 ${exact(sum(r.up))} + 新增投料 ${exact(added)} − 投料废气 ${exact(sum(r.preGas))} = 入釜 ${qv(sum(r.pre))}</div>`+feedBalance146(u,r)+trace('feedcalc',switches+back.join('')+stepTrace(calcs))
}
function reactionTable168(u,x,r){
 const step=isStep160(u),rs=step?(x.step?.steps||[]):x.rx;
 const slots=(prod)=>[...new Set(step?rs.flatMap(s=>Object.keys(s[prod?'pr':'re']||{}).filter(k=>+s[prod?'pr':'re'][k]>0)):x.cols.flatMap((c,i)=>c.product===prod&&rs.some(b=>+b.nu[i]>0)?[c.sid]:[]))];
 const left=slots(false),right=slots(true),C=[...left.map(sid=>({sid,product:false})),...right.map(sid=>({sid,product:true}))],both=sid=>left.includes(sid)&&right.includes(sid),ref=(field,sid)=>({type:'unit',uid:u.id,field,sid});
 if(!C.length)return '<p class="muted">请先在反应矩阵录入反应。</p>'+(r.faults.length?boxErr(r.faults):'');
 let body=sameRow(C,'入釜的量',c=>c.product&&both(c.sid)?'—':tdInline(r.pre[c.sid]||0,ref('pre',c.sid)),'初始库存，同物质只计一次');
 for(const s of rs){const l=r.rlog.find(q=>q.rid===s.id);body+=sameRow(C,'参与反应的量 · '+h(s.name),c=>l?tdInline((c.product?l.made:l.used)[c.sid]||0,{type:'rx',uid:u.id,rid:s.id,field:c.product?'made':'used',sid:c.sid}):'—',l?'消耗与生成均为正值':'未执行')}
 body+=sameRow(C,'反应后剩余或生成物的量',c=>!c.product&&both(c.sid)?'见生成侧':tdInline(r.postSource[c.sid]||0,ref('postSource',c.sid)),'分配前、未扣废气','class="total13"');
 const rest=r.audit.filter(a=>!C.some(c=>c.sid===a.sid)&&(a.start!==0||a.used!==0||a.made!==0||a.source!==0));
 const extra=rest.length?wrap13(['其他随料组分 / 副产物','入釜的量','参与反应的量（净变化）','反应后剩余或生成物的量'],rest.map(a=>row([h(sn(a.sid)),tdInline(a.start,ref('pre',a.sid)),act4(a.made-a.used),tdInline(a.source,ref('postSource',a.sid))])).join(''),'other168'):'';
 return compactResult168(C,body,'计算项目',amount(),step?'stepResults166':'')+extra+shortagePanel(r)+(r.faults.length?boxErr(r.faults):'')
}
function reactUI(u,x,z,r){
 if(!x.rx.length)return '<p class="muted">本工序尚未设置反应；在反应矩阵新增反应。</p>';
 const calc=[];
 for(const br of x.rx){const l=r.rlog.find(a=>a.rid===br.id);if(!l)continue;const keyM=U.R.S[l.key].M,before=l.nKeyIn*keyM,nu=l.R.find(t=>t.sid===l.key).nu;
  calc.push([h(l.name)+' · '+h(sn(l.key)),`可用量 ${exact(r.pre[l.key]||0)} − 不参与 ${exact(r.locked[l.key]||0)} = ${qv(before)}<br>${exact(before)} × ${x.independent?exact(l.X*100)+'%':exact(x.X)+'% × '+exact(br.S)+'%'} × 库存约束系数 ${exact(l.factor)} = ${qv(l.used[l.key]||0)}`,l.limiter?h(sn(l.limiter))+' 库存不足':'实际消耗'])
  for(const a of [...l.R,...l.P]){
   let m=U.R.S[a.sid].M,isP=l.P.includes(a)
   calc.push([h(l.name)+' · '+h(sn(a.sid)),`${exact(before)} × ${exact(l.Y*100)}% × ${exact(l.factor)} × (${exact(a.nu)} × ${exact(m)}) ÷ (${exact(nu)} × ${exact(keyM)})${isP&&l.rule.corrected?' = '+qv(l.xi*a.nu*m)+'（理论）<br>'+exact(l.xi*a.nu*m)+' × '+exact(l.scaleP)+'（修正系数）':''}${l.key===a.sid&&l.side?' + 未识别副产物耗用 '+exact(l.side*keyM):''} = ${qv((isP?l.made:l.used)[a.sid]||0)}`,isP?'反应生成':'反应消耗'])
  }
  if(l.side)calc.push([h(l.name)+' · 未识别副产物',exact(before)+' × ('+exact(l.X*100)+'% − '+exact(l.Y*100)+'%) × '+exact(l.factor)+' = '+qv(l.side*keyM),'按 V1.2 保留在釜内'])
 }
 for(const a of r.audit)calc.push([h(sn(a.sid))+' · 釜后',exact(a.start)+' − 消耗 '+exact(a.used)+' + 生成 '+exact(a.made)+' = '+qv(a.source),'分配前核对'])
 return '<div class="line">'+btn('knownReaction','已知剩余量／生成量反算','','ghost')+'</div>'+reactionTable168(u,x,r)+rxEquation(r)+trace('reactcalc',stepTrace(calc))
}
function compactResult168(C,body,head,tail,cls=''){
 const data=[...body.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(row=>[...row[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map(t=>t[1].replace(/<[^>]+>/g,'').trim()));
 let ix=0;const cols=[22];C.forEach((c,i)=>{if(c.product&&!C[i-1]?.product){cols.push(3);ix++}const vals=data.map(row=>row[ix]||'');const n=Math.max(1,...vals.map(v=>[...v].reduce((a,k)=>a+(/[^\x00-\x7F]/.test(k)?2:1),0)));cols.push(Math.max(5,Math.ceil(n*1.5)));ix++});cols.push(17);
 const markup=mxTable(C,body,head,tail,false,'compact168 '+cls)
 return markup.replace(/<table class="mx" style="min-width:[^"]*">/,'<table class="mx" style="width:'+cols.reduce((a,b)=>a+b,0)+'ch;min-width:0">').replace(/<colgroup>[\s\S]*?<\/colgroup>/,'<colgroup>'+cols.map(n=>'<col style="width:'+n+'ch">').join('')+'</colgroup>');
}
const kinds=[...['卸料','转运','反应'].map(s=>[s,s+'废气']),['其他损耗','其他损耗']]
function pendingNameEditor146(u,r){return '<div class="local146-name"><label>待分配物料名称 '+field('pendingName',pending146(u,r).name,'本工序待分配整股物料名称',false,'maxlength="80"')+'</label></div>'}
function outputUI(u,x,r,partsOnly=false){
 const stopped=r.faults.length>0,calc=[];if(x.outletMigration161)return boxErr([x.outletMigration161]);
 const header=`<div class="line bar14"><h3>B1 分配前工艺废气及其他损耗</h3>${btn('addGroup','新增位置','plus','ghost')}</div>`
 const gasPanel=[{id:'',kind:x.postKind||'卸料',name:x.postName,dest:x.destPost},...(x.groups||[])].map((g,j)=>{
  const pre=j?'group.'+(j-1)+'.':'',seq=x.post.map((e,i)=>({e,i})).filter(({e})=>(e.group||'')===g.id)
  const qty=seq.reduce((a,{e})=>a+(r.emisRows[e.id]||0),0)
  const detail=seq.map(({e,i})=>{
   const k='p.'+i+'.',basis=r.postSource[e.sid]||0,v=r.emisRows[e.id]||0
   calc.push([h(g.name)+' · '+h(sn(e.sid)),r.origin+' '+exact(basis)+' × '+exact(e.rate)+(e.lu==='pct'?'%':' ÷ 1000')+' = '+qv(v),'废气合计，扣除一次'])
   return row([sel(k+'sid',e.sid,sopts(),'排放物质'),fmt(basis),rateField(k,e,'post',g.kind+'系数'),stopped?'—':fmt(v),mini('delPost','移除系数','trash',i)])
  }).join('')
  return `<div class="line gasedit">${sel(j?pre+'kind':'postKind',g.kind,kinds,'废气分类')}${field(j?pre+'name':'postName',g.name,'废气名称或编号',false)}${sel(j?pre+'dest':'destPost',g.dest,E.CATS,'废气去向')}${btn('addPost','添加系数','plus','link',g.id)}${j?mini('removeGroup','删除该位置','trash',g.id):''}</div>${seq.length&&!r.faults.some(t=>t.includes('计量质量差')||t.includes('上游工序'))?wrap13(['物质',x.rx.length?'釜后量':'入釜量','本物质系数','废气量',''],detail+row(['废气合计',h(g.name),'',stopped?'—':fmt(qty),''],'total13'),'gas14'):''}`
 }).join('')
 const heading='<div class="outhead"><h3>气固液分配 / 流股去向</h3></div>';
 const early=r.faults.some(t=>/计量质量差|整釜|未配平|需指定|上游工序|缺少摩尔质量/.test(t))
 if(early)return boxErr(r.faults)+`<p class="muted">请在上方核对输入和输出。当前工序未生成分配结果。</p>`
 const table=r.audit.map(a=>{
   if(a.other)calc.push([h(sn(a.sid))+' · 其他损耗','('+exact(a.source)+' − '+exact(a.gas)+') × '+exact(u.lossOv?.[a.sid]!==''&&u.lossOv?.[a.sid]!=null?u.lossOv[a.sid]:u.loss[U.R.S[a.sid].phase])+'% = '+qv(a.other),h(E.CAT_LABEL[u.lossDest])])
   const desc=exact(a.source)+' − '+exact(a.gas)+(a.other?' − '+exact(a.other):'')+' − '+exact(a.q)+' = '+exact(a.diff)
   calc.push([h(sn(a.sid))+' · '+r.origin,desc+' '+amount(),'核对后分配'])
   return row([h(sn(a.sid)),tdInline(a.source,{type:'unit',uid:u.id,field:'postSource',sid:a.sid}),tdInline(a.gas,{type:'unit',uid:u.id,field:'postGas',sid:a.sid}),tdInline(a.other,{type:'unit',uid:u.id,field:'loss',sid:a.sid}),tdInline(a.q,{type:'unit',uid:u.id,field:'cur',sid:a.sid}),exact(a.diff),note(Math.abs(a.diff)<1e-10?'平衡':'不平衡',Math.abs(a.diff)<1e-10)])
 }).join('')+row(['釜内量合计',tdInline(sum(r.postSource),{type:'unit',uid:u.id,field:'postSource'}),tdInline(sum(r.postGas),{type:'unit',uid:u.id,field:'postGas'}),tdInline(sum(r.loss),{type:'unit',uid:u.id,field:'loss'}),tdInline(sum(r.cur),{type:'unit',uid:u.id,field:'cur'}),exact(r.preDiff),''],'total13')
 let check=wrap13(['物质',hasRx160(u)?'反应后剩余或生成物的量':'入釜量','单列废气','其他损耗','待流转量','差值','校核'],table,'recon14')+resultLine(r.origin+' '+qv(sum(r.postSource))+' − 已单列废气 '+qv(sum(r.postGas))+(sum(r.loss)?' − 其他损耗 '+qv(sum(r.loss)):'')+' − 待流转 '+qv(sum(r.cur)),r.preDiff)
 let rows='',native=false
 const controls=native?`<div class="line bar14 param14">${U.paramFields(u)}${['s','l','g'].map(a=>'<label>'+E.PHASE_LABEL[a]+'相损耗 % '+field('loss14.'+a,u.loss[a],E.PHASE_LABEL[a]+'相损耗率')+'</label>').join('')}${sel('lossDest14',u.lossDest,E.CATS,'其他损耗去向')}${!E.UNIT_TYPES[u.type].fixedN?btn('nativePlus','出料口','plus','ghost'):''}</div>`:''
 for(const [id,v] of Object.entries(r.cur||{}).filter(([,v])=>v!==0)){
   const [g,s]=x.alloc[id]||[0,0],eff=r.eff[id]||[]
   const manual=x.nativesplit[id]
   rows+=native?row([h(sn(id)),fmt(v),...u.outlets.map((o,j)=>field('wt.'+id+'.'+j,manual?manual[o.id]??0:fmt(eff[j]??0,3),sn(id)+' '+o.name+' 分离权重')),field('ovLoss.'+id,u.lossOv?.[id]??'','单项损耗率',true,'placeholder="默认"'),manual?btn('resetWeights','恢复自动','','link',id):'自动']):row([h(sn(id)),tdInline(v,{type:'unit',uid:u.id,field:'cur',sid:id}),field('a.'+id+'.0',g,sn(id)+' 气相比例'),field('a.'+id+'.1',s,sn(id)+' 固相比例'),'<b class="okt">'+fmt(100-g-s)+'%</b>','100%'])
   for(const [j,o] of u.outlets.entries())if(!stopped){
    const q=r.outs[j][id]||0,desc=native?ruleText(u,id,j,r):o.phase==='g'?'气相手填':o.phase==='s'?'固相手填':'液相 100% − '+exact(g)+'% − '+exact(s)+'%'
    calc.push([h(sn(id))+' · '+h(o.name),desc+'<br>'+exact(v)+' × '+exact(eff[j]||0)+'% = '+qv(q),outLabelText(u,o)])
   }
 }
 const heads=native?['釜内物质','待分离',...u.outlets.map(o=>h(o.name)+' 权重'),'损耗 %','方式']:['釜内物质','待分配','气 %','固 %','液 %（自动）','合计']
 rows+=row(['釜内量合计',tdInline(sum(r.cur),{type:'unit',uid:u.id,field:'cur'}),...heads.slice(2).map(()=>'')],'total13')
 const editor=pendingNameEditor146(u,r)+wrap13(heads,rows,'split13')+`<p class="footline">${native?'按设备参数计算，可逐物质改为权重分配。手填权重按行归一化。':'气、固为出口编号，液出口自动补足至 100%；与物料实际相态、去向无关。'}</p>`
 const cardList=u.outlets.map((o,j)=>{
   const parts=r.outs[j],mass=sum(parts),ratio=o.goal>0&&mass>0?o.goal/mass:0
   const phase=''
   const setup=!native?'':u.type==='ratio'?'默认权重 '+field('o.'+j+'.ratio',o.ratio??100,'出口权重'):['reactor','phase'].includes(u.type)?'接收 '+['g','s','l'].map(p=>`<label><input data-k="accept.${j}.${p}" type="checkbox" ${(o.accept||['g','s','l']).includes(p)?'checked':''}> ${E.PHASE_LABEL[p]}</label>`).join(' '):''
   const routes=U.R.streams.filter(a=>a.uid===u.id&&a.oid===o.id)
   const links=routes.map(a=>h(outLabel(a))+' '+fmt(a.pct)+'% · '+fmt(sum(a.comp))+' '+amount()).join('<br>')
   const inner=mass?wrap13(['物质','出口量','占比 %'],Object.entries(parts||{}).filter(([,v])=>v!==0).map(([k,v])=>row([h(sn(k)),fmt(v),fmt(100*v/mass,3)])).join(''),'phase13'):wrap13(['物质','出口量','占比 %'],row(['—','—','—']),'phase13')
   const suggestion=ratio?targetInputs(u.id).map(q=>h(q.label)+'：'+fmt(q.value)+' × '+fmt(ratio,4)+' = <b>'+fmt(q.value*ratio)+'</b>').join('<br>'):''
   if(mass){
    calc.push([h(o.name)+' · 合计',joinEq(parts)+' = '+qv(mass),links])
    for(const [k,q]of entries(parts))calc.push([h(o.name)+' · '+h(sn(k))+'占比',exact(q)+' ÷ '+exact(mass)+' × 100% = '+exact(100*q/mass)+'%','出口组成'])
    for(const rt of routes)if(rt.pct!==100)calc.push([h(o.name)+' · 分送',exact(mass)+' × '+exact(rt.pct)+'% = '+qv(sum(rt.comp)),h(outLabel(rt))])
    if(ratio)calc.push([h(o.name)+' · 试算',exact(o.goal)+' ÷ '+exact(mass)+' = '+exact(ratio),'同比折算，不写回'])
   }
   return `<div class="outcard" id="flow_${o.id}"><div class="phasehead">${phase}${field('o.'+j+'.name',o.name,'流股名称',false)}<select data-k="o.${j}.dest" aria-label="${h(o.name)} 去向">${U.destOpts(u,o.dest)}</select>${o.dest==='cat:other'?field('o.'+j+'.customDest',o.customDest||'','自定义去向',false):''}</div>

   ${stopped?'':`<div class="mass13">${fmt(mass)} <small>${amount()}</small></div>${inner}${o.dest==='cat:product'&&mass>0?`<div class="round13">目标产量 ${field('o.'+j+'.goal',o.goal??'','试算目标产量')} ${amount()} ${ratio?`<div>关联投料的比例估算（待试算）<br>${suggestion||'无可调整的关联投料'}<br>${btn('targetPreview','选择投料并验证','','ghost',j)}</div>`:''}</div>`:''}`}</div>`
 });const cards=phaseCards160(u,r,cardList);
 if(partsOnly)return stopped?boxErr(r.faults):{editor:editor.replace(/<div class="local146-name">[\s\S]*?<\/div>/,''),pending:editor.match(/<div class="local146-name">[\s\S]*?<\/div>/)?.[0]||'',cards,balance:distributionBalance146(u,r)};
 return r160Bar('B1 分配前工艺废气及其他损耗')+b1Panel160(u,x,r)+heading+controls+(stopped?boxErr(r.faults):'')+`<div class="outputs"><div>${editor}</div><div class="outlist">${cards}</div></div>`+(stopped?'':distributionBalance146(u,r)+trace('outcalc',stepTrace(calc)))
}

function outLabelText(u,o){
 return U.R.streams.filter(s=>s.uid===u.id&&s.oid===o.id).map(s=>h(outLabel(s))+' '+fmt(s.pct)+'%').join(' / ')
}
function ruleText(u,id,j,r){
 const s=U.R.S[id],p=u.params,x=u.mx,a=x.nativesplit[id]
 if(a)return '权重 '+exact(a[u.outlets[j].id]||0)+' ÷ '+exact(sum(a))
 switch(u.type){
 case 'filter':{
   const cake=entries(r.cur).reduce((v,[k,m])=>v+(U.R.S[k].phase==='s'?m*p.capture/100:0),0),liq=entries(r.cur).reduce((v,[k,m])=>v+(U.R.S[k].phase==='l'&&(p.cakeMode!=='water'||U.R.S[k].isWater)?m:0),0)
   return '截留率 '+p.capture+'%，干固体 '+exact(cake)+'，带液 min('+exact(liq)+', '+exact(cake)+' × '+p.cakeLiq+'% ÷ (1 − '+p.cakeLiq+'%)) · '+(p.cakeMode==='water'?'只带水':'液体按比例')
 }
 case 'ratio':return '按各出口权重 '+u.outlets.map(o=>o.ratio??100/u.outlets.length).join(' / ')
 case 'distill':return '沸点 '+(s.bp??'未填')+' ℃，切割温度 '+p.cutT+' ℃，轻组分回收 '+p.recLight+'%，重组分夹带 '+p.heavyCarry+'%'
 case 'extract':return '有机相回收 '+p.recOrg+'%，水相夹带 '+p.carry+'%'
 case 'dry':return '干燥效率 '+p.eff+'%'
 case 'absorb':return '气相去除率 '+p.removal+'%'
 default:return E.PHASE_LABEL[s.phase]+'相按接收出口均分'
 }
}
function amountsByDest(streams){
 const groups={}
 for(const s of streams){
   const k=s.dest.kind==='unit'?'转下工序 / 内部回用':s.isEmis&&['wastegas','fugitive'].includes(s.dest.cat)?'废气':s.dest.cat==='solid'?'固废':E.CAT_LABEL[s.dest.cat]
   const q=sum(s.comp)
   if(q>1e-12)groups[k]=(groups[k]||0)+q
 }
 return groups
}
function ledger(label,input,streams,roundDiff){
 const groups=amountsByDest(streams),diff=input-sum(groups)
 return resultLine(label+' '+qv(input)+Object.keys(groups).map(k=>' − '+h(k)+' '+qv(groups[k])).join(''),Math.abs(diff)<1e-9?0:diff,Math.abs(diff-roundDiff)<Math.max(1e-9,input*1e-12))
}
function wholeLedger(){
 const r=U.R
 const internal=r.streams.filter(s=>s.dest.kind==='unit'&&sum(s.comp)>0)
 const rows=internal.map(s=>{const z=r.ev[P().units[s.dest.idx].id].arrivals.find(a=>a.key===s.key)
  return row([btn('locate',h(s.unitName)+' / '+h(s.name),'','link',s.key),h(outLabel(s)),fmt(sum(s.comp)),fmt(sum(z.comp)),exact(sum(s.comp)-sum(z.comp))])}).join('')
 return `<section class="paper total14">${ledger('全装置外部投料',r.totalIn,r.terminals,r.roundDiff)}${rows?fold('internal','内部流转核对 · 不计入全装置投入和产出',wrap13(['来源工序 / 流股','接收工序','转出 '+amount(),'转入 '+amount(),'差值'],rows)):''}</section>`
}
function subtotal(u,x,r){
 const ins=U.R.feedList.filter(f=>f.uid===u.id),streams=U.R.streams.filter(s=>s.uid===u.id&&sum(s.comp)>1e-12)
 const pipe=(name,c)=>{let m=sum(c);return row([name,'—',fmt(m),m?'100':'—'],'parent13')+entries(c).map(([k,v])=>row(['',h(sn(k)),fmt(v),fmt(m?v/m*100:0,3)],'sub13')).join('')}
 const side=(title,rows,total)=>`<section><h3>${title} <small>${amount()}</small></h3>${wrap13(['物料 / 流股','组分','量','占比 %'],rows+row([title+'小计','',fmt(total),''],'total13'),'word13')}</section>`
 const box=(txt,m)=>valbox(txt,fmt(U.toA(m))+' <small>t/a</small><small class="subamt">'+fmt(U.toB(m))+' '+U.unitL()+'/批</small>')
 const up=r.arrivals.map(a=>{const s=U.R.streams.find(t=>t.key===a.key);return pipe(btn('locate',h(s.unitName)+' / '+h(s.name),'','link',s.key),a.comp)}).join('')
 const details=streams.map(s=>[h(s.name),joinEq(s.comp)+' = '+qv(sum(s.comp)),h(outLabel(s))])
 for(const [label,m] of [['投入合计',r.inTot],['出料合计',sum(r.cur)],['投料废气',sum(r.preGas)],['分配前废气',sum(r.postGas)],['工序产出合计',r.outTot]]){
  const batch=P().basis.period==='batch'
  const unit=P().basis.unit
  details.push([label+' · 批次 / 年度',batch?exact(m)+' '+unit+'/批 × '+U.batches()+' 批/年'+(unit==='kg'?' ÷ 1000':'')+' = '+exact(U.toA(m))+' t/a':exact(m)+' '+unit+'/a ÷ '+U.batches()+' 批/年 = '+exact(U.toB(m))+' '+unit+'/批'+(unit==='kg'?'，年量 '+exact(m)+' ÷ 1000 = '+exact(U.toA(m))+' t/a':''),'工序小计'])
 }
 for(const [name,comp] of [...ins.map(f=>[f.name,f.comp]),...streams.map(s=>[s.name,s.comp])])for(const [sid,v]of entries(comp))details.push([h(name)+' · '+h(sn(sid)),exact(v)+' ÷ '+exact(sum(comp))+' × 100% = '+exact(v/sum(comp)*100)+'%','组分占比'])
 return ` ${localUI146(u,[stage146(u,r).unit],'工序小计')}${ledger('本工序输入合计',r.inTot,streams,r.roundDiff)}${trace('sumcalc',stepTrace(details))}<div class="bottomacts">${btn('tab','查看平衡结果','chart','btn primary','res')}</div>`
}
