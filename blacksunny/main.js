'use strict'
const one = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))

// 导航和活动状态，按北京时间切换。
const menu = one('#menu'), nav = one('#nav')
function toggleMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', event => {if(!menu.contains(event.target)) toggleMenu(false)})
document.addEventListener('keydown', event => {if(event.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}})
const navLinks=all('#nav a')
const sections=navLinks.map(a=>one(a.hash))
function activeLink(){
 let current = 0
 sections.forEach((el,i)=>{ if(el.getBoundingClientRect().top <= innerHeight*.27) current=i })
 navLinks.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',activeLink,{passive:true})
window.addEventListener('resize',activeLink)
activeLink()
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
const key='blacksunny.live.20261220.favs'
const tracks=all('.tracks li')
let favorites = new Set(), onlyFavorites=false
try{
 const saved=JSON.parse(localStorage.getItem(key)||'[]')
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

// 以下日期为活动日期或视频发布时间。视频链接指向两个社团账号的原始投稿。
const films = [
 ['BV1LwyLzAEpy','2026.11','校园现场','黑晴动漫社 2026 迎新晚会','1:25:24'],
 ['BV1BcnY6VEz5','2026.10','宅舞','星落黑晴 · 成龙校区随机宅舞','1:33:06'],
 ['BV1y4dWB7Eza','2026.04','WOTA 艺','旗开万象 · 社团文化节宅舞 × WOTA 艺','06:09'],
 ['BV1c4411K7CB','2019.06','舞台剧','长安十二时辰 · ChinaJoy 成都决赛','23:26'],
 ['BV1Ks411j7uG','2018.06','舞台剧','笑对炼狱 · ChinaJoy 西南决赛','28:53'],
 ['BV1YE411v7YA','2019.11','纪录片','永恒长安 ·《长安十二时辰》幕后','1:15:12'],
 ['BV1pp1MzbEmN','2026.11','WOTA 艺','尼古喵喵の清酒 · 迎新舞台','03:10'],
 ['BV1DPU7BWEqa','2025.11','校园现场','2025 社团迎新晚会','26:30'],
 ['BV1s3LNzLERb','2025.04','宅舞','举杯邀明月 · 社团文化节闭幕式','04:50'],
 ['BV1GJ4m1s76K','2024.02','WOTA 艺','成都高校联合招新企划','05:24'],
 ['BV1QW411y79M','2018.10','纪录片','我的英雄，就是你们 ·《笑对炼狱》纪实','56:17'],
 ['BV11W411H71H','2018.02','纪录片','他们的青春物语 · 我在黑晴这四年','04:44'],
 ['BV1Jx411M74N','2017.10','舞台剧','Marchen 光与暗的童话','29:18']
]
let category='全部', expanded=false
const more=one('#more')
const types=['全部','宅舞','WOTA 艺','舞台剧','校园现场','纪录片']
for(const label of types) {
 const b=document.createElement('button')
 b.type='button';b.textContent=label
 b.onclick=()=>{category=label;expanded=false;renderFilms()}
 one('#film-tabs').appendChild(b)
}
function renderFilms(){
 all('#film-tabs button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent===category)))
 const items=films.filter(f=>category==='全部'||f[2]===category||(category==='宅舞'&&f[0]==='BV1y4dWB7Eza'))
 one('#works').innerHTML=items.slice(0,expanded?items.length:6).map(([bv,month,type,title,length])=>
 '<a class="work" target="_blank" rel="noopener" href="https://www.bilibili.com/video/'+bv+'/" aria-label="在 B 站观看 '+title+'">'+
 '<div class="screen"><img src="assets/'+bv+'.webp" loading="lazy" alt="" width="672" height="378"><span class="play"><svg viewBox="0 0 24 24"><use href="#play"/></svg></span><time>'+length+'</time></div>'+
 '<p><b>'+type+'</b>'+month+'</p><h3>'+title+'</h3></a>').join('')
 more.hidden=items.length<=6
 more.textContent=expanded?'收起作品':'查看全部 '+items.length+' 部作品'
 more.setAttribute('aria-expanded',String(expanded))
}
more.onclick=()=>{expanded=!expanded;renderFilms();if(!expanded)one('#films').scrollIntoView()}
renderFilms()
