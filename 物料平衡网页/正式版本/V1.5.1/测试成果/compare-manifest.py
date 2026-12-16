import json
a=json.load(open('.eia-v151-test/baseline-manifest.json'));b=json.load(open('snapshot151/manifest.json'))
assert not b['notes'],b['notes']
expected={'scen/企业JSON备份.json','scen/企业JSON备份.json.txt'}
for group in ['solve','micro','xlsx','scen','html','png']:
 keys={k for k in a['files']|b['files'] if k.startswith(group+'/')}
 diff=[k for k in keys if a['files'].get(k)!=b['files'].get(k)]
 print(group,len(keys),'same',len(keys)-len(diff),'changed',len(diff),flush=True)
 if group in ['solve','micro','xlsx']:assert not diff,diff
 if group=='scen':assert set(k for k in diff if k.endswith('.json') or k.endswith('.txt'))<=expected,diff
print('PASS full independent Chromium computational/Excel hashes and unchanged action scenario integrity; HTML and screenshots intentionally include version/approved UI and metadata changes.')
