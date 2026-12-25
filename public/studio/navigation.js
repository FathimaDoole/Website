(() => {
  const rail = document.querySelector('.nav-rail')
  const button = rail.querySelector('.menu-toggle')
  const nav = rail.querySelector('nav')
  const current = nav.querySelector('[aria-current]')
  const mobile = matchMedia('(max-width: 900px)')
  const editing = new URLSearchParams(location.search).has('edit')
  const open = () => button.getAttribute('aria-expanded') === 'true'
  function highlight(link) {
    if (!link || !nav.offsetWidth) {
      nav.style.setProperty('--visible','0')
      return
    }
    for (const [key, value] of Object.entries({x:link.offsetLeft,y:link.offsetTop,width:link.offsetWidth,height:link.offsetHeight})) {
      nav.style.setProperty('--'+key,value+'px')
    }
    nav.style.setProperty('--visible','1')
  }
  function reset() {
    highlight(nav.querySelector('a:focus-visible') || current)
  }
  function menu(show) {
    button.setAttribute('aria-expanded',String(show))
    if(show) nav.scrollTop=0
    reset()
  }
  button.addEventListener('click',()=>menu(!open()))
  nav.addEventListener('pointerover',e=>{
    if(e.pointerType!=='touch' && e.target.closest('a'))highlight(e.target.closest('a'))
  })
  nav.addEventListener('pointerleave',reset)
  nav.addEventListener('focusin',e=>highlight(e.target.closest('a')))
  nav.addEventListener('focusout',()=>requestAnimationFrame(reset))
  nav.addEventListener('click',e=>{if(!editing && e.target.closest('a') && open())menu(false)})
  function outside(e) {
    if(open() && !nav.contains(e.target) && !button.contains(e.target))menu(false)
  }
  document.addEventListener('click',outside)
  document.addEventListener('focusin',outside)
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && open()){menu(false);button.focus()}
  })
  mobile.addEventListener('change',()=>menu(false))
  function compact(){
    rail.classList.toggle('compact',!editing && scrollY>32)
  }
  rail.classList.add('enhanced')
  menu(false)
  nav.dataset.ready='true'
  new ResizeObserver(reset).observe(nav)
  document.fonts.ready.then(reset)
  addEventListener('scroll',compact,{passive:true})
  addEventListener('pageshow',()=>{compact();menu(false)})
  compact()
})()
