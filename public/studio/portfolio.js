const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const icons={
 search:'M20 20l-5-5M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0',
 cap:'M1 9l11-6 11 6-11 6zM5 11v6l7 4 7-4v-6M22 10v7',
 mail:'M2 6q0-2 2-2h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2zM3 6l9 7 9-7',
 flask:'M7 3h10M9 3v7L3 20q0 1.5 2 1.5h14q2 0 2-1.5l-6-10V3M7 14h10',
 bars:'M2 14h4v7H2zM10 9h4v12h-4zM18 3h4v18h-4z',
 chip:'M5 5h14v14H5zM10 10h4v4h-4zM8 2v3m4 0V2m4 0v3M8 19v3m4 0v-3m4 0v3M2 8h3m0 4H2m0 4h3M19 8h3m0 4h-3m0 4h3',
 layers:'M1 7l11-5 11 5-11 6zM2 12l10 5 10-5M2 17l10 5 10-5',
 paper:'M4 2h11l6 5v15H4zM15 2v6h6M8 10h3m-3 4h9m-9 4h9',
 people:'M15 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0M5 20q0-6 6.5-6T18 20zM5 6a3 3 0 1 0 0 6M18 6a3 3 0 1 1 0 6M1 18q0-4 4-4m14 0q4 0 4 4'}
for(const el of all('[data-icon]')){
 const n=el.dataset.icon
 el.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+(n==='linkedin'?'<text x="1" y="21" fill="currentColor" font-family="Arial" font-size="24" font-weight="bold">in</text>':n==='youtube'?'<path fill="currentColor" fill-rule="evenodd" d="M5 4h14q5 0 5 5v6q0 5-5 5H5q-5 0-5-5V9q0-5 5-5M10 8v8l7-4z"/>':'<path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="'+icons[n]+'"/>')+'</svg>'
}
const dialog=$('dialog'),content=$('#content'),reduced=matchMedia('(prefers-reduced-motion:reduce)')
const pages={
 search:['Search','<input aria-label="Search portfolio" type="search" placeholder="Search topics and projects"><div id="results"></div>'],
 tour:['MembraneIQ','<small id="step"></small><h3 id="scene"></h3><p id="story"></p><progress max="3"></progress><div><button class="pill" id="pause"></button><button class="pill primary" id="next">Next →</button></div>']
}
let timer
function tour(){
 const slides=[['Start with a question','How might a new lipid mixture change the way a membrane bends?'],['Measure molecular order','Solid-state NMR spectra give scientists clues about the motion of individual lipid chains.'],['Compare formulations','MembraneIQ aims to connect those measurements to models of membrane structure and mechanics.']]
 let i=0,playing=!reduced.matches
 function show(){
 clearTimeout(timer);$('#scene').textContent=slides[i][0];$('#story').textContent=slides[i][1];$('#step').textContent='Project introduction · '+(i+1)+' / 3';$('progress').value=i+1
 $('#next').textContent=i===2?'Replay':'Next →';$('#pause').hidden=i===2;$('#pause').textContent=playing?'Pause':'Play'
 if(playing&&i<2)timer=setTimeout(()=>{i++;show()},6000)
 }
 $('#next').onclick=()=>{i=(i+1)%3;show()};$('#pause').onclick=()=>{playing=!playing;show()};show()
}
function route(){
 clearTimeout(timer)
 const id=location.hash.slice(1)
 if(!Object.hasOwn(pages,id)){dialog.close();if(id==='home')scrollTo(0,0);return}
 $('#title').textContent=pages[id][0];content.innerHTML=pages[id][1]
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0;$('.close').focus({preventScroll:true})
 if(id==='search'){
 const input=$('input')
 const results=$('#results')
 const records=JSON.parse($('#directory').textContent).map(([name,url,terms])=>{
 const link=document.createElement('a')
 link.className='row';link.href=url;link.textContent=name;link.dataset.terms=terms||''
 return link
 })
 input.oninput=()=>{
 const subset=records.filter(a=>(a.textContent+' '+a.dataset.terms).toLowerCase().includes(input.value.trim().toLowerCase()))
 results.replaceChildren(...subset.map(a=>a.cloneNode(true)))
 if(!subset.length)results.textContent='No matching topics.'
 }
 input.focus();input.oninput()
 }
 if(id==='tour')tour()
}
if($('#copy'))$('#copy').onclick=async()=>{const box=$('textarea');if(!box.value.trim()){box.focus();return}try{await navigator.clipboard.writeText(box.value);$('#notice').textContent='Copied. Paste your message into LinkedIn to send it.'}catch{box.select();$('#notice').textContent='Use Ctrl+C or ⌘C to copy the selected message.'}}
if($('#filter'))$('#filter').oninput=e=>{
 const term=e.target.value.trim().toLowerCase()
 for(const a of all('.records a'))a.hidden=!a.textContent.toLowerCase().includes(term)
 $('#none').hidden=!!$('.records a:not([hidden])')
}
function dismiss(){clearTimeout(timer);history.replaceState(null,'',location.pathname+location.search);dialog.close()}
$('.close').onclick=dismiss;dialog.oncancel=e=>{e.preventDefault();dismiss()}
dialog.onclick=e=>{if(e.target===dialog&&!dialog.matches(':hover'))dismiss()}
addEventListener('hashchange',route);route()
const portrait=$('.portrait-frame'),clip=$('.science-motion')
const scrubEnabled=clip && !navigator.connection?.saveData &&
 CSS.supports('mask-image','radial-gradient(black, transparent)')
