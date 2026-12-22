(() => {
  'use strict'
  // Each company has one active technique. A paid alternative replaces the original.
  const classes = {
    infantry: {name:'步兵',desc:'对枪兵伤害提高25%'},
    cavalry:  {name:'骑兵',desc:'克步兵、弓弩，增伤25%，移动两格后首击增伤35%'},
    ranged:   {name:'弓弩',desc:'对枪兵、辅助伤害提高25%'},
    spear:    {name:'枪兵',desc:'对骑兵、重甲伤害提高25%'},
    assassin: {name:'刺客',desc:'对弓弩、辅助伤害提高25%'},
    support:  {name:'辅助',desc:'无额外克制伤害'},
    guard:    {name:'重甲',desc:'对步兵、刺客伤害提高25%'}
  }
  const priorities = {near:'就近接敌',weak:'优先残血',back:'优先远程',strong:'优先高攻'}
  const effects = {
    heal:'救治最危急的友军，回复攻击力的300%',
    shield:'自身与附近两名友军获攻击力160%的盾',
    charge:'冲锋造成180%伤害，眩晕0.8秒',
    burst:'对单个敌人造成260%伤害',
    stun:'造成130%伤害，眩晕2秒',
    aoe:'对目标与相邻两敌各造成120%伤害',
    poison:'造成100%伤害，另附4秒毒伤共160%，毒伤无视防御',
    buff:'自身与附近两名友军增伤30%，持续4秒',
    pierce:'造成180%伤害，无视防御',
    snipe:'造成200%伤害，打远程额外增伤40%',
    bleed:'造成160%伤害，另附4秒流血共100%，流血无视防御',
    slow:'造成150%伤害，敌人攻速与移速降低40%，持续4秒',
    evade:'自身减伤50%，持续4秒'
  }
  const schools = [
    ['天策府','王哥','军势冲锋','争先不让','首次攻击伤害提高50%','寸进 先登 知止','征袍 明光甲 雁翎衣'],
    ['玄机阁','刘哥','机关幻影','虚实相生','首次受击时减伤70%','研机 移花 定典','墨衫 木鳞甲 纱影衣'],
    ['万象宗','贾哥','血契复仇','睚眦问道','每折损一队友军，伤害提高4%，最多20%','闲步 无求 雪恨','皂袍 修罗甲 无相衣'],
    ['百炼盟','于哥','重甲修械','百炼成钢','开战时获得生命上限10%的护盾','勤行 借势 躬行','皮袍 熔岩甲 链环衣'],
    ['弈天宫','萌哥','推演合击','万象归筹','本轮集火友军已命中的目标时增伤20%','安处 移步 归筹','棋袍 星罗甲 云纹衣'],
    ['归墟海','涛哥','潮汐生息','万生自荣','每4秒恢复生命上限的2%','听雨 起澜 向荣','蓑衣 鲛鳞甲 乘风衣']
  ]
  // A troop can trade its original counter for another. Reach only changes where indicated.
  const paths = {
    infantry:[['guard',{hp:110,def:5,speed:-8}],['assassin',{atk:9,haste:8,speed:22,def:-4}]],
    guard:[['infantry',{atk:11,speed:18,def:-3}],['spear',{range:1,hp:45,haste:-4}]],
    spear:[['guard',{hp:90,def:4,speed:-7}],['infantry',{atk:7,haste:10,speed:12}]],
    cavalry:[['guard',{hp:120,def:5,speed:-24}],['cavalry',{range:1,atk:-4,speed:10}]],
    assassin:[['infantry',{hp:100,def:5,speed:-10}],['assassin',{atk:8,haste:10,speed:12}]],
    ranged:[['ranged',{atk:14,haste:-6}],['assassin',{atk:9,speed:18,range:-1,haste:8}]],
    support:[['infantry',{hp:105,def:4,range:-1}],['support',{skillPower:17,speed:15}]]
  }
  const trades = [
    ['镇关将 逐北将','铁骑督 疾风骑','拔营将 拒马将','强弩将 猎鹰使','持盾卫 斥候','具装骑 轻槊骑','铁戟卫 钩镰兵','强弩手 游猎手','冲阵卫 执旗卫','死守营 夜袭营'],
    ['铁扇使 布机使','铜臂将 长戈将','影刀使 夺命使','千钧弩 伏机使','铁扇卫 奇门使','冲车 戟傀','穿甲弩 暗弩卫','镜盾卫 幻影客','夜巡卫 追魂使','木偶师 牵丝师'],
    ['不动相 修罗相','血刃将 裂甲将','勾魂使 断命使','咒刃使 通幽使','金刚相 无面客','血铠卫 狂刀客','招魂卒 巫咒使','执剑卫 刺心客','重甲卫 鬼镰兵','法弩师 夺魄师'],
    ['开山将 锻枪将','震山将 铁锤将','重铳将 伏火使','炉前卫 补天使','披甲匠 凿城手','撞城兵 盾矛兵','重锤卫 流星锤','火炮手 袖铳手','机括卫 随军医','冲车傀 长戟傀'],
    ['守局使 天元使','拔寨将 撑天将','重弩将 劫营将','剑阵将 影杀将','守角卫 过河卒','黑甲卫 白枪卫','阵前使 阵眼师','巨弩手 伏龙使','玄甲剑 七步剑','破星使 陨星使'],
    ['镇潮使 观潮使','礁甲将 镇海将','持杖使 长生使','玄甲骑 追潮骑','藤盾卫 弄潮客','猎鲸手 暗潮手','铁甲兽 风行兽','藤矛卫 百草使','撞礁鳌 长刺鳌','驭鹰使 猎隼使']
  ]
  // Reference values at 300 points. Individual unit modifiers are specified with its record.
  const statline = {
    infantry:[955,94,20,100,1],
    guard:[1150,76,33,78,1],
    spear:[900,89,19,94,2],
    cavalry:[910,94,20,140,1],
    assassin:[770,109,12,136,1],
    ranged:[720,91,10,87,4],
    support:[785,82,13,93,3]
  }
  const arts = [
    [{atk:9,speed:12},{hp:100,def:5}],
    [{speed:12,haste:10},{skillPower:20}],
    [{atk:14,hp:-60},{atk:8,skillPower:12}],
    [{def:5,atk:4},{hp:125,skillPower:8}],
    [{speed:14,haste:9},{atk:7,skillPower:13}],
    [{atk:9,haste:4},{hp:145,def:3}]
  ]
  const tactics = {
    guard:['weak','strong'], infantry:['weak','back'], assassin:['back','weak'],
    cavalry:['back','strong'], ranged:['weak','strong'], spear:['strong','weak'], support:['strong','back']
  }
  const statLabel={hp:'生命',atk:'攻击',def:'防御',haste:'攻速',speed:'移速',skillPower:'招式威力',range:'射程'}
  const summarize = delta => Object.entries(delta).map(([k,v]) => statLabel[k]+(v>0?'+':'')+v+(['def','haste','skillPower'].includes(k)?'%':'')).join('，')
  const choice = (name,cost,delta={},extra={},detail='') => ({name,cost,desc:[detail,summarize(delta)].filter(Boolean).join('，'),delta,extra})
  const skillOf = str => {
    const [id,name]=str.split('/')
    return {id,name,desc:effects[id]}
  }
  const split = str => str.split(' ')
  const makeUnit = (f,i,record) => {
    const [name,role,kind,classId,base,desc,gear,skillList,adjust={}] = record
    const [life,attack,def,speed,range] = statline[classId]
    const scale=Math.sqrt(base/300)
    const stats={hp:Math.round(life*scale/5)*5,atk:Math.round(attack*scale),def,speed,range,haste:100,skillPower:100}
    for(const [key,v] of Object.entries(adjust)) stats[key]+=v
    const [primary,secondary,ultimate]=split(skillList).map(skillOf)
    const [weapon,quick,heavy]=split(gear)
    const [art0,art1,art2]=split(schools[f][5])
    const frame=i>=4&&classId==='guard'&&kind==='engine' ? '木骨 铁铆甲 云杉骨' :
      classId==='guard'&&kind==='beast' ? '鳌甲 覆礁甲 滑水甲' : schools[f][6]
    const [plain,plate,cloak]=split(frame)
    const jobs=split(trades[f][i])
    const [t1,t2]=tactics[classId]
    const officer=i<4
    const c = (amount) => Math.round(amount*(officer ? 1.15 : 1)/5)*5
    const slow=classId==='guard'||classId==='spear'
    const long=classId==='ranged'||classId==='support'
    const slots=[
      {label:officer?'专精':'转职',options:[
        choice(role,0,{}, {}, classes[classId].name+'，'+classes[classId].desc),
        ...paths[classId].map(([cls,delta],j)=>choice(jobs[j],c(j?55:35),delta,{classId:cls,role:jobs[j]},classes[cls].name+'，'+classes[cls].desc))
      ]},
      {label:'主武',options:[
        choice(weapon,0,{},{},'攻击 '+stats.atk+'，射程 '+stats.range+' 格'),
        choice(quick,c(30),slow?{atk:6,haste:5}:long?{atk:5,haste:6}:{haste:10,speed:4}),
        choice(heavy,c(55),slow?{atk:15,speed:-6}:long?{atk:12,skillPower:7,haste:-4}:{atk:12,skillPower:5})
      ]},
      {label:'披挂',options:[
        choice(plain,0,{}, {},'防御 '+stats.def+'%，移速 '+stats.speed),
        choice(plate,c(40),slow?{hp:100,def:5,speed:-10}:{hp:95,def:6,speed:-12}),
        choice(cloak,c(25),long?{speed:16,haste:5}:{speed:19,def:2})
      ]},
      {label:'心法',options:[
        choice(art0,0,{}, {},'本门基础吐纳，招式威力 '+stats.skillPower+'%'),
        choice(art1,c(35),arts[f][0]),choice(art2,c(55),arts[f][1])
      ]},
      {label:'招式',options:[
        choice(primary.name,0,{}, {skill:primary},primary.desc),
        choice(secondary.name,c(25),{skillPower:8},{skill:secondary},secondary.desc),
        choice(ultimate.name,c(50),{skillPower:16},{skill:ultimate},ultimate.desc)
      ]},
      {label:'战术',options:[
        choice('就近接敌',0,{}, {},'先攻距离最近的敌人'),
        choice(priorities[t1],c(20),{speed:10},{priority:t1},'射程内'+priorities[t1]),
        choice(priorities[t2],c(35),{atk:4,haste:4},{priority:t2},'射程内'+priorities[t2])
      ]}
    ]
    return {name,role,kind,classId,base,cost:base,desc,skill:primary,priority:'near',f,i,slots,...stats}
  }
  // Name, battlefield role, icon, counter type, budget, scouting note, arms, techniques, modifiers.
  const army = [
    [
      ['王哥','先锋统帅','horse','cavalry',560,'率骑抢先撞晕敌将，也能改令亲军结盾。','龙胆槊 白马银枪 镇关戟','charge/寸进 shield/尺退 buff/先声夺人',{hp:75,atk:-3}],
      ['裴照夜','重骑将','horse','cavalry',415,'披重甲冲开侧翼，牺牲马速换取正面耐力。','枣木槊 夜袭枪 六钧锏','charge/夜破关 burst/马上锏 aoe/卷尘',{hp:65,def:5,speed:-18,atk:-6}],
      ['沈砺川','守关将','shield','guard',395,'贴身护住两翼，擅长挡下冲阵后的追击。','关刀 连环刀 铁狮盾','shield/关山固 stun/叩门 buff/守土',{hp:85,speed:-6,atk:-4}],
      ['燕疏桐','射声将','bow','ranged',380,'在阵后牵弓引箭，专打对方远程。','鹊画弓 双燕弓 穿云弓','snipe/摘星 bleed/断翎 aoe/落雁',{range:1,haste:-6}],
      ['天策甲士','刀盾兵','shield','infantry',230,'持盾接战，掩护轻骑从侧翼突入。','环首刀 雁翎刀 斩马刀','shield/并肩 stun/盾突 burst/回身斩',{hp:60,def:3,atk:-5}],
      ['破阵重骑','重骑','horse','cavalry',350,'冲撞带短暂眩晕，适合撕开正面。','骑枪 追风矛 破阵槊','charge/踏阵 pierce/贯甲 aoe/铁流',{hp:65,def:4,speed:-16,atk:-5}],
      ['玄铁长枪卫','长枪兵','spear','spear',275,'隔一格列枪迎敌，压制骑兵与重甲。','点钢枪 蛇矛 玄铁枪','pierce/挑甲 slow/绊马索 stun/横杆',{atk:4,haste:-4}],
      ['赤羽神射','弓手','bow','ranged',300,'专打一人，箭伤能穿过重甲持续失血。','角弓 鸣镝弓 赤羽弓','bleed/赤翎 snipe/射雕 aoe/箭雨',{haste:6,atk:-4}],
      ['龙骧亲卫','亲军','shield','guard',325,'守在主将身边，擂鼓鼓舞附近友军。','直刀 龙纹刀 镇军锤','buff/龙骧令 shield/拱卫 evade/铁衣',{hp:-45,atk:4}],
      ['陷阵死士','轻步兵','sword','infantry',175,'轻装先行，以血肉换一记重斩。','短刃 破风刀 断头刀','burst/搏命 bleed/割喉 charge/先登',{hp:-80,atk:9,speed:12,def:-4}]
    ],
    [
      ['刘哥','机关宗师','mage','support',545,'以幻阵迟滞敌锋，换用号令可强化机关群。','玄机扇 流萤扇 百解盘','slow/虚招 buff/送策 aoe/万机归序',{range:1,atk:9,hp:-45}],
      ['温九衡','傀儡将','engine','guard',425,'以四臂木偶护卫中军，兼顾控场与抗伤。','木臂 轮刃臂 千斤臂','stun/锁梁盾 shield/固榫 aoe/四臂旋',{hp:100,atk:-3,speed:-8}],
      ['宁含镜','幻刃使','sword','assassin',390,'借镜影卸去重击，贴身威胁远程。','双匕 回光刃 镜月刺','evade/身外身 bleed/碎镜 snipe/镜中杀',{speed:14,atk:4,hp:-50}],
      ['秦连弦','连弩将','bow','ranged',405,'短程速射，弩机可改作贯甲重弦。','悬弩 飞梭弩 雷鸣弩','burst/三连发 pierce/破车矢 stun/锁喉钉',{haste:22,atk:-13,range:-1}],
      ['玄机术士','障术师','mage','support',230,'布设减速阵，拖慢冲阵与追击。','阵盘 旋星盘 流沙盘','slow/缠丝 buff/开枢 poison/瘴幕',{atk:3}],
      ['木甲傀儡','机关盾','engine','guard',295,'外壳厚实，能为身边两队撑起护盾。','桦木锤 旋木锤 包铜锤','shield/木垒 stun/断榫 evade/缩甲',{hp:130,speed:-12,atk:-6}],
      ['千机弩卫','弩手','bow','ranged',285,'齿轮蓄力，穿甲矢可直穿重甲。','臂弩 双机弩 千机弩','pierce/透骨 snipe/索命 aoe/散花',{haste:12,atk:-8}],
      ['镜像行者','幻步兵','sword','infantry',220,'靠幻影减伤拖住敌人，给后队留出时间。','镜刀 偃月刃 无光刃','evade/留影 shield/分光 aoe/镜花',{speed:21,def:-3}],
      ['影卫','密探','sword','assassin',265,'以毒刃削弱重甲，适合绕袭远程。','暗匕 飞星刺 幽篁刃','poison/封喉 snipe/入幕 stun/点穴',{haste:6,hp:-45}],
      ['偃师','机巧师','engine','support',320,'缝补最危急的队伍，亦可改装护阵机。','牵丝轮 飞线轮 金缕轮','heal/续线 shield/补天衣 buff/提线',{hp:40,atk:-3}]
    ],
    [
      ['贾哥','无相宗主','sword','infantry',550,'贴身化劲穿甲，亦可挥剑横扫群敌。','无相剑 换形剑 万象剑','pierce/双叩 bleed/即报 aoe/一念万象',{atk:8,def:-2,hp:-25}],
      ['罗照雪','血契将','shield','guard',405,'以血契保住自身，替后来的复仇者争取时间。','骨刀 血牙刀 蚀骨锤','evade/逆血 bleed/血誓 shield/同命',{hp:70,def:-3}],
      ['陆无咎','寻仇客','sword','assassin',395,'追捕弓手与医师，出手极重。','双钩 离魂钩 睚眦刃','snipe/索仇 pierce/入骨 burst/了债',{speed:15,atk:7,hp:-65}],
      ['殷枯荣','咒术使','mage','support',410,'远施噬心咒，以持续毒伤克制重甲。','咒铃 索魂铃 摄魄铃','poison/噬心 heal/还魂 aoe/幽冥火',{range:1,atk:8,hp:-65}],
      ['万象门徒','轻步兵','sword','infantry',175,'价廉而灵活，能以重击换取先机。','朴刀 两仪刃 非相刀','burst/破例 evade/换形 bleed/割袍',{speed:16,def:-2}],
      ['血契武者','血刀兵','sword','infantry',265,'贴身挂上流血，靠持续伤害威胁前锋。','血刀 赤练刀 饮血刀','bleed/刻契 buff/血盟 burst/燃血',{atk:6,hp:-40}],
      ['噬魂使','摄魂师','mage','support',285,'以咒术蚀甲，可以转修救治之术。','魂幡 归魂幡 百鬼幡','poison/蚀魂 slow/惊魄 heal/引魂',{atk:10,hp:-60}],
      ['无相剑客','剑客','sword','assassin',305,'踏步越过刀锋，专刺护甲缝隙。','软剑 流形剑 破相剑','pierce/无相 evade/空明 snipe/惊鸿',{haste:10,atk:-7}],
      ['修罗卫','重戟兵','spear','spear',340,'守住中路，戟刃可同时扫中三人。','长戟 月牙戟 修罗戟','aoe/狂舞 stun/钩镰 shield/护法',{hp:90,def:6,atk:-8,speed:-10}],
      ['万法尊者','咒法师','mage','ranged',370,'从远处向敌群投下法印，能改修穿甲。','法印 叠山印 镇魂印','aoe/万法归一 slow/缚形 pierce/碎心',{haste:-8,atk:9}]
    ],
    [
      ['于哥','锻造盟主','engine','guard',565,'在阵前加固近卫护具，必要时亲自抡锤破甲。','锻锤 鸣铁锤 开炉锤','shield/躬行 pierce/破禁 aoe/爆炉',{atk:6,speed:9,hp:-80}],
      ['雷铁生','破城将','spear','spear',425,'长锤砸穿盾甲，持重兵器仍可隔阵攻击。','铁骨朵 流星锤 撼山锤','pierce/裂城 stun/震地 aoe/山崩',{atk:12,haste:-9,speed:-6}],
      ['辛红绡','火器将','bow','ranged',400,'以火药覆盖敌群，远距离压制密集阵。','手铳 三眼铳 飞雷铳','aoe/连珠雷 bleed/落火 snipe/定军铳',{range:1,atk:9,haste:-13}],
      ['鲁青禾','监造使','heal','support',375,'救护伤员，或改以军械强化附近友军。','药箱 快钳 钢骨匣','heal/续脉 buff/开刃 shield/铆甲',{hp:30,def:3,speed:-8}],
      ['百炼工匠','工兵','sword','infantry',195,'临阵加固护具，适合伴随重卫行动。','手锤 铆锤 铸铁锤','shield/补甲 buff/淬火 stun/敲山',{hp:45,atk:-3}],
      ['铁壁重卫','重盾兵','shield','guard',315,'铁壁先挡冲锋，再以盾面撞晕敌人。','方盾 铁刺盾 城门盾','stun/盾撞 shield/铁壁 evade/闭关',{def:6,speed:-12,atk:-4}],
      ['破甲锤士','长锤兵','spear','spear',280,'长柄重锤善破厚甲，克制骑兵。','长柄锤 云头锤 破甲锤','pierce/凿甲 burst/断骨 stun/击钟',{atk:8,haste:-8}],
      ['神机火铳手','火铳兵','bow','ranged',305,'装填慢，单发弹丸威力极高。','火铳 双管铳 鸟嘴铳','burst/雷响 aoe/霰弹 pierce/破门弹',{atk:19,haste:-17}],
      ['战地修械师','修械师','heal','support',270,'救治伤势最重的队伍，延长前排作战时间。','工具箱 藏刃钳 补天匣','heal/急修 slow/绞索 shield/披铁',{hp:65,def:3,atk:-4}],
      ['重装战傀','铁傀','engine','guard',380,'极慢但耐打，挥舞双臂横扫邻近敌人。','铁拳 飞轮臂 巨炮臂','aoe/回旋臂 charge/撞城 evade/封舱',{hp:155,def:4,speed:-18,haste:-10}]
    ],
    [
      ['萌哥','执棋宫主','mage','support',535,'以天元为阵眼，鼓舞身边两队合力破局。','棋奁 碧玉子 天元盘','buff/布子 slow/演步 aoe/万象归筹',{range:1,atk:5,haste:6}],
      ['顾停云','镇星将','shield','guard',410,'持盾压线，以短暂眩晕为同伴创造机会。','重尺 量天尺 山河尺','stun/封路 shield/守隅 aoe/打劫',{hp:50,atk:-2}],
      ['江照白','伏击将','bow','ranged',385,'远程点杀正面薄弱处，擅长压制弓手。','棋弩 星连弩 白虹弩','snipe/落子 pierce/穿星 burst/收官',{range:1,atk:-5}],
      ['宋摘月','飞星使','sword','assassin',400,'贴近敌方后排，以疾剑终结残兵。','玉剑 七星剑 流光剑','burst/绝手 evade/错步 bleed/劫杀',{haste:14,atk:-10}],
      ['弈天执棋人','棋兵','sword','infantry',190,'在队伍前端布子，催动同伴集火。','短杖 玉竹杖 星纹杖','buff/先手 stun/断点 burst/点目',{speed:15,atk:-2}],
      ['黑白双卫','双盾兵','shield','guard',325,'以连盾替两侧友军分担压力。','并刀 交锋刀 阴阳盾','shield/合围 evade/轮转 stun/夹击',{hp:80,atk:-5}],
      ['星罗阵师','阵法师','mage','support',285,'延缓敌人进逼，给火力留出时间。','星图 河图 洛书','slow/星罗 buff/连星 aoe/天网',{range:1,haste:-6}],
      ['伏龙弩手','伏弩兵','bow','ranged',300,'伏弩穿甲，适合集中射击敌方重卫。','伏弩 折翼弩 卧龙弩','pierce/穿隙 stun/困龙 snipe/飞龙',{atk:6,haste:-5}],
      ['天元剑士','剑士','sword','infantry',315,'横剑劈开密集阵形，也可专攻单体。','长剑 星位剑 天元剑','aoe/斜飞 pierce/破眼 burst/拔子',{atk:7,hp:-40}],
      ['观星使','星官','mage','ranged',345,'站在远端窥测星位，专门猎杀远程。','指星笔 斗转笔 天枢笔','snipe/望气 buff/指引 aoe/星落',{range:1,hp:-45}]
    ],
    [
      ['涛哥','听潮海主','mage','support',540,'以潮水接应重伤友军，也能催动怒浪伤敌。','潮笛 清音笛 沧海笛','heal/望潮 buff/顺流 aoe/浪涌',{hp:70,def:3,atk:-3}],
      ['霍乘舟','踏浪将','spear','spear',420,'自中阵横扫来敌，长槊兼顾抗骑与破甲。','长叉 飞鱼叉 降潮叉','aoe/拍岸 pierce/穿浪 stun/翻舟',{hp:65,atk:6,haste:-8}],
      ['林汀兰','灵植师','heal','support',390,'用藤盾保护近旁队伍，可改以灵药救急。','藤杖 花枝杖 长生杖','shield/藤墙 poison/毒蕊 heal/春生',{hp:40,def:2,atk:-4}],
      ['孟逐鲸','驭鲸将','beast','cavalry',415,'驱兽冲锋，追袭侧翼的远程部队。','骨哨 风笛 鲸角号','charge/潮奔 slow/鲸歌 burst/巨口',{hp:90,def:2,speed:-12,atk:-5}],
      ['听潮客','水兵','sword','infantry',190,'缠住近敌，削弱其攻速与移速。','鱼刀 分水刀 逆潮刀','slow/退潮 evade/踏浪 burst/回浪',{hp:45,speed:10,atk:-3}],
      ['沧海游侠','游弓手','bow','ranged',280,'灵活游射，擅用带倒钩的弧矢。','海弓 疾风弓 鹰羽弓','bleed/倒刺 slow/飞网 snipe/逐鸥',{speed:28,haste:6,hp:-75}],
      ['御兽师','兽骑','beast','cavalry',315,'借兽力撞晕敌人，能追上移动中的弓手。','驭鞭 软鳞鞭 虎牙鞭','charge/兽突 bleed/利爪 buff/群啸',{atk:6,hp:-45}],
      ['灵植使','药师','heal','support',285,'以灵植续命，亦能将药草调成毒雾。','花囊 青藤瓶 玉露瓶','heal/新芽 poison/苦雾 shield/缠枝',{hp:40,speed:-8}],
      ['巨鳌战兽','甲兽','beast','guard',365,'巨甲抵住正面压力，缩壳时极难攻破。','鳌钳 锯齿钳 断礁钳','evade/缩壳 stun/断潮 aoe/震海',{hp:165,speed:-20,atk:-9}],
      ['鲲鹏使','驭禽师','beast','ranged',345,'远驭鹏鸟俯冲，能以风压同时袭击三敌。','骨笛 唤羽笛 风雷笛','aoe/垂天 snipe/鹰击 buff/扶摇',{speed:20,hp:-35}]
    ]
  ]
  const factions=schools.map(([name,chief,theme,trait,traitDesc],f)=>({
    name,chief,theme,trait,traitDesc,units:army[f].map((r,i)=>makeUnit(f,i,r))
  }))
  function build(pick){
    const {f,i,pos,opts=[]}=pick
    const unit=factions[f].units[i]
    const {slots,...result}=unit
    result.pos=pos
    result.opts=slots.map(({options},j)=>{
      const idx=options[opts[j]] ? Number(opts[j]) : 0
      const {cost,delta,extra}=options[idx]
      result.cost+=cost
      Object.assign(result,extra)
      for(const [key,value] of Object.entries(delta)) result[key]+=value
      return idx
    })
    return result
  }
  // Each formation entry stores the unit number followed by six option indices.
  const opening=[
    '1001000 0010100 4000000 5021011 9001111 7000001 6002101',
    '8000000 1002200 5010002 7010110 6002111 0012010 4000110',
    '0000010 5000100 8000100 1010000 4022010 9012112 6010000',
    '4000011 5000000 6010200 0000010 1010001 8002110 7022020',
    '8012000 5012000 4010111 1000000 9000002 7011000 0012000',
    '4002000 8000002 3000100 6000020 5002000 0001100 9010002'
  ]
  const positions=[0,1,2,3,5,7,8]
  function preset(f){
    return split(opening[f]).map((entry,index)=>({
      f,i:Number(entry[0]),pos:positions[index],opts:[...entry.slice(1)].map(Number)
    }))
  }
  globalThis.Roster={factions,classes,priorities,build,preset}
})()
