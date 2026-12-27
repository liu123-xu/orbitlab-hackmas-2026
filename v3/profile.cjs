const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),c=vm.createContext({})
vm.runInContext(fs.readFileSync(__dirname+'/profile.js','utf8'),c)
const a=[0,0,1,2,3].map(i=>({i,hit:true,help:false}))
assert.equal(c.echoProfile(a),3)
assert.equal(c.echoProfile(a.slice(0,2)),1)
assert.equal(c.echoProfile([...a.slice(0,2),{i:0,hit:false}]),0)
assert.equal(c.echoProfile([{i:0,hit:true,help:true}]),0)
assert.equal(c.normalizeEcho([{i:0,t:97,hit:false,help:false,reason:'只算单程'}])[0].reason,'one_way')
for(const units of [0,1,2,3])for(const distance of [0,1,2,3])for(const m of [5,10,15,20])for(const l of [[],a,[{reason:'one_way'}]]){
 const p=c.routeFor({units,distance},l,m)
 assert.equal(p.both,m>=10);assert.equal(p.weakest,units<=distance?'units':'distance')
 assert.equal(p.first,!!l.at(-1)?.reason||(Math.min(units,distance)>=1&&l!==a))
}
console.log('192 routes and five profile checks passed')
