from pathlib import Path
import hashlib,json
root=Path(__file__).resolve().parent.parent
release=root/'正式版本/V1.6.2'
target=release/'文件校验-Artifact-Manifest.json'
files=[*release.rglob('*')]
for d in ('src','vendor','scripts','tests','版本说明-Version-Records'):
    files.extend((root/d).rglob('*'))
entries={}
for p in sorted(set(files)):
    if not p.is_file() or p==target or '__pycache__' in p.parts:continue
    b=p.read_bytes()
    entries[p.relative_to(root).as_posix()]={'size':len(b),'sha256':hashlib.sha256(b).hexdigest(),'git_blob':hashlib.sha1(b'blob '+str(len(b)).encode()+b'\0'+b).hexdigest()}
target.write_text(json.dumps(entries,ensure_ascii=False,indent=2)+'\n')
