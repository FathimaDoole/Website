import assert from 'node:assert/strict'
import {compute,relative} from '../src/lib/science.mjs'
assert.deepEqual(compute('precision',[98,100,102]),[2,100,2])
assert.deepEqual(compute('dilution',[10,.5,20]),[1,19])
assert.deepEqual(compute('release',[.08,900,3,100]),[75,75])
assert.deepEqual(compute('release',[.1,100,0,5]),[200,10])
assert.ok(Math.abs(compute('resolution',[4.1,4.7,.3,.5])[0]-1.5)<1e-10)
for(const [kind,vals] of [['precision',['2','']],['precision',[0,0]],['precision',[5]],['resolution',[1,2,0,0]],['dilution',[1,2,3]],['release',[1,2,-3,4]],['release',[1,2,3,0]],['precision',['NaN',1]],['precision',[Infinity,1]]])assert.throws(()=>compute(kind,vals))
assert.equal(relative(93.8,28.1).toFixed(2),'3.34')
assert.equal(relative(21.8,12.7).toFixed(2),'1.72')
console.log('Calculator and fold-change checks passed')
