"""与未动过的原独立工具互补：不能把失败分类全部白名单。
精确比对完整文件清单/哈希，批准差异必须匹配路径和新旧哈希（空值表示新增/删除）。
"""
import json,sys
from pathlib import Path
a,b,scope=map(Path,sys.argv[1:4])
m,n=(json.loads((x/'manifest.json').read_text()) for x in (a,b))
assert not m.get('notes') and not n.get('notes'),(m.get('notes'),n.get('notes'))
s=json.loads(scope.read_text())
allow={x['path']:x for x in s.get('snapshot_diffs',[])}
assert len(allow)==len(s.get('snapshot_diffs',[]))
diff=[{'path':k,'before':m['files'].get(k),'after':n['files'].get(k)} for k in sorted(set(m['files'])|set(n['files'])) if m['files'].get(k)!=n['files'].get(k)]
Path('snapshot-differences.json').write_text(json.dumps(diff,ensure_ascii=False,indent=2))
bad=[]
for x in diff:
 e=allow.get(x['path'])
 if not e or not e.get('reason') or not e.get('design_id') or e.get('before')!=x['before'] or e.get('after')!=x['after']:bad.append(x)
 # 数值和原始输入变化绝不作为视觉差异放行；确有用户批准的数值变化须维护专项真实断言，另经批准。
 elif x['path'].startswith(('solve/','micro/','xlsx/')) or x['path'].endswith('.json'):
  bad.append(x)
assert not bad,f'未授权（或须专项计算验证）差异 {len(bad)} : '+str(bad[:7])
assert {x['path'] for x in diff}==set(allow),'审批清单与实际差异未逐一对应'
print('PASS E11 原独立工具逐文件清单：',len(diff),'条明确批准的非数值差异')
