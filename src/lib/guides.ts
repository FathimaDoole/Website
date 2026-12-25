import membrane from '../guides/membrane.json'
import analytical from '../guides/analytical.json'
import models from '../guides/models.json'
import release from '../guides/release.json'
import {route} from './content'
export const hubs=[
 {slug:'membrane-biophysics',name:'Membrane biophysics',art:'membraneiq',related:'research/lipid-membrane-elasticity',label:'Study on membrane elasticity',...membrane},
 {slug:'pharmaceutical-analytical-development',name:'Pharmaceutical analytical development',art:'chromaiq',related:'research/tablet-dissolution',label:'Study on tablet dissolution',...analytical},
 {slug:'ai-pharmaceutical-formulation',name:'AI in pharmaceutical formulation development',art:'materialiq-connect',related:'blogs/ai-agents-in-pharma',label:'AI agents in pharma',...models},
 {slug:'extended-release-injectables',name:'Extended-release injectable dissolution testing',art:'spectraiq',related:'blogs/long-acting-veterinary-injectables',label:'Long-acting formulations in veterinary care',...release}
].map(h=>({...h,path:'research/'+h.slug,articles:h.articles.map(a=>({...a,path:'research/'+h.slug+'/'+a.slug}))}))
export const glossary='learning-hub/glossary'
export const terms=hubs.flatMap(h=>h.terms.map(([name,meaning])=>({name,meaning,h,id:name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}))).sort((a,b)=>a.name.localeCompare(b.name,'en'))
export const answers=hubs.flatMap(h=>h.articles.flatMap(a=>a.faq.map(([q,answer])=>[q,a.title,answer,a.path,a.title])))
export const guideRecords=[['Scientific glossary',route(glossary),terms.map(t=>t.name).join(' ')],...hubs.flatMap(h=>[[h.name,route(h.path),h.intro],...h.articles.map(a=>[a.title,route(a.path),a.summary+' '+a.faq.map(f=>f[0]).join(' ')])])]
