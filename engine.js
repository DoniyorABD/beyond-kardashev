// One unit of simulation time is one second. All prices derive from the current era.
const Game=(()=>{
  const ages=['Stone Age','Neolithic Age','Bronze Age','Iron Age','Classical Age','Industrial Age','Atomic Age','Digital Age','Planetary Age','Orbital Age','Stellar Age','Galactic Age']
  const discoveries=['Agriculture','Bronze casting','Iron smelting','Civil engineering','Steam power','Nuclear fission','Microprocessors','Planetary grid','Orbital habitats','Dyson swarm','Galactic network','Seed a new universe']
  const resources=['Food','Timber','Stone','Knowledge','Metal','Energy']
  const paths=[
    ['Forager camp','Orchard','Farms','Grain mill','Irrigation','Cannery','Greenhouse','Hydroponics','Vertical farm','Biosphere','Stellar garden','Genesis ark'],
    ['Woodcutter','Timber yard','Sawmill','Millworks','Shipyard','Paper mill','Tree nursery','Forest drones','Biofactory','Orbital forest','Solar grove','World tree'],
    ['Stone quarry','Clay pit','Masonry','Deep mine','Aqueduct','Bore rig','Excavator','Mining drones','Deep crust rig','Lunar pit','Asteroid mine','Planet cracker'],
    ['Story circle','Elder hall','Tablet house','Library','Academy','Laboratory','Research center','Data center','Quantum cloud','Orbital array','Matrioshka brain','Galactic mind'],
    ['','','Foundry','Ironworks','Mint','Steelworks','Alloy forge','Nanoforge','Matter printer','Orbital forge','Star lifter','Core refinery'],
    ['','','','','','Steam engine','Reactor','Solar farm','Fusion plant','Solar array','Dyson shell','Quasar engine']
  ]
  const tech=[
    ['Toolmaking','Crop rotation','Bronze tools','Blast furnace','Guilds','Assembly line','Robotics','Machine learning','Replicators','Asteroid tugs','Swarm robotics','Matter weaving'],
    ['Cave painting','Counting','Writing','Geometry','Philosophy','Printing press','Particle theory','Silicon logic','Neural links','Deep space optics','Quantum archives','Universal memory']
  ]
  const powerScale=[300,1500,2e4,4e5,2e7,4e10,1e12,2e13,1e16,1e20,1e26,1e36]
  const last=ages.length-1
  const fresh=()=>({version:2,age:0,r:[16,18,12,3,0,0],lv:[1,1,1,1,0,0],
    tech:[false,false],auto:[false,false,false],focus:0,lp:0,runs:0,played:0,run:0,peak:0,at:Date.now(),paused:false,
    logs:['Your settlers lit the first fire.']})
  const count=s=>s.age>=5?6:s.age>=2?5:4
  const scale=s=>5**s.age
  const bonus=s=>1+s.lp*.25
  const power=s=>powerScale[s.age]*(1+s.lv.reduce((a,b)=>a+b,0)*.04)*bonus(s)
  const sum=s=>s.lv.reduce((a,b)=>a+b,0)
  function note(s,msg){s.logs.unshift(msg);s.logs.length=Math.min(12,s.logs.length)}
  function rates(s){
    return s.lv.map((l,i)=>{
      if(i>=count(s))return 0
      let focus=s.focus===0?1:s.focus===1?(i===3?.7:1.35):(i===3?2:.8)
      const research=i===3?s.tech[1]:s.tech[0]
      return scale(s)*bonus(s)*[.76,.61,.46,.24,.32,.27][i]*(.36+l)*
        (1+Math.floor(l/5)*.5)*(research?2:1)*focus
    })
  }
  function price(s,id,qty=1){
    let p=resources.map(()=>0)
    if(id==='advance'){
      const v=scale(s)*(1+s.age*.8)**2*1.57**s.age
      return [78,65,54,32,39,33].map((amt,i)=>i<count(s)?Math.ceil(amt*v):0)
    }
    if(id==='tools'||id==='ideas'){
      let a=id==='tools',v=scale(s)*(1+s.age)**1.55
      p[3]=Math.ceil((a?9:6)*v);p[a?2:0]=Math.ceil((a?14:22)*v)
    }else{
      let v=scale(s)*1.39**s.lv[id]
      const first=[1,0,0,0,1,2][id],second=[2,2,1,1,2,4][id]
      for(let j=0;j<qty;j++){
        p[first]+=Math.ceil([6,7,6,9,10,9][id]*v)
        p[second]+=Math.ceil([4,4,5,7,9,6][id]*v)
        v*=1.39
      }
    }
    return p
  }
  const affordable=(s,p,reserve=0)=>p.every((v,i)=>s.r[i]*(1-reserve)+1e-7>=v)
  function eta(s,p,reserve=0){
    const speed=rates(s)
    return Math.max(0,...p.map((v,i)=>v?Math.ceil((v/(1-reserve)-s.r[i]-1e-7)/speed[i]):0))
  }
  function maxBuy(s,i){
    let q=0
    while(q<150-s.lv[i]&&affordable(s,price(s,i,q+1)))q++
    return q
  }
  function spend(s,id,qty=1){
    let building=Number.isInteger(id)
    if(building){
      if(id<0||id>=count(s)||!Number.isInteger(qty)||qty<1||qty+s.lv[id]>150)return false
    }else if(!['advance','tools','ideas'].includes(id)||id==='advance'&&s.age===last||
        id==='tools'&&s.tech[0]||id==='ideas'&&s.tech[1])return false
    const p=price(s,id,qty)
    if(!affordable(s,p))return false
    p.forEach((v,i)=>s.r[i]=Math.max(0,s.r[i]-v))
    if(building){
      const old=s.lv[id];s.lv[id]+=qty
      if(Math.floor(old/5)<Math.floor(s.lv[id]/5))note(s,paths[id][s.age]+' reached level '+s.lv[id]+'.')
    }else if(id==='advance'){
      s.age++;s.peak=Math.max(s.age,s.peak)
      s.tech=[false,false]
      note(s,'Entered the '+ages[s.age]+'.')
      if(s.age===1)note(s,'Automation is now available.')
      if(s.age===2)note(s,'Metal production and rebirth unlocked.')
      if(s.age===5)note(s,'Your power stations are online.')
    }else{
      let i=id==='tools'?0:1;s.tech[i]=true
      note(s,'Discovered '+tech[i][s.age]+'.')
    }
    return true
  }
  function gather(s){
    if(s.paused)return
    const amounts=rates(s).map((v,i)=>v?Math.max(v*.45,scale(s)*bonus(s)*(i===3?.55:1.6)):0)
    amounts.forEach((n,i)=>s.r[i]+=n)
    return amounts
  }
  // Skip only intervals in which no automated decision could change a rate.
  // One decision per second. Highest priority goes to the era transition.
  function next(s){
    if(!s.age)return null
    let best=null
    function offer(id,reserve=0){
      let wait=Math.max(1,eta(s,price(s,id),reserve))
      if(!best||wait<best.wait)best={id,wait}
    }
    if(s.auto[2]&&s.age<last)offer('advance')
    if(s.auto[1])for(let i of [0,1])if(!s.tech[i])offer(i?'ideas':'tools')
    if(s.auto[0]){
      for(let i of [...Array(count(s)).keys()].sort((a,b)=>s.lv[a]-s.lv[b]))
        if(s.lv[i]<150)offer(i,.6)
    }
    return best
  }
  function advance(s,dt){
    if(s.paused||!Number.isFinite(dt)||dt<1)return
    let left=Math.floor(dt)
    while(left>0){
      let action=next(s),duration=Math.min(left,action?.wait??left)
      rates(s).forEach((v,i)=>s.r[i]=Math.min(1e100,s.r[i]+v*duration))
      left-=duration;s.played+=duration;s.run+=duration
      if(action&&duration===action.wait)spend(s,action.id)
    }
  }
  function sync(s,now=Date.now()){
    if(s.paused){s.at=now;return 0}
    let dt=Math.max(0,Math.floor((now-s.at)/1000))
    if(dt){advance(s,dt);s.at+=dt*1000}
    return dt
  }
  const reward=s=>s.age<2?0:(s.age===last?250:(s.age-1)**2)+Math.floor(sum(s)/20)
  function rebirth(s){
    const n=reward(s);if(!n)return null
    let t=fresh()
    Object.assign(t,{lp:s.lp+n,runs:s.runs+1,played:s.played,peak:s.peak})
    note(t,'Inherited '+n+' legacy from the last cycle.')
    return t
  }
  function restore(raw){
    const ok=(a,limit=1e100)=>Number.isFinite(a)&&a>=0&&a<=limit
    const int=(a,limit=1e9)=>ok(a,limit)&&Number.isInteger(a)
    const arr=(a,n,f)=>Array.isArray(a)&&a.length===n&&a.every(v=>f(v))
    const bool=a=>typeof a==='boolean'
    if(raw?.version===1){
      let t=fresh()
      if(!int(raw.age,4)||!int(raw.legacy)||!int(raw.runs)||!ok(raw.played,1e12))throw Error('Invalid V1 data')
      t.r=['food','wood','stone','science','copper','bronze'].map(k=>raw.r[k])
      const lv=['forager','woodcutter','quarry','scholar','workshop','farm','library','mine','forge','academy'].map(k=>raw.b[k])
      if(!arr(lv,10,x=>int(x,10000))||!arr(t.r,6,ok))throw Error('Invalid V1 totals')
      t.age=t.peak=[0,0,1,2,2][raw.age];t.lp=raw.legacy;t.runs=raw.runs;t.played=Math.floor(raw.played)
      t.r[4]+=t.r[5];t.r[5]=0
      t.lv=[lv[0]+lv[5],lv[1]+lv[4],lv[2],lv[3]+lv[6]+lv[9],lv[7]+lv[8],0].map(v=>Math.min(150,v))
      note(t,'V1 settlement converted to the new economy.')
      return restore(t)
    }
    const s=raw
    if(s?.version!==2||!int(s.age,last)||!int(s.peak,last)||s.peak<s.age||!int(s.focus,2)||
      !int(s.lp)||!int(s.runs)||!int(s.played,1e12)||!int(s.run,s.played)||!int(s.at,9e15)||
      !arr(s.r,6,ok)||!arr(s.lv,6,x=>int(x,150))||!arr(s.tech,2,bool)||!arr(s.auto,3,bool)||
      !bool(s.paused)||!Array.isArray(s.logs)||s.logs.length>12||s.logs.some(x=>typeof x!=='string'||x.length>160)||
      s.lv.slice(count(s)).some(Boolean))throw Error('Unsupported or damaged save')
    return Object.fromEntries(Object.keys(fresh()).map(k=>[k,s[k]]))
  }
  return {fresh,ages,discoveries,last,paths,tech,resources,count,scale,rates,power,price,affordable,eta,maxBuy,spend,gather,advance,sync,reward,rebirth,restore,bonus,sum}
})()
if(typeof module!=='undefined')module.exports=Game
