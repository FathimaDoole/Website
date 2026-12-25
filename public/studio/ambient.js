// Decorative scientific illustrations. All coordinates are in CSS pixels.
(() => {
  const section = document.currentScript.dataset.section
  const reduced = matchMedia('(prefers-reduced-motion: reduce), print, (forced-colors: active)')
  const tau = 2 * Math.PI
  const cyan = '#83e6ff', iris = '#c3abff', ice = '#b1dfff'
  const hosts = [...document.querySelectorAll('main, .explore, .guide')]
  if (!hosts.length || new URLSearchParams(location.search).has('edit')) return

  function paint(ctx, w, h, time, scroll, lower) {
    const scale = Math.min(1.25, w/920 + .2, h/500 + .3)
    const t = time * tau / 26
    const offset = 12 * Math.sin(scroll * Math.PI)
    ctx.clearRect(0,0,w,h)
    ctx.lineJoin = ctx.lineCap = 'round'
    function dot(x,y,r,color) {
      ctx.fillStyle=color
      ctx.beginPath()
      ctx.arc(x,y,r,0,tau)
      ctx.fill()
    }
    function line(points,color,width=1.4) {
      ctx.beginPath()
      for(const [x,y] of points) ctx.lineTo(x,y)
      ctx.strokeStyle=color
      ctx.lineWidth=width
      ctx.stroke()
    }
    function molecule(x,y,r,phase) {
      ctx.save()
      ctx.translate(x+11*Math.sin(t+phase),y+offset+12*Math.cos(t+phase))
      ctx.rotate(phase+.18*Math.sin(t))
      const ring=Array.from({length:6},(_,i)=>[r*Math.cos(i*tau/6),r*Math.sin(i*tau/6)])
      line([...ring,ring[0]],ice)
      for (const i of [0,2,4]) {
        const [a,b]=ring[i]
        line([[a,b],[a*1.85,b*1.85]],cyan)
        dot(a*1.85,b*1.85,r*.105,iris)
      }
      ring.forEach(([a,b],i)=>dot(a,b,r*.075,i%2?ice:cyan))
      ctx.restore()
    }
    function particles(count) {
      for(let i=0;i<count;i++){
        const x=w*((.618034*i+.08)%1)+15*Math.sin(t+i)
        const y=h*((i*.347+.23)%1)+18*Math.cos(t+i*.8)+offset
        dot(x,y,(2.6+1.5*Math.sin(t+i))*scale,i%3?cyan:iris)
        if(i%4===0){
          line([[x,y],[x+18*scale,y-11*scale]],ice)
          dot(x+18*scale,y-11*scale,2.8*scale,ice)
        }
      }
    }
    function membrane(x,y) {
      const step=17*scale
      for(let i=-18;i<=18;i++){
        const a=i*.225-t
        const mid=y+offset+27*scale*Math.sin(a)+i*step*.13
        const slope=.36*Math.cos(a)+.13
        for(const side of [-1,1]){
          const dx=x+i*step, dy=side*30*scale/Math.hypot(1,slope)
          const hx=dx-slope*dy,hy=mid+dy
          for(const dir of [-1,1]){
            const tail=[]
            for(let k=0;k<=5;k++){
              const f=k/5
              tail.push([hx+(dx-hx)*f+scale*(dir*2.3+f*2*Math.sin(2*t+i+k)),hy-dy*f*.9])
            }
            line(tail,side>0?iris:cyan,1.25)
          }
          dot(hx,hy,5.6*scale,(i+side)%3?cyan:iris)
        }
      }
    }
    function peaks(x,y,nmr) {
      const width=Math.min(w*.86,680*scale)
      const trace=[]
      const peaks=nmr?[[.22,.38],[.24,.26],[.44,.95],[.46,.74],[.63,.45],[.67,.54],[.8,.27]]:[[.26,.24],[.42,.87],[.62,.4],[.72,.55]]
      for(let i=0;i<=480;i++){
        const f=i/480
        let amp=.008*Math.sin(470*f+t)
        for(const [p,height] of peaks){
          const d=(f-p)/(nmr ? .004 : .016)
          amp+=height*(nmr?1/(1+d*d):Math.exp(-d*d))*(.91+.09*Math.sin(t+p*9))
        }
        trace.push([x+width*f,y+offset-amp*105*scale])
      }
      line(trace,nmr?iris:cyan,1.65)
      const p=(1-Math.cos(t))*.5
      dot(...trace[Math.round(480*p)],3*scale,ice)
    }
    function network(x,y) {
      const points=Array.from({length:16},(_,i)=>{
        const a=i*2.4+.09*Math.cos(t)
        const r=(58+38*(i%5)+11*Math.sin(i+t))*scale
        return [x+r*Math.cos(a),y+offset+r*.83*Math.sin(a)]
      })
      points.forEach(([a,b],i)=>{
        for(let j=0;j<i;j++){
          const [c,d]=points[j]
          if(Math.hypot(c-a,d-b)<124*scale){
            line([[a,b],[c,d]],i%2?cyan:iris)
            if((i+j)%4===0){
              const f=.5+.5*Math.sin(2*t+j)
              dot(a+(c-a)*f,b+(d-b)*f,3,ice)
            }
          }
        }
        dot(a,b,(5+2*Math.sin(i+2*t))*scale,i%2?cyan:iris)
      })
    }
    switch(section){
      case 'home':
        membrane(w*(lower ? .85 : .12),h*(lower ? .32 : .49))
        particles(29)
        if(lower)molecule(w*.09,h*.78,46*scale,1)
        break
      case 'research':
        membrane(w*.88,h*.27)
        peaks(-w*.05,h*.74,true)
        molecule(w*.94,h*.83,47*scale,.6)
        break
      case 'projects':
        network(w*.85,h*.26)
        molecule(w*.08,h*.73,61*scale,.15)
        break
      case 'contact':
        network(w*.82,h*.31)
        network(w*.02,h*.87)
        break
      case 'publications':
      case 'learning-hub':
        peaks(w*.56,h*.33,false)
        peaks(-w*.07,h*.81,true)
        break
      case 'blogs':
      case 'shevoz':
        particles(Math.round(56*scale))
        molecule(w*.91,h*.24,34*scale,1)
        break
      default:
        molecule(w*.85,h*.25,65*scale,0)
        molecule(w*.07,h*.73,45*scale,1.2)
        if(section==='about')particles(25)
    }
  }

  // Keep a single viewport's worth of pixels per visible panel, even on long articles.
  const layers=hosts.map(host=>{
    const layer=document.createElement('div')
    layer.setAttribute('aria-hidden','true')
    layer.className='ambient'
    layer.style.cssText='position:absolute;inset:0;overflow:clip;border-radius:inherit;pointer-events:none;z-index:-1;opacity:.075'
    if(getComputedStyle(host).position==='static')host.style.position='relative'
    host.style.isolation='isolate'
    const canvas=document.createElement('canvas')
    canvas.style.cssText='position:absolute;display:block;left:0;top:0'
    layer.append(canvas)
    if(section==='home' && !host.matches('.explore'))layer.style.opacity='.05'
    host.append(layer)
    return {layer,canvas,ctx:canvas.getContext('2d'),lower:host.matches('.explore')}
  })
  let frame=0, last=0, elapsed=0, dirty=true
  function tick(now){
    frame=0
    if(document.hidden)return
    if(dirty||now-last>=50){
      elapsed+=last?Math.min(now-last,100)/1000:0
      last=now
      dirty=false
      const progress=Math.min(1,Math.max(0,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)))
      for(const {layer,canvas,ctx,lower} of layers){
        const rect=layer.getBoundingClientRect()
        if(!ctx||rect.bottom<=0||rect.top>=innerHeight)continue
        const w=Math.ceil(rect.width),h=Math.min(innerHeight,Math.ceil(rect.height))
        const top=Math.max(0,Math.min(-rect.top,rect.height-h))
        canvas.style.transform='translateY('+top+'px)'
        if(canvas.width!==w||canvas.height!==h){
          canvas.width=w
          canvas.height=h
        }
        paint(ctx,w,h,elapsed,progress,lower)
      }
    }
    frame=requestAnimationFrame(tick)
  }
  function sync(){
    cancelAnimationFrame(frame)
    last=0
    dirty=true
    for(const {layer,canvas} of layers){
      layer.hidden=reduced.matches
      if(reduced.matches)canvas.width=canvas.height=0
    }
    if(!document.hidden&&!reduced.matches)frame=requestAnimationFrame(tick)
  }
  const refresh=()=>{dirty=true}
  addEventListener('scroll',refresh,{passive:true})
  addEventListener('resize',refresh)
  addEventListener('pagehide',()=>cancelAnimationFrame(frame))
  addEventListener('pageshow',sync)
  document.addEventListener('visibilitychange',sync)
  reduced.addEventListener('change',sync)
  sync()
})()
