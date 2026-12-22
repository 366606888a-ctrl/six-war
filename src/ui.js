(() => {
'use strict'
const $=q=>document.querySelector(q),{build,preset,factions:F,classes,priorities}=Roster,limit=3000
const icons={
  help:'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20 M9 9c0-4 6-4 6 0 0 2-3 2-3 5m0 3h.01',
  silent:'M11 4 5 9H2v6h3l6 5z M16 9l6 6m0-6-6 6',
  sound:'M11 4 5 9H2v6h3l6 5z M15 8q4 4 0 8 M18 5q7 7 0 14',
  swap:'M3 8h17l-5-5M21 16H4l5 5',down:'m5 9 7 7 7-7',close:'M5 5l14 14M5 19 19 5',
  swords:'M3 3l4 1 13 14-2 2L4 7zM15 20l5-5m-1 4 3 3M14 8l3-4 4-1-1 4-4 4M8 14l-4 4 2 2 4-4M4 15l5 5m-4-1-3 3',
  troop:'M3 3v19M4 4Q9 1 14 4t7 0v11q-4 2-9-1t-8 0ZM9 9l2-2 2 2-2 2z',
  post:'M3 5h18v14H3zM3 6l9 7 9-7M3 18l6-7m12 7-6-7',
  pause:'M6 4h3v16H6zM15 4h3v16h-3z',play:'M6 3l14 9-14 9z',again:'M4 4v6h6M4 10a9 9 0 1 1 .5 6',
  log:'M6 5h15M6 12h15M6 19h15M2 5h.1M2 12h.1M2 19h.1',
  ink:'M4 3h16v15H4z M4 4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h16M8 8h8m-8 4h6',
  add:'M4 12h16M12 4v16',right:'m9 5 7 7-7 7',back:'m15 5-7 7 7 7',soundOn:''
}
function svg(key,d=20){return '<svg width="'+d+'" height="'+d+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+icons[key]+'"/></svg>'}
function btn(label,act,cl='btn',icon='',disabled=false){return '<button class="'+cl+'" data-a="'+act+'" '+(disabled?'disabled':'')+'>'+(icon?svg(icon):'')+label+'</button>'}
const faceData=[[50,15,2.42],[55,19,2.35],[55,42,2.45],[51,18,2.25],[34,18.5,3.05],[61,25.5,3.15]]
let css=document.createElement('style')
css.textContent=faceData.map(([x,y,z],n)=>'.fa'+n+'{background-image:url('+FACES[n]+');background-size:'+100*z+'% auto;background-position:'+(x*z-50)/(z-1)+'% '+(y*z*1.5-50)/(z*1.5-1)+'%}').join('')
document.head.append(css)
function face(f){return '<span class="face fa'+f+'"></span>'}
const copy=x=>JSON.parse(JSON.stringify(x))
const label=(i)=>i===0?'主将':i<4?'副将':'兵种'
const tag=i=>'<i class="'+(i>=4?'foot':i?'dep':'')+'">'+label(i)+'</i>'
const place=p=>(p<4?'前':p<7?'中':'后')+('一二三四'[p<4?p:p<7?p-4:p-7])
const unit=p=>F[p.f].units[p.i]
const total=arr=>arr.reduce((s,a)=>s+build(a).cost,0)
const sum=(arr,k)=>arr.reduce((s,a)=>s+a[k],0)
const clock=t=>'00:'+String(Math.floor(t)).padStart(2,'0')
let formations=[preset(0),preset(1)],note='点兵将查配置，点上方阵徽换阵',audio,enabled=false,delay
let army,split,match,last,phase='ready',pos=0,playing=false,speed=1,selected=-1,then=0,side=0,work,stacks,pick,index,swap=-1,mode,lastTick=-1,sc=0
const info=$('#ticker'),panel=$('#panel'),sheet=$('#shade'),pc=$('#pc'),pf=$('#pf'),bar=$('#bar'),seek=$('#seek'),scrub=$('#scrub'),menuTitle=$('#ph')
function toast(text){const t=$('.toast');t.textContent=text;t.hidden=false;clearTimeout(delay);delay=setTimeout(()=>t.hidden=true,2200)}
function tone(freq=320,dur=.12,volume=.04,end=90){
 if(!enabled||!audio)return
 const osc=audio.createOscillator(),v=audio.createGain(),at=audio.currentTime
 osc.type='sine';osc.frequency.setValueAtTime(freq,at);osc.frequency.exponentialRampToValueAtTime(end,at+dur)
 v.gain.setValueAtTime(volume,at);v.gain.exponentialRampToValueAtTime(.0001,at+dur)
 osc.connect(v);v.connect(audio.destination);osc.start(at);osc.stop(at+dur)
}
function mute(){$('#sound').innerHTML=svg(enabled?'sound':'silent');$('#sound').setAttribute('aria-label',enabled?'关闭音效':'开启音效')}
$('#sound').onclick=()=>{try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume();enabled=!enabled;mute();tone(780,.4,.06,640);toast(enabled?'音效已开':'音效已关')}catch{toast('浏览器未启用声音')}}
mute();$('#help').innerHTML=svg('help');$('#help').onclick=()=>rules()
function reset(save=true){
 playing=false;phase='ready';pos=0;lastTick=-1;selected=-1
 const [a,b]=formations.map(group=>group.map(build))
 split=a.length;army=[...a,...b];match=simulate(a,b);last=match.frames.length-1
 scrub.max=last;$('#time2').textContent=clock(last*.4)
 if(save)try{localStorage.setItem('tl6q.v1',encode(formations))}catch{}
 renderHeader();controls();tick()
}
function renderHeader(){
 const t=formations.map((list,n)=>{
  const f=list[0].f
  return '<button class="team" data-a="'+(phase==='ready'?'team:':'check:')+n+'">'+face(f)+'<span class="grow"><strong>'+F[f].name+'<i>'+svg('down',14)+'</i></strong><span class="bar"><b id="power'+n+'" style="width:100%"></b></span><small id="score'+n+'">'+total(list)+' 分 · '+list.length+' 队</small></span></button>'
 })
 $('#vs').innerHTML=t[0]+'<div class="clock"><small>天龙关</small><b id="clock">对阵</b></div>'+t[1]
}
function controls(){
 const ready=phase==='ready',done=phase==='end'
 seek.hidden=ready
 $('#result').hidden=!done
 if(done){
   const live=match.frames[last].units.filter(u=>u.hp>0&&+(u.id>=split)===match.winner)
   $('#result').innerHTML='<strong>'+winner()+'</strong><span>'+(match.winner<0?'双方剩余生命相同':'尚存 '+live.length+' 队　·　余 '+sum(live,'hp')+' 生命')+'</span>'
 }
 if(ready)bar.innerHTML=btn('编队','team:0','btn','troop')+btn('开战','fight','primary','swords')+btn('战帖','post','btn','post')
 else if(done)bar.innerHTML=btn('调阵','home','btn','troop')+btn('再看','fight','primary','again')+btn('战报','report','btn','ink')
 else bar.innerHTML=btn('返回','home','btn','back')+btn(playing?'暂停':'继续','pause','primary',playing?'pause':'play')+btn(speed+' 倍','speed')
 renderHeader()
}
function line(text,icon='log'){if(info.dataset.note===text)return;info.dataset.note=text;info.innerHTML=svg(icon,18)+'<span>'+text+'</span>'+svg('right',15)}
const winner=()=>match.winner<0?'两军战平':F[formations[match.winner][0].f].name+'获胜'
function tick(){
 let k=Math.floor(pos),curr=match.frames[k],ready=phase==='ready'
 if(!ready){
  const sec=pos*.4
  $('#clock').textContent=$('#time1').textContent=clock(sec);scrub.value=pos
  for(let n=0;n<2;n++){
   let group=n?curr.units.slice(split):curr.units.slice(0,split)
   const hp=Math.ceil(100*sum(group,'hp')/sum(n?army.slice(split):army.slice(0,split),'hp'))
   $('#power'+n).style.width=hp+'%';$('#score'+n).textContent=hp+'% · '+group.filter(u=>u.hp).length+' 队'
  }
  if(lastTick!==k&&playing&&curr.events.length){
   if(curr.events.some(e=>e.type==='death'))tone(122,.45,.1,38)
   else if(curr.events.some(e=>e.type==='skill'))tone(770,.28,.045,188)
   else if(curr.events.some(e=>e.type!=='dot'))tone(203,.15,.054,59)
  }
  let msg=''
  for(let i=k;i>Math.max(0,k-11);i--){
   const es=match.frames[i].events, event=es.find(e=>e.type==='death')||es.find(e=>e.text)
   if(event){msg=event.text;break}
  }
  line(phase==='end'?winner()+' · 点击查看战报':msg||'两军接阵，点此查看战斗记录')
 }else line(note,'troop')
 lastTick=k
}
function animate(t){
 const elapsed=Math.min(.1,(t-(then||t))/1000)
 if(playing){
  pos=Math.min(last,pos+elapsed*speed/.4)
  if(pos>=last){playing=false;phase='end';controls();tone(495,.66,.08,700)}
  tick()
 }
 if(!then||playing||t-then>58){
   MapView.paint({army,split,frames:match.frames,pos,ready:phase==='ready',selected,time:t*.001})
   then=t
 }
 requestAnimationFrame(animate)
}
function stop(){if(playing){playing=false;controls();tick()}}
function jump(p){stop();pos=Math.max(0,Math.min(last,p));phase=pos>=last?'end':'battle';controls();tick()}
scrub.oninput=()=>jump(+scrub.value)
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
info.onclick=()=>phase==='ready'?rules():report()
$('#board').onclick=e=>{
 const b=e.currentTarget.getBoundingClientRect(),i=MapView.pick(e.clientX-b.left,e.clientY-b.top)
 if(i<0)return
 if(phase==='ready'){begin(+(i>=split),false);edit(i>=split?i-split:i)}else inspect(i)
}
function tileIcon(d,n=side,size=46){
 return '<canvas data-token="'+[d.kind,n,d.i===0?2:d.i<4?1:0].join(':')+'" width="140" height="140" style="flex-shrink:0;width:'+size+'px;height:'+size+'px"></canvas>'
}
function drawIcons(){pc.querySelectorAll('[data-token]').forEach(el=>{let [kind,n,r]=el.dataset.token.split(':');el.getContext('2d').drawImage(MapView.piece(kind,+n,+r,0,n==='1'?-1:1),0,0,140,140)})}
function dialog(title,html,foot='',ext='',full=false,goBack=false,scroll=0){
 stop();sheet.hidden=false;panel.classList.toggle('full',full)
 menuTitle.innerHTML=(goBack?btn(svg('back'),'back','icon'):'')+'<h2 id="heading" class="grow">'+title+'</h2>'+ext+'<button class="icon" data-a="close" aria-label="关闭">'+svg('close')+'</button>'
 pc.innerHTML=html;pf.innerHTML=foot;pc.scrollTop=scroll;drawIcons()
}
function dismiss(){sheet.hidden=true;selected=-1;mode='';if(phase!=='ready')tick()}
sheet.onclick=e=>{if(e.target===sheet)dismiss()}
document.addEventListener('keydown',e=>{if(e.key==='Escape')dismiss()})
function budget(v){return '<b class="num '+(v>limit?'over':'')+'">'+v+' <small>/ 3000 分</small></b>'}
function begin(n,show=true){side=n;work=copy(formations[side]);stacks={[work[0].f]:work};sc=0;if(show)squad()}
function status(t){return '<p class="callout"><b class="gold">'+t.trait+'</b>　'+t.traitDesc+'。</p>'}
function squad(scroll=sc){
 mode='squad';swap=-1;const f=work[0].f,t=F[f],v=total(work)
 const row='<div class="spread"><div class="row">'+face(f)+'<div><strong class="itemtitle">'+t.name+'</strong><div class="sub">'+t.theme+' · '+work.length+'/9 队</div></div></div>'+btn('换势力','school','smallbtn','swap')+'</div>'
 const list=work.map((p,i)=>{
  const d=build(p)
  return '<button class="entry" data-a="edit:'+i+'"><span class="tiny">'+place(p.pos)+'</span>'+tileIcon(p)+'<span class="grow"><strong>'+tag(p.i)+d.name+'</strong><small>'+d.role+' · '+d.skill.name+'</small></span><b class="gold">'+d.cost+' 分</b>'+svg('right',15)+'</button>'
 }).join('')
 const foot=btn('调站位','deploy')+btn('添兵将','add','btn','',work.length>=9)+btn('保存上阵','save','primary','',v>limit)
 dialog(side?'敌方编队':'我方编队',row+status(t)+'<div class="spread"><b>出战阵容</b><small>余下 '+(limit-v)+' 分 · 点选定制</small></div>'+list+'<div style="margin-top:18px">'+btn('恢复本派预设','resetarmy','smallbtn')+'</div>',foot,budget(v),true,false,scroll)
}
function school(){
 mode='school';dialog('选择势力','<div class="tiles">'+F.map((t,n)=>'<button class="tile fac '+(work[0].f===n?'on':'')+'" data-a="choose:'+n+'">'+face(n)+'<b>'+t.name+'</b><span>'+t.chief+' · '+t.theme.slice(0,2)+'</span></button>').join('')+'</div><h3>六派天赋</h3>'+F.map(t=>'<p class="sub"><b class="gold">'+t.name+'</b>　'+t.traitDesc+'。</p>').join(''),btn('返回编队','back'),' ',true,true)
}
function add(){
 mode='add'
 const t=F[work[0].f]
 dialog('调遣兵将','<div class="sub">将领各限一位，兵种可重复。可先查看配置再上阵。</div>'+t.units.map((d,i)=>{
  let used=i<4&&work.some(p=>p.i===i)
  return (i===0?'<h3>主将与副将</h3>':i===4?'<h3>门下兵种</h3>':'')+'<button class="entry" data-a="'+(used?'edit:'+work.findIndex(p=>p.i===i):'recruit:'+i)+'">'+tileIcon(d)+'<span class="grow"><strong>'+tag(i)+d.name+'</strong><small>'+d.role+' · '+d.skill.name+'</small></span><b class="'+(used?'cold':'gold')+'">'+(used?'已出战':d.base+' 分')+'</b>'+svg('right',16)+'</button>'
 }).join(''),btn('返回编队','back'),budget(total(work)),true,true)
}
function stats(d){
 return '<div class="stats">'+[['生命',d.hp],['攻击',d.atk],['减伤',d.def+'%'],['射程',d.range+' 格'],['移速',d.speed],['攻速',d.haste+'%'],['招式威力',d.skillPower+'%'],['优先目标',({near:'最近',back:'远程',weak:'残血',strong:'高攻'})[d.priority]]].map(([l,v])=>'<span><em>'+l+'</em><strong>'+v+'</strong></span>').join('')+'</div>'
}
function edit(i){
 index=i;pick=copy(work[i]);custom()
}
function recruit(i){index=-1;pick={f:work[0].f,i,pos:[0,1,2,3,4,5,6,7,8].find(x=>!work.some(p=>p.pos===x)),opts:[0,0,0,0,0,0]};custom()}
function custom(scroll=0){
 mode='custom'
 const base=unit(pick),d=build(pick),future=total(work)+d.cost-(index<0?0:build(work[index]).cost)
 let more='<div class="row">'+tileIcon(d,side,64)+'<div class="grow"><div class="itemtitle">'+tag(pick.i)+d.name+'　<span class="gold">'+d.cost+' 分</span></div><div class="sub">'+d.desc+'</div></div></div>'+stats(d)+'<p class="sub">'+classes[d.classId].name+' · '+classes[d.classId].desc+'。基础 '+d.base+' 分，定制 +'+(d.cost-d.base)+' 分。</p>'
 more+=base.slots.map(({label,options},r)=>'<section class="slot"><div class="spread"><b class="gold">'+label+'</b></div><div class="tiles">'+options.map((o,j)=>'<button class="tile '+(pick.opts[r]===j?'on':'')+'" data-a="opt:'+r+':'+j+'"><b>'+o.name+'</b><span>'+(o.cost?'+'+o.cost+' 分':'基础')+'</span></button>').join('')+'</div><div class="sub">'+options[pick.opts[r]].desc+'</div></section>').join('')
 let foot=(index>=0?btn('撤下','remove','btn','',work.length===1):btn('返回','back'))+btn(future>limit?'超出 '+(future-limit)+' 分':(index<0?'加入':'确定')+' · '+d.cost+' 分','confirm','primary','',future>limit)
 dialog(index>=0?'定制兵将':'新兵入阵',more,foot,budget(future),true,true,scroll)
}
function deploy(){
 mode='deploy'
 const find=j=>work.find(p=>p.pos===j)
 const line=arr=>'<div>'+arr.map(j=>{let p=find(j);return '<button data-a="slot:'+j+'" class="'+(!p?'empty':swap===j?'selected':'')+'">'+(p?tileIcon(p,side,44)+unit(p).name:'空位')+'</button>'}).join('')+'</div>'
 dialog('调整站位','<div class="sub">从本方视角布阵，最上行为前排。先点一队，再点另一队交换，或移入空位。</div><div class="formation">'+line([0,1,2,3])+line([4,5,6])+line([7,8])+'</div><p class="cold">'+(swap>=0?'已选择'+unit(find(swap)).name+'，请点目标位置。':'点选需要移动的兵将。')+'</p>',btn('完成站位','back','primary'),budget(total(work)),false,true)
}

function save(){
 if(total(work)>limit||!work.length)return
 formations[side]=copy(work);reset();dismiss();toast(F[work[0].f].name+'已上阵')
}
function inspect(i){
 stop();mode='inspect';selected=i
 const d=army[i],n=match.frames[Math.floor(pos)].units[i],f=F[d.f]
 const card='<div class="row">'+tileIcon(d,+(i>=split),68)+'<div class="grow"><div class="itemtitle">'+d.name+' · '+d.role+'</div><div class="sub">'+f.name+' · '+d.cost+' 分</div><div class="cold">'+(n.hp?'生命 '+n.hp+' / '+d.hp+(n.shield?'　护盾 '+n.shield:''):'已溃败')+'</div></div></div>'+stats(d)+'<h3>'+d.skill.name+'</h3><p>'+d.skill.desc+'。</p><p class="sub">'+classes[d.classId].name+' · '+classes[d.classId].desc+'。'+priorities[d.priority]+'。</p>'+status(f)+'<div class="tiles">'+unit(d).slots.map(({label,options},j)=>'<div class="tile"><span>'+label+'</span>'+options[d.opts[j]].name+'</div>').join('')+'</div>'
 dialog('临阵查验',card,btn('返回战场','close','primary'))
}
function check(n){
 stop()
 let html=army.map((a,i)=>{
   if((i>=split)!==!!n)return ''
   let u=match.frames[Math.floor(pos)].units[i]
   return '<button class="entry" data-a="detail:'+i+'">'+tileIcon(a,n)+'<span class="grow"><strong>'+tag(a.i)+a.name+'</strong><small>'+a.role+' · '+a.skill.name+'</small></span><b class="'+(u.hp?'cold':'hot')+'">'+(u.hp?u.hp+' 生命':'已溃败')+'</b>'+svg('right',16)+'</button>'
 }).join('')
 dialog(F[formations[n][0].f].name,status(F[formations[n][0].f])+html,btn('返回战场','close','primary'))
}
function report(){
 stop();mode='report'
 let log='',k=Math.floor(pos),counts=army.map(()=>({d:0,h:0,kills:0})),lastFrame=match.frames[k],ended=phase==='end'
 for(let t=k;t>0;t--){
  for(let e of match.frames[t].events){
    let c=counts[e.from]
    if(e.type==='death')c.kills++
    else if(e.type==='heal')c.h+=e.amount
    else if(e.type!=='buff')c.d+=e.amount
    if(e.text||e.label==='克制'){
     let msg=e.text||(army[e.from].name+'克制'+army[e.to].name+' · '+e.amount)
     log+='<button class="entry" style="min-height:43px;font-size:14px" data-a="jump:'+t+'"><small>'+clock(t*.4)+'</small><span class="grow '+(e.from<split?'cold':'hot')+'">'+msg+'</span>'+svg('play',15)+'</button>'
    }
  }
 }
 const totalHp=[lastFrame.units.slice(0,split),lastFrame.units.slice(split)].map(a=>sum(a,'hp'))
 let stat=[0,1].map(side=>{
   let f=F[formations[side][0].f]
   return '<h3 class="'+(side?'hot':'cold')+'">'+f.name+' · 余 '+totalHp[side]+' 生命</h3>'+army.map((d,i)=>{if((i>=split)!==!!side)return ''
   const c=counts[i];return '<div class="spread" style="padding:5px 0;font-size:14px"><b>'+d.name+'</b><span>伤 '+c.d+'　治 '+c.h+'　击溃 '+c.kills+'</span></div>'}).join('')
 }).join('')
 let msg=ended?(last===125&&totalHp.every(v=>v)?'50 秒已到，比较双方剩余总生命。':'本场演武已结束。'):'仅列出当前时刻之前的记录。'
 dialog(ended?winner():'即时战报','<div class="sub">'+msg+'</div>'+stat+'<h3>战斗记录</h3><div class="sub">点记录可跳转到对应时刻。</div>'+(log||'<p>两军尚未接战。</p>'),btn('回到战场','close')+btn('回传战帖','post','primary','post'),'<b>'+clock(k*.4)+'</b>',true)
}
function rules(){
 mode='rules'
 dialog('天龙关演武','<h3>一纸战帖，六派争锋</h3><p>天龙关一夜断令，六将各凭所学守住城池。战后各立一派，相约用同样的军资再演当年一战。战鼓响后，诸军自行应敌。</p><h3>限分编队</h3><p>双方各有 3000 分，可用 1 至 9 队。每派 1 位主将、3 位副将均可选，每人限一次。6 种兵可以重复招募。主将留营也能沿用本派天赋。</p><p>点上方任一阵徽可换派、调站位、招募。点棋子定制转职或专精、主武、披挂、心法、招式和战术。原配计入基础分。</p><h3>看一场仗</h3><p>下方青军是我方，上方朱军是敌方。开战后血条显示剩余生命，占满 50 秒则以全军剩余生命之和分胜负，相同为平。点兵将或战报会暂停，可拖动回放，战斗结果不变。</p><h3>兵种相克</h3><p>'+Object.values(classes).map(d=>d.name+'　'+d.desc).join('<br>')+'</p><h3>好友约战</h3><p>双方使用同一版网页。通过「战帖」复制单方阵容码，用聊天发给朋友。朋友载入为敌方，配好自己的队伍，开战后用双阵码回传。战帖公开阵容，不设盲选或服务器排名。</p><p class="sub">试演版 0.1 · 阵容仅保存在此浏览器。分数、技能和六派天赋仍在试调。</p>',btn('回到战场','close','primary'))
}
// Share just version, faction, position, recruit and six option indices.
// A decoder revalidates all choices and recalculates both point totals locally.
function encode(arr){
 return 'TL1-'+arr.map(a=>a[0].f+a.map(p=>p.i+''+p.pos+parseInt(p.opts.join(''),3).toString(36).padStart(2,'0')).join('')).join('-')
}
function decode(src){
 if(typeof src!=='string'||src.length>240)throw Error()
 const str=src.replace(/\s/g,'')
 if(!/^TL1-[0-5](?:[0-9][0-8][0-9a-z]{2}){1,9}(?:-[0-5](?:[0-9][0-8][0-9a-z]{2}){1,9})?$/i.test(str))throw Error()
 return str.split('-').slice(1).map(a=>{
   const list=[],f=+a[0]
   for(let j=1;j<a.length;j+=4){
     const i=+a[j],pos=+a[j+1],v=parseInt(a.slice(j+2,j+4),36)
     if(v>728||list.some(p=>p.pos===pos||i<4&&p.i===i))throw Error()
     list.push({f,i,pos,opts:[...v.toString(3).padStart(6,'0')].map(Number)})
   }
   if(total(list)>limit)throw Error()
   return list
 })
}
function post(both=phase!=='ready'){
 mode='post'
 dialog('好友战帖','<div class="sub">双方都要有这版网页。复制战帖发给朋友，无需同时在线。</div><div class="row" style="margin-top:14px">'+btn('我的阵容','single','smallbtn grow '+(!both?'on':''))+btn('双方对局','pair','smallbtn grow '+(both?'on':''))+'</div><textarea id="share" aria-label="生成的战帖" class="post" readonly>'+encode(both?formations:[formations[0]])+'</textarea><div class="row"><span class="grow sub">'+(both?'包含双方阵容、站位和配置。':'朋友载入后，你将成为对手。')+'</span>'+btn('复制战帖','copy','smallbtn')+'</div><hr class="break"><h3>接下朋友的战帖</h3><textarea id="inbox" class="post" placeholder="粘贴以 TL1- 开头的战帖码" maxlength="240" aria-label="朋友的战帖"></textarea><p class="sub">单方码会替换敌军，双方码会替换两军并开始回放。阵容公开，载入前可先复制自己的战帖。</p><div class="row">'+btn('下载离线网页','download','smallbtn')+'<small class="grow">包含游戏和美术素材，可离线打开。</small></div>',btn('返回','close')+btn('载入战帖','load','primary','post'))
}
async function copyPost(){
 const field=$('#share')
 field.focus();field.select();field.setSelectionRange(0,field.value.length)
 try{await navigator.clipboard.writeText(field.value);toast('战帖已复制')}catch{try{if(document.execCommand('copy'))return toast('战帖已复制')}catch{}toast('请长按选中的战帖复制')}
}
function download(){
 // Use the shipped file rather than serialising any player state.
 const a=document.createElement('a');a.href=location.href.split('#')[0];a.download='天龙六道争锋-竖屏试演.html';document.body.append(a);a.click();a.remove()
}
function act(raw){
 if(!raw)return
 const [cmd,A,B]=raw.split(':'),n=Number(A),m=Number(B)
 if(mode==='squad'&&['add','deploy','edit','school'].includes(cmd))sc=pc.scrollTop
 switch(cmd){
  case 'close':dismiss();break
  case 'back':if(mode==='custom'&&index<0)add();else squad();break
  case 'team':begin(n);break
  case 'check':check(n);break
  case 'school':school();break
  case 'choose':work=stacks[n]??=preset(n);sc=0;squad();break
  case 'resetarmy':work=preset(work[0].f);stacks[work[0].f]=work;sc=0;squad();break
  case 'add':add();break
  case 'deploy':deploy();break
  case 'slot':{
    const p=work.find(p=>p.pos===n),s=work.find(p=>p.pos===swap)
    if(!s&&!p)break
    if(!s)swap=n
    else{if(p)p.pos=swap;s.pos=n;swap=-1}
    deploy();break
  }
  case 'edit':edit(n);break
  case 'recruit':recruit(n);break
  case 'opt':pick.opts[n]=m;custom(pc.scrollTop);break
  case 'confirm':{
    if(index<0)work.push(pick);else work[index]=pick
    squad();toast('已加入编队，保存后上阵');break
  }
  case 'remove':if(work.length>1)work.splice(index,1);squad();break
  case 'save':save();break
  case 'fight':pos=0;phase='battle';playing=true;then=performance.now();controls();tick();tone(156,.65,.15,40);break
  case 'pause':playing=!playing;then=performance.now();controls();tick();break
  case 'speed':speed=({1:2,2:4,4:.5,.5:1})[speed];controls();tick();break
  case 'home':reset(false);break
  case 'detail':inspect(n);break
  case 'jump':dismiss();jump(n);break
  case 'report':report();break
  case 'post':post();break
  case 'single':post(false);break
  case 'pair':post(true);break
  case 'copy':copyPost();break
  case 'download':download();break
  case 'load':{
    let inputs
    try{inputs=decode($('#inbox').value)}catch{toast('战帖无效，请核对版本、分数和完整性');break}
    dismiss();formations=inputs.length===2?inputs:[formations[0],inputs[0]]
    reset()
    if(inputs.length===2)act('fight');else toast('已载入对手阵容')
    break
  }
 }
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a)})
try{const a=decode(localStorage.getItem('tl6q.v1'));if(a.length===2)formations=a}catch{}
reset(false);requestAnimationFrame(animate)
})();
