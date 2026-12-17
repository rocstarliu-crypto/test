"""与未动过的原独立工具互补：不能把失败分类全部白名单。
精确比对完整文件清单/哈希，批准差异必须匹配路径和新旧哈希（空值表示新增/删除）。
"""
import json,sys,datetime,re,hashlib
from pathlib import Path
a,b,scope=map(Path,sys.argv[1:4])
m,n=(json.loads((x/'manifest.json').read_text()) for x in (a,b))
assert not m.get('notes') and not n.get('notes'),(m.get('notes'),n.get('notes'))
s=json.loads(scope.read_text())
allow={x['path']:x for x in s.get('snapshot_diffs',[])}
assert len(allow)==len(s.get('snapshot_diffs',[]))
diff=[{'path':k,'before':m['files'].get(k),'after':n['files'].get(k)} for k in sorted(set(m['files'])|set(n['files'])) if m['files'].get(k)!=n['files'].get(k)]
Path('snapshot-differences.json').write_text(json.dumps(diff,ensure_ascii=False,indent=2))
bad=[];technical=[];approved=[];used=set()
def exact_timestamp_only(path):
 # Strictly remove one exporter-generated timestamp. Preserve every other byte-equivalent JSON value including input and results.
 left,right=[json.loads((d/path).read_text()) for d in (a,b)]
 values=[]
 for o in (left,right):
  t=o['_eia151'].pop('savedAt')
  assert isinstance(t,str) and re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z',t)
  datetime.datetime.fromisoformat(t.replace('Z','+00:00'));values.append(t)
 return (json.dumps(left,sort_keys=True,ensure_ascii=False)==json.dumps(right,sort_keys=True,ensure_ascii=False),values)
for x in diff:
 if x['path']=='scen/企业JSON备份.json.txt':
  ok,times=exact_timestamp_only(x['path'])
  if ok:technical.append({**x,'reason':'仅 _eia151.savedAt 系统生成时间戳不同，全部其他字段精确相同','timestamps':times});continue
 e=allow.get(x['path'])
 if not e or not e.get('reason') or not e.get('design_id') or e.get('before')!=x['before'] or e.get('after')!=x['after']:bad.append(x)
 # 数值和原始输入变化绝不作为视觉差异放行；确有用户批准的数值变化须维护专项真实断言，另经批准。
 elif x['path'].startswith(('solve/','micro/','xlsx/')) or x['path'].endswith('.json'):
  bad.append(x)
 else:used.add(x['path']);approved.append({**x,'reason':e['reason'],'design_id':e['design_id']})
Path('snapshot-adjudication.json').write_text(json.dumps({'technical':technical,'approved':approved,'unexpected':bad},ensure_ascii=False,indent=2))
assert not bad,f'未授权（或须专项计算验证）差异 {len(bad)} : '+str(bad[:7])
assert used==set(allow),'审批清单与实际差异未逐一对应'
print('PASS E11 原独立工具逐文件清单：',len(approved),'条明确批准的非数值差异；',len(technical),'条纯导出时间戳差异（其余字段严格相等）')
