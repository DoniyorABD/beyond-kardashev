// Hand-drawn pixel icons. Each character is one pixel in the source sprite.
const colors={k:'#161d28',a:'#723d32',b:'#ae603a',c:'#ed9c4a',d:'#ffe394',
  e:'#f7f2d4',r:'#b73738',s:'#ef5a3a',t:'#ff8538',u:'#ffd346',
  g:'#32734c',h:'#79b849',i:'#c1e665',w:'#374054',x:'#62718c',y:'#a1b4c7',z:'#dce5df',
  m:'#3f367a',p:'#7155bd',q:'#bc91ff',v:'#63e3e8',l:'#2a8db0',o:'#184761'}
const sprites={
  flame:[
    '       c','      cc','      cuu','   c cudu','   ccuudu c','   cuuuducc',
    '  ccuudduuc','  cuudeeuuc','  tuudeeuut','   tuuduut',' aa rtttr aa',' bcbbaaabbcb','  aabcccbba',' bcbbaaabccb',' aba     aba'],
  food:[
    '        aa','     h aahi','     ghahh','   sssarrss','  sddssssssr',' sdesstttssrr',' sdsttsssssrr',' sstsssssssrr',' ssssssssrrra',' rssssssrrrra','  rssssrrrra','  arrsrrrraa','   aaaraaaa'],
  timber:[
    '        bba','       ccdba','      ccddba','     ccbbbaa','    cbbbbaa','   ccbbaa  ba','  cccbaa  bcca',' bcddbaa bccba',' bcbdbaabccbaa',' acddbabccbaa','  abaacddcaa','      bcbda','      acdaa','       aaa'],
  stone:[
    '     yyzz','    yzzzzy','   xyyyyyyx','   yyyxyyxw','  yyyxxxxyww',' yzyxxxwxwww',' yyyxxwwwwwxw',' yxxxxwwwwxww',' xwwwwwwwwwww','   ww  wwww'],
  knowledge:[
    '      vv','     veev','    veevvl','   veevvvll','  vvevvvlllo','  lvvvvllloo','  lvvlvllloo','   lvvvlllo','    lvlllo','     lovo','     dccd','     acca','      aa'],
  metal:['      ddddd','     cddddec','    ccccccbb','   ccccccbba','   bbbbbbaaa','    aaaaaaa','   dddd   ddd','  cdddec cddec',' cccccbbc cccb',' bbbbbaabbbbaa','  aaaa  aaaaa'],
  energy:['        dd','       ddu','      dduu','     duuu','    duuu','   duuuuuuuc','  duuuuuucc','      uccc','     uccc','    ucc','   uc','  c'],
  tent:[
    '       b  a','        ba','       dcba','      dducba','     dddccbaa','    dddcucbaaa','   dddcacucbaaa','  dddcakkcucbaaa','  ddcakkkkcubbba',' ddcakkkkkacubba',' dcakkkkkkkacbba',' aaaaaaaaaaaaaaa','  hgig  hg  gi'],
  axe:[
    '       zzzyy','      eyyyzyy','     zyxxbxyyx','      yxbbwyzx','      abbcawzx','     abbc  wy','    abbc','   abbc','  abbc   hi',' abbc   gghih',' acca bccdccbba','  aa  acbbdcbaa','  gh  acdddcbaa',' ghihh abbbbbah'],
  pick:[
    '    zzzzy','   zzyyyxxb','  zyyxxbbcy','  yxw bbcyy','  yw bbc xy','    bbc  wx','   bbc    w','  bbc    zy',' abca   zzyx','  aa  zyyyxxw','   yzyyxwxxww','  yyyxxwwwwww','  xxwwwwwwwww'],
  book:[
    '      d','    c c  d','      c','  eee     eee',' bezzee eeezzb',' beyzzzezzyzzb',' bezzzyeyzyzzb',' beyyzyezzyzzb',' bezzzyezzyzzb',' beyyzyezzzyzb',' beeeeyeeeeezb',' abbbbcdbbbbba','  aaaaacaaaaa'],
  wheat:['    d       i','    du     ih','  d duc   ihh','  ud uc  ihg','   cudc  hg dd','  d uc   g dd','  cu c  h du','   cuc  hdu d',' h  c   dc du',' ih  c  cdu','  ih c  chh','   ghc chg','     cch','      c'],
  star:['      d','     dudu','     duuc',' dddduuudddd','  uuuuduuuc','   uuduucu','    uuuuc','   uuuuucc','   uuc ccc','  uc     cc']
}
const spriteCache=new Map()
function sprite(id,size=32){
  const key=id+'-'+size
  if(!spriteCache.has(key))spriteCache.set(key,makeSprite(id,size))
  return spriteCache.get(key)
}
function makeSprite(id,size){
  const a=sprites[id]||sprites.star,w=Math.max(...a.map(row=>row.length))
  let paths={}
  a.forEach((row,y)=>[...row].forEach((k,x)=>{
    if(colors[k])paths[k]=(paths[k]||'')+'M'+x+' '+y+'h1v1h-1Z'
  }))
  return '<svg class="sprite" aria-hidden="true" width="'+size+'" height="'+size+'" viewBox="-1 -1 '+(w+2)+' '+(a.length+2)+'" shape-rendering="crispEdges">'+Object.entries(paths).map(([k,d])=>'<path fill="'+colors[k]+'" d="'+d+'"/>').join('')+'</svg>'
}
const icons={
  gear:'<path d="M9 3h6l1 3 3-1 3 5-3 2 3 2-3 5-3-1-1 3H9l-1-3-3 1-3-5 3-2-3-2 3-5 3 1z"/><circle cx="12" cy="12" r="3"/>',
  play:'<path d="M6 4v16l13-8z"/>',pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  volume:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 4q8 8 0 16"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6"/>',
  compact:'<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M13 12h8v8h-8z"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  buildings:'<path d="M2 10L12 3l10 7M5 9v12h14V9M10 21v-7h4v7"/>',
  research:'<path d="M12 7Q8 4 2 5v14q6-1 10 2 4-3 10-2V5q-6-1-10 2v14"/>',
  automation:'<path d="M12 2v4M2 10v6m20-6v6M8 12v1m8-1v1M9 17h6"/><rect x="5" y="6" width="14" height="15" rx="3"/>',
  legacy:'<path d="M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
  check:'<path d="M4 12l5 5L20 6"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',
  flag:'<path d="M5 22V3c6-4 8 4 15 0v10c-7 4-9-4-15 0"/>',
  history:'<path d="M3 5v6h6M3 11a9 9 0 1 1 2 7M12 7v5l4 2"/>',
  moon:'<path d="M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v1"/>'
}
function icon(name,size=18){
  return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>'
}
// Bespoke bitmap lettering for the title and era names.
const letters={
  A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',
  F:'1f10101e101010',G:'0f10101711110f',H:'1111111f111111',I:'07020202020207',J:'0701010111110e',
  K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',
  P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',
  U:'1111111111110e',V:'11111111110a04',W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
  a:'00000e010f110f',b:'10101e1111111e',c:'00000f1010100f',d:'01010f1111110f',e:'00000e111f100f',
  f:'03040e04040404',g:'00000f11110f010e',h:'10101e11111111',i:'01000101010101',l:'02020202020201',
  m:'00001a15151515',n:'00001e11111111',o:'00000e1111110e',p:'00001e11111e1010',r:'00000b0c080808',
  s:'00000f100e011e',t:'04041f04040403',u:'0000111111110f',v:'00001111110a04',y:'00001111110f010e'
}
function lettering(str){
  let pen=0,path=''
  for(let ch of str){
    if(ch===' '){pen+=4;continue}
    let rows=letters[ch]||letters[ch.toUpperCase()]
    let w=Math.max(...rows.match(/../g).map(pair=>32-Math.clz32(parseInt(pair,16))))
    rows.match(/../g).forEach((pair,y)=>{
      let bits=parseInt(pair,16);w=Math.max(w,32-Math.clz32(bits))
      for(let x=0;x<5;x++)if(bits&(1<<x))path+='M'+(pen+w-5-x)+' '+y+'h1.32v1.03h-1.32Z'
    })
    pen+=w+1.4
  }
  return '<svg role="img" aria-label="'+str+'" viewBox="-4 0 '+(pen-1)+' 8" style="aspect-ratio:'+(pen-1)+'/8" fill="currentColor"><path d="'+path+'"/></svg>'
}
if(typeof module!=='undefined')module.exports={sprites,lettering,sprite}
