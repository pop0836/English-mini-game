import sys,json,subprocess,base64,wave,numpy as np
from pathlib import Path
sections=[]
clips=[]
lines=Path('tmp/speech.txt').read_text(encoding='utf-8-sig').splitlines()
if len(sys.argv)>1:
 clips,sections=json.loads(Path(sys.argv[1]).read_text(encoding='utf8'))
 assert len(clips) <= len(lines)
for i in range(len(clips),len(lines),32):
 pieces=[]
 t=0
 for j in range(i,min(i+32,len(lines))):
  with wave.open('tmp/voice/%d.wav'%j,'rb') as w:
   assert w.getsampwidth()==2 and w.getnchannels()==1
   sr=w.getframerate()
   data=np.frombuffer(w.readframes(w.getnframes()),dtype='<i2')
   nz=np.where(abs(data)>75)[0]
   if len(nz)==0:raise Exception(j,lines[j])
   d=data[max(0,nz.min()-int(sr*.055)):nz.max()+int(sr*.13)]
   clips.append([len(sections),round(t/sr,5),round(len(d)/sr,5)])
   pieces.extend([d,np.zeros(int(sr*.15),dtype='<i2')])
   t+=len(d)+len(pieces[-1])
 buf=subprocess.run(['ffmpeg','-loglevel','error','-f','s16le','-ar',str(sr),'-ac','1','-i','pipe:0','-acodec','libopus','-application','voip','-b:a','22k','-f','ogg','pipe:1'],input=np.concatenate(pieces).tobytes(),capture_output=True,check=True)
 sections.append(base64.b64encode(buf.stdout).decode())
Path('assets/audio.json').write_text(json.dumps([clips,sections],separators=(',',':')),encoding='utf8')
print('packed',len(clips),len(sections))
