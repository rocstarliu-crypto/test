from pathlib import Path
import sys, json, hashlib, base64
root=Path(__file__).resolve().parent.parent
groups=json.loads((root/'scripts/manifest.json').read_text())
read=lambda n:(root/n).read_text(encoding='utf-8')
scripts=[''.join(map(read,parts)) for parts in groups]
html=read('src/ui/shell.html')
hashes=' '.join("'sha256-"+base64.b64encode(hashlib.sha256(x.encode()).digest()).decode()+"'" for x in scripts)
for i,x in enumerate(scripts):
 assert html.count('{{SCRIPT_'+str(i)+'}}')==1
 html=html.replace('{{SCRIPT_'+str(i)+'}}',x)
html=html.replace('{{CSP_HASHES}}',hashes)
p=Path(sys.argv[1]) if len(sys.argv)>1 else root/'dist/EIA_Material_Balance_V1.5.1_Project_A.html'
p.parent.mkdir(parents=True,exist_ok=True);p.write_text(html,encoding='utf-8')
print(p,hashlib.sha256(p.read_bytes()).hexdigest())
