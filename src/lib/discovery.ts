import {hubs,glossary} from './guides';
import summaries from '../content/projectSummaries.json';
import {route, sections, articles} from './content';
import briefs from '../content/briefs.json';
export const pages = ['','learning-hub/calculators',glossary,...hubs.flatMap(h=>[h.path,...h.articles.map(a=>a.path)]), ...Object.keys(summaries).map(id=>'projects/'+id), ...sections.map(s=>s.slug), ...briefs.map(b=>'research/'+b.slug), ...articles.map(a=>'blogs/'+a.slug)];
export const data:Record<string,[string,string]> = {
 '':['Fathima Doole, PhD | Biopharma, Analytical Science & AI','Analytical scientist Fathima Doole, PhD, works on drug formulation, dissolution testing and lipid membranes, and explores AI in biopharma.'],
 about:['About Fathima Doole, PhD | Analytical Scientist','Meet Fathima Doole, a senior scientist at Eurofins PSS, former FDA ORISE fellow and University of Arizona chemistry PhD studying drug products and lipid membranes.'],
 cv:['Fathima Doole, PhD | Analytical Development CV','Review Fathima Doole’s experience in small-molecule formulation, HPLC, dissolution testing, stability studies, method transfer and membrane biophysics.'],
 research:['Drug Release & Membrane Biophysics | Fathima Doole','Explore membrane biophysics, pharmaceutical analytical development, AI in formulation and extended-release injectable testing with Fathima T. Doole.'],
 publications:['Fathima T. Doole | Publications & Conference Abstracts','Search Fathima T. Doole’s journal papers, thesis and abstracts by topic, year or journal. Find work on cholesterol, NMR, drug dissolution and biomaterials.'],
 projects:['MembraneIQ, MaterialIQ & Scientific AI | Fathima Doole','Explore six planned MaterialIQ modules for instrument data, lipid membranes, X-ray diffraction, chromatography, spectroscopy and thermal analysis.'],
 blogs:['Biopharma, Drug Delivery & AI Articles | Fathima Doole','Read Fathima Doole’s writing on AI and digital twins in dissolution testing, long-acting injectables, oral GLP-1 therapies and veterinary diagnostics.'],
 contact:['Contact Fathima Doole | Research, Speaking & Mentorship','Connect with Fathima Doole on LinkedIn about research collaborations, analytical science, biopharma opportunities, speaking or mentoring.'],
 shevoz:['SHEVOZ & Story of a SheCEO | Fathima Doole','Meet SHEVOZ founder and host Fathima Doole and explore her conversations with women building companies in science, AI, healthcare and technology.'],
 'learning-hub':['Biopharma Learning Hub | Fathima Doole','Learn how to read a dissolution curve, interpret lipid membrane measurements and evaluate AI tools in biopharma with Fathima Doole.']
};
export function urls(site:URL){return pages.filter(p=>p!=='shevoz').map(p=>new URL(route(p),site).href)}
