import json,re
from pathlib import Path
def read(name):return Path(name).read_text(encoding='utf-8-sig').strip()
def put(name,obj):Path(name).write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':')),encoding='utf8')
g=json.loads(read('tmp/words.json'))
ex=re.split(r'#\d+\s*',read('src/examples.txt')+'\n'+read('src/new_examples.txt'))[1:]
gr=(read('src/grammar.txt')+'\n'+read('src/new_grammar.txt')).split('\n#')
fix={(3,26):('would like to','想要做……'),(5,35):('How about ...?','……怎么样？'),(13,13):('What about ...?','……怎么样？'),(20,11):('Congratulations on ...!','祝贺……！'),(20,65):('lend sb a hand','帮助某人'),(23,28):('have ... to do with sb / sth','与……有关系'),(25,53):('keep ... away from ...','让……远离……')}
voices={'PRC':'P R C','WHO':'W H O','UN':'U N','PLA':'P L A','US':'U S','VR':'V R','AI':'A I','UK':'U K','IT':'I T','AM':'A M','PM':'P M','Dr':'doctor','km':'kilometres','kg':'kilograms','World War II':'World War Two','shh':'shush','re':'ree','Mapo tofu':'Mah Po tofu','Gongbao chicken':'Gong Bow chicken','Guoqiao Rice Noodles':'Gwoh Chiao Rice Noodles','tear':'a tear','record':'to record','transport':'public transport','read':'reed','sci-fi':'sigh fi'}
ipa={'starter unit':'ˈstɑːtə(r) ˈjuːnɪt','Beijing roast duck':'ˌbeɪˈdʒɪŋ rəʊst dʌk','fishing rod':'ˈfɪʃɪŋ rɒd','dining hall':'ˈdaɪnɪŋ hɔːl','home economics':'həʊm ˌiːkəˈnɒmɪks','William Shakespeare':'ˈwɪljəm ˈʃeɪkspɪə(r)','Florence Nightingale':'ˈflɒrəns ˈnaɪtɪŋɡeɪl','of course':'əv kɔːs','Hans Christian Andersen':'hænz ˈkrɪstʃən ˈændəsən','steamed chicken soup':'stiːmd ˈtʃɪkɪn suːp','Guest-Greeting Pine':'ˈɡestˌɡriːtɪŋ paɪn','Alexander Garden':'ˌælɪɡˈzɑːndə(r) ˈɡɑːdn','Mark Twain':'mɑːk tweɪn','the Arctic Ocean':'ði ˈɑːktɪk ˈəʊʃn','mashed potatoes':'mæʃt pəˈteɪtəʊz','according to':'əˈkɔːdɪŋ tə','Dr':'ˈdɒktə(r)','kg':'ˈkɪləɡræm','would like to':'wʊd laɪk tə'}
ipa['face-to-face']='ˌfeɪs tə ˈfeɪs'
tips=dict(k.split('|',1) for k in read('src/tips.txt').splitlines())
fix.update({(37,16):('keep ... in mind','记在心中；记住'),(38,8):('hundreds of','许多；大量')})
new_tips=dict(k.split('|',1) for k in read('src/new_tips.txt').splitlines())
special={'HSK':'H S K','BCE':'B C E','CE':'C E','3D':'three D','Voyager 1':'Voyager One','I. M. Pei':'I M Pay','etc.':'et cetera','Frédéric Chopin':'Frederic Show Pan','Irène':'Ee Ren','Türkiye':'Tur key eh','Guglielmo Marconi':'Gool yel mo Marconi'}
pron={'live':'laɪv','bow':'baʊ','refuse':'rɪˈfjuːz','produce':'prəˈduːs','lead':'liːd','wound':'wuːnd','increase':'ˈɪnkriːs','desert':'ˈdɛzərt','object':'ˈɑbdʒɛkt','present':'ˈprɛzənt','Polish':'ˈpoʊlɪʃ','merci':'mɛrˈsiː','au revoir':'oʊrəˈvwɑr','Mogao':'moʊˈgaʊ','lie':'laɪ','can':'kæn','Qomolangma':'ˈtʃoʊmoʊˌlɑŋmə'}
def marked(word,s):
 word={'Mount Qomolangma':'Qomolangma','Mogao Caves':'Mogao'}.get(word,word)
 if word not in pron:return s
 return s.replace(word,f'<phoneme alphabet="ipa" ph="{pron[word]}">{word}</phoneme>')
