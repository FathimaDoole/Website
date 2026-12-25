import modules from '../content/materialiq.json';
export const projects=modules.map(m=>({...m,tag:'Demo'}));
export const groups=[{id:'materialiq',name:'MaterialIQ',cards:projects}];
