from pathlib import Path
import subprocess,hashlib,tempfile,zipfile,sys
p=Path(__file__).resolve().parent.parent
old=p/'正式版本/V1.6.6/EIA_Material_Balance_V1.6.6_Project_A.html'
original=p/'正式版本/V1.6.8/EIA_Material_Balance_V1.6.8_Project_A.html'
new=p/'正式版本/V1.6.8/修订-Repair/EIA_Material_Balance_V1.6.8_Project_A.html'
t=p/'tests/acceptance'; fx=t/'fixtures/Project_A_Sequential_Fixture.json'; hist=t/'fixtures/V1.6.6_Historical_Examples.json'
assert hashlib.sha256(old.read_bytes()).hexdigest()=='4a70681884f2df125acc031779ff7779ea43dc4e233d70ed9e362fdb62a176e7'
assert hashlib.sha256(original.read_bytes()).hexdigest()=='a29196770db500ecaf84c54deb24cfc30bb05965e9e0106bb7407624b82892d9'
assert hashlib.sha256(new.read_bytes()).hexdigest()=='63dd8f863e69b26ccc6e6dd870ce28a5d5ea1ff5d8d1a51ad80f1d12b18f2f72'
with tempfile.TemporaryDirectory() as tmp:
    out=Path(tmp)/'rebuilt.html';subprocess.run([sys.executable,p/'scripts/build.py',out],check=True);assert out.read_bytes()==new.read_bytes()
with zipfile.ZipFile(p/'正式版本/V1.6.6/EIA_V1.6.6_Complete.zip') as z:
    for f in (p/'src/engine').glob('*.js'):assert f.read_bytes()==z.read(f.relative_to(p).as_posix()),f
r=subprocess.run(['node',t/'business.cjs',old,fx]);assert r.returncode==1
for script,args in [('business.cjs',[new,fx]),('micro.cjs',[new,hist]),('archive-trace.cjs',[new,hist]),('unlink.cjs',[new]),('copy-archive.cjs',[old,new]),('exports.cjs',[old,new])]:
    subprocess.run(['node',t/script,*args],check=True)
print('PASS reproducible build, immutable engine, pinned historical baseline, permanent business tests')