multi={'Mogao Caves':'məʊˈɡaʊ keɪvz','Nile River':'naɪl ˈrɪvə(r)','Angel Falls':'ˈeɪndʒl fɔːlz','Mount Qomolangma':'maʊnt ˈtʃəʊməʊˌlɑːŋmə','Sahara Desert':'səˈhɑːrə ˈdezət','Mariana Trench':'ˌmæriˈænə trentʃ','Yangtze River':'ˈjæŋtsi ˈrɪvə(r)','Taklimakan Desert':'ˌtækləˈmɑːkæn ˈdezət','Mount Kilimanjaro':'maʊnt ˌkɪlɪmənˈdʒɑːrəʊ','Inga Falls':'ˈɪŋɡə fɔːlz','East African Rift Valley':'iːst ˈæfrɪkən rɪft ˈvæli','Victoria Falls':'vɪkˈtɔːriə fɔːlz','Lake Baikal':'leɪk ˈbaɪkæl','Great Barrier Reef':'ɡreɪt ˈbæriə(r) riːf','Pulitzer Prize':'ˈpʊlɪtsə(r) praɪz','the Olympics':'ði əˈlɪmpɪks','Marie Curie':'məˈriː ˈkjʊəri','I. M. Pei':'aɪ em peɪ','Louvre Museum':'ˈluːvə mjuˈziːəm','the Western Regions':'ðə ˈwestən ˈriːdʒənz','Atlantic Ocean':'ətˈlæntɪk ˈəʊʃn','HSK':'eɪtʃ es keɪ','Voyager 1':'ˈvɔɪɪdʒə(r) wʌn','Robert Schumann':'ˈrɒbət ˈʃuːmən','Eric Moussambani':'ˈerɪk ˌmʊsʌmˈbɑːni','3D':'ˌθriː ˈdiː'}
say=[]
def audio(s):
 say.append(s)
 return len(say)-1
assert len(ex)==len(gr)==len(g)==42
out=[]
for i,(u,exs,rows) in enumerate(zip(g,ex,gr)):
 fields,*qs=rows.strip().splitlines()
 title,cn,desc,topic,rule=fields.split('|')
 entry=dict(b=u['b'],unit=u['u'],title=title,cn=cn,desc=desc,topic=topic,rule=rule,words=[],grammar=[])
 assert len(qs)==3 and len(exs.strip().splitlines())==len(u['w'])
 for k,((w,a,z,p,r),line) in enumerate(zip(u['w'],exs.strip().splitlines())):
  w,z=fix.get((i,k),(w,z))
  z=re.sub(r' +([);；])',r'\1',z).replace('(pl.)剪刀','剪刀').replace('· ','·')
  z=re.sub('(?<=[\u4e00-\u9fff；，、]) +(?=[\u4e00-\u9fff])','',z)
  if i>=26:
   z=z.replace(' ,',',').replace(' ·','·').replace(' （','（')
   a=a.replace(':','ː')
   z=re.sub(r'\.(?=[\u4e00-\u9fff])','. ',z)
   parts=re.findall(r'/([^/]{1,55})/',r)
   if ' ' in w and a and w not in ['ice skating','kung fu','Nobel Prize','Proxima Centauri','Equatorial Guinea']:
    a=' '.join(parts).replace(':','ː') if len(parts)==len(w.split()) else ''
   a=multi.get(w,a)
  en,ch=re.split(r'(?=[\u4e00-\u9fff《])',line,maxsplit=1)
  en=en.replace('*','['+w+']').replace('+','['+w[0].upper()+w[1:]+']')
  assert re.search(r'[.!?]\]?$',en) and ch.count('《')==ch.count('》'),(i,k,line)
  chunk=re.search(r'\[([^\]]+)\]',en)[1]
  assert len(en.split('['))==2 and not re.search(r'\bsb\b|\bsth\b|[/…]|\.\.\.',en), (i,k,en)
  if w.lower()!=chunk.lower():print(w,chunk)
  s=voices.get(w,chunk)
  if w=='mm':s='millimetres' if i==20 else 'mmm'
  sentence=en.replace('[','').replace(']','')
  for key in ['PRC','WHO','UN','PLA','US','VR','AI','UK','IT','AM','PM','Dr','km','kg','World War II','Mapo tofu','Gongbao chicken','Guoqiao Rice Noodles','sci-fi']:
   sentence=re.sub(r'\b'+key+r'\b',voices[key],sentence)
  if w=='mm':sentence=sentence.replace(chunk,s)
  if w=='tear':sentence=sentence.replace('A tear','A teer')
  if w=='record':sentence=sentence.replace('record','ree cord')
  if w=='re':sentence='The subject is ree your visit.'
  if i>=26:
   s=marked(w,special.get(w,s))
   sentence=marked(w,sentence)
   for key,value in special.items():
    sentence=sentence.replace(key,value+('.' if key=='etc.' else ''))
  if i==33 and w=='bark':tip='这里 bark 指狗叫。表示一声狗叫时，也可以说 a bark。'
  else:tip=(new_tips if i>=26 else tips).get(w,'')
  entry['words'].append(dict(id=f'{i}w{k}',w=w,tip=tip,a=ipa.get(w,a.strip()),z=z,p=p,en=en,cn=ch,s=audio(s),v=audio(sentence)))
 for k,row in enumerate(qs):
  en,cn,why=re.fullmatch(r'(.+\].*?)\|([^|]*)\|(.*)',row).groups()
  answers=re.search(r'\[(.+?)\]',en)[1].split('|')
  assert len(answers)==3
  en=re.sub(r'\[.*?\]','['+answers[0]+']',en)
  entry['grammar'].append(dict(id=f'{i}g{k}',w=topic,z=why,en=en,cn=cn,opts=answers,v=audio(en.replace('[','').replace(']',''))))
 out.append(entry)
put('src/course.json',out)
Path('tmp/speech.txt').write_text('\n'.join(say),encoding='utf-8-sig')
print(len(say),'clips')

