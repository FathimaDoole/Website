import {urls} from '../lib/discovery';
export function GET({site}){
 return new Response('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls(site).map(url=>'<url><loc>'+url+'</loc></url>').join('\n')+'\n</urlset>',{headers:{'Content-Type':'application/xml'}});
}
