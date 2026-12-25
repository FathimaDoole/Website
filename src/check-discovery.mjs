// Run after the production build with node src/check-discovery.mjs
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const read=path=>readFileSync('dist/'+path,'utf8')
const pages=Array.from(read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g),m=>m[1])
assert.equal(new Set(pages).size,pages.length)
assert(pages.length>=12)
assert(read('robots.txt').includes('Sitemap: https://fathimadoole.com/sitemap.xml'))
const titles=new Set(),descriptions=new Set()
for(const url of pages){
 const path=new URL(url).pathname.slice(1)
 const html=read(path+'index.html')
 assert(html.includes('rel="canonical" href="'+url+'"'))
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1)
 assert(!html.includes('noindex'))
 const title=html.match(/<title>(.*?)<\/title>/)[1]
 const description=html.match(/name="description" content="([^"]+)"/)[1]
 assert(!titles.has(title)&&!descriptions.has(description),path)
 titles.add(title);descriptions.add(description)
 const graph=JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph']
 const page=graph.find(x=>x['@id']===url+'#page')
 assert(page)
 if(path==='about/'){
  assert.equal(page['@type'],'ProfilePage')
  assert.equal(page.mainEntity.name,'Fathima Doole')
 }
 if(['research/tablet-dissolution/','research/lipid-membrane-elasticity/'].includes(path))assert(page.about.identifier.startsWith('10.'))
 else if(path.startsWith('research/')&&path!=='research/')assert(['ItemList','Article'].includes(page.mainEntity['@type']))
 assert(JSON.parse(html.match(/id="directory">([^<]+)<\/script>/)[1]).length>30)
}
assert(read('index.html').includes('3+</b><span data-edit>Years of'))
assert(!read('index.html').includes('15+</b>'))
console.log('Discovery checks passed for '+pages.length+' public pages.')
const home=read('index.html')
for (const id of ['journey','impact','lab','papers','methods','writing','ask']) assert(home.includes('id="'+id+'"'))
const guideContent=['analytical','membrane','models','release'].map(id=>JSON.parse(readFileSync('src/guides/'+id+'.json','utf8')))
const extra=guideContent.flatMap(h=>h.articles.flatMap(a=>a.faq))
assert.equal(extra.length,96)
assert.equal((home.match(/<details data-terms=/g)||[]).length,extra.length+JSON.parse(readFileSync('src/content/explore.json','utf8')).questions.length)
assert(home.includes('/studio/explore.js') && home.includes('/studio/explore.css'))

const full=read('llms-full.txt')
const directory=read('llms.txt')
for(const id of ['profile','research','publications','projects','expertise','awards','faq']){
 const file=id+'.md'
 assert(directory.includes('https://fathimadoole.com/'+file))
 const text=read(file)
 assert(full.includes(text.slice(text.indexOf('## '),text.lastIndexOf('\n\n'))),file)
}
for(const file of [directory,full]){
 assert(!/undefined|\[object Object\]|localhost|chatgpt\.site|@gmail\.com/i.test(file))
 for(const [,path] of file.matchAll(/\]\(https:\/\/fathimadoole\.com\/([^#?)]*)/g)){
  if(path.endsWith('/')||!path)assert(pages.includes('https://fathimadoole.com/'+path),path)
  else assert(read(path).length>0,path)
 }
}
const questions=JSON.parse(readFileSync('src/content/explore.json','utf8')).questions
for(const [q,,answer] of questions)assert(full.includes(q)&&full.includes(answer),q)
for(const url of pages){
 const html=read(new URL(url).pathname.slice(1)+'index.html')
 const graph=JSON.parse(html.match(/type="application\/ld\+json">([^<]+)<\/script>/)[1])['@graph']
 const page=graph.find(x=>x['@id']===url+'#page')
 const person=graph.find(x=>x['@type']==='Person')||page.mainEntity
 assert(person.sameAs.includes('https://www.researchgate.net/profile/Fathima-Doole'))
 if(url!=='https://fathimadoole.com/')assert(graph.find(x=>x['@type']==='BreadcrumbList').itemListElement.at(-1).item===url)
 assert(!/careerbuilder|scienceportfolio|other-projects/i.test(html),url)
}
for(const [q,a] of extra)assert(full.includes(q)&&full.includes(a),q)
console.log('Knowledge files, profile links, breadcrumbs and '+(extra.length+questions.length)+' answers passed')
