export function compute(kind,values){
 const xs=values.map(x=>String(x).trim())
 if(xs.some(x=>!/^([0-9]+(\.[0-9]*)?|\.[0-9]+)(e[+-]?\d+)?$/i.test(x)|| !Number.isFinite(+x) || +x>1e12 || (+x!==0&&+x<1e-12))) throw Error('Enter nonnegative numbers between 10⁻¹² and 10¹², or zero.')
 const a=xs.map(Number),[x,y,z,w]=a
 if(kind==='precision'){
  if(a.length<2||a.length>500)throw Error('Use 2 to 500 measurements.')
  const mean=a.reduce((s,v)=>s+v,0)/a.length
  if(!mean)throw Error('Relative variation needs a nonzero mean.')
  const sd=Math.sqrt(a.reduce((s,v)=>s+(v-mean)**2,0)/(a.length-1))
  return [100*sd/mean,mean,sd]
 }
 if(kind==='release'&&a.length===4){if(!y||!w)throw Error('Volume and label amount must be positive.');return [100*(x*y+z)/w,x*y+z]}
 if(a.some(v=>v<=0))throw Error('All fields must be greater than zero.')
 if(kind==='resolution'&&a.length===4)return [2*Math.abs(y-x)/(z+w)]
 if(kind==='dilution'&&a.length===3){
  if(y>x)throw Error('The target cannot exceed the stock concentration.')
  return [z*(y/x),z*((x-y)/x)]
 }
 throw Error('Complete all fields.')
}
export const relative=(value,baseline)=>value/baseline
