from pathlib import Path
import re, json, shutil, subprocess, base64, hashlib, concurrent.futures
from PIL import Image,ImageDraw
out=Path("tmp/iphone")
out.mkdir(exist_ok=True,parents=True)
def read(p):return Path(p).read_text(encoding="utf-8-sig")
def write(p,s): (out/p).write_text(s,encoding='utf8')
icons=read('src/icons.js')
fox=json.loads(re.search(r'fox:(\[.*?\])',icons)[1])
pal=dict(re.findall(r"'?([#a-z])'?:'(#[0-9a-fA-F]{6})'",re.search('const palette=.*',icons)[0]))
im=Image.new('RGB',(512,512),'#a7edff')
draw=ImageDraw.Draw(im)
for j,row in enumerate(fox):
 for i,k in enumerate(row):
  if k in pal:draw.rectangle((56+i*20,86+j*20,75+i*20,105+j*20),fill=pal[k])
for n in [180,192,512]:im.resize((n,n),Image.Resampling.NEAREST).save(out/f'fox{n}.png')
for f in ['hero.png','isles.png']:shutil.copyfile('assets/'+f,out/f)
clips,banks=json.loads(read('assets/audio.json'))
def convert(i):
 p=out/f'{i}.mp3'
 b=base64.b64decode(banks[i])
 sig=hashlib.sha256(b).hexdigest()
 stamp=out.parent/f'iphone-{i}.hash'
 if p.exists() and stamp.exists() and stamp.read_text()==sig:return
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-ar','24000','-ac','1','-b:a','40k',str(p)],input=b,check=True)
 stamp.write_text(sig)
with concurrent.futures.ThreadPoolExecutor(4) as pool:list(pool.map(convert,range(len(banks))))
print('audio ready',len(banks))
write("manifest.webmanifest",json.dumps(dict(name='英语奇遇岛',short_name='英语奇遇岛',start_url='./',scope='./',display='standalone',background_color='#fffaf0',theme_color='#fffaf0',icons=[dict(src=f'fox{n}.png',sizes=f'{n}x{n}',type='image/png') for n in [192,512]]),ensure_ascii=False))
html=read('src/index.html').replace('<title>',"""<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="fox180.png">
<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="英语奇遇岛">
<title>""")
game=read('src/game.js').replace('const bytes=Uint8Array.from(atob(banks[b]),c=>c.charCodeAt(0));let d=await a.decodeAudioData(bytes.buffer);',"""const res=await fetch(b+'.mp3');if(!res.ok)throw Error();let d=await a.decodeAudioData(await res.arrayBuffer());""")
assert 'banks[' not in game
game=game.replace('if(seq===ticket&&!dlg.open)','if(!document.hidden&&seq===ticket&&!dlg.open)').replace('请用 Chrome 或 Edge 打开以听发音。','请点击小喇叭播放发音。').replace('或改用 Chrome / Edge','或联网重试').replace('进度保存在当前浏览器。请固定文件位置，避免使用无痕模式。','进度保存在当前设备。Safari 和主屏幕应用可能分别保存进度，建议定期导出。')
game=game.replace('<div class="dashboard">','<button class="installTip" onclick="installHelp()">'+chr(36)+'{installText()}</button><div class="dashboard">')
css=read('src/style.css').replace('@hero@','hero.png').replace('@isles@','isles.png')+read('ios/phone.css')
for k,v in dict(GAME=read('ios/phone.js')+'\n'+game,ICONS=icons,STYLES=css,DATA=read('src/course.json')).items():html=html.replace('/*'+k+'*/',v)
html=html.replace('const [clips,banks]=/*AUDIO*/;', 'const clips='+json.dumps(clips)+';')
write('index.html',html)
files=['index.html','manifest.webmanifest','fox180.png','fox192.png','fox512.png','hero.png','isles.png']+[f'{i}.mp3' for i in range(len(banks))]
sw=read('ios/sw.js')
sig=hashlib.sha256(sw.encode()+b''.join((out/f).read_bytes() for f in files)).hexdigest()[:16]
write('sw.js',"const files="+json.dumps(files)+",version='island-ios-"+sig+"';\n"+sw)
