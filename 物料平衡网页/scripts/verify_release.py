from pathlib import Path
import hashlib,json,subprocess,tempfile,sys,re
root=Path(__file__).resolve().parent.parent
old=root/'正式版本/V1.4.7/EIA_Material_Balance_V1.4.7_Project_A.html'
new=root/'正式版本/V1.6.7/EIA_Material_Balance_V1.6.7_Project_A.html'
baseline=root/'正式版本/V1.6.6/EIA_Material_Balance_V1.6.6_Project_A.html'
assert hashlib.sha256(old.read_bytes()).hexdigest()=='e5521d67bead24fcb3b9c954f4ca80ea537e7f6137acc5f7880867a2d2d21191'
assert hashlib.sha256((root/'正式版本/V1.5.0/EIA_Material_Balance_V1.5.0_Project_A.html').read_bytes()).hexdigest()=='4a1e0d0c40e8dc722ef3b0c7486cb754108c99c060f665736513f092396eb130'
manifest=json.loads((new.parent/'文件校验-Artifact-Manifest.json').read_text())
for name,v in manifest.items():
    p=root/name;b=p.read_bytes()
    assert len(b)==v['size'] and hashlib.sha256(b).hexdigest()==v['sha256'] and hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()==v['git_blob'],name
print('PASS file manifest',len(manifest),flush=True)
with tempfile.TemporaryDirectory() as tmp:
    rebuilt=Path(tmp)/new.name
    subprocess.run([sys.executable,root/'scripts/build.py',rebuilt],check=True)
    assert rebuilt.read_bytes()==new.read_bytes(),'build differs'
print('PASS reproducible build',flush=True)
for p in (root/'版本说明-Version-Records').glob('*.md'):
    for ref in re.findall(r'\]\(([^)#]+)\)',p.read_text()):
        if not ref.startswith(('https:','http:')):assert (p.parent/ref).exists(),f'{p}: {ref}'
print('PASS version record links',flush=True)
subprocess.run(['node',root/'tests/Repair_161.cjs',new,new],check=True)
subprocess.run(['node',root/'tests/Unified_Modules_167.cjs',new,baseline],check=True)
for test in ['Micro_166.cjs','Step_160.cjs','Archive_Trace_167.cjs','UI_167.cjs']:
    subprocess.run(['node',root/'tests'/test,new],check=True)
subprocess.run(['node',root/'tests/Joint_Step_166.cjs',baseline,new,new.parent/'测试成果/Project_A_Sequential_Fixture.json'],check=True)
subprocess.run(['node',root/'tests/Case2_166.cjs',baseline,new,new.parent/'EIA_V1.6.7_Case_2.json'],check=True)
