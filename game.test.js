const {test}=require('node:test')
const assert=require('node:assert/strict')
const G=require('./engine')
function camp(){
  const s=G.fresh()
  G.advance(s,120)
  assert.ok(G.spend(s,'advance'))
  return s
}
test('a new settlement produces enough to advance without clicking',()=>{
  const s=G.fresh()
  assert.equal(G.spend(s,'advance'),false)
  const eta=G.eta(s,G.price(s,'advance'))
  G.advance(s,eta-1)
  assert.equal(G.spend(s,'advance'),false)
  G.advance(s,1)
  assert.ok(G.spend(s,'advance'))
  assert.equal(s.age,1)
})
test('purchases are atomic and bulk prices match individual upgrades',()=>{
  let a=G.fresh();G.advance(a,400)
  const b=structuredClone(a)
  assert.equal(G.spend(a,0,100),false)
  assert.deepEqual(a,b)
  assert.ok(G.spend(a,0,6))
  for(let i=0;i<6;i++)assert.ok(G.spend(b,0))
  assert.deepEqual(a.r,b.r)
  assert.deepEqual(a.lv,b.lv)
  assert.equal(G.spend(a,4),false)
  assert.equal(G.spend(a,1,-1),false)
})
test('research changes production once and expires at the next age',()=>{
  const s=G.fresh();G.advance(s,500)
  const before=G.rates(s)
  assert.ok(G.spend(s,'tools'))
  assert.equal(G.spend(s,'tools'),false)
  assert.equal(G.rates(s)[0],before[0]*2)
  assert.equal(G.rates(s)[3],before[3])
  assert.ok(G.spend(s,'advance'))
  assert.deepEqual(s.tech,[false,false])
})
test('advanced materials and energy unlock in the right eras',()=>{
  const s=camp()
  for(let age=1;age<=G.last;age++){
    assert.equal(G.count(s),age<2?4:age<5?5:6)
    assert.equal(G.rates(s).filter(Boolean).length,G.count(s))
    assert.ok(G.paths.every((path,i)=>i>=G.count(s)||path[age]))
    G.advance(s,G.eta(s,G.price(s,'advance')))
    assert.equal(G.spend(s,'advance'),age!==G.last)
  }
})
test('offline event skipping reproduces individual seconds for all automation combinations',()=>{
  for(let mask=0;mask<8;mask++){
    let a=camp();a.auto=a.auto.map((_,i)=>!!(mask&(1<<i)));a.focus=mask%3
    let b=structuredClone(a)
    G.advance(a,5500)
    for(let i=0;i<5500;i++)G.advance(b,1)
    for(let i=0;i<6;i++)assert.ok(Math.abs(a.r[i]-b.r[i])<1e-7*Math.max(a.r[i],1))
    for(let k of ['lv','tech','logs','age','played','run'])assert.deepEqual(a[k],b[k])
  }
})
test('auto upgrade preserves reserve',()=>{
  let s=camp();s.auto[0]=true
  const before=s.r.slice()
  G.advance(s,1)
  s.r.forEach((v,i)=>assert.ok(v>=before[i]*.6))
})
test('a year away reaches the final age without automatic prestige',()=>{
  const s=camp();s.auto.fill(true);G.advance(s,31536000)
  assert.equal(s.age,G.last);assert.equal(s.runs,0)
  assert.ok(s.r.every(n=>Number.isFinite(n)&&n>=0))
  assert.ok(G.power(s)>=1e36)
})
test('rebirth is gated and carries legacy forward',()=>{
  const s=camp();assert.equal(G.rebirth(s),null)
  s.auto.fill(true);G.advance(s,1000)
  const t=G.rebirth(s)
  assert.ok(t.lp>0);assert.equal(t.runs,1);assert.equal(t.age,0)
  assert.equal(t.peak,s.peak);assert.equal(t.run,0)
  assert.ok(G.rates(t)[0]>G.rates(G.fresh())[0])
})
test('elapsed time, pauses, clock rollback and partial seconds',()=>{
  const s=G.fresh(),start=s.at
  assert.equal(G.sync(s,start+1500),1)
  assert.equal(G.sync(s,start+2000),1)
  assert.equal(G.sync(s,start-2000),0)
  s.paused=true;G.sync(s,start+50000);assert.equal(s.played,2)
  s.paused=false;G.sync(s,start+51000);assert.equal(s.played,3)
})
test('save roundtrip and corrupt save rejection',()=>{
  const s=camp()
  assert.deepEqual(G.restore(JSON.parse(JSON.stringify(s))),s)
  for(let corrupt of [{version:99},{age:30},{lp:-1},{lv:[1,1,1,1,0,1]},{tech:[1,0]},{at:null},{r:[Infinity,0,0,0,0,0]}])
    assert.throws(()=>G.restore({...s,...corrupt}))
})
test('old economy and copper + bronze convert into a playable new cycle',()=>{
  const s=G.restore({version:1,age:4,legacy:7,runs:2,played:999,
    r:{food:1,wood:2,stone:3,science:4,copper:22,bronze:34},
    b:{forager:1,woodcutter:1,quarry:1,scholar:1,workshop:3,farm:2,library:3,mine:2,forge:4,academy:2}})
  assert.equal(s.age,2);assert.equal(s.lp,7);assert.equal(s.r[4],56);assert.equal(s.lv[4],6)
  assert.deepEqual(G.restore(s),s)
})
test('all production sprites and era headings resolve',()=>{
  const {sprites,sprite,lettering}=require('./art')
  for(const id of [...G.resources.map(k=>k.toLowerCase()),'tent','axe','pick','book','wheat','star','flame']){
    assert.ok(sprites[id],id)
    assert.match(sprite(id),/<path/)
  }
  for(const age of G.ages)assert.match(lettering(age),/<path/)
})
