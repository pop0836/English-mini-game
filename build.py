from pathlib import Path
import base64
def read(s):return Path(s).read_text(encoding='utf-8-sig')
content=read('src/index.html')
for key,path in dict(STYLES='src/style.css',DATA='src/course.json',AUDIO='assets/audio.json',ICONS='src/icons.js',GAME='src/game.js').items():
 content=content.replace('/*'+key+'*/',read(path))
for name in ['hero','isles']:
 content=content.replace('@'+name+'@','data:image/png;base64,'+base64.b64encode(Path('assets/'+name+'.png').read_bytes()).decode())
Path('英语奇遇岛.html').write_text(content,encoding='utf8')
print(len(content))
