'use strict'
const one = selector => document.querySelector(selector)
const all = selector => Array.from(document.querySelectorAll(selector))

// 共用的导航，只高亮当前文档中的区块。
const menu = one('#menu'), nav = one('#nav')
function toggleMenu(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(!nav.classList.contains('open'))
document.addEventListener('click', event => {if(!menu.contains(event.target)) toggleMenu(false)})
document.addEventListener('keydown', event => {if(event.key==='Escape' && nav.classList.contains('open')){toggleMenu(false);menu.focus()}})
const navLinks=all('#nav a[href^="#"]')
const sections=navLinks.map(a=>one(a.hash))
function activeLink(){
 let current = 0
 sections.forEach((el,i)=>{ if(el.getBoundingClientRect().top <= innerHeight*.27) current=i })
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-2)current=sections.length-1
 navLinks.forEach((a,i)=>{if(i===current)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})
}
window.addEventListener('scroll',activeLink,{passive:true})
window.addEventListener('resize',activeLink)
activeLink()
