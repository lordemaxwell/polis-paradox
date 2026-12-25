/**
 * 多边形小镇 · 核心视觉与物理绘图引擎
 * 致敬 Nicky Case & Vi Hart《Parable of the Polygons》的可爱比例与弹性物理，
 * 为《效率的进化》9 章递进交互打造统一、温润、手作级的高帧率 2D 舞台。
 */

export type PolySpecies = 'square' | 'triangle' | 'circle' | 'pentagon' | 'hexagon' | 'sprout';
export type PolyMood = 'happy' | 'excited' | 'neutral' | 'stuck' | 'sad' | 'surprised' | 'smug';
export type HeldItem = 'none' | 'goldStar' | 'blueGem' | 'yellowGem' | 'hollowStar';

export interface SpeciesPalette {
  fill: string;
  hi: string;
  stroke: string;
  soft: string;
}

export const POLY_PALETTES: Record<PolySpecies, SpeciesPalette> = {
  square: {
    fill: '#638BFF',
    hi: '#93B2FF',
    stroke: '#3255BC',
    soft: '#EAF0FF',
  },
  triangle: {
    fill: '#FFD754',
    hi: '#FFEC9B',
    stroke: '#C08A10',
    soft: '#FFF7D6',
  },
  circle: {
    fill: '#52C5A7',
    hi: '#8BE2CB',
    stroke: '#217E67',
    soft: '#E6F7F2',
  },
  pentagon: {
    fill: '#F27683',
    hi: '#FFA4AE',
    stroke: '#BA3C4A',
    soft: '#FDEBED',
  },
  hexagon: {
    fill: '#9B7BF4',
    hi: '#C3AEFF',
    stroke: '#5C3EB8',
    soft: '#F1ECFF',
  },
  sprout: {
    fill: '#AEE3BF',
    hi: '#D6F5E0',
    stroke: '#358255',
    soft: '#EDF9F1',
  },
};

export interface PolygonBuddy {
  id: string;
  species: PolySpecies;
  x: number;
  y: number;
  vx?: number;
  vy?: number;
  size: number;
  seed: number;
  mood: PolyMood;
  gazeX: number;
  gazeY: number;
  blinking: boolean;
  blinkTimer: number;
  walkPhase: number;
  speed: number;
  lift: number;
  vLift: number;
  sx: number;
  sy: number;
  vSx: number;
  vSy: number;
  tilt: number;
  dragged?: boolean;
  held?: HeldItem;
  revealHollow?: boolean;
  /** 小圆芽成长进度 0..1；到达 1 后破芽变成圆润小短腿 */
  growth?: number;
  /** 淡淡的头顶微气泡 */
  bubble?: string;
  bubbleTimer?: number;
  /** 柔和透明度（如退出市场时淡出） */
  alpha?: number;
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
  kind: 'dot' | 'star' | 'drop' | 'leaf' | 'text';
  text?: string;
  gravity?: number;
}

export function createBuddy(
  id: string,
  species: PolySpecies,
  x: number,
  y: number,
  opts?: Partial<PolygonBuddy>,
): PolygonBuddy {
  return {
    id,
    species,
    x,
    y,
    size: 1,
    seed: Math.random() * 20,
    mood: 'happy',
    gazeX: 0,
    gazeY: 0,
    blinking: false,
    blinkTimer: 1.2 + Math.random() * 3.4,
    walkPhase: Math.random() * Math.PI * 2,
    speed: 0,
    lift: 0,
    vLift: 0,
    sx: 1,
    sy: 1,
    vSx: 0,
    vSy: 0,
    tilt: 0,
    held: 'none',
    alpha: 1,
    ...opts,
  };
}

export function bounceBuddy(b: PolygonBuddy, strength = 1) {
  b.sx = 1 + 0.22 * strength;
  b.sy = 1 - 0.18 * strength;
  b.vLift = Math.max(b.vLift, 115 * strength);
}

export function sayBubble(b: PolygonBuddy, text: string, duration = 2.0) {
  b.bubble = text;
  b.bubbleTimer = duration;
}

