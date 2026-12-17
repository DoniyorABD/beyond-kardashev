// Original low-resolution scenery. Terrain and architecture are cached between upgrades.
function valley(c, age, levels, night=false) {
  const W=640,H=180, ctx=c.getContext('2d')
  let seed=1477
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const n=x=>Math.floor(rnd()*x), sin=Math.sin
  function r(x,y,w,h,color) {
    ctx.fillStyle=color;ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(w),Math.ceil(h))
  }
  function line(x,y,X,Y,k,s=1) {
    let len=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)))||1
    for(let i=0;i<=len;i++)r(x+(X-x)*i/len,y+(Y-y)*i/len,s,s,k)
  }
  function disc(x,y,d,k) {
    for(let i=-d;i<=d;i++){let b=Math.round(Math.sqrt(d*d-i*i));r(x-b,y+i,b*2+1,1,k)}
  }
  const space=age>=9, star=age>=10
  const sky=ctx.createLinearGradient(0,0,0,90)
  const colors=space?['#151934','#463878','#b0719f','#ffba89']:['#476e99','#e69781','#ffbc77','#ffe595']
  colors.forEach((k,i)=>sky.addColorStop([0,.4,.7,1][i],k))
  r(0,0,W,H,sky)
  for(let i=0;i<(space?420:70);i++)r(n(W),n(space?85:22),1,1,'#fff8ca99')
  const sun=275
  const halo=ctx.createRadialGradient(sun,58,4,sun,58,148)
  halo.addColorStop(0,'#fffba1');halo.addColorStop(.29,'#ffbb558c');halo.addColorStop(1,'#ff9a4100')
  r(0,0,W,100,halo);disc(sun,57,24,'#fff89942');disc(sun,57,19,'#fffcc4')
  if(space){
    disc(448,35,24,'#eeb692');disc(453,37,22,'#be7690');disc(459,39,18,'#93548a')
    for(let i=-47;i<48;i++)r(448+i,35-i*.27+Math.sqrt(47**2-i*i)/6,2,2,'#ffd799')
  }
  for(let j=0;j<31;j++){
    let x=n(W), y=4+n(61), w=8+n(76)
    if(space||Math.abs(x+w/2-sun)<38)continue
    for(let i=0;i<w;i++){
      let b=Math.floor(sin(i*Math.PI/w)*(3+2*sin(i*.09)+sin(i*.34)+n(2)))
      r(x+i,y-b,1,b+1,y<30?'#8666889e':'#f6836190')
      if(n(5))r(x+i,y,1,1,'#ffd78d')
    }
    r(x+n(14),y+2,w*.62,1,'#ffd89791')
  }
  function ridge(points,k,shade,ice) {
    let z=0
    for(let j=1;j<points.length;j++){
      const [x,y]=points[j-1],[X,Y]=points[j]
      for(let i=x;i<X;i++){
        z=z*.77+rnd()*2-1
        let a=Math.round(y+(Y-y)*(i-x)/(X-x)+z+sin(i*.6)*.8)
        r(i,a,1,120,(y>Y)!=(i<sun)?k:shade)
        if(ice&&a<59){
          let l=Math.max(0,(58-a)*(.4+.3*sin(i*.45)+.14*sin(i*1.35))+n(4))
          r(i,a,1,l,(y>Y)!=(i<sun)?'#ffdfaa':'#c9b3bf')
          if(n(2))r(i,a+l+2,1,n(5),'#d6abb1')
        }
      }
    }
  }
  ridge([[0,35],[104,65],[180,35],[214,63],[242,50],[269,68],[293,59],[317,64],[351,38],[372,57],[405,38],[489,75],[597,27],[640,45]],'#ef997b','#d78983',false)
  ridge([[0,45],[96,30],[133,54],[157,38],[181,59],[197,53],[251,81],[284,71],[296,76],[325,48],[337,54],[376,19],[392,36],[401,31],[439,61],[478,43],[570,74],[640,38]],'#b47986','#8c6680',true)
  ridge([[0,45],[100,55],[160,70],[186,60],[210,72],[230,76],[249,87],[290,80],[319,72],[340,77],[379,59],[407,70],[466,31],[482,46],[500,34],[554,63],[640,48]],'#785979','#574f70',false)
  for(let j=0;j<3;j++){
    for(let i=0;i<W;i++){
      let a=Math.floor(89+j*6-(.12+j*.027)*Math.abs(i-265)+4*sin(i*.056+j)+5*sin(i*.021-j)+rnd()*2)
      let k=['#574c69','#344860','#213c49'][j]
      r(i,a,1,85,k)
      if(!n(3)){
        let l=1+n(4+j*3);r(i,a-l,1,l,k);r(i-1,a-l*.45,3,l*.55,k)
      }
    }
  }
  const lake=ctx.createLinearGradient(0,95,0,H)
  lake.addColorStop(0,'#ffc384');lake.addColorStop(.24,'#b68189');lake.addColorStop(.59,'#548498');lake.addColorStop(1,'#2c516a')
  for(let y=96;y<H;y++){
    let w=(y-94)*2.5+11+8*sin(y*.39),x=252+18*sin(y*.17)
    r(x-w,y,2*w,1,lake)
    for(let i=0;i<w/4;i++){
      let u=x-w+n(w*2)
      r(u,y,1+n(9),1,Math.abs(u-sun)<(y-92)*rnd()*.94+8?['#fff3aa','#ffcf77','#ffb774'][n(3)]:['#ffe19b4d','#27385735'][n(2)])
    }
  }
  function pine(x,y,h,d=0) {
    const k=['#192e39','#10252d','#091922'][d]
    const tint=['#345253','#204342','#103136'][d]
    r(x-1,y-h,Math.max(1,h*.045),h,k)
    for(let i=0;i<h*.82;i++){
      let w=Math.floor((1+i*.26)*(.67+.27*sin(i*41/h)+rnd()*.26))
      r(x-w,y-h+i,2*w+1,2,k)
      if(n(3))r(x+(x<sun?w:-w),y-h+i,n(3)+1,1,tint)
      if(n(2))r(x-w-n(3),y-h+i+2,2,1,k)
    }
  }
  for(let i=0;i<155;i++){
    let x=n(W),f=Math.abs(x-242)
    if(f>57)pine(x,125+sin(x*.05)*7,10+n(22)+f*.115,0)
  }
  // Grassy ledge
  for(let i=0;i<W;i++){
    let y=114+Math.max(0,342-i)*.39+sin(i*.051)*2+n(3)
    r(i,y,1,H,'#392e37');r(i,y,1,n(31)+25,'#766047')
    r(i,y,1,10+n(6),'#8f893c')
    r(i,y,1,1+n(3),'#e9af46')
    if(i<196)r(i,109+i*.27,1,100,'#193037')
  }
  for(let j=0;j<3100;j++){
    let x=n(W),y=116+n(60)
    if(y<117+Math.max(0,343-x)*.39)continue
    let k=(y>150||x>527||x<337)?['#403d32','#57532c','#6c7232','#30382e']:['#cf8d4b','#a5723b','#7c602e','#efac51']
    r(x,y,1+n(6),1,k[n(4)])
  }
  for(let x of [12,44,82,118,157,312,333,493,533,564,602,628])pine(x,x<200?145:137,47+n(60),1)
  for(let i=0;i<65;i++)pine(n(186),160+n(32),40+n(103),1)
  const ink='#281f2b', wood='#79412d',lit='#ce7840'
  function tent(x,y,s){
    const h=27*s,w=22*s
    for(let i=0;i<h;i++){
      let b=i/h*w
      r(x-b,y-h+i,2*b+1,2,i<h*.7?'#ffa84c':'#b75731')
      r(x-b,y-h+i,b*.65,2,'#ffdf82')
      r(x+b*.15,y-h+i,b*.85+1,2,'#874031')
      if(i>h*.52)r(x-b*.49,y-h+i,(i-h*.52)*.65,2,ink)
      if(Math.floor(i/h*9)===4)r(x-b,y-h+i,b*1.83,1,'#b35132')
    }
    line(x-4,y-h-5,x+w*.65,y,ink,2);line(x+3,y-h-4,x-w,y,wood,2)
    line(x+1,y-h+3,x-w-5,y,'#ffca71');r(x-w-6,y-3,2,6,ink)
    r(x-w,y+1,w*2,2,'#452b25')
  }
  const smoke=[]
  function hut(x,y,i){
    const tall=age>=5,h=tall?24+i*4:17,w=25
    r(x-w/2-1,y-h,w+3,h+2,ink)
    r(x-w/2,y-h,w,h,age>6?'#647486':'#ce8952')
    for(let j=1;j<h;j+=4)r(x-w/2,y-h+j,w,1,'#52313d99')
    if(tall){
      r(x-13,y-h-5,27,6,ink)
      r(x-10,y-h-14,6,12,ink);r(x-9,y-h-14,2,11,lit);smoke.push([x-8,y-h-14])
      if(age>=7){r(x+2,y-h-25,10,27,'#26394a');for(let j=8;j<24;j+=4)r(x+3,y-h-j,7,2,'#87e6ff')}
    }else for(let j=0;j<14;j++){
      r(x-j-2,y-h+j-12,2*j+5,2,ink)
      r(x-j-1,y-h+j-13,2*j+3,2,j%4?'#aa4531':'#e47638')
    }
    for(let j=6;j<h;j+=7)for(let a=-10;a<11;a+=8){r(x+a,y-j,5,6,ink);r(x+a+1,y-j+1,3,3,space?'#75e7ff':'#ffc357')}
  }
  const total=levels.reduce((a,b)=>a+b,0)
  if(total>=6||age>0)age>1?hut(486,120,0):tent(486,120,.68)
  if(total>=12||age>1)hut(362,122,0)
  if(age<2)tent(400,126,1.35);else hut(400,126,1)
  if(age<1)tent(461,135,.98);else hut(461,135,2)
  if(age>3)hut(509,134,1)
  if(age>7){
    for(let i=0;i<60;i++){let w=i<12?Math.floor(i*.49):i>45?9:6;r(350-w,47+i,w*2+1,1,i<15?'#ea5b43':i>51?'#344458':'#eee3bf')}
    disc(350,73,4,'#172c45');disc(350,73,2,'#70deef')
  }
  line(429,119,429,76,ink,2);r(428,74,4,3,'#ffc266')
  for(let i=0;i<16;i++)r(431+i,78+Math.round(sin(i*.36)),1,i>11?8-(i-11)*1.4:9,i===0?'#ffcf60':'#c5392a')
  r(434,82,4,3,'#ffd66e')
  for(let i=0;i<7;i++){r(374+i%3*4,134-Math.floor(i/3)*4,11,4,wood);disc(374+i%3*4,135-Math.floor(i/3)*4,2,'#edaa56')}
  for(let x of [320,328,336,344,352,480,488,496,504,512]){r(x,139,3,10,ink);r(x,140,1,8,lit);r(x,142,10,2,wood)}
  for(let i=0;i<290;i++){
    let x=n(W),y=153+n(35)
    if(x<300&&x>120)continue
    let k=n(3)?'#192822':'#323c28'
    line(x,y,x-2+n(5),y-n(8),k,2)
    if(n(6)===0)r(x,y-7,2,2,'#ffb841')
  }
  for(let x of [8,55,90,115,550,585,620,638])pine(x,190,97+n(103),2)
  for(let x=0;x<W;x++)r(x,175+4*sin(x*.04)-n(5),1,20,'#0a1920')
  if(night)r(0,0,640,180,'#12174f75')
  return (out,time)=>{
    ctx.save()
    const target=out.getContext('2d')
    target.drawImage(c,0,0)
    ctx.restore()
    function dot(x,y,w,h,k){target.fillStyle=k;target.fillRect(x|0,y|0,w,h)}
    for(let i=0;i<27;i++){
      let x=209+i*29%100,y=107+i*17%43
      dot(x+sin(time+i)*4,y,3+i%9,1,'#fff3b49c')
    }
    for(let i=0;i<5;i++){
      let x=(time*9+i*15)%316+170,y=26+sin(time*.5+i)*4+i*3
      for(let j=-3;j<=3;j++)dot(x+j,y-Math.abs(j)*sin(time*4+i)*.7,1,1,'#402e42')
    }
    function smokeAt(x,y){
      for(let i=0;i<8;i++){
        let a=(time*.31+i/8)%1
        dot(x+a*12+sin(15*a)*2,y-27*a,3+Math.floor(a*5),3,'rgba(255,217,172,'+(.46*(1-a))+')')
      }
    }
    for(let p of smoke)smokeAt(...p)
    smokeAt(421,126)
    let g=target.createRadialGradient(421,137,1,421,137,25+sin(time*7)*2)
    g.addColorStop(0,'#ffb61cac');g.addColorStop(1,'#ff7b1100')
    dot(391,107,60,60,g);dot(412,139,18,3,ink);dot(415,137,12,3,wood)
    for(let i=-6;i<=6;i++){
      let h=3+Math.floor((6-Math.abs(i))*(1.8+.6*sin(i*7+time*10)))
      dot(421+i,138-h,1,h,'#ff5d1a');dot(421+i,139-h*.67,1,Math.ceil(h*.67),'#ffdf4b')
      if(i%3==0)dot(421+i+sin(time*3+i)*2,134-((time*12+i*23+160)%22),1,1,'#ffe97b')
    }
    for(let i=0;i<Math.min(9,3+Math.floor(total/4));i++){
      const x=345+i*18+sin(time*.46+i*7)*11, y=133+i*7%16, z=sin(time*8+i)>0?1:0
      dot(x-2,y-5,2,5-z,ink);dot(x+1,y-5,2,4+z,ink)
      dot(x-3,y-10+z,7,6,ink);dot(x-2,y-10+z,5,5,['#eb6440','#70bdaf','#f3a337'][i%3])
      dot(x-3,y-15+z,6,6,ink);dot(x-1,y-13+z,4,4,'#ffbd76');dot(x+1,y-13+z,1,2,ink)
    }
  }
}
if(typeof module!=='undefined')module.exports=valley
