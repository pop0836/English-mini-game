// Android-only UI, appended to the shared game code.
let screenDay = day()
function islandBack() {
 if (dlg.open) {closePopup(); return true}
 if (round) {exitRound();return true}
 if ($('.win') || unit !== null || page !== 0) {go(0);return true}
 if (window.scrollY > 80) {window.scrollTo(0,0);return true}
 return false
}
function islandPause() {
 stop()
 if(ctx && ctx.state === 'running')ctx.suspend().catch(()=>{})
}
function islandResume() {
 if(day() !== screenDay) {
  screenDay = day()
  if(!round && !dlg.open && !$('.win') && (page===0 || page===3))render(true)
 }
}
document.addEventListener('visibilitychange',()=>document.hidden ? islandPause() : islandResume())
function islandImport(b64) {
 const bytes=Uint8Array.from(atob(b64),c=>c.charCodeAt(0))
 restoreSave({text:async()=>new TextDecoder('utf-8').decode(bytes)})
}
async function localAudio(bank) {
 const res=await fetch('audio/'+bank+'.ogg')
 if(!res.ok)throw Error('Missing audio')
 return res.arrayBuffer()
}
function backup() { IslandFiles.saveProgress(JSON.stringify(db)) }
function settings(){
 popup('冒险设置','<div class="nativeTitle">'+ic('fox',32)+'英语奇遇岛 <small>安卓离线版 1.1.0</small></div>'+
 [['auto','自动朗读学习卡'],['slow','自动朗读时使用慢速'],['sound','答题与通关音效']].map(([k,t])=>'<label class="history">'+t+'<input type="checkbox" '+(db[k]?'checked':'')+' onchange="db[\''+k+'\']=this.checked;save()"></label>').join('')+
 '<p class="muted">内置美式合成语音，音标主要采用教材的英式标注。点小乌龟可以慢速跟读。</p>'+
 '<p class="muted">进度保存在这台设备上。换机或卸载前，请先导出存档。也可以导入 HTML 版导出的 JSON 文件。</p>'+
 '<div class="actions"><button class="plain" onclick="backup()">导出存档</button><button class="plain" onclick="IslandFiles.openProgress()">导入存档</button></div>')
}
