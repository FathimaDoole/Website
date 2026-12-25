(() => {
 const root = document.querySelector('.explore')
 if (!root) return
 const form=root.querySelector('.ask form')
 const input=form.querySelector('input')
 const more=root.querySelector('.more')
 const status=root.querySelector('#reply')
 const entries=[...root.querySelectorAll('.answers details')]
 const stop=new Set('what where how is her she does he at on have has i can about an are to in me you do the who of and did please tell with a fathima doole s'.split(' '))
 const tokens=s=>new Set(s.toLowerCase().match(/[a-z0-9]+/g)?.filter(t=>!stop.has(t)))
 const index=entries.map(el=>tokens(el.querySelector('summary').textContent+' '+el.dataset.terms))
 function reset(limit=entries.length){
   entries.forEach((el,i)=>{el.hidden=i>=limit;el.open=false})
   status.textContent=''
   more.hidden=limit>=entries.length
 }
 form.hidden=false
 reset(3)
 more.onclick=()=>{input.value='';reset();entries[3].querySelector('summary').focus()}
 input.oninput=()=>{if(!input.value.trim())reset(3)}
 form.onsubmit=e=>{
   e.preventDefault()
   reset()
   if(!input.value.trim())return
   const query=tokens(input.value)
   const weights=[...query].map(t=>[t,Math.log(1+index.length/(1+index.filter(words=>words.has(t)).length))])
   const scores=index.map(words=>weights.reduce((sum,[t,w])=>sum+(words.has(t)?w:0),0))
   const best=Math.max(...scores)
   if(!best){status.textContent='No matching answer. Browse the questions below or use the contact link.';return}
   const hit=scores.indexOf(best)
   entries.forEach((el,i)=>{el.hidden=i!==hit;el.open=i===hit})
   status.textContent='Closest matching question'
   more.hidden=false
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const panel=root.querySelector('.impact')
 const counts=[...panel.querySelectorAll('dd')].map(el=>{el.dataset.total=el.textContent;el.setAttribute("aria-label",el.textContent);return [el,Number(el.textContent)]})
 const canvas=root.querySelector('canvas')
 const ctx=canvas.getContext('2d')
 if(!ctx)return
 // Project a curved sheet in perspective. Draw distant lipid chains first.
 const bead=(color)=>{
   const sprite=document.createElement('canvas')
   sprite.width=sprite.height=56
   const g=sprite.getContext('2d')
   const grad=g.createRadialGradient(19,14,1,27,26,26)
   grad.addColorStop(0,'#fff');grad.addColorStop(.32,color);grad.addColorStop(.82,'#3650ac');grad.addColorStop(1,'#a4ddff')
   g.fillStyle=grad;g.beginPath();g.arc(28,28,26,0,Math.PI*2);g.fill()
   return sprite
 }
 const heads=[bead('#f49bef'),bead('#7cdfff'),bead('#c1a6ff')]
 function draw(progress){
   ctx.clearRect(0,0,760,440)
   const tilt=.28+progress*.18
   const project=(x,y,z)=>{
     const dy=y*Math.cos(tilt)+z*Math.sin(tilt)
     const dz=z*Math.cos(tilt)-y*Math.sin(tilt)
     const scale=900/(1050-dz)
     return [380+scale*x,211+scale*dy,scale]
   }
   const lipids=[]
   for(let j=-5;j<=5;j++)for(let i=-14;i<=14;i++){
     const x=i*22+(j%2)*7,z=j*24
     const wave=Math.sin(x/128+progress*.72)
     const y=wave*57-.21*x+10*Math.cos(z/70)
     const slope=.445*Math.cos(x/128+progress*.72)-.21
     for(const side of [-1,1]){
       const offset=side*78/Math.hypot(1,slope)
       const [hx,hy,s]=project(x-slope*offset,y+offset,z)
       const [tx,ty]=project(x,y+side*3,z)
       lipids.push({hx,hy,s,tx,ty,i,j,side})
     }
   }
   lipids.sort((a,b)=>a.s-b.s)
   for(const {hx,hy,s,tx,ty,i,j,side} of lipids){
     ctx.strokeStyle=side<0?'#63c6f9':'#c3a3ff';ctx.lineWidth=2.3*s
     ctx.globalAlpha=.55
     for(const dir of [-1,1]){
       ctx.beginPath();ctx.moveTo(hx+dir*4*s,hy)
       for(let k=1;k<=7;k++)ctx.lineTo(hx+(tx-hx)*k/7+dir*4*s+(k%2?2:-2)*s,hy+(ty-hy)*k/7)
       ctx.stroke()
     }
     ctx.globalAlpha=1
     const r=14*s
     ctx.drawImage(heads[Math.abs(7*i+11*j)%3],hx-r,hy-r,2*r,2*r)
   }
 }
 let frame=0,last=-1
 function render(){
   frame=0
   const viewport=innerHeight
   const rect=canvas.getBoundingClientRect()
   if(motion.matches||last===-1||(rect.bottom>0&&rect.top<viewport)){
     const step=motion.matches?40:Math.round(80*Math.max(0,Math.min(1,(viewport-rect.top)/(viewport+rect.height))))
     if(step!==last){draw(step/80);last=step}
   }
   const pos=panel.getBoundingClientRect()
   const p=motion.matches||pos.top>=viewport?1:Math.min(1,(viewport-pos.top)/Math.min(viewport*.14,pos.height*.25))
   for(const [el,value] of counts){
     const text=String(Math.round(value*(1-(1-p)**3)))
     if(el.textContent!==text)el.textContent=text
   }
 }
 function schedule(){if(!frame)frame=requestAnimationFrame(render)}
 addEventListener('scroll',schedule,{passive:true})
 addEventListener('resize',schedule)
 motion.addEventListener('change',schedule)
 render()
})()
