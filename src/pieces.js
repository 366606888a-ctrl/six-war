/* Small, painted military miniatures. Coordinates are in local 100 x 100 units. */
(() => {
  const ink='#141821', bronze='#955427', gold='#E6AA42', light='#FFF0A5',
    pearl='#FFF5D9', iron='#34404C', black='#211B22', silver='#DAEBED';
  const colors=[
    {dark:'#092D40', deep:'#00536A', main:'#008E99', mid:'#0CC6BF', bright:'#87FFF0',
      shine:'#D9FFF2', armor:'#789AA6', steel:'#CFE2DC', cloth:'#1F686F'},
    {dark:'#41192A', deep:'#872232', main:'#CC3534', mid:'#FF6339', bright:'#FFBD64',
      shine:'#FFF0AB', armor:'#444153', steel:'#948B86', cloth:'#862629'}
  ];
  const curves = new Map();
  function curve(d) {
    let r=curves.get(d);
    if (!r) { r=new Path2D(d); if (curves.size<290) curves.set(d,r); }
    return r;
  }
  globalThis.drawPiece=function drawPiece(c,kind,side,rank,pose=0,face=1){
    const p=colors[side?1:0], lead=rank===2, officer=rank>0;
    const q=Math.max(0,Math.min(1,pose)), arc=Math.PI*2;
    function at(x,y,s,rot,fn) {
      c.save(); c.translate(x,y); if(rot)c.rotate(rot); if(s!==1)c.scale(s,s); fn(); c.restore();
    }
    function fill(shape,f,stroke,w){
      if (f) {c.fillStyle=f; c.fill(shape)}
      if (stroke && w) { c.strokeStyle=stroke; c.lineWidth=w; c.stroke(shape) }
    }
    function path(d,f,stroke=ink,w=2){fill(curve(d),f,stroke,w)}
    function patch(d,f){fill(curve(d),f)}
    function line(d,s,w=1.6){fill(curve(d),null,s,w)}
    function oval(x,y,a,b,f,s,w=1.8){const e=new Path2D();e.ellipse(x,y,a,b,0,0,arc);fill(e,f,s,w)}
    function grad(x,y,u,v,...list){
      const g=c.createLinearGradient(x,y,u,v);
      list.forEach((t,i)=>g.addColorStop(i/(list.length-1),t));return g
    }
    function jewel(x,y,r,t=p.mid){
      oval(x,y,r,r,bronze,ink,1.3); oval(x,y-0.4,r*.83,r*.83,t,light,.9); oval(x-.6,y-1,r*.25,r*.25,pearl);
    }
    c.save(); c.lineCap='round'; c.lineJoin='round';
    c.scale(face<0?-1:1,1);
    const metal=grad(-15,-24,10,-10,iron,p.armor,p.steel,p.armor,iron);
    const silk=grad(-16,-8,6,22,p.bright,p.mid,p.main,p.deep);
    const gilt=grad(-14,-19,9,13,bronze,gold,light,gold,bronze);
    const cape=grad(-30,10,-7,21,p.main,p.mid,p.main,p.deep);
    const rim=officer?gold:p.mid;
    // Low carved base, dark foot, enamel inlay.
    oval(0,39.6,43,8.2,'#060C1390'); oval(0,39,39,7.6,'#050F1BB0');
    oval(0,36,39,9,p.dark,ink,2.4);
    path('M-39 32Q-38 43 0 43Q38 43 39 32L39 36C39 48 -39 48 -39 36Z',p.main,ink,1.7);
    line('M-33 39Q-20 46 2 45Q24 45 34 39',lead?light:p.bright,1.4);
    oval(0,32.2,39,9,grad(-32,31,36,35,p.main,p.dark,p.dark,p.deep),ink);
    oval(0,32,37.7,7.9,null,rim,1.55);
    oval(0,31,29,5,'#0A0918B2');
    if(officer){
      path(lead?'M-13 41L-6 40L0 38L6 40L13 41L0 47Z':'M-7 42L0 39L7 42L0 46Z',gold,bronze,1.1);
      patch('M-4 42L0 40L4 42L0 45Z',p.main)
    }
    if(lead){
      const halo=c.createRadialGradient(-2,-11,8,-2,-11,36);
      halo.addColorStop(0,'#FFEFAECD');halo.addColorStop(.72,'#F9BC3855');halo.addColorStop(1,'#FFE87D00');
      oval(-2,-11,36,36,halo);
      oval(-2,-11,30,30,null,'#773915',4.5);
      oval(-2,-11,30,30,null,'#FFDC72',3);
      oval(-2,-11,25,25,null,'#FFEF9E',1.2);
      for(let i=0;i<8;i++)at(-2,-11,1,i*Math.PI/4,()=>{
        path('M0 -37L4 -30L0 -25L-4 -30Z',light,bronze,1.3)
        patch('M0 -34L2 -31L0 -29L-2 -31Z',gold)
      });
    }

    function plume(captain,commander){
      if(commander){
        path('M-1 -25Q-10 -47 -34 -44Q-24 -41 -22 -36Q-31 -40 -39 -35Q-20 -36 -17 -28L-22 -33Q-19 -25 -6 -24Z',silk,ink,2.3)
        line('M-3 -26Q-13 -40 -28 -42',light,1.5)
      }
      path('M3 -22Q4 -37 -11 -41Q-6 -37 -8 -34Q-18 -38 -27 -30Q-13 -32 -10 -24L-14 -28Q-10 -21 -4 -20Z',silk,ink,2.3)
      patch('M0 -26Q-2 -35 -7 -37L-6 -33L-17 -33Q-6 -32 -5 -24',p.bright);
      path('M-8 -24L-7 -32L0 -34L4 -26Z',captain?gold:bronze,ink,1.5);
      line('M-6 -30L0 -31',light,1.7)
    }
    function head(captain,commander,scholar,priest){
      if(!scholar)plume(captain,commander);
      else {
        oval(-9,-29,8,7,black,ink,2.8); line('M-15 -27L-2 -30',gold,3.5)
        path('M-3 -27Q-18 -30 -19 -15Q-18 -8 -24 1L-7 0L7 -14Z',black);
        if(commander) plume(true,true)
      }
      path('M-15 -14Q-18 -2 -8 2L0 5L9 4Q16 0 15 -11L7 -21Z',grad(1,-14,0,5,'#B76544','#FFE1A0','#D58354'),ink,2.4);
      patch('M0 -10L8 -10L4 -7L1 -7ZM10 -9L15 -11L14 -8L11 -6Z','#74361F')
      line('M-2 -10L6 -7M10 -7L14 -10',black,2.45);
      oval(4,-6.5,1.7,2.5,ink);oval(12.1,-6.7,1.25,2.3,ink);
      if(!scholar){
        path('M-17 -13C-17 -32 10 -34 15 -18L18 -13L10 -11L-6 -9L-14 -5Z',metal,ink,2.8);
        patch('M-13 -17L-9 -23L-2 -25L-7 -15Z',silver);
        path('M-18 -13Q1 -20 17 -15L18 -12Q7 -14 -16 -8Z',captain?gilt:gold,ink,1.6);
        path('M-16 -11L-7 -13L-4 -2L-10 4L-19 0Z',captain?gilt:metal,ink,2.1)
        line('M-16 -6L-9 -9M-16 -2L-8 -5',captain?bronze:p.steel,1.55);
        path('M-1 -24L6 -21L13 -26L10 -15L6 -11L2 -16Z',gilt,bronze,1.1);
        jewel(6,-17,3.2);
        if(captain){
          path('M-6 -18L-15 -22L-21 -30L-19 -17L-9 -11Z',gilt,ink,1.9);
          patch('M-8 -16L-17 -21L-15 -18Z',light)
        }
      }else{
        path('M-12 2Q-21 -10 -16 -20C-10 -31 12 -29 15 -21Q20 -15 15 -10L9 -18L4 -14L-7 -12L-4 -1Z',black,ink,2.5);
        patch('M-15 -15Q-13 -28 1 -24L-9 -19L-6 -19Z','#586375');
        path('M-19 -22L-6 -19L10 -26L7 -19L14 -20L3 -14L-14 -14Z',priest?pearl:gilt,bronze,1.7);jewel(-4,-18,4);
        line('M-12 -12L-13 -5',gold,1.5);oval(-13,-5,2,2,p.bright)
      }
      if(!scholar) {
        path('M-6 -3L5 -1L14 -4Q15 5 6 6L-8 5Z',p.deep,ink,1.9);
        line('M-4 -2L6 0L12 -2',p.mid,1.75)
      }else{line('M6 0L10 -0.5',black,1.6)}
    }

    function human(captain,commander,rear=false,mounted=false){
      const scholar=kind==='heal'||kind==='mage', priest=kind==='heal';
      const mail=captain?gilt:metal;
      // Dyed cape and the split skirt.
      path('M-1 1C-13 3 -15 12 -35 9L-28 14L-37 19L-26 21L-31 27Q-14 29 -4 20Z',cape,ink,2.6)
      line('M-33 18Q-21 15 -10 10M-27 24L-9 17',p.bright,1.55)
      if(!mounted){
        path('M-13 21L10 21L14 28L20 31Q20 36 6 34L1 27L-6 34L-20 33L-18 29L-15 28Z',iron,ink,2.7)
        line('M-18 31L-11 32M10 31L17 32',gold,1.7)
      }
      path('M-10 3L8 1L13 12L19 24Q1 31 -20 25L-13 14Z',priest?pearl:silk,ink,2.3)
      path('M-8 3L7 3L10 11L8 17L-9 17L-10 10Z',scholar?(priest?pearl:p.main):mail,ink,1.7)
      path('M-10 5L6 17L12 4L9 4L5 10L-2 4Z',captain?gold:p.dark,ink,1.3);
      path('M-11 14L11 14L12 18L-12 19Z',iron,ink,1.7);jewel(2,16,3.7,gold)
      path('M-3 19L6 18L9 26L3 31L-6 27Z',p.deep,gold,1.5)
      line('M-15 21L-9 20M-17 25L-11 24M11 20L14 20M12 23L16 23',light,1.6);
      // Shoulder flanges and a gauntlet.
      path('M6 5Q14 -2 19 7L22 12L12 15Z',mail,ink,2.2);
      path('M-8 5L-15 3L-22 12L-18 20L-10 18Z',iron,ink,2.2)
      path('M-6 7Q-14 -5 -19 3L-25 2L-23 10L-13 14Z',mail,ink,2.5);
      line('M-21 8L-15 10L-10 7',captain?light:gold,1.8)
      if(captain)patch('M-14 4L-23 1L-25 -6L-19 -1L-13 1Z',light);
      path('M0 0L-13 0L-23 -5L-31 -3L-24 0L-31 4L-13 4L0 9L10 6L10 1Z',silk,ink,1.65)
      head(captain,commander,scholar,priest);
      if(!mounted && !rear && kind==='bow'){
        // Arrow and bent bow, pulled in the opposite direction to the launch.
        at(21,5,1,-.15,()=>{
          line('M-6 -27L-13 0L-6 27',pearl,1.6)
          line('M-6 -27C-8 -19 11 -22 8 0C12 18 -8 20 -6 27',ink,7)
          line('M-6 -27C-8 -19 11 -22 8 0C12 18 -8 20 -6 27',gold,3.9)
          line('M-3 -23Q6 -19 7 -12M6 13L-3 22',light,1.8)
          at(q*5,0,1,0,()=>{
            line('M-18 0L13 0',ink,4); line('M-18 0L13 0',light,2);
            path('M9 -4L20 0L9 5Z',pearl,bronze,1.4)
          })
        })
        oval(5,9,4,4,p.deep,ink);
        return
      }
      if(!mounted && kind==='shield'){
        at(10+5*q,13,1,0,()=>{
          path('M-17 -11L-8 -14L0 -19L7 -15L17 -15L16 6L9 15L1 22L-12 15L-17 6Z',gilt,ink,2.65)
          path('M-13 -9L0 -14L13 -12L12 5L2 16L-10 10Z',p.main,bronze,1.5);
          patch('M0 -13L12 -11L11 5L3 15Z',p.dark)
          path('M-12 -7L-4 -4L1 -11L5 -5L12 -8L7 3L2 12L-5 4Z',gilt,ink,1.7);jewel(1,0,4)
          oval(-12,-9,1.6,1.6,light);oval(12,-10,1.6,1.6,light)
        });return
      }
      const tilt=rear?-.12:(scholar ? .035+.17*q : kind==='spear' ? .10+.39*q : .31+.49*q);
      at(19,10,1,tilt,()=>{
        if(scholar){
          line('M0 -30L0 17',ink,6.5);line('M0 -30L0 17',gold,3.5)
          if(priest){
            path('M-1 -17Q-12 -22 -12 -31L-6 -29L0 -44L7 -30L12 -33Q10 -21 -1 -17Z',pearl,bronze,2)
            path('M0 -20L-7 -36L0 -31L7 -36Z',p.mid,gold,1.3);
            line('M-4 -19L4 -19',gold,3.2)
          }else{
            path('M-11 -41Q-12 -26 1 -25Q11 -26 11 -41Q18 -27 3 -20L0 -13L-5 -22Q-17 -25 -11 -41Z',gilt,ink,2);
            jewel(0,-35,7+q*1.2)
            patch('M1 -45L3 -37L10 -35L3 -33L0 -26L-2 -33L-10 -35L-3 -37Z',p.shine)
          }
        }else if(kind==='spear'||mounted){
          line('M0 20L0 -34',ink,6.5); line('M0 20L0 -34',bronze,3.7);line('M0 19L0 -33',gold,1.45)
          path('M-1 -27Q1 -21 -9 -14L-4 -16L-3 -9L3 -20L7 -16L3 -27Z',p.mid,ink,1.4);
          path('M0 -55L-7 -32L0 -26L7 -32Z',silver,ink,2);
          patch('M0 -53L1 -28L6 -32Z','#53778A')
          line('M-4 -27L4 -27',gold,3.8)
        }else{
          path('M-2 12L-2 -3L2 -3L2 12Z',gold,ink,1.6);
          path('M-5 -5Q-8 -23 1 -44Q1 -37 5 -34L7 -15L5 -5Z',silver,ink,2.4);
          patch('M-3 -5Q-6 -25 1 -41L0 -19L2 -6Z','#709AAD')
          line('M4 -9L4 -24L2 -32',pearl,1.6);
          path('M-9 -10L-5 -7L5 -7L10 -11L8 -2L-8 -2Z',gilt,ink,1.65)
        }
        oval(0,2,4.6,4.2,captain?gold:iron,ink);line('M-2 0L2 0',captain?light:p.steel,1.55);
      })
    }

    function mounted(beast){
      const hide=beast?grad(0,-1,2,32,p.mid,p.main,p.deep):grad(0,0,2,30,'#EFA654','#A04C26','#471F20');
      path('M-19 14Q-23 17 -24 31L-12 32L-16 28L-8 18L6 19L17 32L28 32L24 27L16 22L16 9Z',beast?p.deep:bronze,ink,2.8)
      path('M-21 7Q-29 -5 -43 4L-38 6L-46 15L-36 11L-41 20Q-27 19 -26 12Z',beast?silk:iron,ink,2.4)
      line('M-27 9L-36 9L-41 13',beast?p.bright:'#9A7464',2);
      path('M-25 16C-34 0 -15 2 -5 5L13 0L25 -9L29 2L20 17L5 21L-16 22L-22 27L-23 34L-35 34L-32 29L-30 27Z',hide,ink,2.7)
      path('M-33 29L-24 29L-22 35L-35 35Z',iron,ink,2);
      at(8,16,1,-.6*q,()=>{
        path('M-5 0L8 9L5 16L16 16L15 8L8 -2Z',hide,ink,2.3);
        path('M6 11L14 11L17 17L5 17Z',iron,ink,2);
      });
      path('M-27 5L-5 2L12 7L9 21L-2 25L-21 17L-34 18Z',silk,ink,2);
      line('M-31 15L-21 14L-3 21L8 17',gold,2.4)
      if(!beast||officer){
        at(-9,-12,officer ? .75 : .69,.045+q*.035,()=>human(officer,lead,false,true));
        path('M-14 6L0 10L-5 17L-1 19L-3 23L-14 20Z',iron,ink,1.7)
        line('M-11 17L-4 19',gold,2);
      }
      if(beast) {
        at(0,officer?8:0,officer ? .95 : 1,0,()=>{
          path('M16 3L5 22L2 16L-12 20L-11 12L-28 12L-23 5L-32 1L-17 -9L-24 -15L-3 -17L-10 -27L10 -22L11 -34L21 -21L21 -5Z',silk,ink,2.5);
          line('M-22 2L-5 -5L-13 -11L2 -13M-13 11L0 8L-4 15L10 9',p.bright,2.6);
          at(0,-q*4,1,.17*q,()=>{
            path('M7 -12L-11 -11L1 -6L-5 -2L7 0L15 14Q22 22 38 12L22 6L37 5L44 -7L34 -10L33 -16L18 -20Z',p.main,ink,2.6)
            path('M21 -1L38 0L33 7L43 11L24 15Z','#5C2031',ink,1.9)
            path('M8 -13L-8 -23L-15 -35L2 -24L17 -19L14 -25L9 -35L22 -25L25 -17L37 -18L31 -11L14 -7Z',gilt,ink,2)
            path('M12 -10L29 -8L26 -4L19 -4Z',light,ink,2.2);
            oval(24,-6,1.5,2,black)
            path('M25 0L30 1L28 9Z M35 1L39 -2L35 6Z',pearl,bronze,1);
            patch('M35 -5L41 -6L39 -3Z',ink);
            jewel(11,4,6.5)
          })
        })
      } else {
        at(1,-2*q,1,.18*q,()=>{
          path('M22 11L10 9L2 12L5 3L-1 2L9 -5L4 -7L19 -15L21 -26L28 -18L32 -24L34 -10Z',iron,ink,2);
          path('M20 -18L34 -16L38 -6L45 0L42 8L33 10L25 4L22 15L8 20L4 10L13 3Z',hide,ink,2.7)
          path('M19 -20L30 -17L38 -10L38 -3L28 -8L25 2L16 6L12 -1L3 -1L13 -7L8 -8Z',silk,ink,2.2)
          line('M34 -5L24 -10L18 -2L12 -2M26 4L35 -9',gold,2);
          path('M27 -7L34 -6L33 -3Z',light,ink,1.6)
          line('M40 1L42 2',black,2.5);
          path('M33 0L39 -4L45 0L42 8L36 9L29 5Z',iron,ink,1.8)
          line('M33 6L40 7L42 4',gold,1.6);
          line('M35 3Q15 18 -1 -4',bronze,3.8);line('M34 4Q16 17 -2 -4',light,1.3);
          jewel(23,5,4.5)
        })
      }
    }
    function siege(){
      path('M-26 -8L-28 -39L-39 -34L-46 -35L-42 -29L-46 -21L-36 -22L-26 -27Z',silk,ink,2);
      line('M-28 -39L-24 0',gold,3.5)
      if(officer)at(-8,-15,.67,0,()=>human(true,lead,false,true));
      else{
        path('M-27 -10L-22 -21L-5 -25L14 -17L16 0Z',p.main,ink,2.8);
        line('M-22 -19L-6 -22L10 -16',p.bright,2.4);
        path('M-11 -16L-10 -27L-15 -33L-4 -39L5 -35L1 -29L3 -19Z',iron,ink,2)
        line('M-12 -33L-4 -36L3 -34',gold,3);
      }
      at(-7*q,3*q,1,0,()=>{
        path('M-5 -10L34 -26L44 -5L6 12Z',grad(20,-23,28,-2,ink,p.steel,iron,ink),ink,2.8)
        path('M15 -20L20 -22L30 1L24 4Z',gold,ink,1.7);
        path('M24 -25L34 -29L46 -3L36 1Z',gold,ink,2.3);
        at(39,-16,1,-.43,()=>{oval(0,0,6.6,14,light,ink,2.2);oval(.4,0,4,11,q>.5?'#FFB74D':ink)})
      })
      path('M-34 16L-33 -7L-16 -19L5 -17L26 0L35 20L25 23L-26 24Z',silk,ink,2.6);
      path('M-34 -4L-19 -17L0 -11L10 5L4 15L-33 14Z',iron,ink,2);
      line('M-34 -5L-20 -15L0 -9L8 6',gold,2.7)
      path('M6 -12L21 0L28 -8L29 6L41 13L33 19L16 18Z',gilt,ink,2);
      function wheel(){
        oval(0,0,16,16,iron,ink,2.2);oval(0,0,13,13,black,gold,2);
        for(let i=0;i<8;i++)at(0,0,1,i*Math.PI/4,()=>line('M0 -2L0 -11',p.armor,3));
        jewel(0,0,7)
      }
      at(17,22,.78,0,wheel);at(-17,17,1,0,wheel)
    }
    if(kind==='horse'||kind==='beast') mounted(kind==='beast');
    else if(kind==='engine') siege();
    else if(officer) at(-3,0,1,0,()=>human(true,lead));
    else{
      at(-17,-10,.56,0,()=>human(false,false,true));
      at(18,-11,.56,0,()=>human(false,false,true));
      at(-3,7,.85,0,()=>human(false,false));
    }
    c.restore();
  };
})();