let queued=false,progress=0,lastTick=0
function queue(){if(!queued){queued=true;requestAnimationFrame(motion)}}

async function prepareClip(){
 if(reduced.matches || clip.dataset.loading || portrait.getBoundingClientRect().bottom<=0)return
 clip.dataset.loading='true'
 try{
  // Local seeking also works on hosts that do not serve byte ranges.
  const response=await fetch(clip.dataset.src)
  if(!response.ok)return
  const file=await response.blob()
  clip.preload='auto'
  clip.src=URL.createObjectURL(file)
 }catch{ /* The original illustration stays visible offline. */ }
}

function motion(now){
 queued=false
 const box=portrait.getBoundingClientRect()
 const travel=Math.min(document.documentElement.scrollHeight-innerHeight,box.height*.86)
 if(reduced.matches || clip.error || travel<=0 || scrollY<=0 || box.bottom<=0){
  progress=box.bottom<=0?1:0
  lastTick=0
  portrait.style.removeProperty('--light')
  clip.style.opacity='0'
  if(!reduced.matches && box.bottom>0)prepareClip()
  return
 }
 prepareClip()
 if(clip.readyState<2 || !Number.isFinite(clip.duration))return
 // Ease through missed frames after large wheel deltas. Never delay document scroll.
 const goal=Math.min(1,scrollY/travel)
 const dt=lastTick?Math.min(64,now-lastTick):16
 lastTick=now
 const gap=goal-progress
 const step=Math.min(.00042*dt,Math.abs(gap)*(1-Math.exp(-dt/170)))
 progress=Math.abs(gap)<.001?goal:progress+Math.sign(gap)*step
 if(progress!==goal)queue()
 else lastTick=0
 const opacity=Math.min(1,progress*16,box.bottom/(box.height*.16))
 const target=progress*(clip.duration-1/24)
 // Limit seeks to decoded frames. The light follows the actual movie time.
 if(!clip.seeking && Math.abs(clip.currentTime-target)>1/48)clip.currentTime=target
 const t=clip.currentTime/clip.duration
 clip.style.opacity=opacity
 portrait.style.setProperty('--light',opacity*(.52+.48*Math.sin(Math.PI*t)))
 portrait.style.setProperty('--bond',(17-11*t)+'%')
 portrait.style.setProperty('--atom',(40+25*t)+'%')
 portrait.style.setProperty('--strand',(48-32*t)+'%')
 portrait.style.setProperty('--wave',(64+37*t)+'%')
 portrait.style.setProperty('--crest',(94-22*Math.sin(t*2))+'%')
}
if(scrubEnabled){
 for(const event of ['loadeddata','seeked','error'])clip.addEventListener(event,queue)
 addEventListener('scroll',queue,{passive:true})
 addEventListener('resize',queue)
 reduced.addEventListener('change',queue)
 queue()
}
// Optional visual editing. Export a clean HTML file without runtime SVGs or editor controls.
if($('.hero')&&new URLSearchParams(location.search).has('edit')){
 const bar=document.createElement('div');bar.className='editor'
 bar.innerHTML='Edit the outlined text. Changes stay in this browser. <button class="pill primary">Save draft</button><button class="pill">Export HTML</button><a class="pill" href="./">Exit</a><span role="status"></span>'
 document.body.prepend(bar)
 const fields=all('[data-edit],nav a'),key='fathima-portfolio-draft-v2'
 let saved
 try{saved=JSON.parse(localStorage.getItem(key))}catch{}
 fields.forEach((el,i)=>{
 if(typeof saved?.[i]==="string" && !(el.closest(".stats") && saved[i]==="15+"))el.innerText=saved[i]
 el.contentEditable='plaintext-only';el.dataset.edit=''
 el.addEventListener('input',()=>bar.querySelector('span').textContent=' Unsaved')
 })
 $('main').addEventListener('click',e=>{if(e.target.closest('a'))e.preventDefault()})
 bar.querySelector('button').onclick=()=>{try{localStorage.setItem(key,JSON.stringify(fields.map(el=>el.innerText)));bar.querySelector('span').textContent=' Saved'}catch{bar.querySelector('span').textContent=' Storage unavailable. Export HTML instead.'}}
 bar.querySelectorAll('button')[1].onclick=()=>{
 const doc=document.documentElement.cloneNode(true);doc.querySelector('.editor').remove()
 doc.querySelectorAll('[contenteditable]').forEach(el=>el.removeAttribute('contenteditable'))
 doc.querySelectorAll('[data-icon]').forEach(el=>el.replaceChildren())
 doc.querySelector('.portrait-frame').removeAttribute('style')
 const movie=doc.querySelector('.science-motion')
 if(movie){movie.removeAttribute('style');movie.removeAttribute('src');delete movie.dataset.loading;movie.preload='none'}
 doc.querySelectorAll('[data-total]').forEach(el=>el.textContent=el.dataset.total)
 doc.querySelectorAll('.answers details').forEach(el=>{el.open=false;el.hidden=false})
 if(doc.querySelector('#reply'))doc.querySelector('#reply').textContent=''
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!doctype html>\n'+doc.outerHTML],{type:'text/html'}));a.download='index.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
}
