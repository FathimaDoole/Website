import {route} from '../lib/content';
export function GET({site}){
 return new Response('User-agent: *\nAllow: /\n\nSitemap: '+new URL(route()+'sitemap.xml',site).href+'\n');
}
