import re,json
from pathlib import Path
import pymupdf
folder=Path('D:/workbuddy/初中学习资料/英语')
books=['七年级上册','七年级下册','八年级上册','八年级下册','九年级上册']
Path('tmp').mkdir(exist_ok=True)
groups=[]
for b,(first,last) in enumerate([(115,121),(106,114),(120,131),(122,133),(116,125)]):
 doc=pymupdf.open(folder / f'人教版英语{books[b]}.pdf')
 for j in range(first,last+1):
  t=doc[j-1].get_text()
  t=re.sub(r'仅供个人学习使用.*|Vocabulary\s+in Each Unit|（?注：依据.*','',t)
  t=' '.join(t.split()).replace("’","'").replace('‘',"'")
  prev=0
  for m in re.finditer(r'p\.\s*(\d+)',t):
   row=t[prev:m.start()].strip()
   prev=m.end()
   u=re.match(r'(?:Starter )?Unit \d+',row)
   if u:
    groups.append(dict(b=b,u=u[0],w=[]))
    row=row[u.end():].strip()
   ipa=[]
   def phon(m):
    ipa.append(m[1])
    return ' '
   parts=re.split(r'(?=[\u4e00-\u9fff（(《]|\b(?:n|adj|v|pron|prep|adv|conj|interj|num|det|modal v|aux)\.)',re.sub(r'/([^/]{1,55})/',phon,row),maxsplit=1)
   if len(parts)<2:print('missing',b,j,row);continue
   word,meaning=[' '.join(s.split()) for s in parts]
   groups[-1]['w'].append([word,ipa[0] if ipa else '',meaning,int(m[1]),row])
  if t[prev:].strip() and not t[prev:].strip().isdigit():print('extra',j,t[prev:])
for i,g in enumerate(groups):
 print(i,g['u'],len(g['w']), '|'.join(w[0] for w in g['w']))
 for n,(w,a,z,p,r) in enumerate(g['w']):
  if not w or not re.match(r"^[A-Za-z][-a-zA-Z ….'/,]*$",w) or len(w)>29 or len(z)>85 or not re.search(r'[\u4e00-\u9fff]',z) or (not a and ' ' not in w) or len(a)>25:print(i,n,r)
Path('tmp/words.json').write_text(json.dumps(groups,ensure_ascii=False,indent=1),encoding='utf8')
print(sum(len(g['w']) for g in groups))
