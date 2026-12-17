'use strict'
const G=Game, $=id=>document.getElementById(id), KEY='beyond-kardashev.v2'
const goods=G.resources.map(x=>x.toLowerCase())
const tabs=['Buildings','Research','Automation','Legacy']
const art=['tent','axe','pick','book','metal','energy']
const tabIcons=tabs.map(x=>x.toLowerCase())
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let state=G.fresh(),tab=0,batch=1,writer=false,storage=true,protectedSave=false
let prefs={night:false,sound:false,fps:reduced?0:20,notation:'short'}
let audio,toastTimer,lastView='',paint,sceneKey='',frame,loaded=false
const canvas=$('scene'),buffer=document.createElement('canvas')
buffer.width=canvas.width;buffer.height=canvas.height

function fmt(n){
  if(n<1000)return String(+n.toFixed(n<10?2:1))
  if(prefs.notation==='scientific'||n>=1e18)return n.toExponential(2)
  const i=Math.floor(Math.log10(n)/3)
  return +(n/1000**i).toPrecision(3)+['','K','M','B','T','Qa'][i]
}
function duration(t){
  const d=Math.floor(t/86400),h=Math.floor(t/3600)%24,m=Math.floor(t/60)%60
  return [d?d+'d':'',h?h+'h':'',!d&&m?m+'m':'',!h&&!d?Math.floor(t%60)+'s':''].filter(Boolean).join(' ')
}
function html(id,value){
  const el=$(id)
  if(el._value!==value){el.innerHTML=value;el._value=value}
}
function text(id,value){$(id).textContent=value}
function notice(msg){
  text('notice',msg);$('notice').hidden=false
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('notice').hidden=true,3300)
}
function tool(id,title,image){
  return '<button id="'+id+'" title="'+title+'" aria-label="'+title+'">'+icon(image)+'</button>'
}
function dialog(title,markup){
  text('dialogTitle',title);$('body').innerHTML=markup
  if(!$('modal').open)$('modal').showModal()
}
function beep(mode=0){
  if(!prefs.sound)return
  try{
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume()
    const notes=[[392,523],[523,659,784,1047],[294],[659,988]][mode]
    notes.forEach((f,i)=>{
      let a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.083
      a.type='triangle';a.frequency.value=f;g.gain.setValueAtTime(.045,t)
      g.gain.exponentialRampToValueAtTime(.0001,t+.25)
      a.connect(g).connect(audio.destination);a.start(t);a.stop(t+.26)
    })
  }catch{prefs.sound=false}
}
function read(key){
  try{return localStorage.getItem(key)}catch{storage=false;return null}
}
function status(){
  let warning=!writer||!storage||protectedSave||state.paused
  $('saved').classList.toggle('warn',warning)
  text('saved',!writer?'View only':!storage||protectedSave?'Export to save':state.paused?'Paused':'Autosaved')
}
function save(){
  if(writer&&storage&&!protectedSave)try{
    const prev=read(KEY)
    if(prev){
      try{G.restore(JSON.parse(prev));localStorage.setItem(KEY+'.bak',prev)}catch{}
    }
    localStorage.setItem(KEY,JSON.stringify(state))
    localStorage.setItem(KEY+'.prefs',JSON.stringify(prefs))
  }catch{storage=false;notice('Storage unavailable. Export your save in settings.')}
  status()
}
function load(){
  let pref=read(KEY+'.prefs')
  if(pref)try{
    let p=JSON.parse(pref)
    prefs.night=p.night===true;prefs.sound=p.sound===true
    if([0,10,20,30].includes(p.fps))prefs.fps=p.fps
    if(p.notation==='scientific')prefs.notation=p.notation
  }catch{}
  const sources=[read(KEY),read(KEY+'.bak')]
  for(let i=0;i<2;i++){
    if(!sources[i])continue
    try{
      state=G.restore(JSON.parse(sources[i]));protectedSave=false
      if(i)notice('Recovered the previous autosave.')
      break
    }catch{protectedSave=true}
  }
  if(protectedSave)notice('Unreadable save. Autosave disabled to protect it. Import a backup in Settings.')
  let before=state.r.slice(),age=state.age,lv=G.sum(state)
  let dt=G.sync(state)
  if(dt>=60&&writer){
    let lines=before.map((v,i)=>{
      let delta=state.r[i]-v
      return delta?'<div class="between"><span>'+sprite(goods[i],20)+' '+G.resources[i]+'</span><b>'+(delta>0?'+':'−')+fmt(Math.abs(delta))+'</b></div>':''
    }).join('')
    dialog('Welcome back','<p>Your settlement worked for <b>'+duration(dt)+'</b>. After purchases, you gained '+(G.sum(state)-lv)+' building levels and advanced '+(state.age-age)+' eras.</p>'+lines+'<button class="gold" data-do="close">Continue</button>')
  }
  loaded=true;render();save()
  if(!writer)dialog('Settlement open elsewhere','<p>This tab is read-only. Close the other game tab and reload this page to play here.</p><button data-do="reload">Reload</button>')
}
function animate(){
  clearTimeout(frame)
  if(document.hidden||document.body.classList.contains('mini'))return
  if(paint)paint(canvas,prefs.fps&&!state.paused?performance.now()/1000:0)
  if(prefs.fps&&!state.paused&&document.hasFocus())frame=setTimeout(animate,1000/prefs.fps)
}
function draw(){
  let k=[state.age,G.sum(state),prefs.night,state.paused,prefs.fps].join()
  if(sceneKey!==k){
    paint=valley(buffer,state.age,state.lv,prefs.night)
    sceneKey=k;animate()
  }
}
function progress(){
  const fin=state.age===G.last,p=G.price(state,'advance')
  const pct=fin||G.affordable(state,p)?100:Math.min(99,Math.floor(Math.min(...p.map((v,i)=>v?state.r[i]/v:1))*100))
  $('fill').style.width=pct+'%'
  text('pct',pct+'%');text('next',fin?'Galactic civilization':'Next: '+G.ages[state.age+1])
  if(fin){
    html('goal','<h2 class="flag">'+icon('legacy')+' Galactic civilization</h2><div class="row">'+sprite('star',48)+'<p>Your network now spans a galaxy. Keep building or start another cycle with a permanent bonus.</p></div><button class="gold" id="promote" data-do="cycle">Rebirth for '+G.reward(state)+' legacy</button>')
    return
  }
  const wait=G.eta(state,p)
  html('goal','<div class="between"><h2 class="flag">'+icon('flag',20)+' Next era</h2><small id="wait"></small></div>'+
    '<div class="row"><div class="portrait">'+sprite(['wheat','metal','pick','book','energy','energy','knowledge','star','star','star','star'][state.age],43)+'</div><div><h3>'+G.ages[state.age+1]+'</h3><p>'+G.discoveries[state.age]+' · 5× base output</p></div></div>'+
    p.map((v,i)=>v?'<div class="req">'+sprite(goods[i],20)+'<span>'+G.resources[i]+'</span><span id="need'+i+'"></span></div>':'').join('')+
    '<button class="gold" id="promote" data-do="advance">Advance era '+icon('arrow')+'</button>')
  text('wait',!wait?'Ready':state.paused?'Paused':'~'+duration(wait)+' left')
  p.forEach((v,i)=>{
    if(!v)return
    let has=state.r[i]+1e-7>=v
    $('need'+i).classList.toggle('met',has)
    html('need'+i,(has?icon('check',14)+' ':'')+fmt(Math.floor(state.r[i]+1e-7))+' / '+fmt(v))
  })
  $('promote').disabled=wait>0||!writer||state.paused
}
function priceRow(p){
  return p.map((v,i)=>v?'<span class="material">'+sprite(goods[i],18)+'<span title="'+v.toLocaleString('en-US')+' '+G.resources[i]+'" class="'+(state.r[i]+1e-7<v?'short':'')+'">'+fmt(v)+'</span></span>':'').join('')
}
function panel(){
  const s=state
  let signature=[tab,batch,...s.lv,s.age,...s.tech,...s.auto,s.focus,s.lp,s.paused,prefs.notation,writer].join()
  if(signature!==lastView){
    lastView=signature
    document.querySelectorAll('[data-tab]').forEach((b,i)=>{
      b.classList.toggle('chosen',tab===i);b.setAttribute('aria-pressed',String(tab===i))
    })
    if(tab===0){
      html('content','<div class="sectionTitle"><h2>Production</h2><div class="seg">'+[1,10,100,0].map(n=>'<button data-batch="'+n+'" class="'+(n===batch?'chosen':'')+'">'+(n?'×'+n :'Max')+'</button>').join('')+'</div></div>'+
        '<div class="grid">'+s.lv.slice(0,G.count(s)).map((l,i)=>'<article class="card">'+
          '<div class="portrait">'+sprite(art[i],46)+'</div><div class="details"><div class="cardTitle"><h3>'+G.paths[i][s.age]+'</h3><span class="level">Lv. '+l+'</span></div>'+
          '<div class="yield">+'+fmt(G.rates(s)[i])+' '+G.resources[i].toLowerCase()+'/s</div><div class="price" id="cost'+i+'"></div></div>'+
          '<button class="buy" id="buy'+i+'" data-buy="'+i+'" aria-label="Upgrade '+G.paths[i][s.age]+'">'+icon('plus',20)+'</button></article>').join('')+'</div>'+
        '<p style="margin-top:14px">Every 5 levels adds 50% to that building’s multiplier. Your camp also produces a small base income.</p>')
    }else if(tab===1){
      html('content','<div class="sectionTitle"><h2>Research</h2><small>Lasts one era</small></div><div class="stack">'+['tools','ideas'].map((id,i)=>
        '<div class="card"><div class="portrait">'+sprite(i?'book':'axe',40)+'</div><div class="details"><h3>'+G.tech[i][s.age]+'</h3><p>'+(i?'Double knowledge production.':'Double all production except knowledge.')+'</p><div class="price" id="cost'+id+'"></div></div>'+
        (s.tech[i]?'<span class="check">Complete</span>':'<button data-buy="'+id+'" id="buy'+id+'">Research</button>')+'</div>').join('')+
        '<div class="card"><div class="details"><h3>Settlement focus</h3><p>'+['All resources at normal rates.','+35% materials and food, −30% knowledge.','+100% knowledge, −20% other resources.'][s.focus]+'</p></div><select aria-label="Settlement focus" id="focus">'+['Balanced','Industry','Learning'].map((x,i)=>'<option '+(s.focus===i?'selected':'')+'>'+x+'</option>').join('')+'</select></div></div>')
    }else if(tab===2){
      html('content','<div class="sectionTitle"><h2>Automation</h2><small>'+(s.age?'One decision per second':'Unlocks in the Neolithic Age')+'</small></div><div class="stack">'+
        ['Upgrade buildings','Research discoveries','Advance eras'].map((title,i)=>'<div class="card"><div class="details"><h3>'+title+'</h3><p>'+['Prioritize lower levels. Keep 60% of each stock after a purchase.','Buy both discoveries each era as resources become available.','Move to the next era when all requirements are met.'][i]+'</p></div><button data-auto="'+i+'" class="'+(s.auto[i]?'check':'')+'" aria-pressed="'+s.auto[i]+'" '+(!s.age?'disabled':'')+'>'+(!s.age?'Locked':s.auto[i]?'On':'Off')+'</button></div>').join('')+
        '<p>Automation continues while you are away. Rebirth always waits for you.</p></div>')
    }else{
      html('content','<div class="sectionTitle"><h2>Legacy</h2><small>Cycle '+(s.runs+1)+'</small></div><div class="stack"><div class="card">'+sprite('star',48)+'<div class="details"><h3>'+fmt(s.lp)+' legacy · ×'+fmt(G.bonus(s))+' production</h3><p>Each point adds 25% to base production in every future cycle.</p></div></div>'+
        '<p>Rebirth resets all resources, buildings, research and automation. Reach later eras and buy more building levels to earn a larger bonus.</p>'+
        '<button data-do="cycle" class="gold" '+(!G.reward(s)?'disabled':'')+'>'+(G.reward(s)?'Rebirth for '+G.reward(s)+' legacy':'Rebirth unlocks in the Bronze Age')+'</button>'+
        '<p>Best era · '+G.ages[s.peak]+' &nbsp; / &nbsp; Completed cycles · '+s.runs+'</p></div>')
    }
  }
  document.querySelectorAll('[data-buy]').forEach(b=>{
    let id=b.dataset.buy,building=!isNaN(+id)
    if(building)id=+id
    let q=building&&batch!==1?Math.min(batch||150,G.maxBuy(s,id)):1
    const capped=building&&s.lv[id]>=150
    let p=G.price(s,id,q||1)
    html('cost'+id,capped?'Max level':priceRow(p))
    b.disabled=capped||!writer||s.paused||!G.affordable(s,p)
    if(building)html(b.id,q>1?'+'+q:icon('plus',20))
    b.title=capped?'Max level':b.disabled?'Requires '+p.map((v,i)=>v?v.toLocaleString('en-US')+' '+G.resources[i]:'').filter(Boolean).join(', '):building?'Upgrade by '+q:'Research now'
  })
  document.querySelectorAll('[data-auto],#focus,[data-do="cycle"]').forEach(el=>{
    el.disabled=!writer||s.paused||(el.dataset.auto!==undefined?!s.age:el.id!=='focus'&&!G.reward(s))
  })
}
function render(){
  const s=state
  status()
  html('tools',tool('sound',prefs.sound?'Mute sound':'Enable sound',prefs.sound?'volume':'mute')+
    tool('pause',s.paused?'Resume':'Pause',s.paused?'play':'pause')+
    tool('compact','Toggle compact mode',document.body.classList.contains('mini')?'expand':'compact')+tool('settings','Settings','gear'))
  $('pause').disabled=!writer
  $('gather').disabled=!writer||s.paused
  html('gather',sprite('axe',27)+(s.paused?'Paused':'Gather'))
  html('sky',icon(prefs.night?'sun':'moon'))
  text('era','Era '+String(s.age+1).padStart(2,'0'))
  html('age',lettering(G.ages[s.age]))
  const speed=G.rates(s)
  html('stocks',goods.map((id,i)=>{
    let lock=i>=G.count(s)
    return '<div class="stock '+(lock?'locked':'')+'">'+sprite(id,42)+'<small>'+G.resources[i]+'</small><strong id="amt'+i+'"></strong><span class="rate">'+
      (lock?(i===4?'Bronze Age':'Industrial Age'):'+'+fmt(s.paused?0:speed[i])+'/s')+'</span></div>'
  }).join(''))
  s.r.forEach((v,i)=>text('amt'+i,i<G.count(s)?fmt(Math.floor(v+1e-7)):'—'))
  progress();panel();draw()
  const logs=s.logs.slice(0,3)
  if($('journal').dataset.hash!==JSON.stringify(logs)){
    $('journal').dataset.hash=JSON.stringify(logs)
    $('journal').innerHTML='<h2 class="flag">'+icon('history',20)+' Chronicle</h2>'
    for(let value of logs){let p=document.createElement('p');p.textContent=value;$('journal').append(p)}
  }
  const power=G.power(s)
  text('rating','K '+((Math.log10(power)-6)/10).toFixed(3)+' · '+fmt(power)+' W')
  text('clock','Cycle '+(s.runs+1)+' · '+duration(s.run))
}

