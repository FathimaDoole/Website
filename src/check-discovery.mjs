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
 if(path.startsWith('research/')&&path!=='research/')assert(page.about.identifier.startsWith('10.'))
 assert(JSON.parse(html.match(/id="directory">([^<]+)<\/script>/)[1]).length>30)
}
assert(read('index.html').includes('3+</b><span data-edit>Years of'))
assert(!read('index.html').includes('15+</b>'))
console.log('Discovery checks passed for '+pages.length+' public pages.')
const home=read('index.html')
for (const id of ['journey','impact','lab','papers','methods','writing','ask']) assert(home.includes('id="'+id+'"'))
assert.equal((home.match(/<details data-terms=/g)||[]).length,JSON.parse(readFileSync('src/content/explore.json','utf8')).questions.length)
assert(home.includes('/studio/explore.js') && home.includes('/studio/explore.css'))