export function updateBuddyPhysics(b: PolygonBuddy, dt: number, reducedMotion: boolean) {
  // Natural blinking
  b.blinkTimer -= dt;
  if (b.blinkTimer <= 0) {
    if (b.blinking) {
      b.blinking = false;
      b.blinkTimer = 2.1 + Math.random() * 3.8;
    } else {
      b.blinking = true;
      b.blinkTimer = 0.11;
    }
  }

  // Spring squash & stretch (real second-order damped spring!)
  if (reducedMotion) {
    b.sx = 1;
    b.sy = 1;
    b.lift = 0;
    b.vLift = 0;
  } else {
    const k = 220;
    const damp = 14;
    b.vSx += ((1 - b.sx) * k - b.vSx * damp) * dt;
    b.vSy += ((1 - b.sy) * k - b.vSy * damp) * dt;
    b.sx += b.vSx * dt;
    b.sy += b.vSy * dt;

    if (!b.dragged && (b.lift > 0 || b.vLift > 0)) {
      b.lift += b.vLift * dt;
      b.vLift -= 560 * dt;
      if (b.lift <= 0) {
        b.lift = 0;
        b.vLift = 0;
        b.sx = 1.16;
        b.sy = 0.86;
      }
    }
  }

  if (b.bubbleTimer && b.bubbleTimer > 0) {
    b.bubbleTimer -= dt;
    if (b.bubbleTimer <= 0) {
      b.bubble = undefined;
      b.bubbleTimer = 0;
    }
  }
}

export function spawnParticles(
  list: Particle[],
  x: number,
  y: number,
  color: string,
  count: number,
  kind: Particle['kind'] = 'dot',
  reducedMotion = false,
) {
  if (reducedMotion && kind !== 'text') return;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / Math.max(1, count) + (Math.random() - 0.5) * 0.6;
    const spd = kind === 'drop' ? 14 + Math.random() * 18 : 34 + Math.random() * 58;
    list.push({
      x,
      y,
      vx: kind === 'drop' ? (Math.random() - 0.5) * 16 : Math.cos(angle) * spd,
      vy: kind === 'drop' ? 16 + Math.random() * 18 : Math.sin(angle) * spd - 24,
      life: 0.62 + Math.random() * 0.28,
      maxLife: 0.9,
      color,
      size: kind === 'star' ? 9 + Math.random() * 4 : 2.8 + Math.random() * 2.4,
      kind,
      gravity: kind === 'drop' ? 140 : 105,
    });
  }
}

export function spawnFloatText(list: Particle[], x: number, y: number, text: string, color: string) {
  list.push({
    x,
    y,
    vx: (Math.random() - 0.5) * 10,
    vy: -36,
    life: 1.05,
    maxLife: 1.05,
    color,
    size: 13.5,
    kind: 'text',
    text,
    gravity: 0,
  });
}

export function updateParticles(list: Particle[], dt: number) {
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const p = list[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.gravity) p.vy += p.gravity * dt;
    p.life -= dt;
    if (p.life <= 0) list.splice(i, 1);
  }
}

