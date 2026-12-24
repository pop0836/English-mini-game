const $=s=>document.querySelector(s),app=$('#app'),dlg=$('#popup')
const KEY='wordisle.v1',books=['七年级上册','七年级下册','八年级上册','八年级下册','九年级上册'],names=['七上','七下','八上','八下','九上']
const nav=[['map','冒险地图'],['book','单词图鉴'],['scroll','语法营地'],['bag','复习背包']]
const pad=n=>String(n).padStart(2,'0')
function day(d=0){const t=new Date();t.setDate(t.getDate()+d);return [t.getFullYear(),pad(t.getMonth()+1),pad(t.getDate())].join('-')}
const firstUnits=books.map((_,b)=>course.findIndex(c=>c.b===b))
function expandPicks(picks){
 return firstUnits.map((first,b)=>Number.isInteger(picks?.[b])&&course[picks[b]]?.b===b?picks[b]:first)
}
const defaults={book:0,picks:firstUnits.slice(),stars:0,pass:{},study:{},days:{},saved:[],sound:true,auto:true,slow:false,resume:null}
let db={...defaults},storage=true
try{Object.assign(db,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{storage=false}
// The original three books keep their unit and lesson IDs.
db.picks=expandPicks(db.picks)
if(!Number.isInteger(db.book)||!books[db.book])db.book=0
let page=0,unit=null,round=null,query='',filter='all',lexUnit=-1,bagTab='weak',currentWord=null,ask=null,tile=[],locked=false
const items={},group=b=>course.filter(c=>c.b===b),chosen=()=>db.picks[db.book],getDay=()=>db.days[day()]||{runs:0,right:0,gram:0,prize:false}
const random=a=>{const b=[...a];for(let j=b.length-1;j>0;j--){let k=Math.floor(Math.random()*(j+1));[b[j],b[k]]=[b[k],b[j]]}return b}
const take=x=>x.en.match(/\[(.*?)\]/)[1],line=x=>x.en.replace(/\[|\]/g,''),highlight=x=>x.en.replace('[','<mark>').replace(']','</mark>'),blank=x=>x.en.replace(/\[.*?\]/,'<span class="blank">_____</span>')
const key=(u,l)=>u+'-'+l,passed=(u,l)=>db.pass[key(u,l)]||0
course.forEach((c,i)=>{
 c.i=i;c.pic=[0,1,2,3,4,5,7,6,3,8,6,5,0,2,3,7,4,8,3,4,1,6,2,5,7,8,1,4,0,7,3,6,5,8,3,5,0,4,1,7,6,8][i]
 const w=c.words.map((x,j)=>({...x,u:i,n:j})),g=c.grammar.map(x=>({...x,u:i}))
 for(const x of [...w,...g])items[x.id]=x
 c.words=w;c.grammar=g
 let list=i===0?[3,8,11,12,9,10,4,6,0,1,2,5,7,13,14,15,16,17,18,19,20,21,22,23].map(n=>w[n]):w
 let count=Math.ceil(w.length/4)
 c.levels=Array.from({length:count},(_,k)=>list.slice(Math.round(k*w.length/count),Math.round((k+1)*w.length/count)))
 c.levels.push(g)
})
const total=u=>course[u].levels.length,cleared=u=>course[u].levels.filter((_,i)=>passed(u,i)).length,next=u=>Math.max(0,course[u].levels.findIndex((_,i)=>!passed(u,i)))
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch{storage=false;notify('浏览器未允许保存，本次进度仅在当前页面有效。')}}
let toastID
function notify(msg){const t=$('#toast');t.textContent=msg;t.className='on';clearTimeout(toastID);toastID=setTimeout(()=>t.className='',2900)}
function streak(){let t=getDay().runs?0:1,n=0;while(db.days[day(-t)]?.runs){t++;n++}return n}
function selectBook(b){db.book=b;save();unit=null;query='';lexUnit=-1;filter='all';render()}
function pick(i){db.book=course[i].b;db.picks[db.book]=i;save()}
const due=()=>Object.keys(db.study).filter(id=>items[id]&&db.study[id].date<=day()).sort((a,b)=>db.study[a].date.localeCompare(db.study[b].date))
const weak=()=>Object.keys(db.study).filter(id=>items[id]&&db.study[id].weak)
const stars=n=>`<span class="stars">${[1,2,3].map(i=>`<i class="${n<i?'off':''}">${ic('star',16)}</i>`).join('')}</span>`
const island=(n,cls='')=>`<div class="isle ${cls}" style="background-position:${(n%3)*50}% ${Math.floor(n/3)*50}%"></div>`
const bar=(cur,max)=>`<span class="track"><i style="width:${100*Math.min(1,cur/max)}%"></i></span>`
const iconBtn=(ico,click,title,cl='')=>`<button class="icon ${cl}" title="${title}" aria-label="${title}" onclick="${click}">${ic(ico)}</button>`
const speakBtn=(x,mode='v',slow=false)=>iconBtn(slow?'slow':'volume',`talk('${x.id}','${mode}',${slow},this)`,slow?'慢速朗读':mode==='v'?'朗读例句':'朗读单词',slow?'slower':'listen')
function closePopup(){if(dlg.open)dlg.close();stop()}
function popup(title,body){stop();dlg.innerHTML=`<div class="pophead"><h2>${title}</h2>${iconBtn('x','closePopup()','关闭')}</div>${body}`;dlg.showModal();dlg.scrollTop=0}
dlg.addEventListener('cancel',()=>stop())
dlg.addEventListener('click',e=>{if(e.target===dlg){const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closePopup()}})
let ctx,source,ticket=0,lastBank=-1,audioData
function system(){ctx??=new (window.AudioContext||window.webkitAudioContext)();if(ctx.state==='suspended')ctx.resume();return ctx}
function stop(){ticket++;try{source?.stop()}catch{}source=null;window.speechSynthesis?.cancel();document.querySelectorAll('.playing').forEach(e=>e.classList.remove('playing'))}
function tone(notes){if(!db.sound)return;try{let a=system();notes.forEach((f,i)=>{let o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.095;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(.085,t);g.gain.exponentialRampToValueAtTime(.001,t+.2);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+.21)})}catch{}}
async function talk(id,mode='v',slow=false,btn){
 stop();let seq=ticket,x=items[id],n=x[mode],[b,at,len]=clips[n];btn?.classList.add('playing')
 const done=()=>{if(seq===ticket)btn?.classList.remove('playing')}
 try{
  const a=system();if(a.state!=='running')await a.resume()
  if(lastBank!==b){const bytes=Uint8Array.from(atob(banks[b]),c=>c.charCodeAt(0));let d=await a.decodeAudioData(bytes.buffer);if(seq!==ticket)return;audioData=d;lastBank=b}
  if(seq!==ticket)return
  source=a.createBufferSource();source.buffer=audioData;source.playbackRate.value=slow?.75:1;source.connect(a.destination);source.onended=done;source.start(0,at,len)
 }catch{
  if(seq!==ticket)return
  try{let msg=new SpeechSynthesisUtterance(mode==='s'?take(x):line(x));msg.lang='en-US';msg.rate=slow?.68:.9;msg.onend=done;msg.onerror=()=>{done();notify('请检查设备上的英语语音包或改用 Chrome / Edge。')};speechSynthesis.speak(msg)}catch{done();notify('请用 Chrome 或 Edge 打开以听发音。')}
 }
}
function autoRead(x,m='s',force=false){if(!db.auto&&!force)return;let seq=ticket;setTimeout(()=>{if(seq===ticket&&!dlg.open)talk(x.id,m,db.slow,$('.read .listen')||$('.bigSound'))},170)}
function head(){
 return `<header><div class="wrap top"><button class="brand" onclick="go(0)">${ic('fox',47)}英语奇遇岛</button>
 <nav>${nav.map(([icon,n],i)=>`<button onclick="go(${i})" class="${page===i?'active':''}">${ic(icon,23)}${n}${i===3&&weak().length?'<i class="dot"></i>':''}</button>`).join('')}</nav>
 <div class="stats"><button onclick="achievements()" title="收集的星星">${ic('star',24)}${db.stars}</button><button onclick="calendar()" title="连续打卡">${ic('flame',24)}${streak()}<small>天</small></button>${iconBtn('setting','settings()','设置')}</div>
 </div></header>`
}
function go(i){page=i;unit=null;round=null;filter='all';lexUnit=-1;query='';render()}
function render(keep=false){
 stop();closePopup()
 if(!keep)window.scrollTo(0,0)
 app.innerHTML=head()+`<main class="wrap">${!storage?'<p>本地存储不可用，进度只保留到本页关闭。</p>':''}${unit!==null?unitPage():[home,library,grammar,bag][page]()}</main>`
}
function bookSelect(){
 return `<label class="bookPick">${books[db.book]}${ic('down',17)}<select aria-label="切换教材" onchange="selectBook(+this.value)">${books.map((b,i)=>`<option value="${i}" ${i===db.book?'selected':''}>${b}</option>`).join('')}</select></label>`
}
function activeLesson(){
 const u=chosen(),r=db.resume
 if(r&&r.u===u&&r.kind==='normal')return r.l
 return next(u)
}
function home(){
 const u=chosen(),c=course[u],l=activeLesson(),list=group(db.book),gs=c.levels[l][0].opts,d=getDay()
 let continuing=db.resume?.u===u&&db.resume.kind==='normal'
 return `<div class="hero"><div class="heroBody">
 <button class="tag" onclick="openUnit(${u})">${ic('flag',18)}${c.unit} <span>·</span> 第 ${l+1} 关</button>
 <h1 class="${c.title.length>16?'smaller':''}">${u===0?hello():c.title}</h1>
 <p>${gs?c.topic:c.desc}</p>
 <button class="primary big" onclick="start(${u},${l})">${ic('play',21)}${continuing||cleared(u)?'继续闯关':'开始闯关'}</button></div><b class="spark a"></b><b class="spark b"></b><b class="spark c"></b></div>
 <div class="dashboard"><section><div class="sectionTitle"><h2>${ic('map',30)}单元地图</h2>${bookSelect()}<span class="count">已通关 <b>${list.filter(a=>cleared(a.i)===total(a.i)).length}</b> / ${list.length} 单元</span></div>
 <div class="units">${list.map(x=>unitCard(x,x.i===u)).join('')}</div></section>
 <aside>${daily()}${missions(d)}</aside></div>`
}
function unitCard(c,on){
 let u=c.i,n=cleared(u),max=total(u)
 return `<button class="card unit sky${c.pic%6} ${on?'current':''}" onclick="openUnit(${u})">
 <div class="land"><span class="unitNo">${c.unit}</span>${on?'<span class="here">当前</span>':n===max?'<span class="here green">通关</span>':''}${island(c.pic)}</div>
 <div class="unitText"><strong>${c.title}</strong><div class="sub">${c.cn} <span>${n}/${max} 关</span></div>${bar(n,max)}</div></button>`
}
function daysView(){
 let today=(new Date().getDay()+6)%7
 return `<div class="days">${[...'一二三四五六日'].map((w,i)=>`<div class="${i===today?'today':''}">${i===today?'今':w}<span class="${db.days[day(i-today)]?.runs?'checked':''}">${db.days[day(i-today)]?.runs?ic('check',17):ic('star',15)}</span></div>`).join('')}</div>`
}
function daily(){
 let d=getDay()
 return `<div class="card daily"><h2>${ic('calendar',25)}每日打卡<button class="more" onclick="calendar()">打卡记录 ${ic('right',15)}</button></h2>
 ${daysView()}<div class="tip">${ic('flame',21)}连续打卡 <b>${streak()}</b> 天<span>${d.runs?'今天已打卡！':'完成 1 关自动打卡'}</span></div></div>`
}
const tasks=d=>[['sword','完成 1 次闯关',d.runs,1],['star','答对 5 道题',d.right,5],['scroll','完成 1 次语法挑战',d.gram,1]]
function missions(d){
 let ready=tasks(d).every(t=>t[2]>=t[3])
 return `<div class="card missions"><h2>${ic('sword',25)}今日任务</h2>
 ${tasks(d).map(([pic,label,v,max],i)=>`<button class="task" onclick="${i===2?'challenge('+chosen()+')':'start('+chosen()+','+activeLesson()+')'}">${ic(pic)}${label}<span>${v>=max?ic('check',20):v+'/'+max}</span></button>`).join('')}
 <button class="prize" onclick="claim()">${ic('chest',44)}<span>${d.prize?'宝箱已开启':ready?'打开每日宝箱':'每日宝箱'}<small>${d.prize?'明天再来吧！':ready?'领取 10 颗星星':'完成全部任务解锁'}</small></span>${ic(ready?'right':'lock',20)}</button></div>`
}
function claim(){let d=getDay();if(d.prize||!tasks(d).every(t=>t[2]>=t[3]))return notify(d.prize?'已领取，明天再来吧！':'完成上面三项任务就能拿到 10 颗星星。');d.prize=true;db.stars+=10;save();render(true);party();notify('宝箱已开启，收获 10 颗星星！')}
function openUnit(i){pick(i);unit=i;page=0;render()}
function unitPage(){
 let c=course[unit],i=c.i,n=cleared(i),max=total(i)
 return `<button class="back" onclick="go(0)">${ic('left',18)}返回地图</button>
 <div class="card chapter sky${c.pic%6}">${island(c.pic)}<div><small>${books[c.b]} · ${c.unit}</small><h1>${c.title}</h1><p>${c.desc}</p></div><button class="primary" onclick="start(${i},${activeLesson()})">${ic('play',18)}${n===max?'再玩一次':n?'继续闯关':'开始闯关'}</button></div>
 <div class="sectionTitle"><h2>${ic('flag',23)}冒险路线</h2><span>${n} / ${max} 关</span><button class="more" onclick="challenge(${i})">练语法 ${ic('right',16)}</button></div>
 <div class="levels">${c.levels.map((set,j)=>`<button class="card level ${activeLesson()===j?'current':''}" onclick="start(${i},${j})"><span class="step">${j===max-1?ic('scroll',26):pad(j+1)}</span><div><strong>${j===max-1?'语法挑战':'第 '+(j+1)+' 关'}</strong><p>${j===max-1?c.topic:set.map(x=>x.w).join(' · ')}</p></div>${stars(passed(i,j))}</button>`).join('')}</div>`
}
function titleRow(icon,text){return `<div class="sectionTitle topTitle"><h2>${ic(icon,31)}${text}</h2>${bookSelect()}</div>`}
function library(){return titleRow('book','单词图鉴')+`<div class="controls"><label>${ic('search')}<input type="search" placeholder="搜单词、中文或例句" id="q" oninput="query=this.value;updateWords()"></label>
<select id="lexUnit" aria-label="选择单元" onchange="lexUnit=+this.value;updateWords()"><option value="-1">本册全部单元</option>${group(db.book).map(c=>`<option value="${c.i}">${c.unit} · ${c.title}</option>`).join('')}</select>
<select id="filters" aria-label="学习状态" onchange="filter=this.value;updateWords()"><option value="all">全部词条</option><option value="done">已学词条</option><option value="saved">我的收藏</option><option value="new">还未学习</option></select></div><div id="results">${wordResults()}</div>`}
function listRow(x){return `<div class="card row"><button class="wordOpen" onclick="showWord('${x.id}')"><small>${names[course[x.u].b]} · ${course[x.u].unit} ${db.saved.includes(x.id)?'★':''}</small><strong>${x.w}</strong><span>${x.opts?line(x):x.z}</span></button>${speakBtn(x,x.opts?'v':'s')}</div>`}
function empty(t){return `<div class="card empty">${island(1)}<b>${t}</b></div>`}
function wordResults(){
 let a=group(db.book).filter(c=>lexUnit<0||c.i===lexUnit).flatMap(c=>c.words).filter(x=>(filter==='all'||filter==='saved'&&db.saved.includes(x.id)||filter==='new'&&!db.study[x.id]?.level||filter==='done'&&db.study[x.id]?.level)&&[x.w,x.z,line(x),x.cn].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 return `<p class="muted">本册匹配 ${a.length} 条 · 点词条看例句和音标</p>`+(a.length?`<div class="rows">${a.map(listRow).join('')}</div>`:empty('没找到匹配的词条，换个词试试。'))
}
function updateWords(){$('#results').innerHTML=wordResults()}
function showWord(id){
 currentWord=items[id];let x=currentWord,c=course[x.u];popup(c.unit+(x.p?' · 课本 p.'+x.p:' · 语法'),wordCard(x)+`<button class="primary wide" onclick="openUnit(${x.u})">前往本单元 ${ic('right',17)}</button>`)
}
function pin(id){let a=db.saved,n=a.indexOf(id);if(n<0)a.push(id);else a.splice(n,1);save();document.querySelectorAll('.pin').forEach(e=>e.classList.toggle('saved',a.includes(id)));notify(n<0?'已放进复习背包':'已取消收藏');if(page===1&&!round)updateWords();if(page===3&&!round)$('main').innerHTML=bag()}
function grammar(){
 return titleRow('scroll','语法营地')+`<div class="grammarList">${group(db.book).map(c=>`<button class="card lesson" onclick="challenge(${c.i})">${island(c.pic)}<div><small>${c.unit} · ${c.title}</small><h3>${c.topic}</h3>${stars(passed(c.i,total(c.i)-1))}</div>${ic('right')}</button>`).join('')}</div>`
}
function challenge(u){start(u,total(u)-1)}
const bagList=()=>({weak:weak(),due:due(),saved:db.saved})[bagTab]
function bag(){
 const a=bagList()
 return `<div class="sectionTitle topTitle"><h2>${ic('bag',31)}复习背包</h2>${a.length?`<button class="primary" onclick="review()">${ic('play',17)}开始复习</button>`:''}</div>
 <div class="tabs">${[['weak','错题',weak()],['due','到期复习',due()],['saved','我的收藏',db.saved]].map(([id,label,ls])=>`<button class="${bagTab===id?'sel':''}" onclick="bagTab='${id}';render()">${label} · ${ls.length}</button>`).join('')}</div>
 <p class="muted">${{weak:'答错的题会留在这里。复习时一次答对，就能移出错题。',due:'学过的内容将在 1、3、7、14、30 天后分轮复习。',saved:'点击学习卡上的书签就能收藏，复习会优先抽取较久没练的词。'}[bagTab]}</p>
 ${a.length?`<div class="rows">${a.map(id=>listRow(items[id])).join('')}</div>`:empty(({weak:'暂时没有错题，继续冒险吧！',saved:'背包里还没有收藏。',due:'今天没有到期的复习任务。'})[bagTab])}`
}
function calendar(){
 const days=Object.keys(db.days).filter(d=>db.days[d].runs).sort().reverse()
 popup('打卡记录',`<div class="summary">${ic('flame',38)}<b>连续 ${streak()} 天</b><span>累计 ${days.length} 天</span></div>${daysView()}<p class="muted">完成任意一关或一轮复习，当天就会自动打卡。</p>${days.map(k=>`<div class="history">${k}<span>闯关 ${db.days[k].runs} 次 · 答对 ${db.days[k].right} 题</span></div>`).join('')}`)
}
function achievements(){
 const learned=Object.keys(db.study).filter(id=>db.study[id].level&&!items[id]?.opts).length
 popup('冒险成就',`<div class="summary">${ic('star',40)}<b>${db.stars} 颗星星</b></div>
 <p>每关保留最高星级，重玩可以补星。完成今日任务还能开宝箱。</p>
 ${[['flag','初次启航',Object.keys(db.pass).length,1],['book','百词达人',learned,100],['scroll','语法能手',course.filter(c=>passed(c.i,c.levels.length-1)).length,10],['flame','七日之约',streak(),7],['trophy','群岛征服者',course.filter(c=>cleared(c.i)===total(c.i)).length,26],['map','全岛探险家',course.filter(c=>cleared(c.i)===total(c.i)).length,course.length]].map(([p,t,n,m])=>`<div class="history">${ic(p,28)}${t}<span>${n>=m?'已达成':n+' / '+m}</span></div>`).join('')}`)
}
function settings(){
 popup('冒险设置',`${[['auto','自动朗读学习卡'],['slow','自动朗读时使用慢速'],['sound','答题与通关音效']].map(([k,t])=>`<label class="history">${t}<input type="checkbox" ${db[k]?'checked':''} onchange="db['${k}']=this.checked;save()"></label>`).join('')}
 <p class="muted">内置美式合成语音。音标按教材标注，多为英式读音，部分短语用例句中的实际搭配示范。点小乌龟可以慢速跟读。</p>
 <p class="muted">进度保存在当前浏览器。请固定文件位置，避免使用无痕模式。更换设备前可以导出存档。</p><div class="actions"><button class="plain" onclick="backup()">导出存档</button><label class="plain">导入存档<input hidden type="file" accept=".json" onchange="restoreSave(this.files[0])"></label></div>`)
}
function backup(){const a=document.createElement('a');a.download='奇遇岛-'+day()+'.json';a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
async function restoreSave(file){
 if(!file)return
 try{
  const d=JSON.parse(await file.text()),valid=n=>Number.isSafeInteger(n)&&n>=0,onlyId=id=>Object.hasOwn(items,id),okDate=s=>/^\d{4}-\d\d-\d\d$/.test(s)
  if(!valid(d.book)||!Array.isArray(d.picks)||![3,books.length].includes(d.picks.length)||d.book>=d.picks.length||!valid(d.stars)||!d.picks.every((u,b)=>valid(u)&&course[u]?.b===b)||!d.saved.every(onlyId)||!Object.entries(d.study).every(([id,v])=>onlyId(id)&&valid(v.level)&&okDate(v.date)&&valid(v.last))||!Object.entries(d.days).every(([k,v])=>okDate(k)&&valid(v.runs)&&valid(v.right)&&valid(v.gram))||!Object.entries(d.pass).every(([k,n])=>/^\d+-\d+$/.test(k)&&valid(n)&&n<=3))throw Error()
  if(!confirm('用这个存档替换当前进度吗？正在挑战的关卡会重新开始。'))return
  db={...defaults,book:d.book,picks:expandPicks(d.picks),pass:d.pass,days:d.days,study:d.study,stars:d.stars,saved:d.saved,auto:!!d.auto,sound:!!d.sound,slow:!!d.slow,resume:null};save();go(0);notify('存档已导入')
 }catch{notify('存档格式不正确，请选择游戏导出的 JSON 文件。')}
}
function coach(x){return x.tip?'<div class="coach">'+ic('bolt',20)+'<span>'+x.tip+'</span></div>':''}
function wordCard(x){
 let save=iconBtn('save',`pin('${x.id}')`,'收藏或取消收藏','pin '+(db.saved.includes(x.id)?'saved':''))
 return `<div class="learn">${save}
 ${x.opts?'':`<div class="word read"><b class="${x.w.length>=12?'longWord':''}">${x.w}</b><span class="wordAudio">${speakBtn(x,'s')}${speakBtn(x,'s',true)}</span></div>
 ${x.a?`<div class="ipa">/${x.a}/</div>`:''}<div class="meaning">${x.z}</div>`}
 <div class="example"><span class="hint">${x.opts?x.w:'例句跟读'}</span><div class="exampleText">${highlight(x)}</div>
 <div class="translation">${x.cn}</div><div class="read">${speakBtn(x)}${speakBtn(x,'v',true)}</div></div>
 ${x.opts?`<p>${x.z}</p>`:x.tip?coach(x):take(x).toLowerCase()!==x.w.toLowerCase()?`<p class="usage">句中用法　<b>${take(x)}</b></p>`:''}</div>`
}
function start(u,l){
 const c=course[u],set=c.levels[l],gram=!!set[0].opts
 if(db.resume?.kind==='normal'&&db.resume.u===u&&db.resume.l===l){round=JSON.parse(JSON.stringify(db.resume));closePopup();play();return}
 let deck=[],cards=gram?[{id:set[0].id,type:'rule'}]:set.map(x=>({id:x.id,type:'card'}))
 if(gram)deck=random(set).map(x=>({id:x.id,type:'grammar'}))
 else{
  const mix=random(set),speller=mix.findIndex(canSpell)
  if(mix.length===4&&speller!==-1)[mix[3],mix[speller]]=[mix[speller],mix[3]]
  deck=mix.map((x,i)=>({id:x.id,type:['hear','gap','meaning','spell'][i]}))
  const orderable=set.filter(x=>canOrder(x))
  deck.push(orderable.length?{id:random(orderable)[0].id,type:'order'}:{id:set[0].id,type:'gap'})
 }
 round={kind:'normal',gram,u,l,cards,deck,errors:[],size:deck.length,correct:0,ids:set.map(x=>x.id)}
 pick(u);closePopup();play()
}
function review(){
 let ids=bagList().slice().sort((a,b)=>(db.study[a]?.last||0)-(db.study[b]?.last||0)).slice(0,5)
 if(!ids.length)return
 let deck=ids.map(id=>({id,type:items[id].opts?'grammar':random(['hear','meaning','gap','spell'])[0]}))
 round={kind:'review',u:items[ids[0]].u,l:-1,cards:[],deck,ids,size:deck.length,errors:[],correct:0};play()
}
function storeRound(){if(round.kind==='normal'){db.resume=JSON.parse(JSON.stringify(round));save()}}
function exitRound(){
 const r=round
 if(!r)return
 stop();round=null
 if(r.kind==='review'){go(3);return}
 if(page===2){go(2);return}openUnit(r.u)
}
function canSpell(x){const s=take(x);return /^[A-Za-z]{3,12}$/.test(s)&&new Set(s).size>=2}
function canOrder(x){let w=line(x).split(' ');return w.length>=3&&w.length<=10&&!/[.!?] .+/.test(line(x))}
function play(){
 stop();window.scrollTo(0,0);locked=false;tile=[]
 let r=round,c=course[r.u]
 if(!r.deck.length)return finish()
 storeRound()
 let study=r.cards.length>0
 ask=study?r.cards[0]:r.deck[0]
 const x=items[ask.id],pos=study?(r.gram?1:r.ids.length)-r.cards.length:r.correct,max=study?(r.gram?1:r.ids.length):r.size
 if(ask.type==='spell'&&!canSpell(x))ask.type='gap'
 const name=r.kind==='review'?'复习背包':`${names[c.b]} · ${c.unit} · ${r.gram?'语法挑战':'第 '+(r.l+1)+' 关'}`
 app.innerHTML=`<div class="arena"><div class="playHead">${iconBtn('x','exitRound()','退出本关')}<strong>${name}</strong><span>${ic('star',21)} ${db.stars}</span></div>
 <div class="progress"><small>${study?r.gram?'语法讲解':'学习卡':ask.retry?'再挑战':'答题闯关'}</small>${bar(pos,max)}<b>${Math.min(pos+1,max)} / ${max}</b></div>
 <section class="card board"><div class="boardTop">${ic('fox',39)}<b>${study?r.gram?'先看看这条规律':'听一听，跟着读':({hear:'听发音，选出对应的英文',meaning:'选出例句中高亮词的含义',gap:'根据中文，补全句子',grammar:'选出正确的表达',order:'按中文提示，把单词排成句子',spell:'听一听，拼出这个词'})[ask.type]}</b>${study&&!r.gram?'<small>课本 p.'+x.p+'</small>':''}</div>
 <div class="boardBody">${study?r.gram?`<div class="rule"><h2>${c.topic}</h2><p>${c.rule}</p></div><div class="example"><span class="hint">例句跟读</span><div class="exampleText">${highlight(x)}</div><div class="translation">${x.cn}</div><div class="read">${speakBtn(x)}${speakBtn(x,'v',true)}</div></div>`:wordCard(x):question(x)}
 <div id="feedback" aria-live="polite"></div></div>
 <div class="boardFoot">${study?`<button class="plain" onclick="skip()" style="visibility:${r.cards.length>1?'visible':'hidden'}">直接答题</button><button class="primary" onclick="advance()">${r.cards.length>1?'下一张':'开始答题'} ${ic('right',18)}</button>`:`<span class="muted">${r.gram?'语法挑战':r.kind==='review'?'巩固练习':'答错的词稍后会再出现'}</span><button class="primary" id="next" disabled onclick="advance()">${['order','spell'].includes(ask.type)?'检查答案':'下一题'} ${ic('right',18)}</button>`}</div></section>
 <p class="playTip">${r.kind==='normal'?'退出可续玩当前关卡，开始另一关会替换本关暂存。':'本轮结束后更新复习记录。'}</p></div>`
 if(study)autoRead(x,r.gram?'v':'s')
 else if(['hear','spell'].includes(ask.type))autoRead(x,'s',true)
}
function skip(){round.cards=[];play()}
function advance(){
 if(round.cards.length){round.cards.shift();return play()}
 if(!locked){if(ask.type==='order'||ask.type==='spell')judge(tile.map(i=>ask.bits[i]).join(ask.sep)===ask.solution);return}
 play()
}
function question(x){
 let type=ask.type
 let words=course[x.u].words
 const sound=`<div class="hear"><button class="bigSound" onclick="talk('${x.id}','s',false,this)" aria-label="再听一遍">${ic('volume',34)}</button><button class="plain" onclick="talk('${x.id}','s',true,this)">${ic('slow')} 慢速</button></div>`
 if(type==='order'||type==='spell'){
  let order=type==='order',s=order?line(x):take(x)
  if(!order&&(s.length<3||s.length>12||/[^a-zA-Z]/.test(s))){ask.type='gap';return question(x)}
  let sep=order?' ':'',bits=s.split(sep)
  if(new Set(bits).size<2){ask.type='gap';return question(x)}
  do{bits=random(bits)}while(bits.join(sep)===s)
  Object.assign(ask,{bits,sep,solution:s})
  return `<div class="question">${order?x.cn:sound+'<p>'+x.z+'</p>'}</div><div class="tileTarget ${order?'':'letters'}" id="target"><span>${order?'点击下方单词组句':'按顺序点击字母'}</span></div><div class="pieces ${order?'':'letters'}" id="bits">${bits.map((w,i)=>`<button class="piece" onclick="addTile(${i})">${w}</button>`).join('')}</div><div class="undo"><button onclick="tile=[];reTile()">${ic('restore',16)} 重排</button><button onclick="judge(false)">我还不会</button></div>`
 }
 const get=o=>type==='meaning'?o.z:take(o),clean=v=>v.trim().toLowerCase().replace(/[.?!]/g,'')
 let truth=type==='grammar'?x.opts[0]:get(x),list=[truth]
 if(type==='grammar')list=x.opts.slice()
 else for(let o of random(words).sort((a,b)=>Number(!!a.a!==!!x.a)-Number(!!b.a!==!!x.a))){
  const v=get(o)
  if(o===x||list.some(w=>clean(w)===clean(v))||type==='hear'&&(o.a&&o.a===x.a||clean(v)===clean(truth))||type==='gap'&&o.cn===x.cn)continue
  list.push(v);if(list.length===4)break
 }
 ask.options=random(list);ask.correct=ask.options.indexOf(truth)
 let q=type==='hear'?sound:type==='meaning'?`<div class="sentence">${highlight(x)} ${speakBtn(x)}</div>`:`<div class="sentence">${blank(x)}</div><div class="translation">${x.cn}</div>`
 return `<div class="question">${q}</div><div class="options">${ask.options.map((v,i)=>`<button class="choice" onclick="judge(${i}===ask.correct,${i})"><i>${'ABCD'[i]}</i><span>${v}</span></button>`).join('')}</div>`
}
function addTile(i){if(!locked&&!tile.includes(i)){tile.push(i);reTile()}}
function reTile(){if(locked)return;$('#target').innerHTML=tile.map((j,k)=>`<button class="piece" onclick="tile.splice(${k},1);reTile()">${ask.bits[j]}</button>`).join('')||'<span>点击下方重新排列</span>';[...$('#bits').children].forEach((e,i)=>e.disabled=tile.includes(i));$('#next').disabled=tile.length!==ask.bits.length}
function judge(ok,index=-1){
 if(locked||!round||round.cards.length)return
 locked=true;stop()
 const r=round,x=items[ask.id],btn=$('#next')
 document.querySelectorAll('.choice').forEach((b,i)=>{b.disabled=true;if(i===ask.correct)b.classList.add('good');else if(i===index)b.classList.add('bad')})
 document.querySelectorAll('.piece,.undo button').forEach(b=>b.disabled=true)
 r.deck.shift()
 if(ok){r.correct++;tone([600,900])}
 else{
  tone([300,215])
  if(!r.errors.includes(x.id))r.errors.push(x.id)
  let progress=db.study[x.id]||{last:0,level:0}
  db.study[x.id]={...progress,weak:true,date:day()}
  save()
  r.deck.push({id:x.id,type:ask.type,retry:true})
 }
 $('#feedback').innerHTML=`<div class="explain ${ok?'yes':'no'}"><b>${ok?'答对了！':'再记一次，稍后重试'}</b><div class="answerLine">${highlight(x)} ${speakBtn(x)}${speakBtn(x,'v',true)}</div><div>${x.cn}</div><p>${x.opts?x.z:x.w+'　'+x.z}</p></div>`
 btn.disabled=false;btn.innerHTML=(r.deck.length?'下一题':'查看奖励')+ic('right',17)
 btn.scrollIntoView({block:'nearest',behavior:'smooth'})
 if(db.auto)autoRead(x,'v')
}
function finish(){
 const r=round,d=getDay(),normal=r.kind==='normal',u=r.u,l=r.l,c=course[u]
 let n=Math.max(1,3-r.errors.length),before=passed(u,l),earned=normal?Math.max(0,n-before):0
 if(normal){db.pass[key(u,l)]=Math.max(n,before);db.resume=null;db.stars+=earned}
 const now=Date.now()
 for(let id of r.ids){
  const old=db.study[id]||{},miss=r.errors.includes(id),weak=miss||!!old.weak&&normal
  let level=miss?1:Math.min(5,(old.level||0)+(old.date>day()?0:1))||1
  db.study[id]={weak,level,date:weak?day(1):old.date>day()&&!old.weak?old.date:day([1,1,3,7,14,30][level]),last:now}
 }
 let first=!d.runs
 d.runs++;d.right+=r.correct;if(r.gram)d.gram++
 db.days[day()]=d
 const pending=c.levels.findIndex((s,k)=>k>l&&!passed(u,k)),nextU=cleared(u)===total(u)?group(c.b).find(y=>cleared(y.i)<total(y.i))?.i??u:u
 const nextL=pending>=0?pending:next(nextU)
 if(normal)pick(nextU)
 save();round=null
 const allDone=group(c.b).every(y=>cleared(y.i)===total(y.i))
 app.innerHTML=`<div class="arena"><section class="card win">${ic(normal?'trophy':'gem',82)}<h1>${normal?allDone?'本册全部通关！':cleared(u)===total(u)?'岛屿探索完成！':'闯关成功！':'复习完成！'}</h1>
 ${normal?stars(n):''}<p>${normal?c.unit+' · 第 '+(l+1)+' 关':'复习背包'} · 答对 ${r.size} 题${earned?' · 收获 '+earned+' 颗星星':''}</p>
 <div class="summary">${ic('flame',25)}${first?'今日打卡成功':'今天已打卡'} · 连续 ${streak()} 天</div>
 <p class="muted">${r.errors.length?r.errors.length+' 个易错点已放入复习背包。':normal?'本关全对，太棒了！':'答对的内容会在之后安排复习。'}</p>
 <div class="actions"><button class="plain" onclick="go(0)">返回地图</button>${normal&&!allDone?`<button class="primary" onclick="start(${nextU},${nextL})">下一关 ${ic('right',17)}</button>`:`<button class="primary" onclick="go(3)">复习背包</button>`}</div>
 ${normal&&n<3?`<button class="back" onclick="start(${u},${l})">${ic('restore',18)}再试一次，挑战三星</button>`:''}</section></div>`
 party()
}
function party(){
 tone([523,659,784,1047])
 let el=$('#celebrate')
 el.innerHTML=Array.from({length:54},(_,j)=>`<i style="left:${Math.random()*100}%;background:${['#ffb52d','#42c4ff','#fe6a48','#50d28d','#8b70ff'][j%5]};animation-delay:${Math.random()*.7}s"></i>`).join('')
 setTimeout(()=>el.innerHTML='',3000)
}
document.addEventListener('keydown',e=>{
 if(dlg.open||!round||e.repeat)return
 if(e.key==='Escape')exitRound()
 else if(e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON'){e.preventDefault();if(round.cards.length||!$('#next').disabled)advance()}
 else if(!locked&&!round.cards.length&&'1234'.includes(e.key))document.querySelectorAll('.choice')[+e.key-1]?.click()
})
render()
