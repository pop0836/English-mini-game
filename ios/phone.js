let offlineState='正在检查离线课程'
const inApp=()=>navigator.standalone||matchMedia('(display-mode: standalone)').matches
function installText(){return (inApp()?'':'添加到主屏幕 · ')+offlineState+' ›'}
function installHelp(){
 popup('在 iPhone 上学习','<p>用 Safari 打开此页，点分享按钮，选择“添加到主屏幕”。如有“作为网页 App 打开”选项，请开启后点“添加”。</p><p>从主屏幕首次打开时，请保持联网，等待课程和朗读保存完成。建议使用 Wi-Fi。</p><p id="phoneStatus">'+offlineState+'</p><p>若已有学习记录，可在齿轮设置中导出存档，再从主屏幕打开应用导入。</p><button class="primary wide" onclick="closePopup();cacheLessons()">检查离线课程</button>')
}
function updateOffline(t){
 offlineState=t
 const e=document.querySelector('.installTip'),s=document.querySelector('#phoneStatus')
 if(e)e.textContent=installText()
 if(s)s.textContent=t
}
async function cacheLessons(){
 if(!('serviceWorker' in navigator))return updateOffline('请用 Safari 在线打开')
 try{
  await navigator.serviceWorker.register('./sw.js')
  const reg=await navigator.serviceWorker.ready
  reg.active.postMessage('cache')
 }catch{updateOffline('联网后点此重试')}
}
if('serviceWorker' in navigator)navigator.serviceWorker.addEventListener('message',e=>{if(e.data?.island)updateOffline(e.data.island)})
window.addEventListener('load',cacheLessons)
window.addEventListener('online',cacheLessons)
function unlockVoice(){
 try{const a=system();if(a.state!=='running')a.resume()
 const s=a.createBufferSource();s.buffer=a.createBuffer(1,1,a.sampleRate);s.connect(a.destination);s.start()
 }catch{}
}
document.addEventListener('click',()=>{if(!ctx||ctx.state!=='running')unlockVoice()},true)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
