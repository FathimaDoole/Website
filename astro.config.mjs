import {defineConfig} from 'astro/config';
export default defineConfig({site:process.env.SITE_URL || 'https://fathimadoole.github.io',base:process.env.SITE_BASE || '/Website/',output:'static'});
