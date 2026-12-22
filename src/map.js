(() => {
const tau=Math.PI*2,π=Math.PI
const $=q=>document.querySelector(q)
const canvas=$('#board'),ctx=canvas.getContext('2d'),cache=new Map()
const surface=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h})
const pi=π
function piece(kind,side,rank,pose=0,face=1) {
 let k=[kind,side,rank,pose,face].join('/')
 if(!cache.has(k)){
   const off=surface(192,192),c=off.getContext('2d')
   c.translate(96,96);c.scale(1.87,1.87)
   drawPiece(c,kind,side,rank,pose,face)
   cache.set(k,off)
 }
 return cache.get(k)
}
function path(c,pts) { c.beginPath(); for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]) }
function line(c,x,y,a,b,color,width=1){path(c,[x,y,a,b]);c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function arc(c,r,start=0,end=tau,x=0,y=0){ c.beginPath(); c.arc(x,y,r,start,end) }
function disc(c,r,fill,x=0,y=0){arc(c,r,0,tau,x,y);c.fillStyle=fill;c.fill()}
function ring(c,r,color,w=1){arc(c,r);c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function glow(c,x,y,r,k){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,'#0000');disc(c,r,g,x,y)}
function gold(c) {
 const g=c.createLinearGradient(-51,-70,53,48);g.addColorStop(0,'#9b804d');g.addColorStop(.47,'#ffe6a3');g.addColorStop(1,'#b4844c');return g
}
function seal(c,s){
 c.save();c.scale(s,s);c.globalAlpha=.55
 let g=gold(c)
 ring(c,71,g,1);ring(c,68,g,.45);ring(c,48,g,.8);ring(c,43,g,1);ring(c,40,g,2.5)
 for(let i=0;i<8;i++){
   c.save();c.rotate(i*π/4)
   for(let j=0;j<3;j++){
     let y=-62+j*5
     if((i+1)&(1<<j)){line(c,-13,y,13,y,g,3)}else{line(c,-13,y,-2,y,g,3);line(c,2,y,13,y,g,3)}
   }
   c.rotate(π/8)
   path(c,[0,-78,-2,-70,0,-65,2,-70]);c.fillStyle=g;c.fill()
   for(let j=0;j<6;j++){c.rotate(π/24);line(c,0,44,0,46,g,.7)}
   c.restore()
 }
 c.beginPath();c.arc(0,0,34,-π/2,π/2);c.arc(0,17,17,π/2,-π/2);c.arc(0,-17,17,π/2,-π/2,true);c.fillStyle=g;c.fill()
 ring(c,34,g,1);disc(c,5.5,g,0,-17);disc(c,5.5,'#1a362c',0,17)
 c.restore()
}
let W,H,sx,sy,dy,dx,mat,points=[],previous
function field(){
 const a=canvas.getBoundingClientRect(),d=Math.min(2.5,window.devicePixelRatio||1.5)
 W=a.width;H=a.height
 if(W<20||H<20)return
 canvas.width=Math.round(W*d);canvas.height=Math.round(H*d)
 ctx.setTransform(d,0,0,d,0,0)
 mat=surface(canvas.width,canvas.height)
 let c=mat.getContext('2d');c.scale(d,d)
 sx=Math.min((W-23)/7,(H-12)/8.3);sy=Math.min(sx*1.15,(H-12)/11);dx=(W-7*sx)/2;dy=(H-11*sy)/2
 let seed=13645
 function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
 c.fillStyle='#0e2422';c.fillRect(0,0,W,H)
 glow(c,W/2,H/2,H*.8,'#638377')
 // A weathered slate field with contrasting team markings.
 for(let r=0;r<11;r++)for(let q=0;q<7;q++){
   c.save();c.translate(dx+sx*q,dy+r*sy)
   const g=c.createLinearGradient(0,0,sx*.54,sy)
   const n=rand()*4-2,b=Number((q+r)%2)*2+Math.sin(π*q/6)*4+Math.sin(π*r/10)*4+n
   const tone=r<=2?19:r>=8?166:165
   g.addColorStop(0,'hsl('+tone+' '+(r<=2?16:21)+'% '+(b+28)+'%)')
   g.addColorStop(1,'hsl('+tone+' '+(r<=2?16:21)+'% '+(b+19)+'%)')
   c.fillStyle=g;c.beginPath();c.roundRect(.55,.55,sx-1.1,sy-1.1,2);c.fill()
   line(c,2,1,sx-2,1,'#ffecc027');line(c,1,1,1,sy-1,'#ffecc018');line(c,2,sy-1,sx-2,sy-1,'#061c1c77',1.35)
   if(rand()>.66){
    const x=rand()*sx;path(c,[x,1,x+rand()*8-4,sy*.16,x+rand()*8-3,sy*.2,x-2,sy*.34]);c.strokeStyle='#071e2044';c.lineWidth=.9;c.stroke()
   }
   if(q&&r){c.rotate(π/4);c.fillStyle='#deb87577';c.fillRect(-1.45,-1.45,2.9,2.9)}
   c.restore()
 }
 c.save();c.translate(W/2,H/2)
 let diameter=Math.min(sx,sy)
 glow(c,0,0,diameter*2.5,'#1e352fc4')
 seal(c,diameter/47)
 c.restore()
 for(let i=0;i<35000;i++){
  let a=rand()*.083;c.fillStyle=rand()>.5?'rgba(245,232,175,'+a+')':'rgba(0,7,12,'+a+')'
  c.fillRect(rand()*W,rand()*H,rand()*1.7+.3,rand()*1.4+.3)
 }
 let v=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.23,W/2,H/2,Math.hypot(W,H)/2)
 v.addColorStop(0,'#03151300');v.addColorStop(.8,'#061a1666');v.addColorStop(1,'#031512b0');c.fillStyle=v;c.fillRect(0,0,W,H)
 for(let i=0;i<2;i++){
   c.save(); if(i){c.translate(W,H);c.rotate(π)}
   for(let r=0;r<2;r++) {
     let x=r?W-dx+2:dx-2
     line(c,x,dy-2,x,H-dy+2,'#a6864f')
     let x0=r?W:0
     for(let j=0;j<11;j++){
       c.save();c.translate(x0,dy+(j+.5)*sy);if(r)c.scale(-1,1)
       path(c,[0,-5,dx*.55,0,0,5]);c.fillStyle='#c59560a0';c.fill();c.restore()
     }
   }
   line(c,dx,dy-2,W-dx,dy-2,'#ab8c51')
   let y=dy+3*sy
   line(c,dx+1,y,W-dx-1,y,i?'#91efcf77':'#ffa28077',1.2)
   for(let j=0;j<2;j++){
     c.save();c.translate(j?W-dx:dx,y);if(j)c.scale(-1,1)
     let g=gold(c);path(c,[-3,-16,0,-9,3,-5,15,0,3,5,0,9,-3,16]);c.fillStyle=g;c.fill()
     path(c,[-3,-6,6,0,-3,6]);c.fillStyle=i?'#0b9c8a':'#ba3525';c.fill();c.restore()
   }
   for(let j=0;j<4;j++){
    c.save();if(j%2){c.translate(W,0);c.scale(-1,1)}c.translate(dx,dy+sy*(j<2?3.3:6.8))
    const k='#172824'
    c.lineCap='round'
    line(c,-dx,20,6,-6,k,2);line(c,4,-4,16,-13,k,1)
    for(let b=0;b<18;b++){
      let x=rand()*29-15,y=rand()*22-14-x*.78
      const pl=['#8e3020','#cc5424','#dc7932','#df9a47','#a14225']
      c.save();c.translate(x,y);c.rotate(rand()*π);c.scale(.75+rand(),1)
      path(c,[-4,0,-1,-1.1,0,-2.5,1,-1,4,0,1,1,0,2,-1,1]);c.fillStyle=pl[Math.floor(rand()*pl.length)];c.fill();line(c,0,0,-3,0,'#f8bf6b',.5);c.restore()
    }
    c.restore()
   }
   c.restore()
 }
}
function legend(c,t,x,y,color,size=12) {
 c.save();c.font='600 '+size+'px "PingFang SC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#071416ed';c.strokeText(t,x,y);c.fillStyle=color;c.fillText(t,x,y);c.restore()
}
function paint(info){
 previous=info
 if(!mat)return
 const {army,split,frames,pos,ready,focus,selected,time}=info
 let n=Math.floor(pos),a=pos-n,frame=frames[n],next=frames[n+1]||frame
 const bez=a*a*(3-2*a),C=ctx,m=Math.min(sx,sy*1.09),red='#ff8465',green='#59ecd4'
 C.drawImage(mat,0,0,W,H)
 C.save()
 for(let i=0;i<18;i++){
  const x=W*(.5+.49*Math.sin(i*431+time*.035)),y=H-((i*111.2+time*7)%H)
  C.globalAlpha=.34+Math.sin(i*7+time*3)*.23;glow(C,x,y,3.4,'#ffe4a2');disc(C,.85,'#ffea99',x,y)
 }C.restore()
 const at=frame.units.map((u,idx)=>{
   const v=next.units[idx],x=dx+(u.x+.5+(v.x-u.x)*bez)*sx,y=dy+(u.y+.5+(v.y-u.y)*bez)*sy
   return {...u,x,y,idx,side:idx>=split?1:0,rank:army[idx].i===0?2:army[idx].i<4?1:0}
 })
 points=at
 let events=frame.events,order=[...at].sort((p,q)=>p.y-q.y)
 for (const u of order){
  let {idx,side,x,y,rank}=u,d=army[idx],event=events.find(e=>e.from===idx&&e.type!=='death'&&e.type!=='dot')
  const face=event&&Math.abs(x-at[event.to].x)>1?(x<at[event.to].x?1:-1):(x===W/2?1-side*2:(x<W/2?1:-1))
  const dead=n!==frames.length-1&&events.some(e=>e.type==='death'&&e.to===idx),pose=event&&a<.58?1:0
  if(!u.hp&&!dead)continue
  C.save();C.translate(x,y)
  if(dead){C.globalAlpha=1-a;C.rotate(.6*a)}
  if(event&&event.type==='melee'){let h=at[event.to],dist=Math.max(1,Math.hypot(x-h.x,y-h.y)),p=Math.sin(π*a)*m*.14;C.translate((h.x-x)*p/dist,(h.y-y)*p/dist)}
  const color=side?red:green
  if(selected===idx){ring(C,m*.47,'#ffea9c',1.6);glow(C,0,0,m*.65,'#ffdf6266')}
  if(rank)glow(C,0,m*.08,m*.67,rank===2?'#ffce5a8c':'#f9e8bc46')
  if(u.shield>0){ring(C,m*.46,'#c0e7ffbb',1.3)}
  const sz=m*(rank===2?1.03:rank?.97:.91)
  C.drawImage(piece(d.kind,side,rank,pose,face),-sz/2,-sz*.48,sz,sz)
  if(rank){
    C.save();C.translate(-sz*.325,sz*.135);disc(C,7.9,'#412e12');ring(C,7.4,rank===2?'#ffd779':'#efb16c',1)
    legend(C,rank===2?'主':'副',0,0,'#ffebac',11);C.restore()
  }
  if(ready){
    C.translate(0,sy*.33)
    let t=rank?d.name:({shield:'盾',horse:'骑',sword:'刀',bow:'弓',mage:'术',heal:'医',spear:'枪',engine:'械',beast:'兽'})[d.kind]||d.role
    if(!rank)t=Roster.classes[d.classId].name
    const size=Math.min(13,Math.max(11,sy*.248)),width=t.length*size+8
    C.fillStyle=side?'#3e211bf2':'#062e2bf2';C.beginPath();C.roundRect(-width/2,-(size+3)/2,width,size+3,2);C.fill()
    legend(C,t,0,.2,rank?'#ffebad':side?'#ffc1aa':'#b1fff1',size)
  }else{
    let bw=m*.73
    C.fillStyle='#0c100eff';C.fillRect(-bw/2-1,sy*.33-1,bw+2,5)
    C.fillStyle=color;C.fillRect(-bw/2,sy*.33,bw*u.hp/d.hp,3)
    if(u.state?.includes("眩晕"))legend(C,"眩晕",0,-sy*.29,"#ffde86",11)
  }
  C.restore()
 }
 if(ready||n===frames.length-1)return
 for(let e of events) {
   const s=at[e.from],t=at[e.to]
   if(!s||!t)continue
   let good=e.type==='heal'||e.type==='buff',color=good?'#81ffb5':s.side?'#ffac69':'#69f5ff'
   C.save();C.globalAlpha=1-a*.75
   if(e.type==='range'||(e.type==='skill'&&Math.hypot(s.x-t.x,s.y-t.y)>sx*1.4)){
     const p=Math.min(1,.14+a*1.9),q=Math.max(0,p-.26),ex=(t.x-s.x),ey=t.y-s.y
     C.shadowBlur=7;C.shadowColor=color
     line(C,s.x+ex*q,s.y+ey*q,s.x+ex*p,s.y+ey*p,color,e.type==='skill'?3:1.5)
     disc(C,2,'#fff5db',s.x+ex*p,s.y+ey*p)
   }
   C.translate(t.x,t.y)
   if(good||e.type==='skill'||e.type==='death'){
     ring(C,m*(.2+a*.52),e.type==='death'?'#ffbe81':color,1.6)
     glow(C,0,0,m*.78,color+'80')
   }
   if(e.type==='melee'||e.type==='skill'||e.type==='range'&&a>.44){
     C.rotate(s.side?.3:-.3);C.beginPath();C.moveTo(-m*.36,m*.27);C.quadraticCurveTo(m*.3,-m*.12,m*.31,-m*.35);C.quadraticCurveTo(m*.14,-m*.12,-m*.36,m*.27);C.fillStyle='#ffffca';C.fill()
     for(let j=0;j<5;j++){const deg=j*2.5+e.to,r=m*(.12+.48*a);disc(C,1.5,'#ffdc82',Math.cos(deg)*r,Math.sin(deg)*r)}
   }
   C.restore()
 }
 let shown=new Set(),occupied=[]
 for(let k=n;k>=Math.max(1,n-1);k--){
  for(let e of frames[k].events){
   const t=at[e.to],s=at[e.from],life=(pos-k)/2
   if(!t||!s||shown.has(t.idx)||e.type==='buff'&&t!==s||!e.text&&e.type==='skill')continue
   const good=e.type==='buff'||e.type==='heal'
   if(!e.label&&!good&&e.amount<130)continue
   let str=!t.hp?'溃败':e.label?e.label:good?'+'+e.amount:'−'+e.amount
   if(!e.label&&!e.amount)continue
   shown.add(t.idx)
   if(occupied.length>=4||occupied.some(o=>Math.abs(o.x-t.x)<52&&Math.abs(o.y-t.y)<25))continue;occupied.push(t);C.save();C.globalAlpha=Math.min(1,(1-life)*3)
   legend(C,str,Math.max(26,Math.min(W-26,t.x)),Math.max(12,t.y-m*(.23+.57*life)),good?'#93ffa7':e.type==='death'?'#ff9380':'#ffe498',13)
   C.restore()
  }
 }
}
globalThis.MapView={piece,paint,pick(x,y){let hit=points.filter(u=>u.hp>0).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y))[0];return hit&&Math.abs(x-hit.x)<=sx*.55&&Math.abs(y-hit.y)<=sy*.56?hit.idx:-1}}
new ResizeObserver(()=>{field();if(previous)paint(previous)}).observe(canvas)
field()
})();
