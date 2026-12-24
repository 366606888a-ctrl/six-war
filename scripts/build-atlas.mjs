import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_PATH = path.join(ROOT, 'docs', 'liuguozhi', 'atlas.svg');

export const MAP_CONFIG = {
  width: 3200,
  height: 2160,
  main: { x: 92, y: 164, w: 2040, h: 1904, ox: 1061, oy: 1184, scale: 0.85 },
  inset: { x: 2180, y: 232, w: 952, h: 573, minX: -170, maxX: 270, minY: -165, maxY: 100, scale: 2.16 }
};

/**
 * 关键地理实体单一数据源（S 编号稳定，名称与说明可随时修订）。
 * 修改 name / mapLabel / sub / note 后运行 `node scripts/build-atlas.mjs`
 * 即可一键同步主图地名、角标位置、右上角 A 详图、图例与右下角 S 值索引表。
 */
export const S_ENTITIES = [
  // 京畿与中枢水工 (S01-S04)
  { id: 'S01', name: '锁龙关·锁龙闸', mapLabel: '锁龙关', sub: '锁龙闸 · 闸即桥', group: '京畿中枢', li: [0, 0], note: '原点 · 十二闸桥一体', status: '已定稿基准' },
  { id: 'S02', name: '雍京', mapLabel: '雍京', sub: '大雍旧都 · 京畿', group: '京畿中枢', li: [0, -80], note: '大雍旧都 · 空壳皇城', status: '已定稿基准' },
  { id: 'S03', name: '江心石洲', mapLabel: '江心石洲', sub: null, group: '京畿中枢', li: [-8, 2], note: '见 A 详图 · 中洲闸墩', status: '已定稿基准' },
  { id: 'S04', name: '京畿御道', mapLabel: '京畿御道', sub: null, group: '京畿中枢', li: [0, -40], note: '80 里直连 · 铁骑半日', status: '已定稿基准' },

  // 骨架山脉、峡谷与战略关道 (S10-S21)
  { id: 'S10', name: '炉铁岭', mapLabel: '炉铁岭', sub: null, group: '山脉关道', li: [-760, 350], note: '西峡北脉 · 铁铜石炭', status: '草案（可随时改名）' },
  { id: 'S11', name: '朔北岭', mapLabel: '朔北岭', sub: null, group: '山脉关道', li: [-330, 735], note: '晋阳北屏 · 高寒险峰', status: '草案（可随时改名）' },
  { id: 'S12', name: '断雁岭', mapLabel: '断雁岭', sub: null, group: '山脉关道', li: [-52, 485], note: '纵隔晋阳与北口走廊', status: '草案（可随时改名）' },
  { id: 'S13', name: '北口', mapLabel: '北口', sub: '通大朔裂谷咽喉', group: '山脉关道', li: [90, 645], note: '塞北南下裂谷咽喉', status: '已定稿基准' },
  { id: 'S14', name: '塞东岭', mapLabel: '塞东岭', sub: null, group: '山脉关道', li: [450, 705], note: '上京北缘屏障群山', status: '草案（可随时改名）' },
  { id: 'S15', name: '石场山', mapLabel: '石场山', sub: null, group: '山脉关道', li: [790, 215], note: '上京临津间石料山隘', status: '已定稿基准' },
  { id: 'S16', name: '西峡', mapLabel: '西峡', sub: null, group: '山脉关道', li: [-480, 52], note: '大河出山断裂急湍峡', status: '已定稿基准' },
  { id: 'S17', name: '南岭', mapLabel: '南岭', sub: '产南岭战象', group: '山脉关道', li: [275, -510], note: '苍梧西障 · 多雨产象', status: '已定稿基准' },
  { id: 'S20', name: '玄丘驰道', mapLabel: '玄丘驰道', sub: null, group: '山脉关道', li: [-260, -245], note: '玄丘直通雍京西门', status: '已定稿基准' },
  { id: 'S21', name: '西峡栈渡', mapLabel: '西峡栈渡', sub: null, group: '山脉关道', li: [-590, -80], note: '铎城—玄丘矿道渡口', status: '草案（可随时改名）' },

  // 水系、渠汊、湖泽与海道 (S30-S36)
  { id: 'S30', name: '大河（正流）', mapLabel: '大河', sub: null, group: '水系海道', li: [-340, 28], note: '世称「龙」· 东入东海', status: '已定稿基准' },
  { id: 'S31', name: '人工北渠', mapLabel: '人工北渠', sub: null, group: '水系海道', li: [460, 415], note: '太祖辟渠反哺上京', status: '已定稿基准' },
  { id: 'S32', name: '南汊水网', mapLabel: '南汊水网', sub: null, group: '水系海道', li: [365, -310], note: '绕南岭东麓入南汊湾', status: '已定稿基准' },
  { id: 'S33', name: '云蓄泽', mapLabel: '云蓄泽', sub: null, group: '水系海道', li: [245, 175], note: '北渠百里蓄洪大泽', status: '草案（可随时改名）' },
  { id: 'S34', name: '南汊湾·十八洲', mapLabel: '南汊湾·十八洲', sub: null, group: '水系海道', li: [850, -670], note: '曲折海湾与芦荡浅洲', status: '草案（可随时改名）' },
  { id: 'S35', name: '东海', mapLabel: '东海', sub: null, group: '水系海道', li: [1130, 110], note: '东部海域 · 临海通商', status: '已定稿基准' },
  { id: 'S36', name: '东海航线', mapLabel: '东海航线', sub: null, group: '水系海道', li: [1085, -330], note: '临津—苍梧绕关海道', status: '已定稿基准' },

  // 六道治所、学府与重镇军寨 (S50-S64)
  { id: 'S50', name: '晋阳', mapLabel: '晋阳', sub: '晋阳都督府', group: '治所学宫镇寨', li: [-265, 450], note: '高台盆地 · 晋阳都督', status: '已定稿基准' },
  { id: 'S51', name: '临津', mapLabel: '临津', sub: '转运使府', group: '治所学宫镇寨', li: [965, -35], note: '江海换装 · 转运使府', status: '已定稿基准' },
  { id: 'S52', name: '玄丘', mapLabel: '玄丘', sub: '诸城议盟', group: '治所学宫镇寨', li: [-525, -410], note: '学林城盟 · 已依 D-014 解禁', status: '已定稿基准' },
  { id: 'S53', name: '铎城', mapLabel: '铎城', sub: '铎城大匠府', group: '治所学宫镇寨', li: [-640, 165], note: '锁龙世家 · 铎城大匠', status: '已定稿基准' },
  { id: 'S54', name: '上京', mapLabel: '上京', sub: '太祖龙兴陪都', group: '治所学宫镇寨', li: [565, 385], note: '龙兴陪都 · 旧律原典', status: '已定稿基准' },
  { id: 'S55', name: '苍梧', mapLabel: '苍梧', sub: '都尉府', group: '治所学宫镇寨', li: [615, -535], note: '羁縻水乡 · 苍梧都尉', status: '已定稿基准' },
  { id: 'S56', name: '玄丘学宫', mapLabel: '玄丘学宫', sub: null, group: '治所学宫镇寨', li: [-445, -335], note: '天下唯一最高学府', status: '已定稿基准' },
  { id: 'S57', name: '并北边镇', mapLabel: '并北边镇', sub: null, group: '治所学宫镇寨', li: [-280, 635], note: '高寒堡群 · 王岳旧镇', status: '已定稿基准' },
  { id: 'S58', name: '十阶镇', mapLabel: '十阶镇', sub: null, group: '治所学宫镇寨', li: [195, 34], note: '高氏祖地 · 缓冲西首', status: '已定稿基准' },
  { id: 'S59', name: '沿江四十七镇', mapLabel: '沿江四十七镇', sub: '京畿·上京·临津三方缓冲带', group: '治所学宫镇寨', li: [530, -10], note: '三方拉锯财赋缓冲带', status: '已定稿基准' },
  { id: 'S60', name: '水陆十八寨', mapLabel: '水陆十八寨', sub: null, group: '治所学宫镇寨', li: [680, -640], note: '浮舟栖林 · 迁徙自主', status: '已定稿基准' },
  { id: 'S61', name: '西峡大铸场', mapLabel: '西峡大铸场', sub: null, group: '治所学宫镇寨', li: [-745, 245], note: '急流水排冶铁工坊', status: '草案（可随时改名）' },
  { id: 'S62', name: '东海大盐场', mapLabel: '东海大盐场', sub: null, group: '治所学宫镇寨', li: [965, -185], note: '滨海盐滩 · 临津财源', status: '草案（可随时改名）' },
  { id: 'S63', name: '北渠堰镇', mapLabel: '北渠堰镇', sub: null, group: '治所学宫镇寨', li: [405, 285], note: '北渠中段护堤军屯', status: '草案（可随时改名）' },
  { id: 'S64', name: '西南二十四城盟域', mapLabel: '西南二十四城盟域', sub: null, group: '治所学宫镇寨', li: [-660, -560], note: '四带城邑示意（逐城留白）', status: '草案（逐城命名留白）' },

  // 塞外大朔 (S80-S82)
  { id: 'S80', name: '白草川', mapLabel: '白草川', sub: '草原牧场', group: '塞外大朔', li: [420, 885], note: '大朔草原牧场', status: '草案（可随时改名）' },
  { id: 'S81', name: '朔河套', mapLabel: '朔河套', sub: '屯垦农带', group: '塞外大朔', li: [-480, 905], note: '塞北弯流农垦屯田', status: '草案（可随时改名）' },
  { id: 'S82', name: '朔南王庭军道', mapLabel: '朔南王庭军道', sub: null, group: '塞外大朔', li: [118, 860], note: '直贯北口南下主骑道', status: '草案（可随时改名）' }
];

const ENTITY_MAP = new Map(S_ENTITIES.map(e => [e.id, e]));
const E = (id) => {
  const item = ENTITY_MAP.get(id);
  if (!item) throw new Error(`Unknown S-entity id: ${id}`);
  return item;
};

function makeRng(seed = 20261224) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const f = (n) => Number(n.toFixed(1));
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function P(lx, ly) {
  return [f(MAP_CONFIG.main.ox + lx * MAP_CONFIG.main.scale), f(MAP_CONFIG.main.oy - ly * MAP_CONFIG.main.scale)];
}

function IA(lx, ly) {
  const ins = MAP_CONFIG.inset;
  const cx = ins.x + (ins.w - (ins.maxX - ins.minX) * ins.scale) / 2;
  const cy = ins.y + (ins.h - (ins.maxY - ins.minY) * ins.scale) / 2;
  return [f(cx + (lx - ins.minX) * ins.scale), f(cy + (ins.maxY - ly) * ins.scale)];
}

