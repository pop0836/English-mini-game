"""Local Android 8+ release build, using Google's build tools and JDK 17 on Windows."""
from pathlib import Path
from make_assets import prepare,ROOT,ASSETS
import subprocess,os,zipfile,hashlib,secrets,shutil,re
import win32crypt

os.chdir(ROOT)
work=Path('tmp/android-build')
cache=Path('tmp/android-tools')
sdk=cache/'tools/android-16'
android=cache/'platform/android-36/android.jar'
keys=Path('android/signing')
store=keys/'wordisland.p12'
secret=keys/'password.dpapi'
output=Path('英语奇遇岛.apk')
def run(*cmd,env=None):
 r=subprocess.run([str(s) for s in cmd],capture_output=True,env=env)
 if r.stderr:print(r.stderr.decode('utf-8' if r.stderr.isascii() else 'gb18030','replace'))
 if r.returncode:
  print(r.stdout.decode('utf-8','replace'))
  raise RuntimeError(f'{cmd[0]} exited with {r.returncode}')
 return r.stdout.decode('utf-8','replace').strip()

def create_or_load_key(bin):
 keys.mkdir(exist_ok=True)
 if store.exists()!=secret.exists():raise RuntimeError('Incomplete signing pair, restore the original private files.')
 if not store.exists():
  if output.exists():raise RuntimeError('Release already exists. Restore signing files before rebuilding.')
  password=secrets.token_hex(32)
  env={**os.environ,'ISLAND_KS_PASS':password}
  fresh=keys/'fresh.p12'
  run(bin/'keytool.exe','-genkeypair','-noprompt','-alias','island','-keyalg','RSA','-keysize','3072',
     '-sigalg','SHA256withRSA','-validity','14610',
     '-dname','CN=Word Island, O=Word Island, C=CN','-storetype','PKCS12','-keystore',fresh,
     '-storepass:env','ISLAND_KS_PASS','-keypass:env','ISLAND_KS_PASS',env=env)
  secret.write_bytes(win32crypt.CryptProtectData(password.encode(), 'Word Island APK signing', None,None,None,1))
  fresh.rename(store)
 password=win32crypt.CryptUnprotectData(secret.read_bytes(),None,None,None,1)[1].decode()
 return {**os.environ,'ISLAND_KS_PASS':password}

def main():
 prepare()
 java_home=next((x.parent.parent for x in (cache/'jdk').glob('*/bin/javac.exe')),None)
 if not java_home or not android.exists() or not (sdk/'aapt2.exe').exists():
  raise SystemExit('Run python android/download.py first')
 bin=java_home/'bin'
 java=bin/'java.exe'
 print(run(java,'-version'))
 classes=work/'classes'
 classes.mkdir(parents=True,exist_ok=True)
 # Keep all paths relative, including when the parent directory has non-ASCII characters.
 run(bin/'javac.exe','-encoding','UTF-8','-source','8','-target','8','-bootclasspath',android,
      '-classpath',sdk/'core-lambda-stubs.jar','-g:none','-d',classes,'android/src/IslandActivity.java')
 run(java,'-cp',sdk/'lib/d8.jar','com.android.tools.r8.D8','--release','--min-api','26','--lib',android,
     '--output',work/'bytecode.zip',*sorted(classes.rglob('*.class')))
 run(sdk/'aapt2.exe','compile','--dir','android/res','-o',work/'resources.zip')
 run(sdk/'aapt2.exe','link','-I',android,'--manifest','android/AndroidManifest.xml',
     '--min-sdk-version','26','--target-sdk-version','36','-o',work/'shell.apk',work/'resources.zip')
 files=[ASSETS/'index.html',ASSETS/'hero.png',ASSETS/'isles.png',*sorted((ASSETS/'audio').glob('*.ogg'))]
 with zipfile.ZipFile(work/'bytecode.zip') as dex,zipfile.ZipFile(work/'shell.apk','a') as apk:
  apk.writestr('classes.dex',dex.read('classes.dex'),compress_type=zipfile.ZIP_DEFLATED)
  for f in files:
   apk.write(f, f.relative_to(work.resolve()).as_posix(),zipfile.ZIP_DEFLATED if f.suffix=='.html' else zipfile.ZIP_STORED)
 run(sdk/'zipalign.exe','-f','4',work/'shell.apk',work/'aligned.apk')
 signing=create_or_load_key(bin)
 signer=[java,'-jar',sdk/'lib/apksigner.jar']
 result=work/'release.apk'
 run(*signer,'sign','--ks',store,'--ks-key-alias','island','--ks-pass','env:ISLAND_KS_PASS',
     '--key-pass','env:ISLAND_KS_PASS','--v1-signing-enabled','true','--v2-signing-enabled','true',
     '--v3-signing-enabled','true','--v4-signing-enabled','false','--out',result,work/'aligned.apk',env=signing)
 verification=run(*signer,'verify','--verbose','--print-certs','--min-sdk-version','26',result)
 print(verification)
 assert 'Verified using v2 scheme (APK Signature Scheme v2): true' in verification
 assert 'Verified using v3 scheme (APK Signature Scheme v3): true' in verification
 if output.exists():
  old=run(*signer,'verify','--print-certs',output)
  get_digest=lambda t:re.search('certificate SHA-256 digest: ([0-9a-f]+)',t)[1]
  if get_digest(old)!=get_digest(verification):raise ValueError('Existing APK has a different signer')
 run(sdk/'zipalign.exe','-c','4',result)
 info=run(sdk/'aapt2.exe','dump','badging',result)
 print(info)
 assert "name='cn.wordisland.english'" in info and "application-label:'英语奇遇岛'" in info
 assert 'launchable-activity:' in info and 'uses-permission' not in info
 with zipfile.ZipFile(result) as apk:
  assert not apk.testzip()
  assert len(apk.namelist())==len(set(apk.namelist()))
  assert apk.read('classes.dex')[:4]==b'dex\n'
  assert all(apk.read(f.relative_to(work.resolve()).as_posix())==f.read_bytes() for f in files)
  assert not any(p.endswith(('.p12','.dpapi','.jks','.java','.py')) for p in apk.namelist())
 shutil.copyfile(result,output)
 sha=hashlib.sha256(output.read_bytes()).hexdigest()
 print('PASSED',len(files),'assets',output.stat().st_size,'bytes SHA256',sha)
 (work/'check.txt').write_text(verification+'\n'+info+'\nSHA256 '+sha+'\n',encoding='utf8')
if __name__=='__main__':main()