export function drawParticles(ctx: CanvasRenderingContext2D, list: Particle[]) {
  for (const p of list) {
    const alpha = Math.max(0, Math.min(1, p.life / (p.maxLife * 0.72)));
    ctx.save();
    ctx.globalAlpha = alpha;
    if (p.kind === 'text' && p.text) {
      ctx.font = `800 ${p.size}px "PingFang SC", "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.strokeText(p.text, p.x, p.y);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    } else if (p.kind === 'star') {
      drawMiniStar(ctx, p.x, p.y, p.size * 0.52, p.color, '#B9800E');
    } else if (p.kind === 'drop') {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - p.size * 1.3);
      ctx.quadraticCurveTo(p.x + p.size, p.y + p.size * 0.3, p.x, p.y + p.size * 1.1);
      ctx.quadraticCurveTo(p.x - p.size, p.y + p.size * 0.3, p.x, p.y - p.size * 1.3);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.translate(p.x, p.y);
      ctx.rotate(p.life * 6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawRoundedPolygon(
  ctx: CanvasRenderingContext2D,
  pts: Array<{ x: number; y: number }>,
  radius: number,
) {
  const n = pts.length;
  ctx.beginPath();
  for (let i = 0; i < n; i += 1) {
    const prev = pts[(i - 1 + n) % n];
    const curr = pts[i];
    const next = pts[(i + 1) % n];
    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;
    const l1 = Math.hypot(v1x, v1y) || 1;
    const l2 = Math.hypot(v2x, v2y) || 1;
    const r = Math.min(radius, l1 * 0.36, l2 * 0.36);
    const p1x = curr.x + (v1x / l1) * r;
    const p1y = curr.y + (v1y / l1) * r;
    const p2x = curr.x + (v2x / l2) * r;
    const p2y = curr.y + (v2y / l2) * r;
    if (i === 0) ctx.moveTo(p1x, p1y);
    else ctx.lineTo(p1x, p1y);
    ctx.quadraticCurveTo(curr.x, curr.y, p2x, p2y);
  }
  ctx.closePath();
}

export function drawMiniStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill: string,
  stroke: string,
  hollow = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  if (hollow) {
    ctx.fillStyle = '#F7F3EA';
    ctx.fill();
    ctx.setLineDash([2.5, 2]);
    ctx.strokeStyle = '#BA3C4A';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.setLineDash([]);
    // tiny crack line inside
    ctx.beginPath();
    ctx.moveTo(-r * 0.25, -r * 0.22);
    ctx.lineTo(r * 0.08, 0);
    ctx.lineTo(-r * 0.14, r * 0.28);
    ctx.strokeStyle = '#BA3C4A';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  } else {
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
  ctx.restore();
}

export function drawHeldItem(
  ctx: CanvasRenderingContext2D,
  item: HeldItem,
  x: number,
  y: number,
  scale: number,
  revealHollow = false,
) {
  if (item === 'none') return;
  ctx.save();
  if (item === 'goldStar') {
    drawMiniStar(ctx, x, y, 8.2 * scale, '#FFD84D', '#B67D0B', false);
  } else if (item === 'hollowStar') {
    drawMiniStar(ctx, x, y, 8.2 * scale, '#FFD84D', '#B67D0B', revealHollow);
  } else if (item === 'blueGem') {
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.roundRect(-6.2 * scale, -6.2 * scale, 12.4 * scale, 12.4 * scale, 2.8 * scale);
    ctx.fillStyle = '#739BFF';
    ctx.fill();
    ctx.strokeStyle = '#2E50B8';
    ctx.lineWidth = 1.8 * scale;
    ctx.stroke();
  } else if (item === 'yellowGem') {
    ctx.translate(x, y);
    drawRoundedPolygon(
      ctx,
      [
        { x: 0, y: -7.6 * scale },
        { x: 7.4 * scale, y: 5.8 * scale },
        { x: -7.4 * scale, y: 5.8 * scale },
      ],
      2.4 * scale,
    );
    ctx.fillStyle = '#FFE066';
    ctx.fill();
    ctx.strokeStyle = '#BC860E';
    ctx.lineWidth = 1.8 * scale;
    ctx.stroke();
  }
  ctx.restore();
}

function drawFace(
  ctx: CanvasRenderingContext2D,
  mood: PolyMood,
  ink: string,
  gx: number,
  gy: number,
  blinking: boolean,
  scale: number,
  faceY: number,
) {
  const ex = 6.2 * scale;
  const ey = faceY;
  const ox = Math.max(-2.4, Math.min(2.4, gx)) * scale;
  const oy = Math.max(-1.8, Math.min(1.8, gy)) * scale;

  ctx.save();
  ctx.translate(ox, oy);
  ctx.strokeStyle = ink;
  ctx.fillStyle = ink;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Rosy blush for happy / excited
  if (mood === 'happy' || mood === 'excited') {
    ctx.fillStyle = 'rgba(255, 108, 128, 0.36)';
    ctx.beginPath();
    ctx.ellipse(-ex - 1.8 * scale, ey + 3.5 * scale, 3.3 * scale, 1.9 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(ex + 1.8 * scale, ey + 3.5 * scale, 3.3 * scale, 1.9 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
  }

  // Eyes
  if (mood === 'excited') {
    ctx.lineWidth = 2.3 * scale;
    ctx.beginPath();
    ctx.arc(-ex, ey + 0.6 * scale, 2.9 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(ex, ey + 0.6 * scale, 2.9 * scale, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();
  } else if (mood === 'smug') {
    ctx.lineWidth = 2.2 * scale;
    ctx.beginPath();
    ctx.moveTo(-ex - 2.6 * scale, ey - 1.2 * scale);
    ctx.lineTo(-ex + 2.6 * scale, ey - 0.5 * scale);
    ctx.moveTo(ex - 2.6 * scale, ey - 0.5 * scale);
    ctx.lineTo(ex + 2.6 * scale, ey - 1.2 * scale);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-ex, ey + 1.2 * scale, 1.8 * scale, 0, Math.PI * 2);
    ctx.arc(ex, ey + 1.2 * scale, 1.8 * scale, 0, Math.PI * 2);
    ctx.fill();
  } else if (blinking && mood !== 'surprised') {
    ctx.lineWidth = 2.0 * scale;
    ctx.beginPath();
    ctx.moveTo(-ex - 2.3 * scale, ey);
    ctx.lineTo(-ex + 2.3 * scale, ey);
    ctx.moveTo(ex - 2.3 * scale, ey);
    ctx.lineTo(ex + 2.3 * scale, ey);
    ctx.stroke();
  } else {
    const er = (mood === 'surprised' ? 2.65 : 2.25) * scale;
    ctx.beginPath();
    ctx.arc(-ex, ey, er, 0, Math.PI * 2);
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    ctx.beginPath();
    ctx.arc(-ex - 0.65 * scale, ey - 0.65 * scale, 0.78 * scale, 0, Math.PI * 2);
    ctx.arc(ex - 0.65 * scale, ey - 0.65 * scale, 0.78 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = ink;
  }

  // Mouth
  const my = ey + 3.4 * scale;
  ctx.lineWidth = 2.1 * scale;
  if (mood === 'happy') {
    ctx.beginPath();
    ctx.arc(0, my - 1.2 * scale, 3.2 * scale, 0.16 * Math.PI, 0.84 * Math.PI);
    ctx.stroke();
  } else if (mood === 'excited') {
    ctx.beginPath();
    ctx.arc(0, my - 1.6 * scale, 3.9 * scale, 0.08 * Math.PI, 0.92 * Math.PI);
    ctx.fill();
  } else if (mood === 'sad' || mood === 'stuck') {
    // Classic Parable of the Polygons big inverted-D frown!
    ctx.beginPath();
    ctx.arc(0, my + 2.8 * scale, 3.6 * scale, Math.PI * 1.1, Math.PI * 1.9);
    ctx.closePath();
    ctx.fill();
  } else if (mood === 'surprised') {
    ctx.beginPath();
    ctx.ellipse(0, my + 1.0 * scale, 2.3 * scale, 2.8 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'smug') {
    ctx.beginPath();
    ctx.moveTo(-3.0 * scale, my + 0.8 * scale);
    ctx.quadraticCurveTo(1.2 * scale, my + 1.8 * scale, 4.0 * scale, my - 1.0 * scale);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-3.1 * scale, my + 0.6 * scale);
    ctx.lineTo(3.1 * scale, my + 0.6 * scale);
    ctx.stroke();
  }

  ctx.restore();
}

function drawSweatDrop(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, scale: number) {
  const bob = Math.sin(t * 7.5) * 2.2 * scale;
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.fillStyle = '#62BCFA';
  ctx.strokeStyle = '#2976B0';
  ctx.lineWidth = 1.25 * scale;
  ctx.beginPath();
  ctx.moveTo(0, -4.5 * scale);
  ctx.quadraticCurveTo(3.6 * scale, 1.3 * scale, 0, 3.8 * scale);
  ctx.quadraticCurveTo(-3.6 * scale, 1.3 * scale, 0, -4.5 * scale);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawPolygonBuddy(
  ctx: CanvasRenderingContext2D,
  b: PolygonBuddy,
  t: number,
  reducedMotion: boolean,
) {
  const pal = POLY_PALETTES[b.species];
  const scale = b.size;
  const alpha = b.alpha ?? 1;
  const breath = reducedMotion ? 0 : Math.sin(t * 3.1 + b.seed * 4) * 0.024;
  const jitterX = !reducedMotion && b.mood === 'stuck' ? Math.sin(t * 28 + b.seed * 11) * 0.95 : 0;
  const lift = b.lift || 0;
  const sx = (b.sx || 1) * (1 - breath);
  const sy = (b.sy || 1) * (1 + breath);
  const tilt = reducedMotion ? 0 : b.tilt || 0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(b.x + jitterX, b.y);

  // Soft ground shadow
  const isTinySprout = b.species === 'sprout';
  const shadowScale = Math.max(0.45, 1 - lift * 0.015);
  ctx.fillStyle = 'rgba(43, 41, 39, 0.11)';
  ctx.beginPath();
  ctx.ellipse(
    0,
    (isTinySprout ? 11.5 : 17.5) * scale,
    (isTinySprout ? 10 : 13.5) * scale * shadowScale,
    4.0 * scale * shadowScale,
    0,
    0,
    Math.PI * 2,
  );
  ctx.fill();

  ctx.translate(0, -lift);

  // Tiny bent stick legs + cute out-turned boots (sprouts have no legs yet!)
  if (!isTinySprout) {
    const isShortLegs = b.species === 'triangle';
    const legTop = isShortLegs ? 10.5 * scale : 9.4 * scale;
    const legBottom = isShortLegs ? 15.6 * scale : 16.5 * scale;
    const isMoving = b.speed > 4 || Boolean(b.dragged);
    const legSwing =
      !reducedMotion && isMoving
        ? Math.sin(b.walkPhase * (b.dragged ? 2.4 : 1)) * (b.dragged ? 5.6 : isShortLegs ? 2.8 : 3.8) * scale
        : 0;
    const legLiftL = !reducedMotion && isMoving ? Math.max(0, Math.sin(b.walkPhase)) * 3.2 * scale : 0;
    const legLiftR = !reducedMotion && isMoving ? Math.max(0, -Math.sin(b.walkPhase)) * 3.2 * scale : 0;

    ctx.save();
    ctx.strokeStyle = pal.stroke;
    ctx.lineWidth = 2.8 * scale;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Left leg + boot
    ctx.beginPath();
    ctx.moveTo(-5.2 * scale, legTop);
    ctx.lineTo(-5.6 * scale + legSwing * 0.55, legBottom - legLiftL);
    ctx.lineTo(-9.0 * scale + legSwing * 0.55, legBottom + 0.2 * scale - legLiftL);
    ctx.stroke();

    // Right leg + boot
    ctx.beginPath();
    ctx.moveTo(5.2 * scale, legTop);
    ctx.lineTo(5.6 * scale - legSwing * 0.55, legBottom - legLiftR);
    ctx.lineTo(9.0 * scale - legSwing * 0.55, legBottom + 0.2 * scale - legLiftR);
    ctx.stroke();
    ctx.restore();
  }

  // Body with squash-stretch & gentle tilt
  ctx.save();
  ctx.rotate(tilt);
  ctx.scale(sx, sy);

  const r = (isTinySprout ? 10.5 + (b.growth ?? 0) * 3.2 : 14.8) * scale;
  const defineBody = () => {
    if (b.species === 'square') {
      ctx.beginPath();
      ctx.roundRect(-r * 0.96, -r * 0.96, r * 1.92, r * 1.84, 4.4 * scale);
    } else if (b.species === 'triangle') {
      drawRoundedPolygon(
        ctx,
        [
          { x: 0, y: -r * 1.24 },
          { x: r * 1.15, y: r * 0.88 },
          { x: -r * 1.15, y: r * 0.88 },
        ],
        4.6 * scale,
      );
    } else if (b.species === 'circle' || b.species === 'sprout') {
      ctx.beginPath();
      ctx.arc(0, isTinySprout ? 1 * scale : -1 * scale, r, 0, Math.PI * 2);
    } else if (b.species === 'pentagon') {
      const pts = [];
      for (let i = 0; i < 5; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
        pts.push({ x: Math.cos(a) * r * 1.09, y: Math.sin(a) * r * 1.04 - 0.5 * scale });
      }
      drawRoundedPolygon(ctx, pts, 5 * scale);
    } else {
      // Hexagon inspector
      const pts = [];
      for (let i = 0; i < 6; i += 1) {
        const a = -Math.PI / 6 + (i * Math.PI * 2) / 6;
        pts.push({ x: Math.cos(a) * r * 1.1, y: Math.sin(a) * r * 1.08 - 0.5 * scale });
      }
      drawRoundedPolygon(ctx, pts, 4.4 * scale);
    }
  };

  defineBody();
  ctx.fillStyle = pal.fill;
  ctx.fill();

  // Plush studio top inner bevel highlight
  ctx.save();
  ctx.clip();
  ctx.fillStyle = pal.hi;
  ctx.globalAlpha = 0.56;
  ctx.beginPath();
  ctx.ellipse(-2.8 * scale, -r * 0.72, r * 0.95, r * 0.42, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Rich same-hue outline
  defineBody();
  ctx.strokeStyle = pal.stroke;
  ctx.lineWidth = 2.8 * scale;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Sprout twin cute green leaves on top of head!
  if (isTinySprout) {
    const gBoost = 1 + (b.growth ?? 0) * 0.45;
    const leafWob = reducedMotion ? 0 : Math.sin(t * 4.2 + b.seed) * 0.12;
    ctx.save();
    ctx.translate(0, -r + 1.5 * scale);
    ctx.rotate(leafWob);
    ctx.strokeStyle = '#2F7D50';
    ctx.fillStyle = '#6CD48B';
    ctx.lineWidth = 1.8 * scale;
    // Left leaf
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-7 * scale * gBoost, -9 * scale * gBoost, -10 * scale * gBoost, -3 * scale * gBoost);
    ctx.quadraticCurveTo(-5 * scale * gBoost, 1 * scale * gBoost, 0, 0);
    ctx.fill();
    ctx.stroke();
    // Right leaf
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(7 * scale * gBoost, -10 * scale * gBoost, 10 * scale * gBoost, -3.5 * scale * gBoost);
    ctx.quadraticCurveTo(5 * scale * gBoost, 1 * scale * gBoost, 0, 0);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Low-set kawaii face
  const faceY = b.species === 'triangle' ? 3.5 * scale : isTinySprout ? 1.8 * scale : 1.4 * scale;
  drawFace(
    ctx,
    b.mood,
    pal.stroke,
    b.gazeX,
    b.gazeY,
    b.blinking,
    isTinySprout ? scale * 0.78 : scale,
    faceY,
  );

  // Purple Inspector's cute bobbing magnifying glass!
  if (b.species === 'hexagon') {
    const magBob = reducedMotion ? 0 : Math.sin(t * 3.4) * 1.4 * scale;
    ctx.save();
    ctx.translate(r * 0.92, -3 * scale + magBob);
    ctx.rotate(-0.25);
    // Handle
    ctx.strokeStyle = '#5C3EB8';
    ctx.lineWidth = 3.2 * scale;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(3 * scale, 4 * scale);
    ctx.lineTo(8 * scale, 10 * scale);
    ctx.stroke();
    // Glass rim
    ctx.fillStyle = 'rgba(225, 248, 255, 0.84)';
    ctx.strokeStyle = '#5C3EB8';
    ctx.lineWidth = 2.3 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, 6.2 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Tiny glint
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.arc(-1.5 * scale, -1.5 * scale, 2.8 * scale, Math.PI * 1.1, Math.PI * 1.55);
    ctx.stroke();
    ctx.restore();
  }

  // Sweat drop when jammed / stuck
  if (b.mood === 'stuck') {
    drawSweatDrop(ctx, r * 0.88, -r * 0.5, t + b.seed * 4, scale);
  }

  ctx.restore();

  // Held item bobbing neatly beside body
  if (b.held && b.held !== 'none') {
    const bob = reducedMotion ? 0 : Math.sin(t * 4.5 + b.seed) * 2.0 * scale;
    drawHeldItem(ctx, b.held, 17.5 * scale, -4 * scale + bob, scale * 0.92, Boolean(b.revealHollow));
  }

  // Crisp tiny comic speech bubble above head
  if (b.bubble) {
    const fade = b.bubbleTimer && b.bubbleTimer < 0.35 ? b.bubbleTimer / 0.35 : 1;
    ctx.save();
    ctx.globalAlpha = alpha * Math.max(0, Math.min(1, fade));
    ctx.font = '700 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
    const tw = ctx.measureText(b.bubble).width;
    const pw = tw + 16;
    const ph = 23;
    const bx = -pw / 2;
    const by = -r - 32 * scale;

    ctx.beginPath();
    ctx.roundRect(bx, by, pw, ph, 11);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#3A3632';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // tiny tail triangle
    ctx.beginPath();
    ctx.moveTo(-4, by + ph - 1);
    ctx.lineTo(0, by + ph + 4.5);
    ctx.lineTo(4, by + ph - 1);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-4, by + ph);
    ctx.lineTo(0, by + ph + 4.5);
    ctx.lineTo(4, by + ph);
    ctx.strokeStyle = '#3A3632';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = '#2B2927';
    ctx.textAlign = 'center';
    ctx.fillText(b.bubble, 0, by + 15.5);
    ctx.restore();
  }

  ctx.restore();
}

export interface RopeOptions {
  color: string;
  width?: number;
  sag?: number;
  twang?: number;
  dashed?: boolean;
  hoverCut?: boolean;
  flowOffset?: number;
  flowColor?: string;
}

/**
 * 带自然弧垂和拨弦抖动的手绘弹性连线（鼠标悬停可切出小剪刀提示！）
 */
export function drawElasticRope(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  t: number,
  opts: RopeOptions,
) {
  const mx = (x0 + x1) * 0.5;
  const my = (y0 + y1) * 0.5;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const sag = opts.sag ?? Math.min(18, len * 0.06);
  const vib = opts.twang ? Math.sin(t * 42) * opts.twang * 10 : 0;
  const cx = mx + nx * vib;
  const cy = my + sag + ny * vib;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = opts.hoverCut ? '#DC5361' : opts.color;
  ctx.lineWidth = opts.hoverCut ? (opts.width ?? 3.4) + 1.2 : opts.width ?? 3.4;
  if (opts.dashed || opts.hoverCut) {
    ctx.setLineDash(opts.hoverCut ? [6, 5] : [6, 7]);
  }
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo(cx, cy, x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);

  // Subtle flow dashes along active rope
  if (opts.flowOffset !== undefined && !opts.hoverCut) {
    ctx.strokeStyle = opts.flowColor ?? 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 13]);
    ctx.lineDashOffset = -opts.flowOffset;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Hover scissor badge at midpoint
  if (opts.hoverCut) {
    const qx = 0.25 * x0 + 0.5 * cx + 0.25 * x1;
    const qy = 0.25 * y0 + 0.5 * cy + 0.25 * y1;
    ctx.fillStyle = '#FDEBED';
    ctx.strokeStyle = '#DC5361';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(qx, qy, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#BA3C4A';
    ctx.font = '700 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('✂', qx, qy + 4.2);
  }
  ctx.restore();
}

export function pointToSegmentDist(
  px: number,
  py: number,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
) {
  const vx = x1 - x0;
  const vy = y1 - y0;
  const wx = px - x0;
  const wy = py - y0;
  const c1 = wx * vx + wy * vy;
  if (c1 <= 0) return Math.hypot(px - x0, py - y0);
  const c2 = vx * vx + vy * vy;
  if (c2 <= c1) return Math.hypot(px - x1, py - y1);
  const b = c1 / c2;
  return Math.hypot(px - (x0 + b * vx), py - (y0 + b * vy));
}
