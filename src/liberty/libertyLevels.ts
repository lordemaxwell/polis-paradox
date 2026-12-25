export interface Point {
  x: number;
  y: number;
}

export interface ChalkStroke {
  id: number;
  kind: 'red' | 'blue';
  points: Point[];
}

export type LibertyLevelId =
  | 'chalk101'
  | 'meadow'
  | 'factory'
  | 'parade'
  | 'cliff'
  | 'heist'
  | 'ruler'
  | 'playground';

export interface LibertyLevelMeta {
  id: LibertyLevelId;
  dot: number;
  label: string;
  shortPrompt: string;
}

export const LIBERTY_LEVELS: LibertyLevelMeta[] = [
  {
    id: 'chalk101',
    dot: 2,
    label: '第一道红线',
    shortPrompt: '按住鼠标在两人之间划一道红粉笔，挡住飞来的石子！',
  },
  {
    id: 'meadow',
    dot: 3,
    label: '一脚没事',
    shortPrompt: '一个人踩草坪好像毫发无伤？决定要不要画红线，再点「开放一周」看看。',
  },
  {
    id: 'factory',
    dot: 4,
    label: '毒雾车间',
    shortPrompt: '车间毒气正伤害女工！用红粉笔切断任意一条路线（试试不同切法）。',
  },
  {
    id: 'parade',
    dot: 5,
    label: '广场巡查',
    shortPrompt: '手握红粉笔与放行章，亲自裁决陆续走上广场的 5 桩麻烦事！',
  },
  {
    id: 'cliff',
    dot: 6,
    label: '抹掉所有线',
    shortPrompt: '用橡皮擦把全镇红线和红灯全部擦光，看看彻底不管之后会发生什么！',
  },
  {
    id: 'heist',
    dot: 7,
    label: '印章大劫案',
    shortPrompt: '小红正走向卖身契大坑！先试温柔路标，再小心那枚“为了你好”红印章……',
  },
  {
    id: 'ruler',
    dot: 8,
    label: '同一把尺',
    shortPrompt: '左右拖动中间的金色「密尔尺」，看看把它交给哪一派会算出什么判决。',
  },
  {
    id: 'playground',
    dot: 9,
    label: '自由游乐场',
    shortPrompt: '用红粉笔、蓝粉笔、助推路标、申诉盾牌和橡皮擦，亲手搭建你的自由镇！',
  },
];

/** 点到线段的最短距离（用于橡皮擦擦除与物理碰撞） */
export function distToSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 0.0001) return Math.hypot(p.x - a.x, p.y - a.y);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / lenSq));
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy));
}

/** 判断两条线段是否相交（用于检验玩家手绘红线是否截断某条路径或阻挡飞行石子） */
export function segmentsIntersect(a: Point, b: Point, c: Point, d: Point): boolean {
  const ccw = (p1: Point, p2: Point, p3: Point) =>
    (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

/** 检验某组手绘笔划是否截断了给定的线段 AB */
export function strokesIntersectSegment(
  strokes: ChalkStroke[],
  a: Point,
  b: Point,
  kind?: 'red' | 'blue',
): boolean {
  for (const st of strokes) {
    if (kind && st.kind !== kind) continue;
    for (let i = 1; i < st.points.length; i += 1) {
      if (segmentsIntersect(st.points[i - 1], st.points[i], a, b)) return true;
    }
  }
  return false;
}

/** 检验某组手绘笔划是否碰到了某圆形区域 */
export function strokesTouchCircle(
  strokes: ChalkStroke[],
  cx: number,
  cy: number,
  radius: number,
  kind?: 'red' | 'blue',
): boolean {
  const center = { x: cx, y: cy };
  for (const st of strokes) {
    if (kind && st.kind !== kind) continue;
    for (let i = 1; i < st.points.length; i += 1) {
      if (distToSegment(center, st.points[i - 1], st.points[i]) <= radius) return true;
    }
  }
  return false;
}

/** 检验笔划是否从区域 A 跨画到了区域 B（例如用蓝粉笔跨过山谷或铺平台阶） */
export function strokeBridgesZones(
  strokes: ChalkStroke[],
  zoneA: { x: number; y: number; r: number },
  zoneB: { x: number; y: number; r: number },
  kind: 'red' | 'blue',
): boolean {
  for (const st of strokes) {
    if (st.kind !== kind || st.points.length < 2) continue;
    let hitA = false;
    let hitB = false;
    for (const pt of st.points) {
      if (Math.hypot(pt.x - zoneA.x, pt.y - zoneA.y) <= zoneA.r) hitA = true;
      if (Math.hypot(pt.x - zoneB.x, pt.y - zoneB.y) <= zoneB.r) hitB = true;
      if (hitA && hitB) return true;
    }
  }
  return false;
}

/** 绘制手绘质感粉笔线（带自然微抖与双层粉笔笔触） */
export function drawChalkStroke(ctx: CanvasRenderingContext2D, stroke: ChalkStroke) {
  if (stroke.points.length < 2) return;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const mainColor = stroke.kind === 'red' ? '#E04658' : '#2A8C82';
  const glowColor = stroke.kind === 'red' ? 'rgba(224, 70, 88, 0.22)' : 'rgba(42, 140, 130, 0.24)';

  // 柔和外晕
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = stroke.kind === 'blue' ? 14 : 11;
  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length; i += 1) {
    ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
  }
  ctx.stroke();

  // 主粉笔笔触
  ctx.strokeStyle = mainColor;
  ctx.lineWidth = stroke.kind === 'blue' ? 7 : 5.2;
  ctx.setLineDash(stroke.kind === 'red' ? [12, 7] : []);
  ctx.beginPath();
  ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
  for (let i = 1; i < stroke.points.length; i += 1) {
    ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
  }
  ctx.stroke();

  // 蓝桥上的暖金木板点缀
  if (stroke.kind === 'blue') {
    ctx.strokeStyle = '#FFE863';
    ctx.lineWidth = 2.4;
    ctx.setLineDash([7, 9]);
    ctx.stroke();
  }

  ctx.restore();
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  text?: string;
}

export function spawnParticles(
  list: Particle[],
  x: number,
  y: number,
  color: string,
  count = 10,
  text?: string,
) {
  if (text) {
    list.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 35,
      vy: -65 - Math.random() * 25,
      life: 1.0,
      maxLife: 1.0,
      color,
      size: 13,
      text,
    });
    return;
  }
  for (let i = 0; i < count; i += 1) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 45 + Math.random() * 120;
    list.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 30,
      life: 0.55 + Math.random() * 0.35,
      maxLife: 0.9,
      color,
      size: 3 + Math.random() * 4,
    });
  }
}

export function updateAndDrawParticles(ctx: CanvasRenderingContext2D, list: Particle[], dt: number) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i];
    p.life -= dt;
    if (p.life <= 0) {
      list.splice(i, 1);
      continue;
    }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (!p.text) p.vy += 180 * dt;
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.text) {
      ctx.font = `900 ${p.size}px "PingFang SC", "Microsoft YaHei UI", sans-serif`;
      ctx.fillStyle = p.color;
      ctx.textAlign = 'center';
      ctx.fillText(p.text, p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