function smoothPath(pts, closed = false) {
  if (pts.length < 2) return '';
  let d = `M ${f(pts[0][0])} ${f(pts[0][1])}`;
  const n = pts.length;
  const get = (i) => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const end = closed ? n : n - 1;
  for (let i = 0; i < end; i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1x = p1[0] + (p2[0] - p0[0]) / 6;
    const c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6;
    const c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${f(c1x)} ${f(c1y)}, ${f(c2x)} ${f(c2y)}, ${f(p2[0])} ${f(p2[1])}`;
  }
  if (closed) d += ' Z';
  return d;
}

function drawPeak(cx, cy, w, h, rng, tone = 'mid') {
  const peakShift = (rng() - 0.5) * w * 0.22;
  const px = cx + peakShift;
  const py = cy - h;
  const lx = cx - w * (0.48 + rng() * 0.14);
  const rx = cx + w * (0.48 + rng() * 0.14);
  const ly = cy + rng() * h * 0.08;
  const ry = cy + rng() * h * 0.08;
  const lm1x = lx + (px - lx) * 0.44;
  const lm1y = ly - (ly - py) * (0.34 + rng() * 0.16);
  const rm1x = rx - (rx - px) * 0.42;
  const rm1y = ry - (ry - py) * (0.32 + rng() * 0.16);
  const sx1 = px + (rng() - 0.5) * w * 0.12;
  const sy1 = py + h * 0.44;
  const sx2 = px + (rng() - 0.5) * w * 0.16;
  const sy2 = cy + h * 0.02;

  const palette = {
    dark: { sun: '#295750', shade: '#0e2625', ridge: '#7f9e92', ink: '#496a61' },
    mid: { sun: '#31645b', shade: '#122f2d', ridge: '#93b3a5', ink: '#53776c' },
    cold: { sun: '#355358', shade: '#15272b', ridge: '#8ea8ae', ink: '#526e75' },
    south: { sun: '#29594c', shade: '#102b24', ridge: '#7da594', ink: '#446d5f' }
  }[tone];

  let out = `<path d="M${f(lx)} ${f(ly)} Q${f(lm1x)} ${f(lm1y)} ${f(px)} ${f(py)} L${f(sx1)} ${f(sy1)} L${f(sx2)} ${f(sy2)} L${f(lx + w * 0.18)} ${f(ly + 1)} Z" fill="${palette.sun}" opacity="0.92"/>`;
  out += `<path d="M${f(px)} ${f(py)} Q${f(rm1x)} ${f(rm1y)} ${f(rx)} ${f(ry)} L${f(sx2)} ${f(sy2)} L${f(sx1)} ${f(sy1)} Z" fill="${palette.shade}" opacity="0.94"/>`;
  const hatches = 3 + Math.floor(rng() * 3);
  for (let i = 1; i <= hatches; i++) {
    const t = i / (hatches + 1);
    const hx1 = px + (sx2 - px) * t;
    const hy1 = py + (sy2 - py) * t;
    const hx2 = hx1 + (rx - sx2) * (0.35 + t * 0.35);
    const hy2 = hy1 + (ry - hy1) * 0.52;
    out += `<path d="M${f(hx1)} ${f(hy1)} L${f(hx2)} ${f(hy2)}" stroke="${palette.ink}" stroke-width="1.15" opacity="0.72"/>`;
  }
  out += `<path d="M${f(lx)} ${f(ly)} Q${f(lm1x)} ${f(lm1y)} ${f(px)} ${f(py)} Q${f(rm1x)} ${f(rm1y)} ${f(rx)} ${f(ry)}" fill="none" stroke="${palette.ridge}" stroke-width="1.45" stroke-linejoin="round" opacity="0.86"/>`;
  out += `<path d="M${f(px)} ${f(py)} L${f(sx1)} ${f(sy1)} L${f(sx2)} ${f(sy2)}" fill="none" stroke="${palette.ridge}" stroke-width="1.0" opacity="0.58"/>`;
  return out;
}

function drawMountainRange(spineLi, count, sizeW, sizeH, spreadLi, rng, tone = 'mid', scaleFn = P) {
  const peaks = [];
  for (let i = 0; i < count; i++) {
    const u = count === 1 ? 0.5 : i / (count - 1);
    const seg = u * (spineLi.length - 1);
    const idx = Math.min(spineLi.length - 2, Math.floor(seg));
    const localT = seg - idx;
    const a = spineLi[idx], b = spineLi[idx + 1];
    const tt = Math.max(0, Math.min(1, localT + (rng() - 0.5) * 0.14));
    const [x, y] = scaleFn(a[0] + (b[0] - a[0]) * tt + (rng() - 0.5) * spreadLi * 2, a[1] + (b[1] - a[1]) * tt + (rng() - 0.5) * spreadLi * 1.4);
    const prominence = 0.68 + 0.52 * Math.sin(u * Math.PI);
    peaks.push({ x, y, w: sizeW * prominence * (0.78 + rng() * 0.45), h: sizeH * prominence * (0.74 + rng() * 0.52) });
  }
  peaks.sort((a, b) => a.y - b.y);
  return peaks.map(p => drawPeak(p.x, p.y, p.w, p.h, rng, tone)).join('');
}

function badge(code, x, y, anchor = 'start', small = false) {
  const fs = small ? 11.5 : 12.5;
  const bw = small ? 35 : 38;
  const bh = small ? 16 : 18;
  let bx = x;
  if (anchor === 'middle') bx = x - bw / 2;
  else if (anchor === 'end') bx = x - bw;
  const by = y - bh / 2;
  return `<g data-s-code="${code}"><rect x="${f(bx)}" y="${f(by)}" width="${bw}" height="${bh}" rx="3" fill="#0f2827" stroke="#d5b36e" stroke-width="1.05" opacity="0.96"/><text x="${f(bx + bw / 2)}" y="${f(by + bh - 4.2)}" font-family="'Noto Sans CJK SC',sans-serif" font-size="${fs}" font-weight="700" fill="#f6dda1" text-anchor="middle" letter-spacing="0.4">${code}</text></g>`;
}

function placeLabel(text, x, y, opts = {}) {
  const {
    size = 19,
    weight = 'bold',
    color = '#fff0cd',
    stroke = '#102c2b',
    sw = 4.5,
    anchor = 'middle',
    ls = 1.5,
    code = null,
    sub = null,
    subSize = 12.5,
    subColor = '#b3d0c4',
    subDy = 24,
    badgePos = 'right',
    badgeGap = 8,
    badgeDy = 0,
    smallBadge = false
  } = opts;
  const textSvg = `<text x="${f(x)}" y="${f(y)}" font-family="'Noto Serif CJK SC','Songti SC',serif" font-size="${size}" font-weight="${weight}" fill="${color}" stroke="${stroke}" stroke-width="${sw}" paint-order="stroke" stroke-linejoin="round" text-anchor="${anchor}" letter-spacing="${ls}">${esc(text)}</text>`;
  const subSvg = sub ? `<text x="${f(x)}" y="${f(y + subDy)}" font-family="'Noto Sans CJK SC',sans-serif" font-size="${subSize}" font-weight="500" fill="${subColor}" stroke="${stroke}" stroke-width="3.2" paint-order="stroke" stroke-linejoin="round" text-anchor="${anchor}" letter-spacing="0.5">${esc(sub)}</text>` : '';

  let badgeSvg = '';
  if (code) {
    const estW = text.length * size + Math.max(0, text.length - 1) * ls;
    if (badgePos === 'right') {
      const rx = anchor === 'start' ? x + estW + badgeGap : anchor === 'end' ? x + badgeGap : x + estW / 2 + badgeGap;
      badgeSvg = badge(code, rx, y - size * 0.36 + badgeDy, 'start', smallBadge);
    } else if (badgePos === 'left') {
      const lx = anchor === 'end' ? x - estW - badgeGap : anchor === 'start' ? x - badgeGap : x - estW / 2 - badgeGap;
      badgeSvg = badge(code, lx, y - size * 0.36 + badgeDy, 'end', smallBadge);
    } else if (badgePos === 'below') {
      const by = sub ? y + subDy + 21 + badgeDy : y + 19 + badgeDy;
      badgeSvg = badge(code, x, by, 'middle', smallBadge);
    } else if (badgePos === 'above') {
      badgeSvg = badge(code, x, y - size - 13 + badgeDy, 'middle', smallBadge);
    }
  }
  return { label: textSvg + subSvg, badge: badgeSvg };
}

export function buildSixWarAtlasSVG() {
  const rng = makeRng(20261224);

  const shorePtsLi = [
    [1010, 1240], [990, 1080], [935, 960], [875, 845], [840, 745],
    [872, 650], [898, 560], [936, 465], [968, 365], [952, 260],
    [986, 155], [1005, 65], [982, -10], [1024, -68], [978, -145],
    [965, -245], [918, -335], [888, -425], [862, -505], [786, -545],
    [762, -605], [735, -670], [790, -720], [755, -795], [685, -860],
    [605, -920], [560, -1060]
  ];
  const shorePx = shorePtsLi.map(([x, y]) => P(x, y));
  const seaPath = smoothPath(shorePx) + ` L 2160 2100 L 2160 140 Z`;
  const waveBand = (dxLi) => smoothPath(shorePtsLi.map(([x, y]) => P(x + dxLi, y)));

  const riverLi = [
    [-1180, 150], [-1020, 110], [-880, 92], [-760, 78], [-645, 58],
    [-530, 34], [-405, 16], [-275, 4], [-140, 10], [0, 0],
    [135, 6], [260, -24], [395, 12], [530, -30], [670, -16],
    [810, -40], [965, -35], [1038, -46]
  ];
  const riverPath = smoothPath(riverLi.map(([x, y]) => P(x, y)));

  const canalLi = [
    [0, 0], [82, 48], [168, 72], [245, 175], [328, 222], [405, 285],
    [488, 338], [565, 385], [655, 458], [760, 542], [872, 622], [902, 636]
  ];
  const canalPath = smoothPath(canalLi.map(([x, y]) => P(x, y)));

  const southMainLi = [
    [0, 0], [90, -52], [178, -98], [268, -168], [348, -252],
    [438, -342], [520, -440], [615, -535], [705, -595], [778, -622]
  ];
  const southMainPath = smoothPath(southMainLi.map(([x, y]) => P(x, y)));
  const southFork1 = smoothPath([[520, -440], [612, -455], [712, -488], [805, -532]].map(([x, y]) => P(x, y)));
  const southFork2 = smoothPath([[615, -535], [685, -625], [735, -700], [772, -745]].map(([x, y]) => P(x, y)));
  const southFork3 = smoothPath([[438, -342], [472, -458], [505, -565], [565, -660], [685, -775]].map(([x, y]) => P(x, y)));

  const shuoRiverLi = [
    [-980, 1085], [-810, 995], [-660, 915], [-525, 868], [-390, 918],
    [-255, 1015], [-100, 1080], [90, 1140], [280, 1110], [450, 1045], [650, 1070], [820, 1145]
  ];
  const shuoRiverPath = smoothPath(shuoRiverLi.map(([x, y]) => P(x, y)));

  const jinyangBrook = smoothPath([[-340, 610], [-290, 520], [-265, 450], [-210, 320], [-190, 175], [-140, 10]].map(([x, y]) => P(x, y)));
  const xuanqiuBrook = smoothPath([[-690, -520], [-610, -455], [-525, -410], [-450, -320], [-360, -195], [-275, 4]].map(([x, y]) => P(x, y)));

  const lakePath = smoothPath([
    [168, 165], [192, 212], [248, 232], [308, 210], [332, 165],
    [304, 128], [240, 118], [186, 132]
  ].map(([x, y]) => P(x, y)), true);

  const [dlx, dly] = P(1014, -44);
  const linjinDeltaSvg = `<ellipse cx="${dlx}" cy="${dly - 8}" rx="12" ry="4" fill="#2d5f57" stroke="#8fc4bc" stroke-width="0.9"/><ellipse cx="${dlx + 12}" cy="${dly + 8}" rx="9" ry="3.2" fill="#2d5f57" stroke="#8fc4bc" stroke-width="0.8"/>`;

  const terrainJinyangPlateau = smoothPath([[-470, 330], [-440, 640], [-160, 665], [-108, 430], [-155, 290], [-360, 260]].map(([x, y]) => P(x, y)), true);
  const terrainDuochengHigh = smoothPath([[-1120, 480], [-820, 520], [-460, 320], [-420, 100], [-640, -140], [-1120, -190]].map(([x, y]) => P(x, y)), true);
  const terrainXuanqiuTable = smoothPath([[-1080, -180], [-420, -190], [-265, -420], [-310, -760], [-740, -860], [-1090, -740]].map(([x, y]) => P(x, y)), true);
  const terrainShuoSteppe = smoothPath([[-1150, 1210], [1020, 1210], [950, 810], [520, 745], [200, 690], [-120, 735], [-520, 765], [-1150, 710]].map(([x, y]) => P(x, y)), true);
  const terrainShangjingPlain = smoothPath([[210, 620], [820, 640], [890, 340], [720, 240], [360, 210], [200, 400]].map(([x, y]) => P(x, y)), true);
  const terrainCangwuMarsh = smoothPath([[370, -340], [660, -350], [820, -490], [770, -760], [510, -820], [350, -610]].map(([x, y]) => P(x, y)), true);
  const terrainSaltFlats = smoothPath([[865, -80], [1010, -85], [970, -255], [890, -265], [855, -175]].map(([x, y]) => P(x, y)), true);
  const terrainShuoFarming = smoothPath([[-680, 960], [-420, 985], [-260, 910], [-350, 810], [-560, 815], [-700, 880]].map(([x, y]) => P(x, y)), true);

  const bufferPath = smoothPath([
    [160, 95], [305, 86], [460, 95], [630, 82], [800, 74], [860, 58],
    [872, -110], [780, -124], [610, -108], [440, -102], [285, -96], [160, -75]
  ].map(([x, y]) => P(x, y)), true);

  const borderJingji = smoothPath([
    [-165, 118], [160, 110], [162, -145], [80, -182], [-155, -180], [-198, -105], [-192, 42]
  ].map(([x, y]) => P(x, y)), true);

  const shuoFrontierPts = [[-1140, 680], [-740, 725], [-430, 742], [-145, 705], [90, 645], [320, 690], [610, 710], [860, 690]].map(([x, y]) => P(x, y));
  const borderLines = [
    smoothPath(shuoFrontierPts),
    smoothPath([[-495, 735], [-455, 515], [-415, 320], [-255, 120]].map(([x, y]) => P(x, y))),
    smoothPath([[-48, 690], [-42, 470], [-28, 250], [40, 112]].map(([x, y]) => P(x, y))),
    smoothPath([[555, 228], [710, 215], [835, 200], [970, 195]].map(([x, y]) => P(x, y))),
    smoothPath([[580, -295], [750, -305], [912, -320]].map(([x, y]) => P(x, y))),
    smoothPath([[80, -182], [185, -350], [275, -510], [245, -720], [180, -1020]].map(([x, y]) => P(x, y))),
    smoothPath([[-1140, -145], [-760, -110], [-460, -68], [-198, -105]].map(([x, y]) => P(x, y)))
  ];

  let wallTicks = '';
  for (let i = -1080; i <= 820; i += 65) {
    if (i > 40 && i < 140) continue;
    const [wx, wy] = P(i, 712 - Math.abs(i - 90) * 0.01 + Math.sin(i / 280) * 26);
    wallTicks += `<rect x="${f(wx - 2)}" y="${f(wy - 2)}" width="4" height="4" fill="#d88c72" opacity="0.68"/>`;
  }

  const mainRoads = [
    smoothPath([[-640, 165], [-460, 130], [-240, 88], [0, 0]].map(([x, y]) => P(x, y))),
    smoothPath([[-265, 450], [-195, 300], [-100, 150], [0, 0]].map(([x, y]) => P(x, y))),
    smoothPath([[565, 385], [405, 285], [245, 210], [115, 112], [0, 0]].map(([x, y]) => P(x, y))),
    smoothPath([[965, -35], [790, 22], [580, 32], [390, 42], [195, 34], [0, 0]].map(([x, y]) => P(x, y))),
    smoothPath([[-525, -410], [-435, -245], [-265, -135], [-125, -55], [0, 0]].map(([x, y]) => P(x, y))),
    smoothPath([[615, -535], [485, -395], [320, -240], [150, -105], [0, 0]].map(([x, y]) => P(x, y)))
  ];

  const secondaryRoads = [
    smoothPath([[145, 1150], [118, 860], [90, 645], [100, 430], [72, 220], [0, 0]].map(([x, y]) => P(x, y))),
    smoothPath([[0, -16], [0, -76]].map(([x, y]) => P(x, y))),
    smoothPath([[-525, -410], [-395, -310], [-260, -245], [-135, -152], [-18, -80]].map(([x, y]) => P(x, y))),
    smoothPath([[-640, 165], [-615, 25], [-590, -80], [-565, -250], [-525, -410]].map(([x, y]) => P(x, y))),
    smoothPath([[565, 385], [690, 300], [790, 215], [880, 95], [965, -35]].map(([x, y]) => P(x, y))),
    smoothPath([[-280, 635], [-165, 480], [-52, 295], [-15, 145], [0, 0]].map(([x, y]) => P(x, y)))
  ];

  const seaLane = smoothPath([
    [1018, -35], [1085, -140], [1085, -330], [1045, -515], [945, -625], [850, -670]
  ].map(([x, y]) => P(x, y)));

  const mountainsSvg = [
    drawMountainRange([[-1060, 430], [-880, 390], [-740, 355], [-595, 325]], 18, 86, 84, 58, rng, 'dark'),
    drawMountainRange([[-1090, 235], [-850, 200], [-615, 130], [-430, 96]], 14, 62, 64, 34, rng, 'mid'),
    drawMountainRange([[-1090, -35], [-860, -50], [-615, -62], [-440, -58]], 13, 60, 60, 34, rng, 'mid'),
    drawMountainRange([[-680, 720], [-470, 745], [-260, 735], [-105, 710]], 16, 74, 72, 38, rng, 'cold'),
    drawMountainRange([[-58, 635], [-52, 485], [-46, 365]], 11, 68, 72, 26, rng, 'cold'),
    drawMountainRange([[210, 695], [380, 715], [560, 705], [760, 685]], 15, 72, 66, 36, rng, 'cold'),
    drawMountainRange([[670, 250], [785, 215], [885, 175]], 10, 62, 56, 32, rng, 'mid'),
    drawMountainRange([[-1050, -320], [-950, -540], [-780, -760], [-520, -830]], 16, 74, 68, 48, rng, 'south'),
    drawMountainRange([[220, -290], [265, -445], [275, -585], [225, -750]], 15, 78, 72, 40, rng, 'south'),
    drawMountainRange([[360, -790], [500, -825], [610, -860]], 7, 52, 46, 28, rng, 'south')
  ].join('\n    ');

  let towns47Svg = '';
  for (let i = 0; i < 24; i++) {
    const t = i / 23;
    const lx = 225 + t * 650;
    const bank = i % 2 === 0 ? 1 : -1;
    const ly = -12 + Math.sin(t * 9.5) * 20 + bank * (20 + (i % 3) * 14);
    const [tx, ty] = P(lx, ly);
    towns47Svg += `<circle cx="${tx}" cy="${ty}" r="3.4" fill="#f3d999" stroke="#153230" stroke-width="1.2" opacity="0.88"/>`;
  }

  let zhai18Svg = '';
  const zhaiOffsets = [
    [535, -575], [568, -608], [608, -635], [645, -602], [678, -568], [712, -595],
    [668, -670], [625, -692], [585, -678], [715, -662], [738, -632], [512, -518],
    [742, -545], [768, -585], [645, -482], [685, -515], [565, -485], [622, -738]
  ];
  for (const [lx, ly] of zhaiOffsets) {
    const [zx, zy] = P(lx, ly);
    zhai18Svg += `<polygon points="${f(zx)},${f(zy - 4.2)} ${f(zx + 4.2)},${f(zy)} ${f(zx)},${f(zy + 4.2)} ${f(zx - 4.2)},${f(zy)}" fill="#8bd1b8" stroke="#11302b" stroke-width="1.1" opacity="0.86"/>`;
  }

  let cities24Svg = '';
  const xqCities = [
    [-615, -335], [-660, -370], [-715, -405], [-745, -455], [-695, -488], [-640, -515],
    [-585, -495], [-555, -560], [-612, -610], [-680, -640], [-740, -595], [-788, -525],
    [-815, -460], [-775, -395], [-690, -310], [-605, -268], [-530, -255], [-470, -505],
    [-415, -465], [-380, -525], [-455, -612], [-525, -650], [-615, -685], [-735, -670]
  ];
  for (const [lx, ly] of xqCities) {
    const [cx, cy] = P(lx, ly);
    cities24Svg += `<circle cx="${cx}" cy="${cy}" r="3.2" fill="#e6cfa0" stroke="#163532" stroke-width="1.1" opacity="0.78"/>`;
  }

  const bayIslands = [
    [825, -635, 13, 6], [860, -615, 9, 5], [888, -645, 14, 7], [842, -680, 10, 5],
    [810, -708, 12, 6], [865, -722, 16, 7], [912, -692, 8, 4], [790, -755, 11, 5],
    [835, -768, 9, 4], [882, -772, 12, 5], [935, -612, 8, 4], [755, -830, 11, 5]
  ].map(([lx, ly, rx, ry]) => {
    const [ix, iy] = P(lx, ly);
    return `<ellipse cx="${ix}" cy="${iy}" rx="${rx}" ry="${ry}" fill="#224e47" stroke="#85afa4" stroke-width="1.1"/>`;
  }).join('');

  let gridLines = '';
  let ticksSvg = '';
  for (let li = -1000; li <= 1200; li += 200) {
    const [px] = P(li, 0);
    if (px > MAP_CONFIG.main.x && px < MAP_CONFIG.main.x + MAP_CONFIG.main.w) {
      gridLines += `<line x1="${px}" y1="${MAP_CONFIG.main.y}" x2="${px}" y2="${MAP_CONFIG.main.y + MAP_CONFIG.main.h}"/>`;
      const txt = li > 0 ? `+${li}` : `${li}`;
      ticksSvg += `<line x1="${px}" y1="${MAP_CONFIG.main.y - 6}" x2="${px}" y2="${MAP_CONFIG.main.y}" stroke="#dfc18b" stroke-width="1.2"/>`;
      ticksSvg += `<text x="${px}" y="${MAP_CONFIG.main.y - 10}" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#c7b58b" text-anchor="middle">${txt}</text>`;
      ticksSvg += `<line x1="${px}" y1="${MAP_CONFIG.main.y + MAP_CONFIG.main.h}" x2="${px}" y2="${MAP_CONFIG.main.y + MAP_CONFIG.main.h + 6}" stroke="#dfc18b" stroke-width="1.2"/>`;
      ticksSvg += `<text x="${px}" y="${MAP_CONFIG.main.y + MAP_CONFIG.main.h + 22}" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#c7b58b" text-anchor="middle">${txt}</text>`;
    }
  }
  for (let li = -1000; li <= 1200; li += 200) {
    const [, py] = P(0, li);
    if (py > MAP_CONFIG.main.y && py < MAP_CONFIG.main.y + MAP_CONFIG.main.h) {
      gridLines += `<line x1="${MAP_CONFIG.main.x}" y1="${py}" x2="${MAP_CONFIG.main.x + MAP_CONFIG.main.w}" y2="${py}"/>`;
      const txt = li > 0 ? `+${li}` : `${li}`;
      ticksSvg += `<line x1="${MAP_CONFIG.main.x - 6}" y1="${py}" x2="${MAP_CONFIG.main.x}" y2="${py}" stroke="#dfc18b" stroke-width="1.2"/>`;
      ticksSvg += `<text x="${MAP_CONFIG.main.x - 12}" y="${py + 4}" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#c7b58b" text-anchor="end">${txt}</text>`;
    }
  }

  const drawCity = (id, kind) => {
    const [lx, ly] = E(id).li;
    const [x, y] = P(lx, ly);
    if (kind === 'old-capital') {
      return `<g transform="translate(${x} ${y})"><circle r="19" fill="#132e2d" stroke="#d9b974" stroke-width="2" stroke-dasharray="5 3"/><rect x="-10" y="-10" width="20" height="20" fill="#163532" stroke="#f0d390" stroke-width="2"/><rect x="-4.5" y="-4.5" width="9" height="9" fill="#c8ab6f"/></g>`;
    }
    if (kind === 'vice-capital') {
      return `<g transform="translate(${x} ${y})"><circle r="17" fill="#153230" stroke="#f5d996" stroke-width="2.2"/><circle r="12" fill="none" stroke="#c8ab6f" stroke-width="1.2"/><rect x="-5.5" y="-5.5" width="11" height="11" fill="#f5d996"/></g>`;
    }
    if (kind === 'capital') {
      return `<g transform="translate(${x} ${y})"><circle r="14.5" fill="#153230" stroke="#f5d996" stroke-width="2.2"/><rect x="-5.5" y="-5.5" width="11" height="11" fill="#f5d996"/></g>`;
    }
    if (kind === 'academy') {
      return `<g transform="translate(${x} ${y})"><circle r="13" fill="#163a35" stroke="#a6dcc5" stroke-width="1.8"/><path d="M-8 5 H8 V2 H-8 Z M-6 2 V-3 H6 V2 M-9 -3 L0 -9 L9 -3 Z" fill="#e9dfc3" stroke="#163a35" stroke-width="0.9"/></g>`;
    }
    if (kind === 'fort') {
      return `<g transform="translate(${x} ${y})"><rect x="-8" y="-7" width="16" height="14" fill="#233b39" stroke="#e4c37d" stroke-width="1.8"/><path d="M-8 -7 V-10 H-4 V-7 H-2 V-10 H2 V-7 H4 V-10 H8 V-7" fill="#e4c37d"/></g>`;
    }
    if (kind === 'pass') {
      return `<g transform="translate(${x} ${y})"><path d="M-13 -9 H13 V9 H5 V2 A5 5 0 0 0 -5 2 V9 H-13 Z" fill="#9e392a" stroke="#f0cd87" stroke-width="1.8"/></g>`;
    }
    if (kind === 'foundry') {
      return `<g transform="translate(${x} ${y})"><rect x="-7.5" y="-7.5" width="15" height="15" rx="2" fill="#463228" stroke="#e0a969" stroke-width="1.6"/><path d="M-4 3 H4 M0 -4 V4" stroke="#f3cf95" stroke-width="1.8"/></g>`;
    }
    if (kind === 'salt') {
      return `<g transform="translate(${x} ${y})"><rect x="-8" y="-8" width="16" height="16" fill="#2b4540" stroke="#e3d5a5" stroke-width="1.4"/><path d="M-8 0 H8 M0 -8 V8" stroke="#e3d5a5" stroke-width="1.1"/></g>`;
    }
    return `<circle cx="${x}" cy="${y}" r="6.5" fill="#fff0cd" stroke="#1d3c39" stroke-width="1.8"/>`;
  };

  // 主图全部地名均从 S_ENTITIES 单一数据源读取
  const items = [];
  const addItem = (id, opts) => {
    const ent = E(id);
    const [x, y] = P(ent.li[0], ent.li[1]);
    items.push(placeLabel(ent.mapLabel, x + (opts.dx || 0), y + (opts.dy || 0), {
      ...opts,
      code: ent.id,
      sub: opts.useSub ? ent.sub : (opts.sub || null)
    }));
  };

  const s01 = E('S01');
  const [slx, sly] = P(s01.li[0], s01.li[1]);
  const plaqueText = s01.mapLabel;
  const plaqueW = Math.max(106, plaqueText.length * 26 + 28);
  const suolongPlaque = `<rect x="${f(slx - plaqueW / 2)}" y="${f(sly + 11)}" width="${f(plaqueW)}" height="29" rx="2" fill="#a43829" stroke="#f2cf88" stroke-width="1.6"/>`;
  items.push({
    label: suolongPlaque
      + `<text x="${slx}" y="${f(sly + 34)}" font-family="'Noto Serif CJK SC',serif" font-size="22.5" font-weight="bold" fill="#fff2d0" text-anchor="middle" letter-spacing="3.5">${esc(plaqueText)}</text>`
      + `<text x="${slx}" y="${f(sly - 46)}" font-family="'Noto Sans CJK SC',sans-serif" font-size="12.5" font-weight="600" fill="#f6d898" stroke="#102c2b" stroke-width="3.2" paint-order="stroke" text-anchor="middle" letter-spacing="1.2">${esc(s01.sub)}</text>`,
    badge: badge(s01.id, slx - plaqueW / 2 - 7, sly + 25.5, 'end', false)
  });

  addItem('S02', { size: 25.5, color: '#f3dbab', dy: 46, badgePos: 'below', badgeDy: 2, useSub: true, subColor: '#ccb583', subSize: 12.5, subDy: 22 });
  addItem('S04', { size: 13, weight: '500', color: '#ebd09a', anchor: 'start', dx: 64, dy: 12, ls: 0.6, badgePos: 'right', badgeGap: 6, smallBadge: true });

  addItem('S50', { size: 27, dy: -26, badgePos: 'right', useSub: true, subDy: 59, subSize: 12.5 });
  addItem('S51', { size: 27, dx: -16, dy: -26, anchor: 'middle', badgePos: 'left', useSub: true, subDy: 58, subSize: 12.5 });
  addItem('S52', { size: 27, dx: -10, dy: 44, badgePos: 'below', badgeDy: 2, useSub: true, subSize: 12.5, subDy: 23 });
  addItem('S53', { size: 27, dx: 4, dy: -26, badgePos: 'right', useSub: true, subDy: 59, subSize: 12.5 });
  addItem('S54', { size: 27, dy: -26, badgePos: 'right', useSub: true, subColor: '#ebd4a2', subDy: 60, subSize: 12.5 });
  addItem('S55', { size: 27, dx: -30, dy: 8, anchor: 'end', badgePos: 'left', useSub: true, subDy: 23, subSize: 12.5 });

  addItem('S56', { size: 17.5, color: '#d7f2e5', anchor: 'start', dx: 18, dy: 5, badgePos: 'right', smallBadge: true });
  addItem('S57', { size: 17.5, color: '#f5dfb2', dy: -20, badgePos: 'right', smallBadge: true });
  addItem('S58', { size: 17.5, color: '#fff0cc', dy: -16, badgePos: 'right', smallBadge: true });
  addItem('S59', { size: 17.5, color: '#fce7b7', dy: 58, badgePos: 'below', badgeDy: 2, useSub: true, subColor: '#e5ca8f', subSize: 12.5, subDy: 22 });
  addItem('S60', { size: 16, color: '#b4e5d3', dx: -16, dy: 30, anchor: 'end', badgePos: 'below', badgeDy: 2, smallBadge: true });
  addItem('S61', { size: 15.5, color: '#f4c995', dx: -18, dy: 5, anchor: 'end', badgePos: 'left', smallBadge: true });
  addItem('S62', { size: 15.5, color: '#f0e2b5', dx: -18, dy: 5, anchor: 'end', badgePos: 'left', smallBadge: true });
  addItem('S63', { size: 15.5, color: '#d9ebd9', dx: 16, dy: 20, anchor: 'start', badgePos: 'right', smallBadge: true });
  addItem('S64', { size: 15, weight: '500', color: '#dcd2b1', dx: -6, dy: 54, badgePos: 'below', badgeDy: 2, smallBadge: true });

  addItem('S10', { size: 18.5, color: '#cfe0d6', ls: 3, dy: -22, badgePos: 'right', smallBadge: true });
  addItem('S11', { size: 18.5, color: '#c8dbe0', ls: 3, dy: -22, badgePos: 'right', smallBadge: true });
  addItem('S12', { size: 18, color: '#d4e4e6', ls: 2.5, dy: -66, badgePos: 'above', badgeDy: -4, smallBadge: true });
  addItem('S13', { size: 22, color: '#ffe5c4', stroke: '#5a1e17', sw: 4.5, dx: 22, dy: 5, anchor: 'start', badgePos: 'right', useSub: true, subColor: '#f0c6b3', subSize: 12.5, subDy: 22 });
  addItem('S14', { size: 18, color: '#c8dbe0', ls: 3, dy: -22, badgePos: 'right', smallBadge: true });
  addItem('S15', { size: 18, color: '#cfe0d6', ls: 2.5, dy: -36, badgePos: 'right', smallBadge: true });
  addItem('S16', { size: 20, color: '#dff1e9', ls: 4, dy: -16, badgePos: 'right', smallBadge: true });
  addItem('S17', { size: 20, color: '#b9e0cf', ls: 4, dy: -2, badgePos: 'below', badgeDy: 2, useSub: true, subColor: '#98ccb7', subSize: 12.5, subDy: 22, smallBadge: true });

  addItem('S20', { size: 14.5, weight: '500', color: '#e5ca8f', dx: -8, dy: 26, badgePos: 'below', badgeDy: 2, smallBadge: true });
  addItem('S21', { size: 14.5, weight: '500', color: '#e5ca8f', dx: -16, dy: 6, anchor: 'end', badgePos: 'left', smallBadge: true });

  addItem('S30', { size: 22, color: '#9ed8ce', ls: 4, dy: -24, badgePos: 'right', smallBadge: true });
  addItem('S31', { size: 17, color: '#9ed8ce', ls: 1.5, dx: -52, dy: 4, anchor: 'end', badgePos: 'left', smallBadge: true });
  addItem('S32', { size: 17, color: '#9ed8ce', ls: 1.5, dx: 20, dy: -8, anchor: 'start', badgePos: 'right', smallBadge: true });
  addItem('S33', { size: 18, color: '#a8e3df', ls: 2, dy: -16, badgePos: 'right', smallBadge: true });
  addItem('S34', { size: 16, color: '#a8d5cf', dx: 20, dy: 40, anchor: 'start', badgePos: 'below', badgeDy: 2, smallBadge: true });
  addItem('S35', { size: 29, color: '#9ec9c5', ls: 10, dy: -4, badgePos: 'below', badgeDy: 10 });
  addItem('S36', { size: 15.5, color: '#9ad3d0', dx: 16, dy: 4, anchor: 'start', badgePos: 'below', badgeDy: 2, smallBadge: true });

  addItem('S80', { size: 20, color: '#cfd9d4', ls: 4, dy: -2, badgePos: 'below', badgeDy: 2, useSub: true, subColor: '#9fb4b0', subSize: 12.5, subDy: 22, smallBadge: true });
  addItem('S81', { size: 20, color: '#d6dec8', ls: 3, dy: -2, badgePos: 'below', badgeDy: 2, useSub: true, subColor: '#a6b79f', subSize: 12.5, subDy: 22, smallBadge: true });
  addItem('S82', { size: 15.5, color: '#f0cbb0', dx: 18, dy: 6, anchor: 'start', badgePos: 'right', smallBadge: true });

  const watermarks = [
    ['大  朔', 40, 1030, 48, '#a8b8b6', 0.22],
    ['铎 城 道', -870, 195, 34, '#d9c598', 0.21],
    ['晋 阳 道', -275, 535, 30, '#d9c598', 0.16],
    ['上 京 道', 640, 505, 32, '#d9c598', 0.21],
    ['临 津 道', 825, -245, 28, '#d9c598', 0.18],
    ['玄 丘 道', -790, -280, 32, '#d9c598', 0.20],
    ['苍 梧 道', 475, -675, 30, '#9bd0be', 0.20],
    ['京  畿', -95, -135, 22, '#f0ce84', 0.26]
  ].map(([t, lx, ly, sz, col, op]) => {
    const [x, y] = P(lx, ly);
    return `<text x="${x}" y="${y}" font-family="'Noto Serif CJK SC',serif" font-size="${sz}" font-weight="bold" fill="${col}" opacity="${op}" text-anchor="middle" letter-spacing="4">${t}</text>`;
  }).join('');

  const [ax1, ay1] = P(MAP_CONFIG.inset.minX, MAP_CONFIG.inset.maxY);
  const [ax2, ay2] = P(MAP_CONFIG.inset.maxX, MAP_CONFIG.inset.minY);
  const insetBoxOnMain = `<rect x="${ax1}" y="${ay1}" width="${f(ax2 - ax1)}" height="${f(ay2 - ay1)}" fill="none" stroke="#f5d48a" stroke-width="1.6" stroke-dasharray="8 5" opacity="0.72"/><text x="${f(ax1 + 6)}" y="${f(ay1 - 7)}" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#f5d48a" font-weight="600">A · 右侧京畿详图范围</text>`;

  // ====== INSET A: 京畿腹心与锁龙三道分水详图（地名同步读取 S_ENTITIES） ======
  const iRiverMain = smoothPath([[-175, 16], [-115, 6], [-58, 12], [-18, 2], [0, 0], [56, 2], [118, -10], [185, -16], [275, -6]].map(([x, y]) => IA(x, y)));
  const iCanal = smoothPath([[0, 4], [48, 22], [108, 42], [168, 56], [218, 72], [272, 102]].map(([x, y]) => IA(x, y)));
  const iSouth = smoothPath([[0, -4], [52, -26], [115, -56], [188, -94], [272, -134]].map(([x, y]) => IA(x, y)));
  const iXuanqiuRoad = smoothPath([[-172, -124], [-96, -98], [-22, -80]].map(([x, y]) => IA(x, y)));
  const iRoyalRoad = smoothPath([[0, -14], [0, -64]].map(([x, y]) => IA(x, y)));
  const iJinyangRoad = smoothPath([[-112, 102], [-58, 56], [0, 14]].map(([x, y]) => IA(x, y)));
  const iDuochengRoad = smoothPath([[-172, 56], [-92, 34], [0, 12]].map(([x, y]) => IA(x, y)));
  const iShangjingRoad = smoothPath([[195, 34], [128, 22], [62, 12], [10, 6]].map(([x, y]) => IA(x, y)));
  const iBeikouRoad = smoothPath([[48, 102], [28, 54], [6, 14]].map(([x, y]) => IA(x, y)));
  const iBuffer = smoothPath([[160, 102], [272, 102], [272, -82], [160, -76]].map(([x, y]) => IA(x, y)), true);
  const [igx, igy] = IA(E('S01').li[0], E('S01').li[1]);
  const [isx, isy] = IA(E('S03').li[0], E('S03').li[1]);
  const [iyx, iyy] = IA(E('S02').li[0], E('S02').li[1]);
  const [itx, ity] = IA(E('S58').li[0], E('S58').li[1]);
  const [ilx1, ily1] = IA(-155, -145);

  const iMountains = [
    drawMountainRange([[-168, 86], [-115, 68], [-72, 56]], 7, 50, 42, 18, rng, 'mid', IA),
    drawMountainRange([[-168, -44], [-125, -42], [-88, -32]], 5, 44, 38, 15, rng, 'mid', IA)
  ].join('');

  let sluiceGates = '';
  for (let i = 0; i < 12; i++) {
    const gy = igy - 36 + i * 6.4;
    sluiceGates += `<rect x="${f(igx - 13)}" y="${f(gy)}" width="26" height="3.8" fill="#173836" stroke="#f4d590" stroke-width="0.9"/>`;
  }

  const insetS01Label = E('S01').name.replace(/·/g, ' · ');
  const insetS02Label = E('S02').mapLabel;
  const insetS03Label = E('S03').mapLabel;
  const insetS04Label = `${E('S04').mapLabel} · 80里`;
  const insetS16Label = `${E('S16').mapLabel}急湍`;
  const insetS20Label = `← 西通${E('S20').mapLabel}`;
  const insetS58Label = E('S58').mapLabel;

  const insetASvg = `
  <g id="panel-inset-a">
    <rect x="2168" y="164" width="976" height="656" rx="4" fill="#112b2a" stroke="#d9b974" stroke-width="1.8"/>
    <rect x="2168" y="164" width="976" height="62" rx="4" fill="#163634"/>
    <line x1="2168" y1="226" x2="3144" y2="226" stroke="#d9b974" stroke-width="1.2" opacity="0.7"/>
    <text x="2192" y="203" font-family="'Noto Serif CJK SC',serif" font-size="25" font-weight="bold" fill="#fff0cd" letter-spacing="2">A · 京畿腹心与锁龙三道分水详图</text>
    <text x="3122" y="202" font-family="'Noto Sans CJK SC',sans-serif" font-size="14" fill="#c7b58b" text-anchor="end">约 2.54× 局部放大 · 十二闸桥一体</text>
    <defs><clipPath id="clip-inset-a"><rect x="2180" y="232" width="952" height="573" rx="2"/></clipPath></defs>
    <g clip-path="url(#clip-inset-a)">
      <rect x="2180" y="232" width="952" height="573" fill="#183b38"/>
      <rect x="2180" y="232" width="952" height="573" fill="url(#grid-fine)"/>
      <path d="${iBuffer}" fill="url(#buffer-hatch)" stroke="#e4bc72" stroke-width="1.3" stroke-dasharray="6 4" opacity="0.65"/>
      ${iMountains}
      <g fill="none" stroke-linecap="round">
        <path d="${iRiverMain}" stroke="#9bd3c9" stroke-width="34" opacity="0.22"/>
        <path d="${iRiverMain}" stroke="#8dc8be" stroke-width="23"/>
        <path d="${iRiverMain}" stroke="#2f6a66" stroke-width="17"/>
        <path d="${iCanal}" stroke="#8dc8be" stroke-width="12"/>
        <path d="${iCanal}" stroke="#2f6a66" stroke-width="8"/>
        <path d="${iSouth}" stroke="#8dc8be" stroke-width="14"/>
        <path d="${iSouth}" stroke="#2f6a66" stroke-width="9.5"/>
      </g>
      <g fill="none" stroke-dasharray="7 5">
        <path d="${iJinyangRoad}" stroke="#e3bf76" stroke-width="2.5"/>
        <path d="${iDuochengRoad}" stroke="#e3bf76" stroke-width="2.5"/>
        <path d="${iShangjingRoad}" stroke="#e3bf76" stroke-width="2.5"/>
        <path d="${iBeikouRoad}" stroke="#f0c09e" stroke-width="2.3"/>
        <path d="${iXuanqiuRoad}" stroke="#dcc084" stroke-width="2.6"/>
        <path d="${iRoyalRoad}" stroke="#f7d996" stroke-width="4.2" stroke-dasharray="none"/>
      </g>
      <ellipse cx="${isx}" cy="${isy}" rx="28" ry="12" fill="#526a62" stroke="#d9d1b6" stroke-width="1.4"/>
      <ellipse cx="${isx}" cy="${isy}" rx="18" ry="6.5" fill="#3a524b" opacity="0.8"/>
      <g>
        <rect x="${f(igx - 16)}" y="${f(igy - 42)}" width="32" height="84" rx="2" fill="#b79659" stroke="#f6dfa8" stroke-width="1.8"/>
        ${sluiceGates}
        <rect x="${f(igx - 24)}" y="${f(igy - 52)}" width="48" height="17" fill="#a43829" stroke="#f2cf88" stroke-width="1.5"/>
        <rect x="${f(igx - 24)}" y="${f(igy + 35)}" width="48" height="17" fill="#a43829" stroke="#f2cf88" stroke-width="1.5"/>
        <rect x="${f(igx - 7)}" y="${f(igy - 36)}" width="14" height="72" fill="#e5c888" opacity="0.9"/>
      </g>
      <g transform="translate(${iyx} ${iyy})">
        <rect x="-46" y="-28" width="92" height="56" rx="2" fill="#173432" stroke="#e4c584" stroke-width="2.4"/>
        <rect x="-40" y="-22" width="80" height="44" fill="none" stroke="#c8ab6f" stroke-width="1" stroke-dasharray="4 3"/>
        <rect x="-18" y="-12" width="36" height="24" fill="#6f281f" stroke="#f2d28e" stroke-width="1.4"/>
        <text y="5" font-family="'Noto Serif CJK SC',serif" font-size="11.5" fill="#fff0cd" text-anchor="middle">皇城</text>
      </g>
      <circle cx="${itx}" cy="${ity}" r="8" fill="#fff0cd" stroke="#1b3a37" stroke-width="2"/>
      <g font-family="'Noto Serif CJK SC',serif" paint-order="stroke" stroke="#102b2a" stroke-width="4">
        <text x="${f(igx - 34)}" y="${f(igy - 74)}" font-size="21" font-weight="bold" fill="#fff2d0" text-anchor="end">${esc(insetS01Label)}</text>
        <text x="${f(igx - 34)}" y="${f(igy - 52)}" font-size="12" fill="#f0d599" text-anchor="end" stroke-width="3">下层十二石闸 · 上层石桥御道 · 都水监</text>
        <text x="${f(isx - 16)}" y="${f(isy + 32)}" font-size="13.5" fill="#dcece6" text-anchor="end" stroke-width="3.2">${esc(insetS03Label)}</text>
        <text x="${f(iyx + 58)}" y="${f(iyy + 2)}" font-size="20" font-weight="bold" fill="#f4dcab">${esc(insetS02Label)}</text>
        <text x="${f(iyx + 58)}" y="${f(iyy + 24)}" font-size="12.5" fill="#cbb483" stroke-width="3">大雍旧都 · 诏不出宫</text>
        <text x="${f(igx + 14)}" y="${f((igy + iyy) / 2 + 12)}" font-size="14" fill="#f7da96" stroke-width="3">${esc(insetS04Label)}</text>
        <text x="${f(itx)}" y="${f(ity - 17)}" font-size="16" font-weight="bold" fill="#fff0cd" text-anchor="middle">${esc(insetS58Label)}</text>
        <text x="${f(itx)}" y="${f(ity + 25)}" font-size="12" fill="#e5ca8f" text-anchor="middle" stroke-width="3">缓冲带西首 · 高氏祖地</text>
        <text x="2306" y="428" font-size="17" fill="#d9eae3">${esc(insetS16Label)}</text>
        <text x="2855" y="346" font-size="14.5" fill="#9fd9d0">北渠</text>
        <text x="2915" y="492" font-size="15.5" fill="#9fd9d0">${esc(E('S30').mapLabel)}正流</text>
        <text x="2860" y="655" font-size="14.5" fill="#9fd9d0">南汊</text>
        <text x="2342" y="625" font-size="14" fill="#e4c686" stroke-width="3">${esc(insetS20Label)}</text>
        <text x="2575" y="268" font-size="12.5" fill="#f0c09e" stroke-width="3">↑ ${esc(E('S13').mapLabel)}来路</text>
        <text x="2308" y="275" font-size="12.5" fill="#e3bf76" stroke-width="3">↖ ${esc(E('S50').mapLabel)}官道</text>
        <text x="2220" y="352" font-size="12.5" fill="#e3bf76" stroke-width="3">← ${esc(E('S53').mapLabel)}</text>
      </g>
      <g class="s-badge-layer">
        ${badge('S01', igx - 24, igy - 81, 'start', true)}
        ${badge('S03', isx - 16, isy + 49, 'end', true)}
        ${badge('S02', iyx + 106, iyy - 4, 'start', true)}
        ${badge('S04', igx + 134, (igy + iyy) / 2 + 7, 'start', true)}
        ${badge('S58', itx + 32, ity - 22, 'start', true)}
        ${badge('S20', 2298, 620, 'end', true)}
        ${badge('S16', 2262, 422, 'end', true)}
      </g>
      <g transform="translate(${ilx1} ${ily1})">
        <rect x="-8" y="-26" width="246" height="46" rx="3" fill="#0d2322" fill-opacity="0.88" stroke="#c7a96d" stroke-width="0.9"/>
        <rect x="0" y="-4" width="108" height="8" fill="#dfc18b"/>
        <rect x="108" y="-4" width="108" height="8" fill="#173836" stroke="#dfc18b" stroke-width="1"/>
        <text x="0" y="-10" font-family="'Noto Sans CJK SC',sans-serif" font-size="11.5" fill="#e5d5ad">0</text>
        <text x="108" y="-10" font-family="'Noto Sans CJK SC',sans-serif" font-size="11.5" fill="#e5d5ad" text-anchor="middle">50</text>
        <text x="216" y="-10" font-family="'Noto Sans CJK SC',sans-serif" font-size="11.5" fill="#e5d5ad" text-anchor="end">100 里</text>
        <text x="0" y="15" font-family="'Noto Sans CJK SC',sans-serif" font-size="11" fill="#a8c2b9">御道 80 里 ≈ 重骑半日驰抵${esc(E('S02').mapLabel)}</text>
      </g>
    </g>
    <rect x="2180" y="232" width="952" height="573" fill="none" stroke="#c7a96d" stroke-width="1.2" opacity="0.8"/>
  </g>`;

  // ====== LEGEND PANEL ======
  const legendItems = [
    ['oldcap', `正都旧城（${E('S02').mapLabel}）`],
    ['vicecap', `龙兴陪都（${E('S54').mapLabel}）`],
    ['cap', '六道治所'],
    ['pass', `巨闸雄关 / ${E('S13').mapLabel}`],
    ['acad', E('S56').mapLabel],
    ['fort', '边镇 / 护堤军屯'],
    ['town', '漕镇 / 盐场 / 水寨'],
    ['jingji', '京畿直辖界'],
    ['border', '六道政区 / 北塞界'],
    ['buffer', '三方拉锯缓冲带'],
    ['mainroad', '汇关主官道'],
    ['secroad', '次级战略通道'],
    ['sealane', '东海近海航线'],
    ['river', `${E('S30').mapLabel} / 人工渠汊`],
    ['marsh', '蓄洪泽 / 盐滩 / 水泽']
  ];
  const legendIcon = (kind, x, y) => {
    switch (kind) {
      case 'oldcap': return `<circle cx="${x}" cy="${y}" r="8.5" fill="#132e2d" stroke="#d9b974" stroke-width="1.4" stroke-dasharray="3 2"/><rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" fill="#163532" stroke="#f0d390" stroke-width="1.3"/>`;
      case 'vicecap': return `<circle cx="${x}" cy="${y}" r="8.5" fill="#153230" stroke="#f5d996" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="5.5" fill="none" stroke="#c8ab6f" stroke-width="0.9"/><rect x="${x - 2.5}" y="${y - 2.5}" width="5" height="5" fill="#f5d996"/>`;
      case 'cap': return `<circle cx="${x}" cy="${y}" r="7.5" fill="#153230" stroke="#f5d996" stroke-width="1.6"/><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#f5d996"/>`;
      case 'pass': return `<path d="M${x - 8} ${y - 6} H${x + 8} V${y + 6} H${x + 3} V${y + 1} A3 3 0 0 0 ${x - 3} ${y + 1} V${y + 6} H${x - 8} Z" fill="#9e392a" stroke="#f0cd87" stroke-width="1.2"/>`;
      case 'acad': return `<path d="M${x - 7} ${y + 5} H${x + 7} V${y + 1} H${x - 7} Z M${x - 8} ${y + 1} L${x} ${y - 7} L${x + 8} ${y + 1} Z" fill="#e9dfc3" stroke="#163a35" stroke-width="0.9"/>`;
      case 'fort': return `<rect x="${x - 6}" y="${y - 5}" width="12" height="10" fill="#233b39" stroke="#e4c37d" stroke-width="1.4"/>`;
      case 'town': return `<circle cx="${x - 6}" cy="${y}" r="3.4" fill="#fff0cd" stroke="#1d3c39" stroke-width="1"/><polygon points="${x + 5},${y - 4} ${x + 9},${y} ${x + 5},${y + 4} ${x + 1},${y}" fill="#8bd1b8"/>`;
      case 'jingji': return `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#f2cf7f" stroke-width="2.4" stroke-dasharray="6 3"/>`;
      case 'border': return `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#c9b484" stroke-width="1.8" stroke-dasharray="10 4 2 4"/>`;
      case 'buffer': return `<rect x="${x - 14}" y="${y - 7}" width="28" height="14" fill="url(#buffer-hatch)" stroke="#e4bc72" stroke-width="1"/>`;
      case 'mainroad': return `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#e3bf76" stroke-width="2.8" stroke-dasharray="6 4"/>`;
      case 'secroad': return `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#cbb07c" stroke-width="2" stroke-dasharray="4 4"/>`;
      case 'sealane': return `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#87cfc9" stroke-width="2.4" stroke-dasharray="7 5"/>`;
      case 'river': return `<line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#8dc8be" stroke-width="6"/><line x1="${x - 14}" y1="${y}" x2="${x + 14}" y2="${y}" stroke="#2e6b66" stroke-width="3"/>`;
      case 'marsh': return `<rect x="${x - 14}" y="${y - 7}" width="13" height="14" fill="#185455" stroke="#85cbc6" stroke-width="0.9"/><rect x="${x + 1}" y="${y - 7}" width="13" height="14" fill="#9a8c66" stroke="#e3d5a5" stroke-width="0.9"/>`;
      default: return '';
    }
  };
  let legendSvg = `
  <g id="panel-legend">
    <rect x="2168" y="838" width="976" height="310" rx="4" fill="#112b2a" stroke="#d9b974" stroke-width="1.6"/>
    <text x="2192" y="877" font-family="'Noto Serif CJK SC',serif" font-size="23" font-weight="bold" fill="#fff0cd" letter-spacing="3">图 例 与 疆 域 规 制</text>
    <line x1="2192" y1="890" x2="3120" y2="890" stroke="#c8ab6f" stroke-width="1" opacity="0.5"/>`;
  legendItems.forEach(([kind, label], idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const ix = 2212 + col * 314;
    const iy = 924 + row * 45;
    legendSvg += legendIcon(kind, ix, iy);
    legendSvg += `<text x="${ix + 26}" y="${iy + 5.5}" font-family="'Noto Sans CJK SC',sans-serif" font-size="16" fill="#e6e1d0">${esc(label)}</text>`;
  });
  legendSvg += `</g>`;

  // ====== S-INDEX PANEL ======
  const leftGroups = ['京畿中枢', '山脉关道', '水系海道'];
  const rightGroups = ['治所学宫镇寨', '塞外大朔'];
  const renderCol = (groups, startX, startY) => {
    let y = startY;
    let out = '';
    for (const grp of groups) {
      const list = S_ENTITIES.filter(e => e.group === grp);
      out += `<text x="${startX}" y="${y}" font-family="'Noto Serif CJK SC',serif" font-size="15.5" font-weight="bold" fill="#f0cf87" letter-spacing="0.8">${grp}（${list[0].id}–${list[list.length - 1].id}）</text>`;
      out += `<line x1="${startX}" y1="${y + 5}" x2="${startX + 448}" y2="${y + 5}" stroke="#b99c62" stroke-width="0.9" opacity="0.45"/>`;
      y += 23.5;
      for (const e of list) {
        out += `<rect x="${startX}" y="${y - 12.8}" width="37" height="16" rx="3" fill="#0d2322" stroke="#c9a86a" stroke-width="0.95"/>`;
        out += `<text x="${startX + 18.5}" y="${y - 0.5}" font-family="'Noto Sans CJK SC',sans-serif" font-size="11.2" font-weight="700" fill="#f6dda1" text-anchor="middle">${e.id}</text>`;
        out += `<text x="${startX + 45}" y="${y - 0.2}" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.8" font-weight="600" fill="#fff0d1">${esc(e.name)}</text>`;
        out += `<text x="${startX + 448}" y="${y - 0.2}" font-family="'Noto Sans CJK SC',sans-serif" font-size="12.2" fill="#9fbdb2" text-anchor="end">${esc(e.note)}</text>`;
        y += 21.1;
      }
      y += 9;
    }
    return out;
  };
  const sIndexSvg = `
  <g id="panel-s-index">
    <rect x="2168" y="1166" width="976" height="646" rx="4" fill="#112b2a" stroke="#d9b974" stroke-width="1.6"/>
    <text x="2192" y="1205" font-family="'Noto Serif CJK SC',serif" font-size="23" font-weight="bold" fill="#fff0cd" letter-spacing="2">S 值关键地理实体分类索引</text>
    <text x="3120" y="1204" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#b7c8bd" text-anchor="end">共 ${S_ENTITIES.length} 项 · 分段编号预留扩展槽位</text>
    <line x1="2192" y1="1218" x2="3120" y2="1218" stroke="#c8ab6f" stroke-width="1" opacity="0.5"/>
    <line x1="2656" y1="1232" x2="2656" y2="1792" stroke="#c8ab6f" stroke-width="0.9" opacity="0.32"/>
    ${renderCol(leftGroups, 2192, 1249)}
    ${renderCol(rightGroups, 2672, 1249)}
  </g>`;

  const scaleSvg = `
  <g id="panel-scale">
    <rect x="2168" y="1830" width="976" height="238" rx="4" fill="#112b2a" stroke="#d9b974" stroke-width="1.6"/>
    <text x="2192" y="1868" font-family="'Noto Serif CJK SC',serif" font-size="22" font-weight="bold" fill="#fff0cd" letter-spacing="2">计里比例尺与制图说明</text>
    <line x1="2192" y1="1880" x2="3120" y2="1880" stroke="#c8ab6f" stroke-width="1" opacity="0.5"/>
    <g transform="translate(2192 1916)">
      <rect x="0" y="0" width="85" height="14" fill="#e1c184" stroke="#e1c184" stroke-width="1"/>
      <rect x="85" y="0" width="85" height="14" fill="#173a37" stroke="#e1c184" stroke-width="1.1"/>
      <rect x="170" y="0" width="170" height="14" fill="#e1c184" stroke="#e1c184" stroke-width="1"/>
      <rect x="340" y="0" width="170" height="14" fill="#173a37" stroke="#e1c184" stroke-width="1.1"/>
      <text x="0" y="-8" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#eee0be" text-anchor="middle">0</text>
      <text x="85" y="-8" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#eee0be" text-anchor="middle">100</text>
      <text x="170" y="-8" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#eee0be" text-anchor="middle">200</text>
      <text x="340" y="-8" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#eee0be" text-anchor="middle">400</text>
      <text x="510" y="-8" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#eee0be" text-anchor="middle">600 里</text>
      <text x="546" y="11" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#b7cfc5">计里画方：1 格 = 200 × 200 里</text>
    </g>
    <text x="2192" y="1958" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#e2d0a5">基准里程：御道 80 里（半日） · 北口至锁龙关约 650 里 · 锁龙关至临津海口约 970 里 · 主图幅面 2400 × 2240 里</text>
    <text x="2192" y="1986" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#a8c3b9">1. 坐标以${esc(E('S01').mapLabel)} [S01] 为原点 (0,0)，向东为 +x，向北为 +y；1 架空里 ≈ 500 米，外框刻度非经纬度。</text>
    <text x="2192" y="2010" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#a8c3b9">2. 疆界示大雍「一畿六道」旧制与第十年割据态势；${esc(E('S59').mapLabel)} [S59] 为京畿·上京·临津三方缓冲带（D-009）。</text>
    <text x="2192" y="2034" font-family="'Noto Sans CJK SC',sans-serif" font-size="13" fill="#a8c3b9">3. ${esc(E('S64').mapLabel)} [S64] 已依 D-014 解禁，示四带城邑点阵（逐城留白）；稳定 S 编号与显示名解耦，草案名可随时修订。</text>
  </g>`;

  const compassSvg = `
  <g transform="translate(2015 320)">
    <circle r="48" fill="#10292a" fill-opacity="0.72" stroke="#d9b974" stroke-width="1.4"/>
    <circle r="41" fill="none" stroke="#c8ab6f" stroke-width="0.9" stroke-dasharray="3 3"/>
    <polygon points="0,-36 9,0 0,36 -9,0" fill="none" stroke="#e4c686" stroke-width="1.1"/>
    <polygon points="0,-36 8,-2 0,-6" fill="#f5da9a"/>
    <polygon points="0,-36 -8,-2 0,-6" fill="#b49152"/>
    <polygon points="0,36 8,2 0,6" fill="#70948c"/>
    <polygon points="0,36 -8,2 0,6" fill="#3b5b55"/>
    <line x1="-30" y1="0" x2="30" y2="0" stroke="#c8ab6f" stroke-width="1"/>
    <text x="0" y="-54" font-family="'Noto Serif CJK SC',serif" font-size="18" font-weight="bold" fill="#f5da9a" text-anchor="middle">北</text>
    <text x="0" y="64" font-family="'Noto Serif CJK SC',serif" font-size="13" fill="#9fbdb2" text-anchor="middle">南</text>
    <text x="-58" y="5" font-family="'Noto Serif CJK SC',serif" font-size="13" fill="#9fbdb2" text-anchor="middle">西</text>
    <text x="58" y="5" font-family="'Noto Serif CJK SC',serif" font-size="13" fill="#9fbdb2" text-anchor="middle">东</text>
  </g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 3200 2160" width="3200" height="2160" lang="zh-CN" role="img" aria-labelledby="atlas-v2-title atlas-v2-desc">
  <title id="atlas-v2-title">六国舆图 · 山河形胜与 S 值地理参考详图 v2.0</title>
  <desc id="atlas-v2-desc">大雍一畿六道旧制与第十年列国山河形胜全图，以锁龙关 S01 为原点，计里画方每格 200 里，含右侧 A 京畿腹心与锁龙十二道分水详图、图例、S01 至 S82 共 39 项关键地理实体分类索引及比例尺。</desc>
  <defs>
    <radialGradient id="land-grad" cx="0.48" cy="0.54" r="0.68">
      <stop offset="0" stop-color="#22524c"/>
      <stop offset="0.65" stop-color="#173a37"/>
      <stop offset="1" stop-color="#0f2928"/>
    </radialGradient>
    <linearGradient id="sea-grad" x1="0" y1="0" x2="1" y2="0.4">
      <stop offset="0" stop-color="#153c40"/>
      <stop offset="1" stop-color="#0c2327"/>
    </linearGradient>
    <pattern id="sea-waves" width="60" height="22" patternUnits="userSpaceOnUse">
      <path d="M-30 11 Q-15 2 0 11 T30 11 T60 11 T90 11" fill="none" stroke="#75a6a2" stroke-width="0.9" opacity="0.26"/>
    </pattern>
    <pattern id="grid-fine" width="42.5" height="42.5" patternUnits="userSpaceOnUse">
      <path d="M0 0 H42.5 V42.5" fill="none" stroke="#c7caa6" stroke-opacity="0.09"/>
    </pattern>
    <pattern id="buffer-hatch" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
      <line x1="0" y1="0" x2="0" y2="16" stroke="#f0c772" stroke-width="3" opacity="0.25"/>
    </pattern>
    <pattern id="marsh-reeds" width="28" height="20" patternUnits="userSpaceOnUse">
      <path d="M4 16 Q7 10 10 16 M16 9 Q20 3 24 9 M8 6 H14" fill="none" stroke="#85cfc0" stroke-width="0.9" opacity="0.32"/>
    </pattern>
    <pattern id="salt-grid" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="#9a8d68" opacity="0.42"/>
      <path d="M0 0 H12 V12" fill="none" stroke="#e9ddb6" stroke-width="0.7" opacity="0.52"/>
    </pattern>
    <clipPath id="clip-main">
      <rect x="${MAP_CONFIG.main.x}" y="${MAP_CONFIG.main.y}" width="${MAP_CONFIG.main.w}" height="${MAP_CONFIG.main.h}"/>
    </clipPath>
  </defs>

  <g id="layer-base">
    <rect width="3200" height="2160" fill="#0d2221"/>
    <rect x="18" y="18" width="3164" height="2124" fill="none" stroke="#d9b974" stroke-width="2.2" opacity="0.82"/>
    <rect x="26" y="26" width="3148" height="2108" fill="none" stroke="#b99c62" stroke-width="1" opacity="0.48"/>
    <g id="header-bar">
      <rect x="52" y="42" width="66" height="66" rx="4" fill="#9e3526" stroke="#f0d08a" stroke-width="2"/>
      <text x="85" y="68" font-family="'Noto Serif CJK SC',serif" font-size="22" font-weight="bold" fill="#fff2d2" text-anchor="middle">六</text>
      <text x="85" y="100" font-family="'Noto Serif CJK SC',serif" font-size="22" font-weight="bold" fill="#fff2d2" text-anchor="middle">国</text>
      <text x="142" y="88" font-family="'Noto Serif CJK SC',serif" font-size="49" font-weight="bold" fill="#fff0cd" letter-spacing="10">六国舆图</text>
      <text x="456" y="86" font-family="'Noto Serif CJK SC',serif" font-size="21" fill="#d9c698" letter-spacing="2">大雍一畿六道旧制 · 第十年列国割据与北朔山河形胜全图</text>
      <text x="3144" y="69" font-family="'Noto Sans CJK SC',sans-serif" font-size="16" font-weight="600" fill="#f3d896" text-anchor="end">山河形胜与 S 值地理参考详图 · v2.0（S 编号稳定，草案据点名可随时修订）</text>
      <text x="3144" y="97" font-family="'Noto Sans CJK SC',sans-serif" font-size="14" fill="#a8c3b9" text-anchor="end">原点：${esc(E('S01').mapLabel)} [S01] (0, 0) · 计里画方：1 格 = 200 架空里 · 依据 D-001～D-015（玄丘已由 D-014 解禁）</text>
      <line x1="52" y1="126" x2="3144" y2="126" stroke="#d9b974" stroke-width="1.2" opacity="0.55"/>
    </g>
  </g>

  <g clip-path="url(#clip-main)">
    <rect x="${MAP_CONFIG.main.x}" y="${MAP_CONFIG.main.y}" width="${MAP_CONFIG.main.w}" height="${MAP_CONFIG.main.h}" fill="url(#land-grad)"/>

    <g id="layer-terrain">
      <path d="${terrainShuoSteppe}" fill="#1a3134" opacity="0.88"/>
      <path d="${terrainShuoFarming}" fill="#2b4534" opacity="0.62"/>
      <path d="${terrainJinyangPlateau}" fill="#295249" opacity="0.52" stroke="#6f9789" stroke-width="1" stroke-dasharray="4 4"/>
      <path d="${terrainDuochengHigh}" fill="#1b3f3c" opacity="0.5"/>
      <path d="${terrainShangjingPlain}" fill="#255447" opacity="0.58"/>
      <path d="${terrainXuanqiuTable}" fill="#285046" opacity="0.46" stroke="#7ea294" stroke-width="1" stroke-dasharray="4 4"/>
      <path d="${terrainCangwuMarsh}" fill="url(#marsh-reeds)" stroke="#5b9c8c" stroke-width="0.9" opacity="0.72"/>
      <path d="${terrainSaltFlats}" fill="url(#salt-grid)" stroke="#d9c68e" stroke-width="1.1"/>
      ${watermarks}
    </g>

    <g id="layer-grid" stroke="#d5d0aa" stroke-width="0.9" opacity="0.16" fill="none">
      ${gridLines}
    </g>

    <g id="layer-buffer">
      <path d="${bufferPath}" fill="url(#buffer-hatch)" stroke="#e4bc72" stroke-width="1.6" stroke-dasharray="8 5" opacity="0.85"/>
    </g>

    <g id="layer-water">
      <path d="${seaPath}" fill="url(#sea-grad)"/>
      <path d="${seaPath}" fill="url(#sea-waves)"/>
      <path d="${waveBand(28)}" fill="none" stroke="#85bab5" stroke-width="1.2" opacity="0.45"/>
      <path d="${waveBand(64)}" fill="none" stroke="#6fa6a1" stroke-width="1" opacity="0.28"/>
      <path d="${waveBand(108)}" fill="none" stroke="#5b918d" stroke-width="0.8" opacity="0.18"/>
      <path d="${smoothPath(shorePx)}" fill="none" stroke="#8cc0b9" stroke-width="2.2"/>
      ${linjinDeltaSvg}
      ${bayIslands}
      <path d="${shuoRiverPath}" fill="none" stroke="#77a7a5" stroke-width="6" opacity="0.78" stroke-linecap="round"/>
      <path d="${shuoRiverPath}" fill="none" stroke="#244f52" stroke-width="3" stroke-linecap="round"/>
      <path d="${jinyangBrook}" fill="none" stroke="#72b0a8" stroke-width="3.2" opacity="0.7" stroke-linecap="round"/>
      <path d="${xuanqiuBrook}" fill="none" stroke="#72b0a8" stroke-width="3.2" opacity="0.7" stroke-linecap="round"/>
      <g fill="none" stroke-linecap="round">
        <path d="${southFork1}" stroke="#79b8af" stroke-width="5" opacity="0.82"/>
        <path d="${southFork2}" stroke="#79b8af" stroke-width="4.5" opacity="0.82"/>
        <path d="${southFork3}" stroke="#79b8af" stroke-width="4.5" opacity="0.78"/>
        <path d="${southMainPath}" stroke="#92cbc2" stroke-width="11"/>
        <path d="${southMainPath}" stroke="#2f6b66" stroke-width="6.8"/>
        <path d="${canalPath}" stroke="#92cbc2" stroke-width="9.5"/>
        <path d="${canalPath}" stroke="#2e6b66" stroke-width="5.6"/>
        <path d="${lakePath}" fill="#1a5858" stroke="#90cec8" stroke-width="1.8"/>
        <path d="${lakePath}" fill="url(#marsh-reeds)" opacity="0.8"/>
        <path d="${riverPath}" stroke="#96d1c7" stroke-width="26" opacity="0.22"/>
        <path d="${riverPath}" stroke="#92cbc2" stroke-width="15.5"/>
        <path d="${riverPath}" stroke="#2e6a65" stroke-width="10"/>
      </g>
    </g>

    <g id="layer-borders" fill="none">
      <path d="${borderJingji}" stroke="#f2cf7f" stroke-width="2.4" stroke-dasharray="10 5" opacity="0.85"/>
      ${borderLines.map((d, idx) => `<path d="${d}" stroke="${idx === 0 ? '#d88c72' : '#c9b484'}" stroke-width="${idx === 0 ? '2.4' : '1.7'}" stroke-dasharray="${idx === 0 ? '8 4 2 4' : '12 5 2 5'}" opacity="${idx === 0 ? '0.88' : '0.68'}"/>`).join('\n      ')}
      ${wallTicks}
    </g>

    <g id="layer-mountains">
      ${mountainsSvg}
    </g>

    <g id="layer-roads" fill="none" stroke-linecap="round">
      ${mainRoads.map(d => `<path d="${d}" stroke="#e3bf76" stroke-width="3.0" stroke-dasharray="9 6" opacity="0.92"/>`).join('\n      ')}
      ${secondaryRoads.map((d, i) => `<path d="${d}" stroke="${i === 0 ? '#f0b892' : i === 1 ? '#f8da95' : '#cbb07c'}" stroke-width="${i === 1 ? '3.4' : '2.1'}" stroke-dasharray="${i === 1 ? 'none' : '5 5'}" opacity="0.84"/>`).join('\n      ')}
      <path d="${seaLane}" stroke="#87cfc9" stroke-width="2.6" stroke-dasharray="10 7" opacity="0.88"/>
    </g>

    <g id="layer-settlements">
      ${cities24Svg}
      ${towns47Svg}
      ${zhai18Svg}
      <g transform="translate(${slx} ${sly})" fill="#f5d794" stroke="#163432" stroke-width="2">
        <path d="M-32 10 V-5 H-18 V-18 H18 V-5 H32 V10 H19 V2 A3.5 3.5 0 0 0 12 2 V10 H3.5 V2 A3.5 3.5 0 0 0 -3.5 2 V10 H-12 V2 A3.5 3.5 0 0 0 -19 2 V10 Z"/>
        <path d="M-26 -16 Q-13 -16 -8 -27 H8 Q13 -16 26 -16 L23 -11 H-23 Z"/>
        <path d="M-18 -27 Q-7 -29 0 -38 7 -29 18 -27 L15 -23 H-15 Z"/>
      </g>
      ${drawCity('S02', 'old-capital')}
      ${drawCity('S50', 'capital')}
      ${drawCity('S51', 'capital')}
      ${drawCity('S52', 'capital')}
      ${drawCity('S53', 'capital')}
      ${drawCity('S54', 'vice-capital')}
      ${drawCity('S55', 'capital')}
      ${drawCity('S56', 'academy')}
      ${drawCity('S57', 'fort')}
      ${drawCity('S63', 'fort')}
      ${drawCity('S13', 'pass')}
      ${drawCity('S58', 'town')}
      ${drawCity('S61', 'foundry')}
      ${drawCity('S62', 'salt')}
    </g>

    ${insetBoxOnMain}
    ${compassSvg}

    <g id="layer-labels">
      ${items.map(it => it.label).join('\n      ')}
    </g>

    <g id="layer-s-badges" class="s-badge-layer">
      ${items.map(it => it.badge).join('\n      ')}
    </g>
  </g>

  <g id="layer-frame">
    <rect x="${MAP_CONFIG.main.x}" y="${MAP_CONFIG.main.y}" width="${MAP_CONFIG.main.w}" height="${MAP_CONFIG.main.h}" fill="none" stroke="#d9b974" stroke-width="2"/>
    ${ticksSvg}
    <text x="52" y="2112" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#9fbdb2">注：外框刻度为架空坐标（里），以${esc(E('S01').mapLabel)} [S01] 为 (0, 0)。山脉、水网与海岸轮廓为候选地形示意。</text>
    <text x="3144" y="2112" font-family="'Noto Sans CJK SC',sans-serif" font-size="13.5" fill="#c7b58b" text-anchor="end">《六国志》世界观与舆图线 · T-002 · 参考详图 v2.0（node scripts/build-atlas.mjs 可一键改名重建）</text>
  </g>

  ${insetASvg}
  ${legendSvg}
  ${sIndexSvg}
  ${scaleSvg}
</svg>`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const svg = buildSixWarAtlasSVG();
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(OUT_PATH)) {
      console.error(`缺少生成的舆图文件：${OUT_PATH}`);
      process.exit(1);
    }
    const current = fs.readFileSync(OUT_PATH, 'utf8');
    if (current !== svg) {
      console.error('docs/liuguozhi/atlas.svg 与 scripts/build-atlas.mjs 生成结果不一致，请运行 node scripts/build-atlas.mjs 更新。');
      process.exit(1);
    }
    console.log(`已核对六国舆图（${S_ENTITIES.length} 项 S 实体，${(Buffer.byteLength(svg, 'utf8') / 1024).toFixed(1)} KB）与脚本一致。`);
  } else {
    fs.writeFileSync(OUT_PATH, svg, 'utf8');
    console.log(`已生成 ${path.relative(ROOT, OUT_PATH)}（${S_ENTITIES.length} 项 S 实体，${(Buffer.byteLength(svg, 'utf8') / 1024).toFixed(1)} KB）。`);
  }
}
