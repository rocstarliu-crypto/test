"""Fail-closed 范围门禁；以用户批准后、开发前独立 Git 提交的范围清单为依据。
不证明人类身份/授权真实性；管理员应把本检查设为保护分支必需检查。"""
import json,subprocess,hashlib,sys,re
from pathlib import Path
root=Path(subprocess.check_output(['git','rev-parse','--show-toplevel'],text=True).strip())
osroot=root/'物料平衡网页'; scope=osroot/'tests/acceptance/本次授权范围-Authorized-Scope.json'
S=scope.relative_to(root).as_posix()
def git(*args):return subprocess.check_output(['git','-C',str(root),*args])
def names(*args):return {x.decode() for x in git('diff','--name-only','-z',*args).split(b'\0') if x}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
s=json.loads(scope.read_text());base=s['base_commit']
assert re.fullmatch('[0-9a-f]{40}',base)
git('merge-base','--is-ancestor',base,'HEAD')
assert s['approval'] and s['design_ids'] and s['candidate_html'] and s['baseline_html']
allowed=set(s['allowed_paths']);assert S in allowed and len(allowed)==len(s['allowed_paths'])
assert all(x.startswith('物料平衡网页/') or x=='.github/workflows/eia-material-balance-regression.yml' for x in allowed),allowed
commits=git('log','--reverse','--format=%H',base+'..HEAD','--',S).decode().splitlines()
assert len(commits)==1,'本次授权清单必须先独立提交且禁止在开发后追加放宽：'+str(commits)
approval=commits[0];assert names(approval+'^',approval)=={S},'批准提交必须只含授权清单'
assert git('rev-parse',approval+'^').decode().strip()==base,'授权必须基于指定基准'
diff=names(base,'HEAD')
assert diff<=allowed,'超出本次授权范围：'+str(sorted(diff-allowed))
assert diff-{S},'候选尚未开发，不能发布'
for anchor in ('66ee9c1112cfc7bf4063a40386e09fb6368d4aad',base):
 changes=git('diff','--no-renames','--name-status','-z',anchor,'HEAD','--','物料平衡网页/正式版本','物料平衡网页/历史档案').split(b'\0')
 for status,p in zip(changes[0::2],changes[1::2]):
  if status:assert status==b'A',f'禁止覆盖/删除历史文件: {p.decode()} {status.decode()}'
# 沿用已归档版本文件名，非源码重建的另一份文件禁止发布
cand=root/s['candidate_html']; baseline=root/s['baseline_html']
assert cand.is_file() and baseline.is_file()
assert 'D' in ''.join(s['design_ids'])
assert sha(baseline)==s['baseline_sha256'],'基准文件不匹配'
if s['kind']=='test-only':
 assert cand==baseline,'测试管理不得切换版本'
 assert not any('/src/' in x or '/vendor/' in x or '/正式版本/' in x or '/历史档案/' in x or x.endswith('/DESIGN-设计与计算规范.md') for x in diff),'测试管理未经授权改变设计/程序/历史'
else:
 assert cand!=baseline and s['candidate_html'] in allowed
for f in s.get('immutable_paths',[]):
 assert f not in diff,'保护文件变更: '+f
print('PASS E13/D17/D19/D23/D55 授权范围（基准、独立审批提交、变更清单、历史保护）')
print('授权说明：'+s['approval']);print('基准 SHA256:'+sha(baseline));print('候选 SHA256:'+sha(cand));print('实际改动：\n'+'\n'.join(sorted(diff)))
# 测试结果使用候选构建文件的 SHA；不同文件不得复用证据
