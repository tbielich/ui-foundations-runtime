import json,subprocess,urllib.request,hashlib,base64,tarfile,io,datetime
from pathlib import Path
out=Path('docs/evidence/release-consistency-2026-11-28')
def git(*a): return subprocess.check_output(['git',*a],text=True).strip()
p=json.load(urllib.request.urlopen('https://registry.npmjs.org/ui-foundations'))
r=json.loads(subprocess.check_output(['gh','api','repos/tbielich/ui-foundations-runtime/releases?per_page=100']))
tags={t:git('rev-parse',f'{t}^{{commit}}') for t in git('tag','--list').splitlines()}
rows=[]
for v in sorted(set(p['versions'])|{t[1:] for t in tags},key=lambda v:tuple(map(int,v.split('.')))):
 t='v'+v;m=p['versions'].get(v);release=next((x for x in r if x['tag_name']==t),None)
 tagged={}
 if t in tags:
  for f in ['package.json','package-lock.json']:
   try:
    d=json.loads(git('show',f'{tags[t]}:{f}'));tagged[f]={'name':d.get('name'),'version':d.get('version')}
    if f.endswith('lock.json'):tagged[f]['rootVersion']=d.get('packages',{}).get('',{}).get('version')
   except subprocess.CalledProcessError:tagged[f]=None
 rows.append({'version':v,'tagCommit':tags.get(t),'npmGitHead':m.get('gitHead') if m else None,'npmPublishedAt':p['time'].get(v),'npmDist':m.get('dist') if m else None,'githubRelease':release['html_url'] if release else None,'taggedMetadata':tagged})
m=p['versions']['1.2.0'];data=urllib.request.urlopen(m['dist']['tarball']).read();sha1=hashlib.sha1(data).hexdigest();integrity='sha512-'+base64.b64encode(hashlib.sha512(data).digest()).decode()
assert sha1==m['dist']['shasum'] and integrity==m['dist']['integrity']
with tarfile.open(fileobj=io.BytesIO(data),mode='r:gz') as tar:
 manifest=json.load(tar.extractfile('package/package.json'))
 changelog=tar.extractfile('package/CHANGELOG.md').read().decode()
 assert manifest['version']=='1.2.0' and manifest['name']=='ui-foundations'
 assert changelog.strip()==git('show','v1.2.0:CHANGELOG.md').strip()
snapshot={'observedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'source':git('rev-parse','HEAD'),'registry':'https://registry.npmjs.org/ui-foundations','distTags':p['dist-tags'],'versions':rows,'tarball120':{'sha1':sha1,'integrity':integrity,'bytes':len(data),'manifestMatches':True,'changelogMatchesTag':True}}
(out/'inventory.json').write_text(json.dumps(snapshot,indent=2)+'\n');(out/'github-releases-after.json').write_text(json.dumps(r,indent=2)+'\n')
print(json.dumps([{k:row[k] for k in ['version','tagCommit','npmGitHead','githubRelease']} for row in rows],indent=2))