function settings(){
  let opt=(value,label,selected)=>'<option value="'+value+'" '+(value===selected?'selected':'')+'>'+label+'</option>'
  dialog('Settings',
    '<div class="between">Animation<select id="fps" aria-label="Animation rate">'+[0,10,20,30].map(x=>opt(x,x?x+' FPS':'Still',prefs.fps)).join('')+'</select></div>'+
    '<div class="between">Numbers<select id="notation" aria-label="Number notation">'+opt('short','Compact',prefs.notation)+opt('scientific','Scientific',prefs.notation)+'</select></div>'+
    '<div class="between">Local save<button data-do="export">Export JSON</button></div>'+
    '<div class="row"><button data-do="import">Import save</button><button data-do="reset">New game</button></div>'+
    '<p>Progress stays in this browser. Export a backup before clearing site data. Importing V1 combines copper and bronze into metal and converts buildings to new equivalents. Technologies and automation reset.</p>'+
    '<p>The simulation catches up after time away unless paused. Graphics stop when the game is hidden. Sound effects are optional.</p>'+
    '<button data-do="close">Done</button>')
}
function timeline(){
  dialog('Civilization timeline','<p>Your Kardashev rating uses estimated power. Advance by spending all the resources listed in Next era. Level up buildings to speed up production or leave your settlers to work.</p>'+
    G.ages.map((a,i)=>'<div class="between '+(i===state.age?'accent':'')+'"><b>'+String(i+1).padStart(2,'0')+' &nbsp; '+a+'</b><small>'+(i===state.age?'Current':i<state.age?'Reached':G.discoveries[i-1])+'</small></div>').join('')+
    '<button data-do="close">Back to settlement</button>')
}
function exportSave(){
  let url=URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:'application/json'}))
  let a=document.createElement('a');a.href=url;a.download='Beyond-Kardashev-'+Date.now()+'.json';a.click()
  setTimeout(()=>URL.revokeObjectURL(url),10000)
}
let imported=null
$('upload').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file||!writer)return
  try{
    if(file.size>200000)throw Error()
    let raw=JSON.parse(await file.text())
    imported=G.restore(raw)
    dialog('Import settlement?','<p>'+G.ages[imported.age]+' · '+fmt(imported.lp)+' legacy. This replaces your current game. Imported games resume from the saved totals.</p>'+
      (raw.version===1?'<p>This older save will convert to the new economy. Research and automation reset.</p>':'')+
      '<div class="row"><button data-do="close">Cancel</button><button class="gold" data-do="replace">Import</button></div>')
  }catch{dialog('Could not import','<p>Choose a valid Beyond Kardashev save. Your current game has not changed.</p><button data-do="close">Close</button>')}
}
function changeState(s){
  state=s;state.at=Date.now();tab=0;batch=1;protectedSave=false;lastView=''
  $('modal').close();save();render()
}
function update(){
  if(!loaded||!writer)return
  let a=state.age,dt=G.sync(state)
  if(dt&&a!==state.age){
    notice('Entered the '+G.ages[state.age]+'!');beep(1);save()
  }
  if(dt&&!document.hidden)render()
  return a!==state.age
}
function action(name){
  switch(name){
    case 'reload': location.reload();break
    case 'close': $('modal').close();break
    case 'settings':settings();break
    case 'timeline':timeline();break
    case 'sound':prefs.sound=!prefs.sound;beep(3);break
    case 'pause':state.paused=!state.paused;state.at=Date.now();notice(state.paused?'Simulation paused, including offline progress.':'Simulation resumed.');break
    case 'compact':document.body.classList.toggle('mini');animate();break
    case 'sky':prefs.night=!prefs.night;break
    case 'export':exportSave();break
    case 'import':$('upload').click();break
    case 'replace':if(imported){changeState(imported);imported=null}break
    case 'reset':
      dialog('Start over?','<p>This resets your settlement, all legacy and your previous autosave. Export your progress first to keep a copy.</p><div class="row"><button data-do="close">Cancel</button><button data-do="erase">Reset progress</button></div>');break
    case 'erase':
      try{localStorage.removeItem(KEY);localStorage.removeItem(KEY+'.bak')}catch{}
      changeState(G.fresh());break
    case 'advance':
      if(G.spend(state,'advance')){
        beep(1);notice('Welcome to the '+G.ages[state.age]+'!')
      }break
    case 'cycle':
      if(!state.paused&&G.reward(state))dialog('Start the next cycle?','<p>Gain at least '+G.reward(state)+' legacy. Your settlement, discoveries and automation will reset. Your legacy and highest era stay with you.</p><div class="row"><button data-do="close">Cancel</button><button class="gold" data-do="rebirth">Rebirth</button></div>')
      break
    case 'rebirth':{
      let t=G.rebirth(state);if(t){changeState(t);beep(1)}break
    }
    case 'gather':{
      let amounts=G.gather(state)
      if(!amounts)return
      let el=document.createElement('div')
      el.innerHTML=amounts.map((v,i)=>v?sprite(goods[i],18)+'+'+fmt(v):'').join('')
      $('floating').append(el);setTimeout(()=>el.remove(),1200);beep(2);break
    }
  }
}
document.addEventListener('click',e=>{
  let b=e.target.closest('button')
  if(!loaded||!b||b.disabled)return
  const d=b.dataset,name=d.do||b.id
  const changed=update()
  if(d.tab!==undefined)tab=+d.tab
  else if(d.batch!==undefined)batch=+d.batch
  else if(['settings','close','reload','export','timeline','sky','compact','sound'].includes(name))action(name)
  else if(!writer)return
  else if(d.buy!==undefined){
    if(changed||state.paused)return
    let id=isNaN(+d.buy)?d.buy:+d.buy
    let qty=typeof id==='number'?Math.min(batch||150,G.maxBuy(state,id)):1
    if(G.spend(state,id,qty))beep(0)
  }else if(d.auto!==undefined){
    if(!state.age||state.paused)return
    state.auto[d.auto]=!state.auto[d.auto];beep(3)
  }else if(!changed||name!=='advance')action(name)
  render()
  if(name!=='gather')save()
})
document.addEventListener('change',e=>{
  if(!loaded)return
  update()
  if(e.target.id==='fps')prefs.fps=+e.target.value
  if(e.target.id==='notation')prefs.notation=e.target.value
  if(e.target.id==='focus'&&writer&&!state.paused)state.focus=e.target.selectedIndex
  render();save()
})
$('brand').innerHTML=sprite('flame',43)+'<span>'+lettering('BEYOND')+lettering('KARDASHEV')+'</span>'
$('tabs').innerHTML=tabs.map((n,i)=>'<button data-tab="'+i+'">'+icon(tabIcons[i],19)+n+'</button>').join('')
$('close').innerHTML=icon('close')
let release
async function boot(){
  if(navigator.locks){
    await navigator.locks.request(KEY,{ifAvailable:true},lock=>{
      writer=!!lock;load()
      if(lock)return new Promise(done=>release=done)
    })
  }else{writer=true;load()}
}
window.addEventListener('pagehide',()=>{
  if(!loaded)return
  update();save();release?.();writer=false
})
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.addEventListener('visibilitychange',()=>{
  if(!loaded)return
  update();if(!document.hidden)render();save();animate()
})
window.addEventListener('blur',()=>{clearTimeout(frame);if(loaded){update();save()}})
window.addEventListener('focus',()=>{if(loaded){update();animate()}})
setInterval(()=>{if(!document.hidden)update()},1000)
setInterval(()=>{if(loaded&&writer&&!document.hidden&&!state.paused){update();save()}},10000)
boot()
