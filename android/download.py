"""Fetch the project-local compiler archives. No machine-wide SDK is needed."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
from hashlib import sha1,sha256
import subprocess,zipfile,time
base=Path('tmp/android-tools')
(base/'parts').mkdir(parents=True,exist_ok=True)
google='https://dl.google.com/android/repository/'
sources={
'jdk':('https://corretto.aws/downloads/resources/17.0.21.1.2/amazon-corretto-17.0.21.1.2-windows-x64-jdk.zip',188398640,sha256,'2c8f079d861a42574718085186dccd0a15376dd6922f6abd395b4be436d780c2','jdk.zip'),
'tools':(google+'build-tools_r36_windows.zip',58699878,sha1,'f16ccffd34de8790dede813a6c7d8e2c11a27b50','build-tools_r36_windows.zip'),
'platform':(google+'platform-36_r02.zip',65878410,sha1,'2c1a80dd4d9f7d0e6dd336ec603d9b5c55a6f576','platform-36_r02.zip')}
chunk=2000000
def fetch(target,offset):
 url,total,_,_,file=sources[target]
 end=min(offset+chunk,total)
 part=base/'parts'/f'{target}.{offset:09d}'
 def progress():return part.stat().st_size if part.exists() else 0
 for j in range(6):
  if progress()==end-offset:return part
  if (base/file).exists() and (base/file).stat().st_size>=end:
   with (base/file).open('rb') as f:
    f.seek(offset);old=f.read(end-offset)
   if len(old)==end-offset:part.write_bytes(old);return part
  start=offset+progress()
  if start>=end:raise ValueError(part)
  out=subprocess.run(['curl.exe','-fsSL','--connect-timeout','18','--max-time','125','--range',f'{start}-{end-1}','-w','%{http_code}',url],capture_output=True)
  if out.stdout[-3:]==b'206' and len(out.stdout)-3<=end-start:
   with part.open('ab') as h:h.write(out.stdout[:-3])
  if progress()==end-offset:return part
  time.sleep(j+1)
 raise RuntimeError(str(part))
def assemble(target):
 _,size,algo,want,_=sources[target]
 path=base/(target+'.full.zip')
 digest=algo()
 with path.open('wb') as dest:
  for start in range(0,size,chunk):
   buf=(base/'parts'/f'{target}.{start:09d}').read_bytes()
   digest.update(buf);dest.write(buf)
 if digest.hexdigest()!=want:raise ValueError('File checksum: '+target+' '+digest.hexdigest())
 print(target,'verified',sha256(path.read_bytes()).hexdigest(),flush=True)
 with zipfile.ZipFile(path) as z:z.extractall(base/target)
 print(target,'extracted',flush=True)
if __name__=='__main__':
 work=[(k,n) for n in range(0,max(a[1] for a in sources.values()),chunk) for k,v in sources.items() if n<v[1]]
 counts={k:sum(t==k for t,n in work) for k in sources}
 with ThreadPoolExecutor(12) as pool:
  jobs={pool.submit(fetch,k,n):k for k,n in work}
  for j,f in enumerate(as_completed(jobs),1):
   k=jobs[f];f.result();counts[k]-=1
   if j%10==0:print(j,len(work),counts,flush=True)
   if not counts[k]:assemble(k)

