"""Independent original snapshot post-check. Only two user-approved example labels normalize; never normalize mass or amounts."""
import json,sys
from pathlib import Path
from compare import deep_diff
old,new=map(Path,sys.argv[1:3])
def norm(v):
 if isinstance(v,str):return v.replace('水解用水（试分）','水解用水').replace('水洗用水（试分）','水洗用水')
 if isinstance(v,list):return [norm(x) for x in v]
 if isinstance(v,dict):return {k:norm(x) for k,x in v.items()}
 return v
total=fails=0
for folder in ['solve','micro','xlsx','scen']:
 a={p.relative_to(old) for p in (old/folder).rglob('*.json')};b={p.relative_to(new) for p in (new/folder).rglob('*.json')}
 passed=0
 for p in sorted(a|b):
  total+=1
  if p not in a or p not in b:print('FAIL missing',p);fails+=1;continue
  d=deep_diff(norm(json.loads((old/p).read_text())),norm(json.loads((new/p).read_text())),limit=50)
  if d:print('FAIL',p,*d,sep='\n');fails+=1
  else:passed+=1
 print(f'{folder}: {passed}/{len(a|b)} after approved label-only normalization')
print(f'NUMERIC/STRUCTURED: {total-fails}/{total}; failures={fails}')
sys.exit(bool(fails))
