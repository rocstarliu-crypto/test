"""限流：串行工作流，从前次 EIA 实际作业完成起保守等待 600 秒。
不按固定周期空跑；不发起其他 Actions。API异常则阻断，绝不跳过测试。
"""
import os,urllib.request,json,datetime as d,time,sys
def wait_needed(previous,now):
 return max(0,600-(now-previous).total_seconds())
if '--self-test' in sys.argv:
 t=d.datetime(2026,1,1,tzinfo=d.timezone.utc)
 for x,z in ((0,600),(1,599),(599,1),(600,0),(601,0)):assert wait_needed(t,t+d.timedelta(seconds=x))==z
 print('PASS 十分钟边界、同秒、599/600/601秒');sys.exit()
repo=os.environ['GITHUB_REPOSITORY']; run=int(os.environ['GITHUB_RUN_ID']); token=os.environ['GH_TOKEN']
req=urllib.request.Request(f'https://api.github.com/repos/{repo}/actions/runs?per_page=100',headers={'Authorization':'Bearer '+token,'Accept':'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'})
with urllib.request.urlopen(req,timeout=25) as r: data=json.load(r)
prior=[]
for x in data['workflow_runs']:
 if x['id']==run:
  # 手动重新运行也必须等待；由 API 当前 attempt 的创建时间以外取上次 attempt
  if int(os.environ.get('GITHUB_RUN_ATTEMPT','1'))>1:
   url=f'https://api.github.com/repos/{repo}/actions/runs/{run}/attempts/{int(os.environ["GITHUB_RUN_ATTEMPT"])-1}'
   with urllib.request.urlopen(urllib.request.Request(url,headers=req.headers),timeout=25) as z: old=json.load(z)
   prior.append(old['updated_at'])
  continue
 if not x['path'].startswith('.github/workflows/eia-') or ('material-balance' not in x['path'] and 'v16' not in x['path']):continue
 # unrelated cloud workflow is deliberately excluded. All previously completed EIA runs.
 if x['status']=='completed':prior.append(x['updated_at'])
 elif x['status']=='in_progress':raise RuntimeError('其他物料平衡 Actions 正执行，禁止并行启动')
if prior:
 last=max(d.datetime.fromisoformat(x.replace('Z','+00:00')) for x in prior)
 now=d.datetime.now(d.timezone.utc);wait=wait_needed(last,now)
 print('前次结束 UTC:',last.isoformat(),'本次最少等待秒数:',round(wait,2),flush=True)
 if wait>0:time.sleep(wait+1)
print('PASS 限流：开始本次验收 UTC',d.datetime.now(d.timezone.utc).isoformat(),flush=True)
