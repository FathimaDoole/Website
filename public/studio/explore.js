(() => {
 const root = document.querySelector('.explore')
 if (!root) return
 const form=root.querySelector('.ask form')
 const input=form.querySelector('input')
 const more=root.querySelector('.more')
 const status=root.querySelector('#reply')
 const entries=[...root.querySelectorAll('.answers details')]
 const chips=root.querySelector('#suggestions')
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
   .replace(/membr(?:ane|ain|an|aine)\s*i\s*q/g,'membraneiq')
   .replace(/(material|career)\s+(iq|builder)/g,'$1$2').replace(/she\s+voz/g,'shevoz')
   .replace(/ph\.?\s?d\b/g,'phd').replace(/h-index/g,'hindex')
 const stop=new Set('a about all an and are at be by can could did do does for from give has have he her here his how i in is it its know like me my of on or please s she tell that the their them they this to what when where which who why with would you your more some any there also get find'.split(' '))
 const tokens=s=>[...new Set((normalize(s).match(/[a-z0-9]+/g)||[]).filter(t=>!stop.has(t)))]
 const index=entries.map(el=>{
   const title=el.querySelector('summary').textContent
   return {el,title,keys:tokens(title+' '+el.dataset.terms),heading:tokens(title)}
 })
 const byTitle=word=>index.find(row=>row.title.includes(word))
 const starters=['What is MembraneIQ','research interests','résumé','contact']
 const groups=[
   ['try MembraneIQ','What is MembraneIQ','lipid bilayer','projects','use AI','lipid chain'],
   ['MaterialIQ','CrystalIQ','ChromaIQ','SpectraIQ','ThermalIQ'],
   ['main research','study about membranes','supervised','publications','cited','FDA'],
   ['earn her PhD','awards','grants','certifications','mentor students'],
   ['experience','résumé','active ingredient','polymer','contact'],
   ['written about AI','Digital Twins','Veterinary Medicine','Oral GLP','Veterinary Diagnostics','use AI']
 ]
 let current=null,expanded=false
 function suggest(words){
   chips.replaceChildren()
   for(const key of words){
     const row=byTitle(key)
     if(!row||row===current)continue
     const b=document.createElement('button')
     b.type='button'
     b.textContent=starters===words?key.replace('What is MembraneIQ','MembraneIQ').replace('research interests','Research').replace('résumé','CV').replace('contact','Contact'):row.title
     b.onclick=()=>{input.value=row.title;answer(row);input.focus({preventScroll:true})}
     chips.append(b)
     if(chips.childElementCount===3&&current)break
   }
   chips.hidden=!chips.childElementCount
 }
 function reset(all=false){
   expanded=all
   current=null
   index.forEach(({el},i)=>{el.hidden=!all&&i>=3;el.open=false})
   status.textContent=''
   more.hidden=false
   more.textContent=all?'Show fewer questions':'Browse all '+index.length+' questions'
   suggest(starters)
 }
 function answer(row){
   current=row
   expanded=false
   for(const r of index){r.el.hidden=r!==row;r.el.open=r===row}
   status.textContent=row.el.querySelector('p').textContent
   status.classList.add('answered')
   more.textContent='Browse all '+index.length+' questions'
   const group=groups.find(g=>g.some(k=>byTitle(k)===row))
   suggest(group||starters)
   row.el.after(chips)
 }
 // Bounded edit distance for misspellings. Short abbreviations must match exactly.
 function near(a,b){
   if(a===b)return 1
   const limit=a.length>=8?2:1
   if(Math.min(a.length,b.length)<4||Math.abs(a.length-b.length)>limit)return 0
   let d=Array.from({length:b.length+1},(_,i)=>i)
   for(let i=1;i<=a.length;i++){
     const prev=d;d=[i]
     for(let j=1;j<=b.length;j++)d[j]=Math.min(d[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0))
   }
   return d[b.length]<=limit ? .64 : 0
 }
 function match(query){
   const words=tokens(query).filter(w=>!['fathima','doole','fatima'].includes(w))
   if(!words.length)return /fath?ima|doole|who are you/i.test(query)?byTitle('Who is'):null
   const has=w=>words.includes(w)
   const exact=index.find(r=>normalize(r.title).replace(/[^a-z0-9]/g,'')===normalize(query).replace(/[^a-z0-9]/g,''))
   if(exact)return exact
   if(has('researchgate')||has('gate')&&has('research'))return byTitle('ResearchGate')
   if(has('materialiq')&&has('connect'))return byTitle('MaterialIQ Connect')
   if(has('membraneiq')||current?.title.includes('MembraneIQ')&&!has('materialiq')&&/\b(it|this|demo|try|access)\b/i.test(query)){
     if(words.some(w=>['try','demo','access','available','release','price','beta'].includes(w)))return byTitle('try MembraneIQ')
     if(has('membraneiq'))return byTitle('What is MembraneIQ')
   }
   if(/tell me more|what else|more details/i.test(query)&&current&&words.length<=2){
     const next=chips.querySelector('button')
     if(next)return byTitle(next.textContent)
   }
   if(/\b(where does .*work|where .*working|current (job|position|role|employer)|work experience|years of experience)\b/i.test(query)||words.length===1&&has('work'))return byTitle('experience')
   if(words.length===1&&has('ai'))return byTitle('use AI')
   if(has('materialiq'))return byTitle('What is MaterialIQ')

   if(has('research')&&words.length===1)return byTitle('main research')
   if(has('contact')||has('email'))return byTitle('contact')
   let score=0,best=null
   for(const row of index){
     const total=words.reduce((sum,w)=>sum+Math.max(0,...row.keys.map(k=>near(w,k)*(row.heading.includes(k)?1.6:1))),0)
     if(total>score){score=total;best=row}
   }
   return best
 }
 form.hidden=false
 function start(all=false){
   status.classList.remove('answered')
   status.before(chips)
   reset(all)
 }
 start()
 more.onclick=()=>{input.value='';start(!expanded);input.focus()}
 input.oninput=()=>{if(!input.value.trim())start()}
 form.onsubmit=e=>{
   e.preventDefault()
   const query=input.value.trim()
   if(!query){start();input.focus();return}
   const result=match(query)
   if(result){answer(result);return}
   start()
   status.textContent='I don’t have a prepared answer for that yet. Choose a topic above or send Fathima your question.'
   const contact=byTitle('contact').el.querySelector('a').cloneNode(true)
   status.append(' ',contact)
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
 function draw(progress,t){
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
     const phase=x/97+z/150-t*1.05
     const wave=Math.sin(x/128+progress*.72)
     const y=wave*57-.21*x+10*Math.cos(z/70)+14*Math.sin(phase)+4*Math.sin(z/58+t*1.4)
     const slope=.445*Math.cos(x/128+progress*.72)-.21+14/97*Math.cos(phase)
     for(const side of [-1,1]){
       const seed=i*7.71+j*2.54+side
       const drift=2*Math.sin(t*2.8+seed)+1.6*Math.sin(t*1.9+z/44)
       const offset=side*(78+2*Math.cos(t*3.3+seed))/Math.hypot(1,slope)
       const [hx,hy,s]=project(x-slope*offset+drift,y+offset,z+2*Math.sin(seed+t*1.6))
       const [tx,ty]=project(x+5*Math.sin(t*3.4+seed),y+side*3,z)
       lipids.push({hx,hy,s,tx,ty,i,j,side})
     }
   }
   lipids.sort((a,b)=>a.s-b.s)
   for(const {hx,hy,s,tx,ty,i,j,side} of lipids){
     ctx.strokeStyle=side<0?'#63c6f9':'#c3a3ff';ctx.lineWidth=2.3*s
     ctx.globalAlpha=.55
     for(const dir of [-1,1]){
       ctx.beginPath();ctx.moveTo(hx+dir*4*s,hy)
       for(let k=1;k<=7;k++){
         const flex=3*Math.sin(t*4.1+i*3+j+dir+k*.65)*k/7
         ctx.lineTo(hx+(tx-hx)*k/7+dir*4*s+(flex+(k%2?2:-2))*s,hy+(ty-hy)*k/7)
       }
       ctx.stroke()
     }
     ctx.globalAlpha=1
     const r=14*s
     ctx.drawImage(heads[Math.abs(7*i+11*j)%3],hx-r,hy-r,2*r,2*r)
   }

   // Clip the moving Higgsfield color layer to the projected lipids.
   if(!motion.matches && film.readyState>=2){
     ctx.save()
     ctx.globalCompositeOperation='source-atop'
     ctx.globalAlpha=.24
     ctx.drawImage(film,-22,-14,804,468)
     ctx.restore()
   }
 }
 const film=root.querySelector('.render video')
 const verse=root.querySelector('.verse')
 if(verse && 'IntersectionObserver' in window){
   const observer=new IntersectionObserver(([entry])=>{
     if(!entry.isIntersecting)return
     verse.classList.add('revealed')
     observer.disconnect()
   })
   observer.observe(verse)
 }
 const toggle=root.querySelector('.bilayer-toggle')
 let frame=0, elapsed=0, previous=0, paused=false, active=false, painted=false
 function sync(){
   const rect=canvas.getBoundingClientRect()
   const visible=rect.bottom>0 && rect.top<innerHeight && !document.hidden
   toggle.hidden=motion.matches
   const run=visible&&!motion.matches&&!paused
   if(active!==run){
     active=run
     previous=0
     if(run){
       if(!film.src)film.src=film.dataset.src
       film.muted=true
       film.play().catch(()=>{}) // Procedural motion works without video playback.
     }else film.pause()
   }
   if(motion.matches || !painted){draw(.5,0);painted=true}
   const pos=panel.getBoundingClientRect()
   const p=motion.matches||pos.top>=innerHeight?1:Math.min(1,(innerHeight-pos.top)/Math.min(innerHeight*.14,pos.height*.25))
   for(const [el,value] of counts){
     const text=String(Math.round(value*(1-(1-p)**3)))
     if(el.textContent!==text)el.textContent=text
   }
   if(active&&!frame)frame=requestAnimationFrame(render)
 }
 function render(now){
   frame=0
   if(!active)return
   if(!previous||now-previous>=32){
     if(previous)elapsed+=Math.min(80,now-previous)/1000
     previous=now
     const rect=canvas.getBoundingClientRect()
     draw(Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height))),elapsed)
   }
   frame=requestAnimationFrame(render)
 }
 toggle.onclick=()=>{
   paused=!paused
   verse?.classList.toggle('motion-paused',paused)
   if(paused)verse?.classList.add('settled')
   toggle.textContent=paused?'Play motion':'Pause motion'
   sync()
 }
 new IntersectionObserver(sync).observe(canvas)
 addEventListener('scroll',sync,{passive:true})
 addEventListener('resize',sync)
 document.addEventListener('visibilitychange',sync)
 motion.addEventListener('change',sync)
 sync()
})()
