'use strict'
// Keep links shared before the concert got its own page working.
if(['#live','#program'].includes(location.hash))location.replace('new-year/'+location.hash)

const reel=one('#reel'),slides=all('#reel .slide'),viewer=one('.viewport'),region=one('#events')
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const auto=one('#autoplay')
let active=0, paused=motion.matches, visible=false, hovering=false, timeout=null, touching=null, swipeAt=0
function schedule(){
 clearTimeout(timeout)
 if(!visible||paused||document.hidden||hovering||touching||viewer.contains(document.activeElement))return
 timeout=setTimeout(()=>show(active+1,false),7800)
}
function show(index,manual=true){
 active=(index+slides.length)%slides.length
 reel.style.transform='translate3d('+(-100*active)+'%,0,0)'
 slides.forEach((slide,i)=>{
   slide.tabIndex=active===i?0:-1
   if(i!==active)slide.setAttribute('aria-hidden','true')
   else slide.removeAttribute('aria-hidden')
 })
 one('#page-no').textContent=String(active+1).padStart(2,'0')
 one('.scene-track i').style.transform='translateX('+active*100+'%)'
 if(manual) one('#announce').textContent='第 '+(active+1)+' 条，共 '+slides.length+' 条。'+slides[active].querySelector('h3').textContent
 schedule()
}
function setPause(state){
 paused=state
 auto.classList.toggle('paused',paused)
 auto.title=paused?'开始轮播':'暂停轮播'
 auto.setAttribute('aria-label',auto.title)
 schedule()
}
one('#prev').onclick=()=>show(active-1)
one('#next').onclick=()=>show(active+1)
auto.onclick=()=>setPause(!paused)
setPause(paused)
if(motion.addEventListener)motion.addEventListener('change',e=>setPause(e.matches))
new IntersectionObserver(entries=>{
 visible=entries[0].intersectionRatio>=.85
 schedule()
},{threshold:[0,.85]}).observe(viewer)
document.addEventListener('visibilitychange',schedule)
viewer.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hovering=true;schedule()}})
viewer.addEventListener('pointerleave',()=>{hovering=false;schedule()})
viewer.addEventListener('focusin',schedule)
viewer.addEventListener('focusout',()=>requestAnimationFrame(schedule))
region.addEventListener('keydown',event=>{
 if(!['ArrowLeft','ArrowRight'].includes(event.key))return
 event.preventDefault()
 const focus=viewer.contains(event.target)
 if(focus)event.target.blur()
 show(active+(event.key==='ArrowLeft'?-1:1))
 if(focus)slides[active].focus({preventScroll:true})
})
viewer.addEventListener('touchstart',e=>{
 touching=e.touches.length===1?e.touches[0]:null
 schedule()
},{passive:true})
viewer.addEventListener('touchend',e=>{
 if(touching){
  const dx=e.changedTouches[0].clientX-touching.clientX,dy=e.changedTouches[0].clientY-touching.clientY
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){
   swipeAt=Date.now()
   show(active+(dx<0?1:-1))
  }
 }
 touching=null;schedule()
},{passive:true})
viewer.addEventListener('touchcancel',()=>{touching=null;schedule()},{passive:true})
viewer.addEventListener('click',e=>{if(Date.now()-swipeAt<380)e.preventDefault()},true)
// Start each visit from the current event, including jumps via the navigation bar.
all('a[href="#events"],a[href="#club"]').forEach(a=>a.addEventListener('click',()=>show(0,false)))
function refreshLabel(){
 const now=Date.now()
 one('#status').textContent=now<Date.parse('2026-12-20T19:30:00+08:00')?'最新活动':now<Date.parse('2026-12-20T21:00:00+08:00')?'演出中':'活动回顾'
}
refreshLabel()
setInterval(refreshLabel,30000)
