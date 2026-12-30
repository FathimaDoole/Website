import {hubs,terms,answers,glossary} from '../lib/guides';
import {route,articles} from '../lib/content';
import {data} from '../lib/discovery';
import {profiles,spotlight,documents} from '../lib/identity';
import {awards,grants,courses} from '../lib/recognition';
import {experience} from '../content/profile.json';
import {questions,methods,snapshot} from '../content/explore.json';
import studies from '../content/briefs.json';
import papers from '../content/scholar.json';
import projects from '../content/projectSummaries.json';

export function getStaticPaths(){
 return [...Object.keys(documents).map(k=>k+'.md'),'llms.txt','llms-full.txt'].map(file=>({params:{file}}))
}
export function GET({params,site}){
 const root=new URL(route(),site);
 const url=(p='')=>new URL(p,root).href;
 const link=(name:string,path:string)=>'['+name+']('+url(path)+')';
 const related=(name:string,path:string)=>link(name,path==='shevoz'?route(path):path+'/');
 const join=(parts:string[])=>parts.join('\n\n');
 const list=(parts:string[])=>parts.map(x=>'- '+x).join('\n');
 const record=([date,title,note,href]:string[])=>date+' · '+(href?link(title,href):title)+' — '+note;
 const docs:Record<string,string>={
  profile:join([data[''][1],'Fathima Doole publishes as Fathima T. Doole.',related('Professional CV','cv'),...experience.map(([date,role,body])=>'### '+role+' · '+date+'\n\n'+body),'### Profiles and sources',list([...Object.entries(profiles).map(([k,v])=>link(k,v)),link('University of Arizona graduate spotlight',spotlight),related('Professional inquiries','contact')])]),
  expertise:join([...methods.map(([name,tech,q,a,target,label])=>'### '+name+' · '+tech+'\n\n'+q+' '+a+'\n\n'+related(label,target)),'### Writing on AI and drug development',list(articles.map(a=>related(a.title,'blogs/'+a.slug)+' — '+a.summary))]),
  research:join(studies.map(b=>join(['### '+b.title,b.answer,b.body,b.takeaway,b.credit+'. '+link(b.paper,'https://doi.org/'+b.doi)+'. '+b.venue+', '+b.date+'.',link('PubMed '+b.pmid,'https://pubmed.ncbi.nlm.nih.gov/'+b.pmid+'/')+' · '+related('Research summary','research/'+b.slug)]))),
  publications:join(['This index includes journal papers, conference contributions, book chapters and thesis work. Check the original publication for the complete author list.',link('Google Scholar',profiles['Google Scholar'])+' · '+snapshot.date+' snapshot · '+snapshot.citations+' citations · h-index '+snapshot.hIndex+' · i10-index '+snapshot.i10Index,list(papers.map(p=>link(p.title,p.url)+' — '+p.venue+' ('+p.year+')'))]),
  projects:join(['These interactive concepts use illustrative data. Experimental findings are documented separately in '+related('Research','research')+'.',...Object.entries(projects).map(([id,[title,question,desc]])=>'### '+related(title,'projects/'+id)+'\n\n'+question+' '+desc)]),
  awards:join(['### Awards, nominations and recognition',list(awards.map(record)),'### Travel funding',list(grants.map(record)),'### Training',list(courses.map(([kind,name,provider])=>name+' — '+provider+' ('+kind+')')),link('Recognition and training','about/#recognition')]),
  guides:join(hubs.flatMap(h=>['### '+related(h.name,h.path),h.intro,...h.articles.map(a=>join(['#### '+related(a.title,a.path),a.summary,...a.sections.map(([heading,body])=>'**'+heading+'** '+body),
   ...('equations' in a ? [a.lead,...a.equations.map(([f,d])=>'**'+f+'** '+d),
    '**Worked example (illustrative data)** '+a.case,
    [a.table[0].join(' | '),a.table[0].map(()=> '---').join(' | '),...a.table.slice(1).map(row=>row.join(' | '))].join('\n'),
    ...a.steps.map(([t,b])=>'**'+t+'** '+b),a.decision,...a.investigation.map(([t,b])=>'**'+t+'** '+b),
    ...a.challenge,link('Download PDF','guides/'+a.slug+'.pdf')] : []),
   list(a.refs.map(i=>link(h.sources[i][0],h.sources[i][1])))]))])),
  glossary:join([related('Browse the glossary',glossary),...terms.map(t=>'**'+t.name+'** — '+t.meaning)]),
  faq:join([...questions,...answers].map(([q,,a,target,label])=>'### '+q+'\n\n'+a+'\n\n'+related(label,target)))
 };
 const header='# Fathima Doole, PhD';
 const names=Object.entries(documents);
 const section=([id,label]:string[])=>'## '+label+'\n\n'+docs[id];
 const intro='> '+data[''][1]+' Published name: Fathima T. Doole.';
 const index=join([header,intro,'## Profile and evidence',list(['about','research','publications','projects','cv','blogs','contact'].map(k=>related(data[k][0].split(' | ')[0],k)+' — '+data[k][1])),'## Markdown',list(names.map(([k,v])=>link(v,k+'.md'))),'## Optional',list([related('Scientific calculators','learning-hub/calculators'),related('MembraneIQ measurements','projects/membraneiq'),link('Combined reference','llms-full.txt'),link('Sitemap','sitemap.xml')])]);
 const content=params.file==='llms.txt'?index:params.file==='llms-full.txt'?join([header,intro,...names.map(section)]):join([header,section(names.find(([k])=>params.file===k+'.md')!)]);
 return new Response(content+'\n\n'+link('Fathima Doole',url())+'\n',{headers:{'Content-Type':params.file.endsWith('.md')?'text/markdown; charset=utf-8':'text/plain; charset=utf-8'}})
}
