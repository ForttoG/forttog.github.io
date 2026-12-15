'use strict'
function liveClock(){
 const now=Date.now(), start=Date.parse('2026-12-20T19:30:00+08:00'), end=Date.parse('2026-12-20T21:00:00+08:00')
 one('#live-state').textContent=now<start?'最新活动':now<end?'演出中':'活动回顾'
 one('.cal').hidden = now>=end
}
liveClock()
setInterval(liveClock,30000)
const panel=one('#qq-panel')
all('.qq-open').forEach(el=>el.onclick=()=>panel.showModal())
one('.close').onclick=()=>panel.close()
panel.onclick=e=>{if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close()}}

// 节目单只使用本地收藏，不上传给服务器。
const key='heiqing.live.20261220.favs'
const tracks=all('.tracks li')
let favorites = new Set(), onlyFavorites=false
try{
 const saved=JSON.parse(localStorage.getItem(key)||localStorage.getItem('blacksunny.live.20261220.favs')||'[]')
 if(Array.isArray(saved)) favorites=new Set(saved.filter(id=>tracks.some(t=>t.dataset.track===id)))
}catch{}
function renderSongs(){
 one('#count').textContent=favorites.size
 one('.tracks').classList.toggle('favs',onlyFavorites)
 tracks.forEach(row=>{
  const saved=favorites.has(row.dataset.track),btn=row.querySelector('button')
  row.hidden=onlyFavorites&&!saved
  btn.setAttribute('aria-pressed',String(saved))
  btn.setAttribute('aria-label',(saved?'取消收藏 ':'收藏 ')+row.querySelector('span').textContent)
 })
 one('#nothing').hidden=!onlyFavorites || favorites.size>0
 all('#song-tabs button').forEach(btn=>btn.setAttribute('aria-pressed',String((btn.dataset.mode==='fav')===onlyFavorites)))
}
one('.tracks').onclick=e=>{
 const button=e.target.closest('button.track')
 if(!button) return
 const id=button.parentElement.dataset.track
 if(favorites.has(id)) favorites.delete(id); else favorites.add(id)
 try{localStorage.setItem(key,JSON.stringify([...favorites]))}catch{}
 renderSongs()
}
all('#song-tabs button').forEach(btn=>btn.onclick=()=>{onlyFavorites=btn.dataset.mode==='fav';renderSongs()})
renderSongs()

