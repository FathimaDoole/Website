import profile from '../content/profile.json';
import modules from '../content/materialiq.json';
const other = profile.projects.slice(2).map(([area,title,body,url,label],i)=>({
  title,body,url,label,area,
  ...[
    {id:'careerbuilder',tag:'Example roles',tabs:['Applications','Next steps'],areas:['Role tracking','Résumé versions','Follow-ups'],accent:'#cab6ff'},
    {id:'scienceportfolio',tag:'Site preview',tabs:['Home','Research'],areas:['Publications','Science writing','Open source'],accent:'#8bdcff'}
  ][i]
}));
export const groups=[
 {id:'materialiq',name:'MaterialIQ',cards:modules.map(m=>({...m,tag:'Demo',url:'',label:''}))},
 {id:'other-projects',name:'Other projects',cards:other}
];
export const projects=groups.flatMap(group=>group.cards);
