"""Generate README, register and changelog from canonical version records; keep historical text."""
from pathlib import Path
import json,re
root=Path(__file__).resolve().parent.parent
records=[]
for p in (root/'版本说明-Version-Records').glob('V*.md'):
    txt=p.read_text()
    raw,body=txt.split('\n',1)
    meta=json.loads(raw.removeprefix('<!-- ').removesuffix(' -->'))
    records.append((meta,body.strip().replace("](../","](")))
records.sort(key=lambda r:tuple(map(int,r[0]['version'][1:].split('.'))), reverse=True)
assert records
m=records[0][0]
def replace_section(s,id,section,anchor):
    start=f'<!-- GENERATED:{id}:BEGIN -->'
    end=f'<!-- GENERATED:{id}:END -->'
    new=start+'\n'+section.rstrip()+'\n'+end+'\n'
    if start in s:return re.sub(re.escape(start)+r'[\s\S]*?'+re.escape(end)+r'\n?',lambda _:new,s,count=1)
    i=s.index(anchor);return s[:i]+new+s[i:]
# Keep all historical entries, render only current/future version records.
p=root/'版本更新总记录-Version-Register.md';s=p.read_text()
rows='\n'.join(f"| [{x['version']}](#{x['version'].lower().replace('.','')}) | {x['base']} Project_A | {x['date']} | {x['summary']} | [查看原件](正式版本/{x['version']}/) |" for x,_ in records)
# Don't insert HTML comments into markdown table body: use contiguous rows only.
for x,_ in records:s=re.sub(r'\| \['+re.escape(x['version'])+r'\]\([^\n]+\n','',s)
i=s.index('| [V1.4.7]');s=s[:i]+rows+'\n'+s[i:]
blocks='\n\n'.join(f"### {x['version']}\n\n**基础版本：** {x['base']} Project_A　｜　**交付日期：** {x['date']}\n\n{body}" for x,body in records)
s=replace_section(s,'register',blocks,'### V1.4.7');p.write_text(s)
p=root/'CHANGELOG-版本变更说明.md';s=p.read_text()
blocks='\n\n'.join(f"## {x['version']} — {x['date']}\n\n**基础版本：** {x['base']} Project_A ｜ **类别：** {x['summary']}\n\n{body}" for x,body in records)
s=replace_section(s,'changelog',blocks,'## V1.4.7 —');p.write_text(s)
p=root/'README-使用说明.md';s=p.read_text()
s=re.sub(r'当前交付版本：V[\d.]+',f"当前交付版本：{m['version']}",s,count=1)
s=re.sub(r'## 最新成果\n[\s\S]*?(?=## 使用说明)',f"""## 最新成果

| 成果 | 文件 |
|---|---|
| 项目网页 | [EIA_Material_Balance_{m['version']}_Project_A.html](正式版本/{m['version']}/EIA_Material_Balance_{m['version']}_Project_A.html) |
| 完整交付包 | [EIA_{m['version']}_Complete.zip](正式版本/{m['version']}/EIA_{m['version']}_Complete.zip) |
| 多产品案例二备份 | [EIA_{m['version']}_Case_2.json](正式版本/{m['version']}/EIA_{m['version']}_Case_2.json) |
| 本次测试 | [测试报告及日志](正式版本/{m['version']}/测试成果/) |
| 历史Excel公式核查（V1.4.4旧口径） | [EIA_Project_A_Formula_Audit_V1.4.4.xlsx](正式版本/V1.4.4/EIA_Project_A_Formula_Audit_V1.4.4.xlsx) |

""",s,count=1)
s=re.sub(r'(?m)^V1\.[45]\.\d+为用户确认.*$' ,f"{m['version']}：{m['summary']}。历史版本及原始证据保持；已确认设计不得擅改。主文档文件名中英双语、正文中文。根目录 README.md、AGENTS.md 仅作兼容入口。",s,count=1)
p.write_text(s)
