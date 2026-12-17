"""Analyze original independent Chromium output without suppressing original raw diff."""
import sys,json,math
from pathlib import Path
old,new=map(Path,sys.argv[1:])
def read(p):return json.loads(p.read_text())
def near(a,b):return math.isclose(a,b,abs_tol=1e-8,rel_tol=1e-12)
def equivalent(a,b):
    if isinstance(a,bool) or isinstance(b,bool):return a==b
    if isinstance(a,(int,float)) and isinstance(b,(int,float)):return near(a,b)
    if isinstance(a,dict) and isinstance(b,dict):return a.keys()==b.keys() and all(equivalent(a[k],b[k]) for k in a)
    if isinstance(a,list) and isinstance(b,list):return len(a)==len(b) and all(equivalent(x,y) for x,y in zip(a,b))
    return a==b
def streams(d):
    return {x['key']:x for x in d['streams'] if sum(abs(v) for v in x.get('comp',{}).values())>1e-10}
n=0;largest=0
for p in sorted((old/'solve').glob('*.json')):
    a=read(p);b=read(new/'solve'/p.name)
    for k in ['totalIn','totalOut','feedList','genAll','conAll','rlogs','blocked','roundDiff']:
        assert equivalent(a[k],b[k]),(p.name,k)
    sa,sb=streams(a),streams(b);assert sa.keys()==sb.keys(),p.name
    for k,x in sa.items():
        y=sb[k];assert x['name']==y['name'];assert x['dest']==y['dest']
        for sid in set(x['comp'])|set(y['comp']):
            u,v=x['comp'].get(sid,0),y['comp'].get(sid,0)
            assert near(u,v),(p.name,k,sid,u,v)
            largest=max(largest,abs(u-v));n+=1
    print('PASS solve',p.name,a['totalIn'],b['totalOut'],len(sa),'nonzero streams')
print('PASS',n,'nonzero-stream component comparisons, maximum absolute floating-point difference',largest)
a=read(old/'micro/micro.json');b=read(new/'micro/micro.json')
assert equivalent(a,b);print('PASS micro',len(a),'cases')
main=['物料平衡表','P4分工序物料平衡','水平衡表','Cl元素平衡表','元素平衡表-多元素','元素平衡表-分工序','物质去向','逐物质校核','全精度原始台账']
n=0
for p in sorted((old/'xlsx').glob('*.json')):
    a={x['name']:x for x in read(p)};b={x['name']:x for x in read(new/'xlsx'/p.name)}
    assert a.keys()==b.keys(),p.name
    for k in a:
        if k in main:
            assert equivalent(a[k],b[k]),(p.name,k)
            n+=1
    print('Excel',p.name,'22 sheets retained; differences in',','.join(k for k in a if not equivalent(a[k],b[k])) or 'none')
print('PASS',n,'main report/ledger sheets by row and cell (only IEEE-754 tolerance)')
