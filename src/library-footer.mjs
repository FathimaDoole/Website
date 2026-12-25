// The standalone design guide keeps its .html URL. Reuse the built footer from
// a page with no active navigation item, including Astro's scoped styles.
import {readFileSync,writeFileSync} from 'node:fs';
const guide='dist/library.html';
const template=readFileSync('public/library.html','utf8');
const neutral=readFileSync('dist/404.html','utf8');
const footer=neutral.match(/<footer class="portfolio-foot"[^>]*>.*?<\/footer>/s)?.[0];
const style=Array.from(neutral.matchAll(/<style[^>]*>.*?<\/style>/gs),m=>m[0]).find(css=>css.includes('.portfolio-foot'));
if(!footer||!style) throw Error('Missing shared footer or stylesheet');
writeFileSync(guide,template.replace('<style>',style+'<style>').replace('<div class="guide">','<div class="guide" id="main">').replace('</section></div>\n<script>', '</section>'+footer+'</div>\n<script>'));
