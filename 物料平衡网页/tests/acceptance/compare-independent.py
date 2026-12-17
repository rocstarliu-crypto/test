from pathlib import Path
import json,sys
from collections import Counter
p=Path(sys.argv[1])
read=lambda n:json.loads((p/n).read_text())
a,b=[read(x+'/manifest.json') for x in ('old-results','new-results')]
assert not a['notes'] and not b['notes'],(a['notes'],b['notes'])
fa,fb=a['files'],b['files'];missing=set(fa)-set(fb);new=set(fb)-set(fa)
removed=('d16h0','d5x218','d6e0cv')
assert not new,new
assert all(any('/'+id in k for id in removed) for k in missing),missing
common=set(fa)&set(fb);diff={k for k in common if fa[k]!=fb[k]}
assert not any(k.startswith(('solve/','xlsx/')) for k in diff)
x,y=[read(k+'/micro/micro.json') for k in ('old-results','new-results')]
assert all(x[k]==v for k,v in y.items())
assert all(k.split('@')[0] in removed for k in set(x)-set(y))
other={k for k in diff if k.startswith('scen/') and not k.endswith(('.html','.png'))}
assert other=={'scen/企业JSON备份.json.txt','scen/企业JSON备份.json','scen/复制装置.json'},other
print('原始完整网页哈希',a['htmlSha256'],b['htmlSha256'])
print('共同计算结果/Excel哈希逐项完全一致；共同微量',len(y),'全部一致；旧默认夹具缺少',len(set(x)-set(y)))
print('原始工具差异：',Counter(k.split('/')[0] for k in missing),'新版无额外文件；共同差异',Counter(k.split('/')[0] for k in diff))
print('三个额外场景哈希为企业备份与复制装置（默认示例数及版本名已变化）；用 copy-archive.cjs 独立复核，不把哈希差异说成原始工具一致。')
