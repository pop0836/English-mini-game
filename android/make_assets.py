"""Build the WebView game and the launcher foreground from the accepted HTML sources."""
from pathlib import Path
import re, json, base64, shutil
ROOT = Path(__file__).resolve().parent.parent
ASSETS=ROOT/'tmp/android-build/assets'
def read(path):return (ROOT/path).read_text(encoding='utf-8-sig').strip()
def replace_one(s,a,b):
 if s.count(a)!=1:raise RuntimeError('Update Android packaging for: '+a)
 return s.replace(a,b)

def icon():
 code=read('src/icons.js')
 rows=json.loads(re.search(r'fox:(\[.*?\])',code)[1])
 palette=dict(re.findall(r"'?([#a-z])'?:'(#[0-9a-fA-F]{6})'",re.search('const palette=.*',code)[0]))
 paths={}
 for y,row in enumerate(rows):
  for m in re.finditer(r'([^.])\1*',row):
   c=m[1];length=len(m[0])*5
   paths[c]=paths.get(c,'')+f'M{58+m.start()*5},{66+y*5}h{length}v5h-{length}z'
 xml='<vector xmlns:android="http://schemas.android.com/apk/res/android" android:width="108dp" android:height="108dp" android:viewportWidth="216" android:viewportHeight="216">\n'
 for c,path in paths.items():
  xml+=f'  <path android:fillColor="{palette[c]}" android:pathData="{path}"/>\n'
 (ROOT/'android/res/drawable/fox.xml').write_text(xml+'</vector>\n',encoding='utf8')

def prepare():
 icon()
 (ASSETS/'audio').mkdir(parents=True,exist_ok=True)
 clips,banks=json.loads(read('assets/audio.json'))
 for b,data in enumerate(banks):
  buf=base64.b64decode(data,validate=True)
  assert buf[:4]==b'OggS'
  (ASSETS/'audio'/f'{b}.ogg').write_bytes(buf)
 for img in ('hero','isles'):shutil.copyfile(ROOT/f'assets/{img}.png',ASSETS/f'{img}.png')
 html=read('src/index.html')
 html=replace_one(html,'<title>',"""<meta http-equiv="Content-Security-Policy" content="default-src 'none'; connect-src 'self'; img-src 'self' data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; frame-src 'none'; base-uri 'none'; form-action 'none'">
<title>""")
 html=replace_one(html,'<div id="app"></div>','<div id="app"><div class="launch"><h2>英语奇遇岛</h2>正在准备冒险地图…<br>若长时间未显示，请更新 Android 系统 WebView 后重试。</div></div>')
 mobile=read('android/mobile.js')
 core=read('src/game.js')
 core=core[:core.index('function settings(){')]+core[core.index('async function restoreSave(file)'):]
 core=replace_one(core,'const bytes=Uint8Array.from(atob(banks[b]),c=>c.charCodeAt(0));let d=await a.decodeAudioData(bytes.buffer);','const buf=await localAudio(b);if(seq!==ticket)return;let d=await a.decodeAudioData(buf);')
 core=core.replace('Object.hasOwn(items,id)',"typeof id==='string'&&Object.prototype.hasOwnProperty.call(items,id)")
 core=core.replace('ctx??=new','if(!ctx)ctx=new')
 core=core.replace("if(!confirm('用这个存档", """if(!Array.isArray(d.saved)||Object.keys(d.days).some(k=>typeof d.days[k].prize!=='boolean')||Object.values(d.study).some(v=>typeof v.weak!=='boolean'||v.level>5))throw Error()
  if(!confirm('用这个存档""")
 core=core.replace('浏览器未允许保存','本机未允许保存').replace('请用 Chrome 或 Edge 打开以听发音。','请更新系统 WebView 后重试。').replace('请检查设备上的英语语音包或改用 Chrome / Edge。','请检查设备上的英语语音包或更新系统 WebView。')
 # A paused instance must not start delayed autoplay in the background.
 core=core.replace('if(seq===ticket&&!dlg.open)talk','if(!document.hidden&&seq===ticket&&!dlg.open)talk')
 assert core.endswith('render()')
 core=core[:-8]+mobile+'\nrender()'
 css=read('src/style.css').replace('@hero@','hero.png').replace('@isles@','isles.png')+'\n'+read('android/mobile.css')
 for key,body in {'DATA':read('src/course.json'),'STYLES':css,'ICONS':read('src/icons.js'),'GAME':core}.items():
  html=replace_one(html,'/*'+key+'*/',body)
 html=replace_one(html,'const [clips,banks]=/*AUDIO*/;', 'const clips='+json.dumps(clips,separators=(',',':'))+';')
 assert 'banks[' not in html and 'createObjectURL' not in html
 (ASSETS/'index.html').write_text(html,encoding='utf8')
 print('WebView assets:',len(clips),'clips in',len(banks),'audio banks;',len(html.encode()),'bytes in page')
if __name__=='__main__':prepare()
