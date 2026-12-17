(()=>{'use strict'
const U=window.EIAUI,{E,UI,esc:h,$,$$,opt}=U, sum=E.sum,uid=E.uid, copy=o=>JSON.parse(JSON.stringify(o)),val=x=>Number.isFinite(+x)?+x:0,cut=(x,a=0,b=100)=>Math.min(b,Math.max(a,val(x))),fmt=(v,d=4)=>!isFinite(v)?'—':v>0&&v<.0001?'＜0.0001':v<0&&v>-.0001?'−＜0.0001':String(+Number(v).toFixed(Math.min(4,Math.max(0,d)))),ABC=i=>String.fromCharCode(65+i),fn=s=>h(s).replace(/\d+/g,a=>'<sub>'+a+'</sub>')
let panel=0,treeOpen=new Set(),W,lib=true,target='',chosen=new Set(),filter='',search='',page=1,pick=false,branch=0,drawer=false,storageOK=true,openSet=new Set(),pageSize=12,lastTab={},showMenu=false,modalOK=null,tmp=null
const P=()=>U.P,V=()=>U.curUnit(),M=()=>V()?.mx,T=()=>U.R?.ev[V()?.id],D=()=>W.ds.find(d=>d.id===W.active),names=()=>P().substances,sp=id=>names().find(s=>s.id===id),sn=id=>sp(id)?.name||U.R?.S?.[id]?.name||'未选择',amount=()=>U.mbl(),stats=new Map()
const defaultCorrection=false,defaultView='forward'
function baseLib(){
const list=`水 H2O l 100 aq
乙醇 C2H6O l 78.4 aq
乙酸 C2H4O2 l 118 aq
乙酸乙酯 C4H8O2 l 77.1 org
乙烯 C2H4 g -103.7
氢氧化钠 NaOH s
氯化氢 HCl g -85
氯化钠 NaCl s
氢氧化铝 Al(OH)3 s
氧化铝 Al2O3 s
氧化钙 CaO s
氧化镁 MgO s
氯化钙 CaCl2 s
氯化镁 MgCl2 s
不溶物 - s
甲醇 CH4O l
丙醇 C3H8O l
异丙醇 C3H8O l
正丁醇 C4H10O l
乙二醇 C2H6O2 l
丙三醇 C3H8O3 l
甲酸 CH2O2 l
丙酸 C3H6O2 l
草酸 C2H2O4 s
丙酮 C3H6O l
丁酮 C4H8O l
乙醛 C2H4O l
甲醛 CH2O g
乙醚 C4H10O l
苯 C6H6 l
甲苯 C7H8 l
二甲苯 C8H10 l
乙苯 C8H10 l
苯酚 C6H6O s
苯甲酸 C7H6O2 s
乙酸甲酯 C3H6O2 l
乙酸丁酯 C6H12O2 l
硫酸 H2SO4 l
硝酸 HNO3 l
磷酸 H3PO4 s
氢氧化钙 Ca(OH)2 s
氢氧化钾 KOH s
碳酸钠 Na2CO3 s
碳酸氢钠 NaHCO3 s
碳酸钙 CaCO3 s
硫酸钠 Na2SO4 s
硫酸钙 CaSO4 s
硫酸铵 (NH4)2SO4 s
氯化铵 NH4Cl s
氯化钾 KCl s
乙酸钠 C2H3NaO2 s
二氧化硅 SiO2 s
氧化铁 Fe2O3 s
氧化锌 ZnO s
碳 C s
铝 Al s
铁 Fe s
铜 Cu s
氮气 N2 g
氧气 O2 g
氢气 H2 g
氨 NH3 g
甲烷 CH4 g
一氧化碳 CO g
二氧化碳 CO2 g
二氧化硫 SO2 g
二氧化氮 NO2 g
一氧化氮 NO g
硫化氢 H2S g
丙烯 C3H6 g`
return list.split('\n').map((a,i)=>{let [name,comp,phase,bp='',layer='']=a.split(' ');return {id:'s'+i,name,comp:comp==='-'?'':comp,M:'',phase,bp,layer,isWater:i===0}}).concat([{"id":"tol","name":"对氯甲苯","comp":"C7H7Cl","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"cb","name":"对氯氯苄","comp":"C7H6Cl2","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"di","name":"对氯二氯苄","comp":"C7H5Cl3","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"tri","name":"对氯三氯苄","comp":"C7H4Cl4","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"ald","name":"对氯苯甲醛","comp":"C7H5ClO","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"acid","name":"对氯苯甲酸","comp":"C7H5ClO2","M":"","phase":"s","bp":"","layer":"","isWater":false},{"id":"sba","name":"对氯苯甲酸钠","comp":"C7H4ClNaO2","M":"","phase":"s","bp":"","layer":"","isWater":false},{"id":"ortho_tol","name":"邻氯甲苯","comp":"C7H7Cl","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"ortho_cb","name":"邻氯氯苄","comp":"C7H6Cl2","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"ortho_di","name":"邻氯二氯苄","comp":"C7H5Cl3","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"ortho_tri","name":"邻氯三氯苄","comp":"C7H4Cl4","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"ortho_ald","name":"邻氯苯甲醛","comp":"C7H5ClO","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"ortho_acid","name":"邻氯苯甲酸","comp":"C7H5ClO2","M":"","phase":"s","bp":"","layer":"","isWater":false},{"id":"ortho_sba","name":"邻氯苯甲酸钠","comp":"C7H4ClNaO2","M":"","phase":"s","bp":"","layer":"","isWater":false},{"id":"cl2","name":"氯气","comp":"Cl2","M":"","phase":"g","bp":"","layer":"","isWater":false},{"id":"pentanol","name":"正戊醇","comp":"C5H12O","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"hexanol","name":"正己醇","comp":"C6H14O","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"pfa","name":"多聚甲醛（CH₂O重复单元计）","comp":"CH2O","M":"","phase":"s","bp":"","layer":"","isWater":false},{"id":"cmee","name":"氯甲基乙醚","comp":"C3H7ClO","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"chloropentane","name":"氯代正戊烷","comp":"C5H11Cl","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"chlorohexane","name":"氯代正己烷","comp":"C6H13Cl","M":"","phase":"l","bp":"","layer":"","isWater":false},{"id":"hcl37","name":"盐酸（37%）","comp":"","M":"","phase":"l","bp":"","layer":"","isWater":false,"elementFractions":"H 8.073110248929, Cl 35.977014646991, O 55.949875104080"},{"id":"h2so4range","name":"硫酸（96–98%）","comp":"","M":"","phase":"l","bp":"","layer":"","isWater":false,"elementFractions":""},{"id":"ethanol99","name":"乙醇溶液（99%）","comp":"","M":"","phase":"l","bp":"","layer":"","isWater":false,"elementFractions":"C 51.622088606221, H 13.108759291646, O 35.269152102133"},{"id":"pfa97","name":"多聚甲醛（97%原料）","comp":"","M":"","phase":"s","bp":"","layer":"","isWater":false,"elementFractions":""}])
}
const column=(sid,product=false)=>({id:uid('m'),sid,product,title:'',mix:false,purity:100,carry:'',excess:1,loss:0,lu:'pct',scope:'active',actual:'',qty:0})
const reaction=(name,S,nu)=>({id:uid('r'),name,S,nu})
const outlet=(name,dest)=>({id:uid('o'),name,dest})
function makeUnit(type,name){
let u=E.newUnit(type,name);u.loss={s:0,l:0,g:0}
u.mx={cols:[],basis:'',base:100,X:100,rx:[],alloc:{},post:[],merge:false,mode:'three',destPre:'fugitive',destPost:'fugitive',preName:'投料废气',postName:'卸料废气',three:[outlet('反应尾气','cat:wastegas'),outlet('固相出料','cat:solid'),outlet('反应液','cat:product')],native:copy(u.outlets),nativesplit:{},naturalLoss:copy(E.UNIT_TYPES[type].loss)}
u.mx.three.forEach((o,i)=>o.phase=['g','s','l'][i]);u.mx.native=[];u.mx.modules=type==='reactor'?[1,2,3,4]:[2,4];u.mx.hiddenModules=[];u.mx.phaseWeights={};return u
}
function blank(name,subs=[]){return {id:uid('d'),name,substances:copy(subs),basis:{period:'year',unit:'t',batchesPerYear:300},units:[],correctMass:defaultCorrection}}
function example(){
let d=blank('示例装置',W.pool.slice(0,5)),a=makeUnit('reactor','酯化反应'),b=makeUnit('distill','粗酯分离'),x=a.mx
x.cols=['s1','s2','s3','s0','s4'].map((s,i)=>column(s,i>=2));x.basis=x.cols[0].id;x.X=90
Object.assign(x.cols[1],{title:'乙酸溶液',mix:true,purity:98,carry:'s0',excess:1.05,loss:0.1})
x.rx=[reaction('酯化',60,[1,1,1,1,0]),reaction('乙醇脱水',40,[1,0,0,1,1])]
x.alloc.s4=[100,0];x.three[2].dest='next';x.post=[{sid:'s3',rate:.03,lu:'pct',id:uid('e')}]
b.mx.three[0].name='分离尾气';b.mx.three[2].name='粗酯产品';b.mx.alloc.s1=[5,0];b.mx.alloc.s0=[2,0];d.units=[a,b];return d
}
const fmtM=n=>n>0?fmt(n,3):'', ratio4=v=>fmt(v,4), act4=v=>fmt(v,4)
const clean=v=>!Number.isFinite(v)?v:Math.abs(v)<1e-10?0:Number(v.toFixed(10))
const molFmt=v=>fmt(v,4)
const exact=v=>fmt(v,4)
const matName=sid=>U.R?.S[sid]?.name||sn(sid)
const rxUses=(x,sid)=>x.reactionMode==='step'?!!x.step?.steps.some(r=>r.re[sid]>0):x.rx.some(br=>x.cols.some((c,j)=>c.sid===sid&&!c.product&&br.nu[j]>0))
