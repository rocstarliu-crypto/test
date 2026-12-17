from pathlib import Path
import json,sys,subprocess,hashlib,os
root=Path.cwd(); p=root/'物料平衡网页';t=p/'tests/acceptance'
s=json.loads((t/'本次授权范围-Authorized-Scope.json').read_text());candidate=root/s['candidate_html'];base=root/s['baseline_html'];hist=t/'fixtures/V1.6.6_Historical_Examples.json';fx=t/'fixtures/Project_A_Sequential_Fixture.json'
out=root/'ci-evidence';out.mkdir(exist_ok=True); rows=[]
def run(id,args,cwd=None):
 print('\nRUN',id,*map(str,args),flush=True)
 with (out/(id+'.log')).open('w') as f:
  cmd=subprocess.run(list(map(str,args)),cwd=cwd,stdout=f,stderr=subprocess.STDOUT)
 print((out/(id+'.log')).read_text(errors='replace')[-5000:],flush=True)
 rows.append({'id':id,'exit':cmd.returncode})
 return cmd.returncode
def node(id,name,*args):
 return run(id,['node',t/name,*args])
# run each group even if previous test fails; no artificial pass.
run('E13-scope',[sys.executable,t/'ci-gate.py'])
run('E14-build',[sys.executable,p/'scripts/build.py',out/'built.html'])
same=(out/'built.html').is_file() and (out/'built.html').read_bytes()==candidate.read_bytes();rows.append({'id':'E14-identical-HTML','exit':0 if same else 1})
# legacy frozen V1.6.8 full baseline dedicated old red check (keep the old history as-is)
run('E15-frozen-history',[sys.executable,p/'scripts/verify_release.py'])
for id,name,args in [('A01-A05-A09','business.cjs',[candidate,fx]),('A06-A07-micro','micro.cjs',[candidate,hist]),('A11-A13','archive-trace.cjs',[candidate,hist]),('A08','unlink.cjs',[candidate]),('A13-copy','copy-archive.cjs',[base,candidate]),('A10-model','exports.cjs',[base,candidate])]:
 node(id,name,*args)
for id,name,args in [('D45-joint','Joint_Step_166.cjs',[base,candidate,fx]),('D45-case2','Case2_161.cjs',[candidate,base,p/'正式版本/V1.6.6/EIA_V1.6.6_Case_2.json']),('D47-feed','UI_161.cjs',[candidate])]:run(id,['node',p/'tests'/name,*args])
node('E01-E07-fresh','from-zero-browser.cjs',candidate,out/'fresh')
node('A07-pending-name','pending-name.cjs',base,candidate,fx,out/'pending-name')
layout=out/'layout';layout.mkdir(exist_ok=True)
run('A02-real-layout',['node',t/'browser.cjs',candidate,fx],cwd=layout)
node('A10-real-export','exports-browser.cjs',candidate,out/'office')
run('D43-D44-office',[sys.executable,t/'verify-office.py',out/'office'])
# comparison of actual snapshots. Independent tool unchanged; baseline and candidate same pathname basename.
original=p/'正式版本/V1.6.6/测试成果'
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(max_workers=2) as pool:
 jobs=[pool.submit(run,'E11-'+side,['node',original/'snapshot.js',file,out/(side+'-results')]) for side,file in [('old',base),('new',candidate)]]
 for j in jobs:j.result()
if all((out/(z+'-results')/'manifest.json').exists() for z in ('old','new')):
 raw=run('E11-raw',[sys.executable,original/'compare.py',out/'old-results',out/'new-results','--report',out/'independent-original.md'])
 # Raw nonzero may only be resolved by explicit hash approval gate; never ignore unexpected tool exit.
 gate=run('E11-gate',[sys.executable,t/'independent-gate.py',out/'old-results',out/'new-results',t/'本次授权范围-Authorized-Scope.json'],cwd=out)
 if raw==1 and gate==0:rows[-2]['exit']=0;rows[-2]['raw_exit']=1
else:rows.append({'id':'E11-missing','exit':1})
result={'candidate_sha256':hashlib.sha256(candidate.read_bytes()).hexdigest(),'commit':os.environ.get('GITHUB_SHA','local'),'tests':rows,'pass':all(r['exit']==0 for r in rows)}
(out/'gate-result.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
summary='## 物料平衡永久验收\n\n| 检查 | 状态 |\n|---|---|\n'+''.join('| '+r['id']+' | '+('通过' if r['exit']==0 else '未通过')+' |\n' for r in rows)
summary+='\n候选 SHA256: '+result['candidate_sha256']+'\n提交: '+result['commit']+'\n'+('允许进入发布复核；私有项目及桌面应用另行实际验收。' if result['pass'] else '禁止发布。')
print(summary)
if os.getenv('GITHUB_STEP_SUMMARY'):
 with open(os.environ['GITHUB_STEP_SUMMARY'],'a') as f:f.write(summary+'\n')
sys.exit(0 if result['pass'] else 1)
