/* 7 × 11 战场。一次推演生成完整回放，渲染层只需按时间取帧。 */
(() => {
  'use strict';
  const W = 7, H = 11, LAST = W * H - 1, STEP = 0.4, LIMIT = 125;
  const START = [[0,8],[2,8],[4,8],[6,8],[1,9],[3,9],[5,9],[2,10],[4,10]];
  const COUNTER = {
    cavalry: ['infantry','ranged'], infantry: ['spear'], spear: ['cavalry','guard'],
    guard: ['infantry','assassin'], ranged: ['spear','support'], assassin: ['ranged','support']
  };
  const NEIGHBORS = Array.from({length: LAST + 1}, (_, p) => {
    const cells = [];
    for (const dy of [-1,0,1]) for (const dx of [0,-1,1]) {
      const x = p % W + dx, y = Math.floor(p / W) + dy;
      if ((dx || dy) && x >= 0 && x < W && y >= 0 && y < H) cells.push(y*W+x);
    }
    return cells;
  });
  const distance = (a,b) => Math.hypot(a % W - b % W, Math.floor(a/W) - Math.floor(b/W));
  const inRange = (a,b,r) => distance(a,b) <= r + 0.42;
  const alive = u => u.hp > 0;
  const effect = u => u.skill?.id || u.skill;
  const cap = (x,a,b) => Math.max(a, Math.min(b,x));
  const oriented = (side,p) => side ? LAST - p : p;

  function prepare(army, side, offset) {
    const used = new Set();
    return army.map((pick,n) => {
      let pos = Number(pick.pos);
      if (!START[pos] || used.has(pos)) pos = START.findIndex((_,i) => !used.has(i));
      if (pos < 0) throw new RangeError('每方最多可上场九队');
      used.add(pos);
      const [x,y] = START[pos];
      const hp = Math.max(1, Math.round(pick.hp || 900));
      return {
        ...pick, id:offset+n, slot:pos, side, cell:oriented(side, y*W+x),
        hp, maxHp:hp, atk:pick.atk || 90, def:cap(pick.def || 0,0,90),
        reach:pick.range || 1, speed:pick.speed || 100, haste:pick.haste || 100,
        power:(pick.skillPower ?? pick.power ?? 100)/100,
        priority:pick.priority || pick.target || 'near',
        shield:pick.f===3 ? Math.round(hp*0.1) : 0, firstHit:true, firstHurt:true,
        cooldown:0, skillAt:9 + (pos*7 + (pick.i || 0))%7, move:0, travel:0, dots:[],
        dodgeUntil:0, stunUntil:0, buffUntil:0, slowUntil:0, bonus:0, dodge:0, slow:0
      };
    });
  }

  // The same local ordering on both sides makes a rematch invariant to swapping the two armies.
  function signature(team) {
    return JSON.stringify(team.map(u=>[u.slot,u.f,u.i,u.hp,u.atk,u.def,u.reach,u.speed,
      u.haste,u.power,u.priority,u.classId,effect(u)]).sort((a,b)=>a[0]-b[0]));
  }
  function rank(u, a, b) {
    const d = v => distance(u.cell,v.cell);
    let score = 0;
    if (u.priority === 'weak') score = a.hp/a.maxHp - b.hp/b.maxHp;
    if (u.priority === 'strong') score = b.atk - a.atk;
    if (u.priority === 'back') score = Number(b.reach>=3) - Number(a.reach>=3);
    return score || d(a)-d(b) || a.slot-b.slot;
  }
  // Find a reachable firing cell. Occupied cells cannot be crossed or shared.
  function nextCell(u, targets, occupied, symmetric) {
    const first = new Int16Array(LAST+1).fill(-1);
    const queue = [u.cell];
    first[u.cell] = u.cell;
    for (let k=0;k<queue.length;k++) {
      const p = queue[k];
      for (const candidate of NEIGHBORS[oriented(u.side,p)]) {
        const c = oriented(u.side,candidate);
        if (occupied.has(c) || first[c]>=0 || (symmetric && c===LAST/2)) continue;
        first[c] = p===u.cell ? c : first[p];
        queue.push(c);
      }
    }
    for (const v of targets) {
      const goal = queue.find(cell => inRange(cell,v.cell,u.reach));
      if (goal !== undefined) return first[goal];
    }
    return -1;
  }

  globalThis.simulate = function simulate(armyA,armyB) {
    const teams = [prepare(armyA,0,0), prepare(armyB,1,armyA.length)];
    const units = teams.flat(), frames = [];
    const a = signature(teams[0]), b = signature(teams[1]), symmetric = a===b;
    const ordered = units.slice().sort((u,v)=>u.slot-v.slot || (a>b ? v.side-u.side : u.side-v.side));
    let tick = 0, events = [], casualties = [0,0];
    // A mirror match can leave two identical companies reaching for the central tile
    // on the same beat forever. Let them clash over that tile without stacking them.
    const canHit = (u,v) => inRange(u.cell,v.cell,u.reach) ||
      (symmetric && u.cell+v.cell===LAST && inRange(u.cell,LAST/2,1));
    const emit = (type,u,v,amount=0,text='',label='') =>
      events.push({type,from:u.id,to:v.id,amount,text,label});
    const friends = u => teams[u.side].filter(alive);
    const enemies = u => teams[1-u.side].filter(alive).sort((a,b)=>rank(u,a,b));
    function capture() {
      frames.push({ units:units.map(u=>{
        const state = [];
        if (alive(u)) {
          if (u.stunUntil>tick) state.push('眩晕');
          if (u.slowUntil>tick) state.push('减速');
          if (u.buffUntil>tick) state.push('鼓舞');
          if (u.dodgeUntil>tick) state.push('闪避');
          for (const dot of u.dots) if (!state.includes(dot.label)) state.push(dot.label);
        }
        return {id:u.id,x:u.cell%W,y:Math.floor(u.cell/W),hp:u.hp,shield:u.shield,state};
      }), events });
      events = [];
    }
    function heal(u,v,amount,label,report) {
      const value = Math.min(v.maxHp-v.hp, Math.round(amount));
      if (value<=0) return;
      v.hp += value;
      emit('heal',u,v,value,report ? u.name+'施展'+label+'，'+v.name+'恢复'+value+'生命' : '',label);
    }
    function damage(u,v,amount,type,label,report) {
      if (!alive(v)) return;
      const value = Math.min(v.hp+v.shield,Math.max(1,Math.round(amount)));
      const absorb = Math.min(v.shield,value);
      v.shield -= absorb;
      v.hp -= value-absorb;
      emit(type,u,v,value,report ? u.name+'施展'+label+'，命中'+v.name+' · '+value : '',label);
      if (!alive(v)) emit('death',u,v,0,u.name+'击溃了'+v.name,'溃败');
    }
    function periodic(u) {
      if (!alive(u)) return;
      for (const d of u.dots) {
        if ([2,5,7,10].includes(tick-d.start)) damage(d.source,u,d.amount,'dot',d.label,false);
      }
      u.dots = u.dots.filter(d=>tick-d.start<10);
      if (alive(u) && u.f===5 && tick%10===0) heal(u,u,u.maxHp*0.02,'生息',false);
    }
    function move(active) {
      const occupied = new Set(active.map(u=>u.cell));
      const proposals = new Map();
      for (const u of active) {
        if (u.stunUntil>tick) continue;
        const list = enemies(u);
        if (!list.length || list.some(v=>canHit(u,v))) { u.move=0; continue; }
        const rate = u.slowUntil>tick ? 1-u.slow : 1;
        u.move += STEP * 1.75 * u.speed/100 * rate;
        if (u.move<1) continue;
        const goal = nextCell(u,list,occupied,symmetric);
        if (goal<0) continue;
        const other = proposals.get(goal);
        if (!other || u.move>other.move) proposals.set(goal,u);
      }
      for (const [cell,u] of proposals) {
        u.cell = cell;
        u.move = cap(u.move-1,0,0.99);
        u.travel++;
      }
    }
    function command(u) {
      if (u.stunUntil>tick) return;
      if (u.cooldown>0) u.cooldown -= STEP * u.haste/100 * (u.slowUntil>tick ? 1-u.slow : 1);
      if (u.cooldown>1e-6) return;
      let skill = tick>=u.skillAt ? effect(u) : null;
      const list = enemies(u);
      if (!list.length) return;
      const target = list.find(v=>canHit(u,v));
      const allies = friends(u).sort((a,b)=>distance(u.cell,a.cell)-distance(u.cell,b.cell)||a.slot-b.slot);
      const near = allies.slice(0,3);
      const weak = allies.sort((a,b)=>a.hp/a.maxHp-b.hp/b.maxHp || a.slot-b.slot)[0];
      if (skill==='heal' && weak.hp===weak.maxHp) skill = null;
      const support = ['heal','buff','shield','evade'].includes(skill);
      if (!support && !target) { u.cooldown=0; return; }
      u.cooldown += 1.3;
      if (skill) u.skillAt = tick+17;
      return {u,target,near,weak,skill,support,label:skill ? u.skill?.name || '绝技' : ''};
    }
    function assist({u,near,weak,skill,label}) {
      if (skill==='heal') { heal(u,weak,3*u.atk*u.power,label,true); return; }
      const recipients = skill==='evade' ? [u] : near;
      for (const v of recipients) {
        let gain = 0;
        if (skill==='shield') {
          gain = Math.round(u.atk*1.6*u.power);
          v.shield += gain;
        } else if (skill==='buff') {
          v.bonus = 0.3*u.power;
          v.buffUntil = tick+10;
        } else {
          v.dodge = Math.min(0.85,0.5*u.power);
          v.dodgeUntil = tick+10;
        }
        const note = skill==='shield' ? '友军获得护盾' : skill==='buff' ? '友军伤害提高' : '获得减伤';
        emit('buff',u,v,gain,v===u ? u.name+'施展'+label+'，'+note : '',label);
      }
    }
    function attack({u,target,skill,label},focus) {
      const hit = [target];
      if (skill==='aoe') {
        hit.push(...enemies(u).filter(v=>v!==target && inRange(target.cell,v.cell,1))
          .sort((a,b)=>distance(target.cell,a.cell)-distance(target.cell,b.cell)||a.slot-b.slot).slice(0,2));
      }
      const charged = u.classId==='cavalry' && u.travel>=2;
      const mult = {
        charge:1.8, burst:2.6, stun:1.3, aoe:1.2, poison:1, pierce:1.8,
        snipe:target.reach>=3 ? 2.8 : 2, bleed:1.6, slow:1.5
      }[skill] || 1;
      let strength = u.atk*0.72;
      if (skill) strength *= u.power;
      if (charged) strength *= 1.35;
      if (u.f===0 && u.firstHit) strength *= 1.5;
      if (u.f===2) strength *= 1+0.04*Math.min(5,casualties[u.side]);
      if (u.buffUntil>tick) strength *= 1+u.bonus;
      u.travel = 0;
      for (const v of hit) {
        if (!alive(v)) continue;
        const counter = COUNTER[u.classId]?.includes(v.classId);
        let value = strength * (counter ? 1.25 : 1);
        if (v.dodgeUntil>tick) value *= 1-v.dodge;
        if (v.f===1 && v.firstHurt) value *= 0.3;
        if (u.f===4 && focus.has(v.id)) value *= 1.2;
        focus.add(v.id);
        v.firstHurt = false;
        if (skill==='charge' || skill==='stun')
          v.stunUntil = Math.max(v.stunUntil,tick+1+(skill==='charge' ? 2 : 5));
        if (skill==='slow') {
          v.slowUntil = tick+11;
          v.slow = Math.min(0.8,0.4*u.power);
        }
        if (skill==='poison' || skill==='bleed')
          v.dots.push({start:tick,source:u,label:skill==='poison'?'中毒':'流血',amount:value*(skill==='poison'?0.4:0.25)});
        const amount = value * mult * (skill==='pierce' ? 1 : 1-v.def/100);
        const type = skill ? 'skill' : u.reach>=3 ? 'range' : 'melee';
        const badge = label || (charged ? '冲锋' : counter ? '克制' : '');
        damage(u,v,amount,type,badge,Boolean(skill && v===target));
      }
      u.firstHit = false;
    }

    capture();
    while (tick<LIMIT && teams.every(team=>team.some(alive))) {
      tick++;
      ordered.forEach(periodic);
      const active = ordered.filter(alive);
      casualties = teams.map(team=>team.filter(u=>!alive(u)).length);
      move(active);
      // Lock commands before resolving hits, so even a lethal exchange is simultaneous.
      const queue = active.map(command).filter(Boolean);
      queue.filter(c=>c.support).forEach(assist);
      const focus = new Set();
      queue.filter(c=>!c.support).forEach(c=>attack(c,focus));
      capture();
    }
    // At the time limit, the army with more total remaining life holds the field.
    const [left,right] = teams.map(team=>team.reduce((sum,u)=>sum+u.hp,0));
    return { winner:left===right ? -1 : left>right ? 0 : 1,frames };
  };
})();
