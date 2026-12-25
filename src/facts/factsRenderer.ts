import type { FactsActMode, PeepMood, PolisPeep, TvBroadcast, TvGraphicKind } from './factsTypes';

export const FACTS_CANVAS_W = 920;
export const FACTS_CANVAS_H = 392;

export const TV_RECT = { x: 317, y: 12, w: 286, h: 146 };

export interface HotspotZone {
  id: string;
  label: string;
  hint: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** 特写模式或常规模式的推荐框大小 */
  cropHint?: 'wide' | 'tight' | 'any';
}

export interface FlyingPolaroid {
  startX: number;
  startY: number;
  progress: number; // 0 -> 1
  graphic: TvGraphicKind;
  headline: string;
  freezeT?: number;
}

export interface FactsRenderState {
  mode: FactsActMode;
  subPhase: string;
  time: number;
  peeps: PolisPeep[];
  tv: TvBroadcast;
  hotspots: HotspotZone[];
  hoveredHotspot: HotspotZone | null;
  pointer: { x: number; y: number; inside: boolean };
  zoomMode: 'wide' | 'tight';
  cameraDisabled?: boolean;
  shutterFlash: number; // 0..1
  staticFlash: number; // 0..1
  flyingShot: FlyingPolaroid | null;
  /** Act 2B 录像时间 0..3 秒 */
  replayTime?: number;
  replayPlaying?: boolean;
  /** Act 4B 选民登记计数 */
  boothRegistered?: number;
  boothTurnedAway?: number;
  clerkSpeech?: string;
  stampPulse?: number; // 0..1
  /** Act 5 公投状态 */
  act5Support?: number;
  act5Total?: number;
  act5Round?: number;
  opponentBroadcast?: {
    label: string;
    headline: string;
    subline: string;
    graphic: TvGraphicKind;
    pulse: number;
  } | null;
  /** 沙盒预设名 */
  sandboxPreset?: 'rumor' | 'science' | 'health';
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

function drawMiniFace(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  mood: PeepMood,
  facing: 1 | -1 = 1,
) {
  const ex = 4.6 * scale;
  const shift = facing * 1.1 * scale;
  const ey = -1.5 * scale;
  const eyeR = Math.max(1.3, 2.05 * scale);

  ctx.fillStyle = '#242424';
  ctx.strokeStyle = '#242424';
  ctx.lineWidth = Math.max(1.3, 1.9 * scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Eyes
  if (mood === 'bored') {
    ctx.beginPath();
    ctx.moveTo(x - ex + shift - 2.2 * scale, y + ey);
    ctx.lineTo(x - ex + shift + 2.2 * scale, y + ey);
    ctx.moveTo(x + ex + shift - 2.2 * scale, y + ey);
    ctx.lineTo(x + ex + shift + 2.2 * scale, y + ey);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x - ex + shift, y + ey, eyeR, 0, Math.PI * 2);
    ctx.arc(x + ex + shift, y + ey, eyeR, 0, Math.PI * 2);
    ctx.fill();
  }

  // Eyebrows for angry / furious / sad / smug
  if (mood === 'angry' || mood === 'furious') {
    ctx.beginPath();
    ctx.moveTo(x - ex + shift - 3 * scale, y + ey - 4.2 * scale);
    ctx.lineTo(x - ex + shift + 2.6 * scale, y + ey - 1.5 * scale);
    ctx.moveTo(x + ex + shift + 3 * scale, y + ey - 4.2 * scale);
    ctx.lineTo(x + ex + shift - 2.6 * scale, y + ey - 1.5 * scale);
    ctx.stroke();
  } else if (mood === 'sad' || mood === 'nervous') {
    ctx.beginPath();
    ctx.moveTo(x - ex + shift - 2.5 * scale, y + ey - 2.2 * scale);
    ctx.lineTo(x - ex + shift + 2.2 * scale, y + ey - 4 * scale);
    ctx.moveTo(x + ex + shift + 2.5 * scale, y + ey - 2.2 * scale);
    ctx.lineTo(x + ex + shift - 2.2 * scale, y + ey - 4 * scale);
    ctx.stroke();
  }

  // Mouth
  const my = y + 4.4 * scale;
  ctx.beginPath();
  if (mood === 'happy' || mood === 'smug') {
    ctx.arc(x + shift * 0.7, my - 1.2 * scale, 3.8 * scale, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (mood === 'furious') {
    ctx.fillStyle = '#242424';
    roundRectPath(ctx, x + shift - 4 * scale, my - 1.5 * scale, 8 * scale, 5 * scale, 2 * scale);
    ctx.fill();
  } else if (mood === 'angry') {
    ctx.arc(x + shift * 0.7, my + 3.2 * scale, 3.6 * scale, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (mood === 'sad' || mood === 'nervous') {
    ctx.arc(x + shift * 0.7, my + 2.8 * scale, 3.2 * scale, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  } else if (mood === 'curious') {
    ctx.arc(x + shift * 0.8, my + 0.6 * scale, 2.3 * scale, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    ctx.moveTo(x + shift - 3 * scale, my + 0.4 * scale);
    ctx.lineTo(x + shift + 3 * scale, my + 0.4 * scale);
    ctx.stroke();
  }

  // Sweat drop
  if (mood === 'nervous') {
    ctx.fillStyle = '#5BB7F5';
    ctx.beginPath();
    ctx.moveTo(x + 9.5 * scale, y - 8 * scale);
    ctx.quadraticCurveTo(x + 12.2 * scale, y - 3.5 * scale, x + 9.5 * scale, y - 2.2 * scale);
    ctx.quadraticCurveTo(x + 6.8 * scale, y - 3.5 * scale, x + 9.5 * scale, y - 8 * scale);
    ctx.fill();
  }
}

/**
 * 渲染中央电视屏或底片墙里的矢量纪实插图
 */
export function drawTvGraphic(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  graphic: TvGraphicKind,
  time: number,
  freezeT = 0.8,
) {
  ctx.save();
  roundRectPath(ctx, x, y, w, h, 6);
  ctx.clip();

  // Base screen backdrop
  const bgMap: Record<TvGraphicKind, string> = {
    idle: '#EDE8DC',
    peace: '#EAF5EE',
    'vault-proof': '#E6F1FD',
    'casino-rev': '#FFF7D6',
    'casino-loss': '#FFE7E9',
    'freeze-attack': '#FDE8E8',
    'freeze-defense': '#E8F0FD',
    'science-doubt': '#FFF2DD',
    'science-certainty': '#E4F8EE',
    'science-full': '#EEF2F7',
    'warning-label': '#F4F4F0',
    'norm-water': '#E2F6F3',
    'off-booth': '#2A2B30',
    withheld: '#222428',
    'pr-doubt': '#FFF1E2',
    'pr-analyst': '#F3ECFA',
    'pr-jobs': '#FFF6D8',
    'act5-wide': '#EDF2F7',
    'act5-scare': '#3A1920',
    'act5-crop-risk': '#FFE9EC',
    'act5-norm': '#E3F7F2',
  };
  ctx.fillStyle = bgMap[graphic] ?? '#F2EFE6';
  ctx.fillRect(x, y, w, h);

  const cx = x + w / 2;
  const cy = y + h * 0.46;
  const s = Math.min(w / 260, h / 110);

  if (graphic === 'idle') {
    // Faint viewfinder prompt
    ctx.strokeStyle = '#C7C0B0';
    ctx.lineWidth = 2;
    const bw = 54 * s;
    const bh = 36 * s;
    ctx.strokeRect(cx - bw / 2, cy - bh / 2, bw, bh);
    ctx.fillStyle = '#8C8577';
    ctx.font = `700 ${Math.round(12 * s)}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('等待广场画面接入…', cx, cy + bh / 2 + 16 * s);
  } else if (graphic === 'peace') {
    // Blue square & yellow circle smiling side by side
    ctx.fillStyle = '#4B8BE6';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2 * s;
    roundRectPath(ctx, cx - 44 * s, cy - 16 * s, 30 * s, 30 * s, 5 * s);
    ctx.fill();
    ctx.stroke();
    drawMiniFace(ctx, cx - 29 * s, cy - 1 * s, 0.85 * s, 'happy', 1);

    ctx.fillStyle = '#F4B936';
    ctx.beginPath();
    ctx.arc(cx + 28 * s, cy - 1 * s, 16 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawMiniFace(ctx, cx + 28 * s, cy - 1 * s, 0.85 * s, 'happy', -1);

    // Tiny heart
    ctx.fillStyle = '#E85A4F';
    ctx.font = `900 ${Math.round(14 * s)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('♪', cx, cy - 12 * s);
  } else if (graphic === 'vault-proof') {
    // Intact Blueberry Vault + green checkmark seal
    ctx.fillStyle = '#D7C4A3';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2 * s;
    roundRectPath(ctx, cx - 46 * s, cy - 22 * s, 72 * s, 44 * s, 6 * s);
    ctx.fill();
    ctx.stroke();
    // Blueberries mound
    const berries = [
      [-28, 2], [-18, -5], [-8, 3], [2, -4], [10, 4], [-14, 7], [-2, 8],
    ];
    for (const [bx, by] of berries) {
      ctx.fillStyle = '#4A5FD9';
      ctx.beginPath();
      ctx.arc(cx + bx * s, cy + by * s, 6.2 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    // Official check seal
    ctx.fillStyle = '#27A174';
    ctx.beginPath();
    ctx.arc(cx + 38 * s, cy - 4 * s, 18 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(cx + 30 * s, cy - 4 * s);
    ctx.lineTo(cx + 36 * s, cy + 2 * s);
    ctx.lineTo(cx + 47 * s, cy - 11 * s);
    ctx.stroke();
  } else if (graphic === 'casino-rev' || graphic === 'casino-loss') {
    // Spinning wheel + money arrow up/down
    const isRev = graphic === 'casino-rev';
    ctx.save();
    ctx.translate(cx - 28 * s, cy);
    ctx.rotate(time * 0.9);
    const colors = isRev ? ['#FFD659', '#FFAE2B', '#FFF0A6', '#F49D1A'] : ['#E85A4F', '#4A4A52', '#F08A80', '#33333A'];
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 26 * s, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
      ctx.closePath();
      ctx.fillStyle = colors[i % colors.length];
      ctx.fill();
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 1.6 * s;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = isRev ? '#B77200' : '#C92A3E';
    ctx.font = `900 ${Math.round(24 * s)}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(isRev ? '+15亿' : '-15亿', cx + 10 * s, cy + 4 * s);
    ctx.font = `700 ${Math.round(11 * s)}px system-ui, sans-serif`;
    ctx.fillText(isRev ? '财政营收 ↑' : '居民净亏 ↓', cx + 12 * s, cy + 20 * s);
  } else if (graphic === 'freeze-attack' || graphic === 'freeze-defense') {
    const isAttack = graphic === 'freeze-attack';
    // Freeze-frame timestamp badge
    ctx.fillStyle = '#262626';
    roundRectPath(ctx, x + 8 * s, y + 6 * s, 72 * s, 17 * s, 4 * s);
    ctx.fill();
    ctx.fillStyle = '#FFE863';
    ctx.font = `800 ${Math.round(10 * s)}px monospace`;
    ctx.textAlign = 'left';
    ctx.fillText(`定格 ${freezeT.toFixed(1)}s`, x + 14 * s, y + 18 * s);

    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2 * s;
    if (isAttack) {
      // Square lunging left-to-right pushing Circle down
      ctx.fillStyle = '#4B8BE6';
      roundRectPath(ctx, cx - 34 * s, cy - 16 * s, 28 * s, 28 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      drawMiniFace(ctx, cx - 20 * s, cy - 2 * s, 0.8 * s, 'angry', 1);
      // Shove arm
      ctx.beginPath();
      ctx.moveTo(cx - 6 * s, cy - 2 * s);
      ctx.lineTo(cx + 12 * s, cy - 4 * s);
      ctx.stroke();
      // Falling Circle
      ctx.fillStyle = '#F4B936';
      ctx.beginPath();
      ctx.arc(cx + 28 * s, cy + 6 * s, 14 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawMiniFace(ctx, cx + 28 * s, cy + 6 * s, 0.75 * s, 'nervous', -1);
    } else {
      // Cropped tight on Circle raising hands up while Square backs slightly
      ctx.fillStyle = '#F4B936';
      ctx.beginPath();
      ctx.arc(cx + 18 * s, cy + 3 * s, 16 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      drawMiniFace(ctx, cx + 18 * s, cy + 3 * s, 0.8 * s, 'angry', -1);
      // Raised hands framed with dramatic red circle
      ctx.beginPath();
      ctx.moveTo(cx + 5 * s, cy - 2 * s);
      ctx.lineTo(cx - 10 * s, cy - 14 * s);
      ctx.moveTo(cx + 7 * s, cy + 5 * s);
      ctx.lineTo(cx - 8 * s, cy - 4 * s);
      ctx.stroke();
      ctx.strokeStyle = '#E04658';
      ctx.setLineDash([4 * s, 3 * s]);
      ctx.beginPath();
      ctx.arc(cx - 6 * s, cy - 8 * s, 14 * s, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  } else if (
    graphic === 'science-doubt' ||
    graphic === 'science-certainty' ||
    graphic === 'science-full' ||
    graphic === 'act5-wide' ||
    graphic === 'act5-crop-risk'
  ) {
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2 * s;
    if (graphic === 'science-doubt') {
      // Zoomed onto 1 red-X vs 1 lookalike giant "?"
      ctx.fillStyle = '#FFE3E6';
      roundRectPath(ctx, cx - 56 * s, cy - 20 * s, 34 * s, 40 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#D93848';
      ctx.font = `900 ${Math.round(20 * s)}px system-ui`;
      ctx.textAlign = 'center';
      ctx.fillText('✕', cx - 39 * s, cy + 6 * s);

      ctx.fillStyle = '#FFE863';
      roundRectPath(ctx, cx - 6 * s, cy - 22 * s, 68 * s, 44 * s, 6 * s);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#262626';
      ctx.font = `900 ${Math.round(13 * s)}px system-ui`;
      ctx.fillText('尚无定论？', cx + 28 * s, cy - 2 * s);
      ctx.font = `700 ${Math.round(9.5 * s)}px system-ui`;
      ctx.fillText('营养医学总会(1人)', cx + 28 * s, cy + 14 * s);
    } else if (graphic === 'science-certainty') {
      // Only 2 huge green check boards
      for (const ox of [-28, 28]) {
        ctx.fillStyle = '#D2F7E5';
        roundRectPath(ctx, cx + ox * s - 22 * s, cy - 22 * s, 44 * s, 44 * s, 6 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#1B8F60';
        ctx.font = `900 ${Math.round(24 * s)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText('✓', cx + ox * s, cy + 8 * s);
      }
    } else if (graphic === 'act5-crop-risk') {
      // Only 4 red X boards tightly cropped
      for (let i = 0; i < 4; i += 1) {
        const bx = cx - 72 * s + i * 38 * s;
        ctx.fillStyle = '#FFD6DC';
        roundRectPath(ctx, bx, cy - 20 * s, 30 * s, 40 * s, 4 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#D62839';
        ctx.font = `900 ${Math.round(18 * s)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText('✕', bx + 15 * s, cy + 6 * s);
      }
    } else {
      // Full 6 boards (4 X + 2 ✓)
      for (let i = 0; i < 6; i += 1) {
        const bx = cx - 88 * s + i * 30 * s;
        const isPos = i >= 4;
        ctx.fillStyle = isPos ? '#D6F5E5' : '#FFE0E4';
        roundRectPath(ctx, bx, cy - 18 * s, 24 * s, 36 * s, 3 * s);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = isPos ? '#1B8F60' : '#D62839';
        ctx.font = `900 ${Math.round(15 * s)}px system-ui`;
        ctx.textAlign = 'center';
        ctx.fillText(isPos ? '✓' : '✕', bx + 12 * s, cy + 5 * s);
      }
    }
  } else if (graphic === 'warning-label') {
    // Plain gray nutrition table
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2 * s;
    roundRectPath(ctx, cx - 54 * s, cy - 24 * s, 108 * s, 48 * s, 4 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = `900 ${Math.round(11 * s)}px system-ui`;
    ctx.textAlign = 'left';
    ctx.fillText('营养成分表', cx - 44 * s, cy - 9 * s);
    ctx.fillRect(cx - 44 * s, cy - 4 * s, 88 * s, 2 * s);
    ctx.font = `600 ${Math.round(10 * s)}px monospace`;
    ctx.fillText('热量 .... 500 kcal', cx - 44 * s, cy + 9 * s);
    ctx.fillText('糖分 .... 62 g', cx - 44 * s, cy + 20 * s);
  } else if (graphic === 'norm-water' || graphic === 'act5-norm') {
    // Three happy peeps wearing mint norm caps holding water bottles
    for (let i = -1; i <= 1; i += 1) {
      const px = cx + i * 44 * s;
      const py = cy + 4 * s;
      ctx.fillStyle = i === 0 ? '#F4B936' : '#4B8BE6';
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 2 * s;
      if (i === 0) {
        ctx.beginPath();
        ctx.arc(px, py, 14 * s, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else {
        roundRectPath(ctx, px - 13 * s, py - 13 * s, 26 * s, 26 * s, 4 * s);
        ctx.fill();
        ctx.stroke();
      }
      // Mint norm cap
      ctx.fillStyle = '#2A9D8F';
      roundRectPath(ctx, px - 13 * s, py - 21 * s, 26 * s, 9 * s, 4 * s);
      ctx.fill();
      ctx.stroke();
      drawMiniFace(ctx, px, py + 1 * s, 0.72 * s, 'happy', 1);
    }
  } else if (graphic === 'act5-scare') {
    // Dramatic red spotlight on glowing green fizz bottle + alarmed silhouettes
    ctx.fillStyle = '#E84A5F';
    ctx.beginPath();
    ctx.arc(cx, cy, 34 * s, 0, Math.PI * 2);
    ctx.fill();
    // Neon bottle
    ctx.fillStyle = '#7CE838';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2 * s;
    roundRectPath(ctx, cx - 12 * s, cy - 18 * s, 24 * s, 38 * s, 5 * s);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.round(22 * s)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText('!', cx, cy + 9 * s);
  } else if (graphic === 'withheld' || graphic === 'off-booth') {
    // CRT blackout / withheld stripes
    ctx.fillStyle = '#1E2024';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 1;
    for (let ly = y; ly < y + h; ly += 4) {
      ctx.beginPath();
      ctx.moveTo(x, ly);
      ctx.lineTo(x + w, ly);
      ctx.stroke();
    }
    ctx.fillStyle = '#9EA4AE';
    ctx.font = `800 ${Math.round(13 * s)}px system-ui`;
    ctx.textAlign = 'center';
    ctx.fillText(graphic === 'withheld' ? '— 信号已屏蔽 · 未予播出 —' : '— 中央大屏已关闭 —', cx, cy + 4 * s);
  } else if (graphic === 'pr-doubt' || graphic === 'pr-analyst' || graphic === 'pr-jobs') {
    ctx.fillStyle = '#262626';
    ctx.font = `900 ${Math.round(18 * s)}px system-ui`;
    ctx.textAlign = 'center';
    const sym = graphic === 'pr-doubt' ? '“尚无定论!”' : graphic === 'pr-analyst' ? '“独立专家”' : '“别管我!”';
    ctx.fillText(sym, cx, cy + 4 * s);
  }

  ctx.restore();
}

function drawCentralTv(
  ctx: CanvasRenderingContext2D,
  tv: TvBroadcast,
  time: number,
  staticFlash: number,
) {
  const { x, y, w, h } = TV_RECT;

  // TV Antennas
  ctx.save();
  ctx.strokeStyle = '#2C2C30';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.42, y + 2);
  ctx.lineTo(x + w * 0.34, y - 10);
  ctx.moveTo(x + w * 0.58, y + 2);
  ctx.lineTo(x + w * 0.66, y - 10);
  ctx.stroke();

  // Pulsing live beacon
  if (!tv.poweredOff) {
    const pulse = 0.65 + 0.35 * Math.sin(time * 6);
    ctx.fillStyle = `rgba(232, 74, 95, ${pulse})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.66, y - 10, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // TV Stand Legs
  ctx.fillStyle = '#2D2D32';
  ctx.beginPath();
  ctx.moveTo(x + 42, y + h - 2);
  ctx.lineTo(x + 28, y + h + 18);
  ctx.lineTo(x + 44, y + h + 18);
  ctx.lineTo(x + 56, y + h - 2);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(x + w - 42, y + h - 2);
  ctx.lineTo(x + w - 28, y + h + 18);
  ctx.lineTo(x + w - 44, y + h + 18);
  ctx.lineTo(x + w - 56, y + h - 2);
  ctx.closePath();
  ctx.fill();

  // Drop shadow under TV
  ctx.fillStyle = 'rgba(38, 38, 38, 0.1)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + h + 18, w * 0.42, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Outer TV Shell
  ctx.fillStyle = '#313238';
  ctx.strokeStyle = '#1E1E22';
  ctx.lineWidth = 3;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Inner screen area
  const sx = x + 10;
  const sy = y + 9;
  const sw = w - 20;
  const sh = h - 18;

  if (tv.poweredOff) {
    drawTvGraphic(ctx, sx, sy, sw, sh, 'off-booth', time);
  } else {
    const gfxH = sh - 38;
    drawTvGraphic(ctx, sx, sy, sw, gfxH, tv.graphic, time, tv.freezeT ?? 0.8);

    // Optional bold stamp over TV photo
    if (tv.stamp) {
      ctx.save();
      ctx.translate(sx + sw - 40, sy + 18);
      ctx.rotate(-0.12);
      ctx.fillStyle = 'rgba(232, 74, 95, 0.94)';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.8;
      roundRectPath(ctx, -33, -10.5, 66, 21, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(tv.stamp, 0, 4);
      ctx.restore();
    }

    // Bottom ticker bar
    const tickerY = sy + gfxH;
    const accentBg: Record<TvBroadcast['accent'], string> = {
      neutral: '#262626',
      gold: '#FFE863',
      red: '#E04658',
      blue: '#3A7BD5',
      green: '#2A9D8F',
      dark: '#1D1F24',
    };
    const accentFg: Record<TvBroadcast['accent'], string> = {
      neutral: '#FFFFFF',
      gold: '#222222',
      red: '#FFFFFF',
      blue: '#FFFFFF',
      green: '#FFFFFF',
      dark: '#D4D7DF',
    };
    ctx.fillStyle = accentBg[tv.accent];
    roundRectPath(ctx, sx, tickerY, sw, 38, 4);
    ctx.fill();

    ctx.fillStyle = accentFg[tv.accent];
    ctx.font = '900 13.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(tv.headline, sx + sw / 2, tickerY + 17, sw - 14);
    ctx.font = '600 10.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.globalAlpha = 0.86;
    ctx.fillText(tv.subline, sx + sw / 2, tickerY + 32, sw - 14);
    ctx.globalAlpha = 1;
  }

  // Static snow burst on broadcast change
  if (staticFlash > 0.02) {
    ctx.save();
    roundRectPath(ctx, sx, sy, sw, sh, 6);
    ctx.clip();
    ctx.fillStyle = `rgba(255,255,255,${staticFlash * 0.72})`;
    ctx.fillRect(sx, sy, sw, sh);
    for (let i = 0; i < 24; i += 1) {
      const ly = sy + Math.random() * sh;
      ctx.fillStyle = `rgba(38,38,38,${staticFlash * 0.45})`;
      ctx.fillRect(sx, ly, sw, 2);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawPeep(ctx: CanvasRenderingContext2D, p: PolisPeep, time: number) {
  const speed = Math.hypot(p.vx, p.vy);
  const walkBob = speed > 4 ? Math.abs(Math.sin(p.bobPhase)) * 4.5 : Math.sin(time * 2.2 + p.bobPhase) * 0.8;
  const pop = p.scalePop ?? 0;
  const sx = 1 + pop * 0.16;
  const sy = 1 - pop * 0.12;
  const shakeX = p.mood === 'furious' ? Math.sin(time * 42 + p.x) * 2.4 : 0;

  ctx.save();
  ctx.translate(p.x + shakeX, p.y);

  // Ground shadow
  ctx.fillStyle = 'rgba(38, 38, 38, 0.13)';
  ctx.beginPath();
  ctx.ellipse(0, p.radius + 7, p.radius * 0.82, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stubby legs
  const legSwing = speed > 4 ? Math.sin(p.bobPhase) * 4.2 : 0;
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5.5, p.radius - 2 - walkBob);
  ctx.lineTo(-5.5 - legSwing, p.radius + 6);
  ctx.moveTo(5.5, p.radius - 2 - walkBob);
  ctx.lineTo(5.5 + legSwing, p.radius + 6);
  ctx.stroke();

  // Backfire flame aura!
  if ((p.fireTimer ?? 0) > 0 || p.mood === 'furious') {
    const fPulse = 1 + Math.sin(time * 18 + p.x) * 0.12;
    ctx.save();
    ctx.translate(0, -walkBob);
    ctx.fillStyle = 'rgba(240, 82, 52, 0.24)';
    ctx.beginPath();
    ctx.arc(0, 0, (p.radius + 9) * fPulse, 0, Math.PI * 2);
    ctx.fill();
    // Little top flames
    ctx.fillStyle = '#F25C3B';
    for (const fx of [-8, 0, 8]) {
      const fh = (8 + Math.sin(time * 22 + fx) * 3) * fPulse;
      ctx.beginPath();
      ctx.moveTo(fx - 4, -p.radius + 1);
      ctx.quadraticCurveTo(fx, -p.radius - fh, fx + 4, -p.radius + 1);
      ctx.fill();
    }
    ctx.restore();
  }

  // Body with squash-and-stretch
  ctx.save();
  ctx.translate(0, -walkBob);
  ctx.scale(sx, sy);

  const fillColors: Record<PolisPeep['shape'], string> = {
    square: '#4B8BE6',
    circle: '#F4B936',
    neutral: '#AEB7BF',
    researcher: '#FFFFFF',
    clerk: '#7A688A',
  };

  ctx.fillStyle = fillColors[p.shape];
  ctx.strokeStyle = '#262626';
  ctx.lineWidth = 2.4;

  if (p.shape === 'square' || p.shape === 'researcher' || p.shape === 'clerk') {
    const r = p.radius;
    roundRectPath(ctx, -r, -r, r * 2, r * 2, p.shape === 'researcher' ? 8 : 5);
    ctx.fill();
    ctx.stroke();
    // Researcher collar & lapel
    if (p.shape === 'researcher') {
      ctx.fillStyle = '#4089DD';
      ctx.beginPath();
      ctx.moveTo(-4, r - 8);
      ctx.lineTo(0, r);
      ctx.lineTo(4, r - 8);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Ideologue headband
  if (p.headband === 'red' || p.headband === 'blue') {
    ctx.fillStyle = p.headband === 'red' ? '#E04658' : '#2A9D8F';
    roundRectPath(ctx, -p.radius - 1, -p.radius + 2, p.radius * 2 + 2, 6, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Norm cap (WBWWB hat homage!)
  if (p.prop === 'hat-norm') {
    ctx.fillStyle = '#2A9D8F';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.1;
    roundRectPath(ctx, -p.radius + 1, -p.radius - 8, p.radius * 2 - 2, 9, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-p.radius - 3, -p.radius);
    ctx.lineTo(p.radius + 5, -p.radius);
    ctx.stroke();
  }

  // Face
  drawMiniFace(ctx, 0, 1, p.radius / 16, p.mood, p.facing);

  // Stance indicator dot for Act 5 voters
  if (typeof p.stance === 'number') {
    ctx.fillStyle = p.stance === 1 ? '#2A9D8F' : p.stance === -1 ? '#E04658' : '#C8CED6';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(p.radius - 2, -p.radius + 2, 4.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Handheld props
  if (p.prop === 'fizz') {
    ctx.fillStyle = '#7CE838';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, p.facing * (p.radius + 2) - 4, -5, 8, 15, 2.5);
    ctx.fill();
    ctx.stroke();
  } else if (p.prop === 'water') {
    ctx.fillStyle = '#70C8F5';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, p.facing * (p.radius + 2) - 4, -4, 8, 14, 2.5);
    ctx.fill();
    ctx.stroke();
  } else if (p.prop === 'sign-x' || p.prop === 'sign-check' || p.prop === 'sign-fake') {
    const isX = p.prop === 'sign-x';
    const isFake = p.prop === 'sign-fake';
    const sw = isFake ? 42 : 26;
    const sh = isFake ? 30 : 28;
    const sySign = -p.radius - sh - 7;
    // Stick
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -p.radius);
    ctx.lineTo(0, sySign + sh);
    ctx.stroke();
    // Board
    ctx.fillStyle = isFake ? '#FFE863' : isX ? '#FFE0E4' : '#D5F7E6';
    roundRectPath(ctx, -sw / 2, sySign, sw, sh, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isFake ? '#262626' : isX ? '#D62839' : '#1B8F60';
    ctx.font = isFake ? '900 11px system-ui' : '900 16px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(isFake ? '存疑?' : isX ? '✕' : '✓', 0, sySign + sh * 0.68);
  } else if (p.prop === 'protest-up' || p.prop === 'protest-down') {
    const isUp = p.prop === 'protest-up';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(p.facing * (p.radius + 2), 4);
    ctx.lineTo(p.facing * (p.radius + 2), -p.radius - 16);
    ctx.stroke();
    ctx.fillStyle = isUp ? '#FFE863' : '#FFD9DE';
    roundRectPath(ctx, p.facing * (p.radius + 2) - 16, -p.radius - 32, 32, 18, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = '900 10.5px system-ui';
    ctx.textAlign = 'center';
    ctx.fillText(isUp ? '赞成!' : '抗议!', p.facing * (p.radius + 2), -p.radius - 20);
  }

  ctx.restore(); // end body squash

  // Speech bubble
  if (p.speech && (p.speechTimer ?? 1) > 0) {
    ctx.save();
    ctx.font = '700 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    const textW = ctx.measureText(p.speech).width;
    const bw = Math.min(188, textW + 18);
    const bh = 24;
    let bx = p.x - bw / 2;
    if (bx < 8) bx = 8;
    if (bx + bw > FACTS_CANVAS_W - 8) bx = FACTS_CANVAS_W - 8 - bw;
    const localBx = bx - p.x;
    const isTallProp = p.prop?.startsWith('sign') || p.prop?.startsWith('protest');
    const by = -p.radius - (p.prop?.startsWith('sign') ? 68 : isTallProp ? 62 : 38);

    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.8;
    roundRectPath(ctx, localBx, by, bw, bh, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#242424';
    ctx.textAlign = 'center';
    ctx.fillText(p.speech, localBx + bw / 2, by + 15.5, bw - 12);
    ctx.restore();
  }

  ctx.restore();
}

function drawStageProps(ctx: CanvasRenderingContext2D, state: FactsRenderState) {
  const { mode, time } = state;

  // Act 1 or Sandbox rumor: Blueberry Vault on left
  if (mode === 'act1' || (mode === 'sandbox' && state.sandboxPreset === 'rumor')) {
    const vx = 98;
    const vy = 228;
    ctx.save();
    ctx.fillStyle = '#E6D6B8';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, vx - 56, vy - 34, 112, 68, 8);
    ctx.fill();
    ctx.stroke();

    // Roof bar
    ctx.fillStyle = '#4089DD';
    roundRectPath(ctx, vx - 62, vy - 44, 124, 18, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 11px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('公共蓝莓仓库（完好）', vx, vy - 31.5);

    // Full baskets of blueberries
    const coords = [
      [-30, 8], [-18, 0], [-6, 10], [8, 2], [22, 10], [32, 0], [-10, -8], [10, -8],
    ];
    for (const [bx, by] of coords) {
      ctx.fillStyle = '#4A5FD9';
      ctx.beginPath();
      ctx.arc(vx + bx, vy + by, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  // Act 2A: Lucky Spin Casino Pavilion
  if (mode === 'act2' && state.subPhase === 'casino') {
    const cx = 178;
    const cy = 248;
    ctx.save();
    ctx.fillStyle = '#FFF5D1';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, cx - 86, cy - 58, 172, 116, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#262626';
    roundRectPath(ctx, cx - 72, cy - 70, 144, 24, 6);
    ctx.fill();
    ctx.fillStyle = '#FFE863';
    ctx.font = '900 12px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('幸运转盘广场 · 15 亿账本', cx, cy - 54);

    // Spinning golden wheel
    ctx.save();
    ctx.translate(cx - 26, cy + 4);
    ctx.rotate(time * 0.9);
    const cols = ['#FFD659', '#FFAE2B', '#FFF2B2', '#F2931B'];
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 34, (i * Math.PI) / 4, ((i + 1) * Math.PI) / 4);
      ctx.closePath();
      ctx.fillStyle = cols[i % 4];
      ctx.fill();
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = '#262626';
    ctx.font = '900 18px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText('15 亿', cx + 18, cy + 2);
    ctx.font = '700 11px "PingFang SC", sans-serif';
    ctx.fillStyle = '#665E4D';
    ctx.fillText('数字完全相同', cx + 18, cy + 20);
    ctx.restore();
  }

  // Act 2B: 3-Second Recorded Incident Arena
  if (mode === 'act2' && state.subPhase === 'freeze') {
    const t = state.replayTime ?? 0.8;
    const ax = 285;
    const ay = 266;
    ctx.save();
    // Tape playback stage card
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, ax - 195, ay - 76, 390, 148, 12);
    ctx.fill();
    ctx.stroke();

    // Film strip header
    ctx.fillStyle = '#262626';
    roundRectPath(ctx, ax - 195, ay - 76, 390, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#FFE863';
    ctx.font = '800 11.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`● 现场完整录像  00:0${t.toFixed(1)} / 00:03.0`, ax - 180, ay - 59);

    ctx.fillStyle = '#CFCFCF';
    ctx.textAlign = 'right';
    ctx.fillText(t < 1.55 ? '前半段：蓝方主动冲撞' : '后半段：黄球倒地抬手格挡', ax + 180, ay - 59);

    // Compute actor positions smoothly across 0..3s
    // 0.0 -> 0.8s: Blue rushes right and shoves Yellow
    // 0.8 -> 1.5s: Yellow falls backward
    // 1.5 -> 3.0s: Yellow on ground raising hands up defensively; Blue steps back
    const pushPhase = Math.min(1, t / 0.85);
    const afterPhase = Math.max(0, Math.min(1, (t - 1.3) / 1.0));
    const blueX = ax - 110 + pushPhase * 78 - afterPhase * 28;
    const blueY = ay + 14;
    const yellowX = ax + 18 + Math.max(0, (t - 0.65) / 1.0) * 44;
    const yellowY = ay + 14 + Math.max(0, Math.min(1, (t - 0.7) / 0.6)) * 18;

    // Ground line
    ctx.strokeStyle = '#DDD5C7';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ax - 172, ay + 48);
    ctx.lineTo(ax + 172, ay + 48);
    ctx.stroke();

    // Draw Blue Square actor
    ctx.fillStyle = '#4B8BE6';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.5;
    roundRectPath(ctx, blueX - 20, blueY - 20, 40, 40, 6);
    ctx.fill();
    ctx.stroke();
    drawMiniFace(ctx, blueX, blueY, 1.15, t < 1.5 ? 'angry' : 'nervous', 1);
    if (t >= 0.45 && t <= 1.35) {
      // Shoving arm
      ctx.beginPath();
      ctx.moveTo(blueX + 20, blueY - 2);
      ctx.lineTo(blueX + 46, blueY - 6);
      ctx.stroke();
    }

    // Draw Yellow Circle actor
    ctx.fillStyle = '#F4B936';
    ctx.beginPath();
    ctx.arc(yellowX, yellowY, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    drawMiniFace(ctx, yellowX, yellowY, 1.1, t < 1.55 ? 'nervous' : 'angry', -1);

    if (t >= 1.55) {
      // Raised defensive hands (easily framed as "fighting back"!)
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(yellowX - 14, yellowY - 6);
      ctx.lineTo(yellowX - 36, yellowY - 24);
      ctx.moveTo(yellowX - 10, yellowY + 4);
      ctx.lineTo(yellowX - 34, yellowY - 8);
      ctx.stroke();

      // Dramatic crop hint ring
      ctx.strokeStyle = 'rgba(224, 70, 88, 0.75)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(yellowX - 28, yellowY - 16, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
  }

  // Act 3 or Sandbox science: Science Bench + Lookalike 1-person booth
  if (mode === 'act3' || (mode === 'sandbox' && state.sandboxPreset === 'science')) {
    ctx.save();
    // Main science platform (clean bar right below researchers, no overlapping caption clutter)
    ctx.fillStyle = '#EFECE4';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, 52, 260, 466, 18, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#57534A';
    ctx.font = '800 10.5px "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('独立科研展台：左 4 份红叉（有害/无效） · 右 2 份绿勾（安全/有效）', 64, 273);

    // Lookalike 1-person institute folding booth on far right
    ctx.fillStyle = '#FFF6CC';
    roundRectPath(ctx, 692, 258, 178, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = '900 11px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('“城邦营养医学总会”', 781, 273);
    ctx.fillStyle = '#9E6200';
    ctx.font = '700 10px "PingFang SC", sans-serif';
    ctx.fillText('实际注册成员：仅 1 人', 781, 287);
    ctx.restore();
  }

  // Act 4A or Sandbox health: Official Calorie Poster & Fizz Cart
  if (
    (mode === 'act4' && state.subPhase === 'norm') ||
    (mode === 'sandbox' && state.sandboxPreset === 'health')
  ) {
    ctx.save();
    // Official warning poster stand on left
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, 54, 198, 128, 92, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.fillRect(54, 198, 128, 22);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 11px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('官方健康披露牌', 118, 213);
    ctx.fillStyle = '#262626';
    ctx.font = '700 11px monospace';
    ctx.fillText('荧光汽水 500 kcal', 118, 238);
    ctx.fillStyle = '#666666';
    ctx.font = '600 10.5px "PingFang SC", sans-serif';
    ctx.fillText('含糖 62g · 建议节制', 118, 258);
    ctx.fillText('（纯客观成分信息）', 118, 276);
    ctx.restore();
  }

  // Act 4B: Street-level Bureaucrat Registration Booth (TV is OFF!)
  if (mode === 'act4' && state.subPhase === 'booth') {
    const bx = 665;
    const by = 186;
    ctx.save();

    // Spotlight vignette emphasizing the quiet corner booth
    const grad = ctx.createRadialGradient(bx + 60, by + 76, 30, bx + 60, by + 76, 340);
    grad.addColorStop(0, 'rgba(255, 244, 214, 0.25)');
    grad.addColorStop(1, 'rgba(22, 24, 30, 0.28)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 165, FACTS_CANVAS_W, FACTS_CANVAS_H - 165);

    // Booth structure
    ctx.fillStyle = '#F7F1E4';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.6;
    roundRectPath(ctx, bx, by, 210, 152, 10);
    ctx.fill();
    ctx.stroke();

    // Header plaque
    ctx.fillStyle = '#3B3645';
    roundRectPath(ctx, bx, by, 210, 28, 8);
    ctx.fill();
    ctx.fillStyle = '#FFE863';
    ctx.font = '900 12px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('社区登记与资格审批窗口', bx + 105, by + 18);

    // Counter ledge
    ctx.fillStyle = '#C9B390';
    ctx.fillRect(bx + 10, by + 98, 190, 14);
    ctx.strokeRect(bx + 10, by + 98, 190, 14);

    // Heavy Crimson Approval Stamp sitting menacingly on counter!
    const pulse = state.stampPulse ?? 0;
    const stampY = by + 84 - pulse * 10;
    ctx.fillStyle = '#C92A3E';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, bx + 26, stampY, 50, 14, 4);
    ctx.fill();
    ctx.stroke();
    // Wooden handle
    ctx.fillStyle = '#7A4F2B';
    roundRectPath(ctx, bx + 42, stampY - 16, 18, 16, 5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 9.5px "PingFang SC", sans-serif';
    ctx.fillText('审批章', bx + 51, stampY + 10.5);

    // Clerk speech bubble positioned cleanly to the RIGHT of Central TV (x >= 616, zero overlap!)
    if (state.clerkSpeech) {
      const bubbleX = 616;
      const bubbleY = 122;
      const bubbleW = 290;
      const bubbleH = 52;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 2;
      roundRectPath(ctx, bubbleX, bubbleY, bubbleW, bubbleH, 10);
      ctx.fill();
      ctx.stroke();
      // Little tail pointing down to booth
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.moveTo(776, bubbleY + bubbleH - 1);
      ctx.lineTo(786, bubbleY + bubbleH + 10);
      ctx.lineTo(796, bubbleY + bubbleH - 1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#262626';
      ctx.font = '700 11.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      // Split long Chinese quote into two clean lines
      const txt = state.clerkSpeech;
      const splitIdx = txt.indexOf('，', 8);
      if (splitIdx > 0) {
        ctx.fillText(txt.slice(0, splitIdx + 1), bubbleX + bubbleW / 2, bubbleY + 21, bubbleW - 16);
        ctx.fillText(txt.slice(splitIdx + 1), bubbleX + bubbleW / 2, bubbleY + 40, bubbleW - 16);
      } else {
        ctx.fillText(txt, bubbleX + bubbleW / 2, bubbleY + 30, bubbleW - 16);
      }
    }

    // Ledger counter plaque on left side of plaza
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, 48, 206, 206, 86, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#666666';
    ctx.font = '800 11px "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('本县登记台账（无任何暴力冲突）', 62, 228);
    ctx.fillStyle = '#262626';
    ctx.font = '900 17px system-ui';
    ctx.fillText(`已登记：${state.boothRegistered ?? 6} / 13,000`, 62, 255);
    ctx.fillStyle = '#B83344';
    ctx.font = '700 11.5px "PingFang SC", sans-serif';
    ctx.fillText(`“自愿”离开：${state.boothTurnedAway ?? 0} 位申请者`, 62, 277);

    ctx.restore();
  }

  // Act 5: Referendum Seat Strip (top-left) + Opponent PR Mini-Screen (top-right)
  if (mode === 'act5') {
    const support = state.act5Support ?? 4;
    const total = state.act5Total ?? 12;

    // Top-left Voter Seat Strip (clean visual dots, no heavy dashboard!)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    roundRectPath(ctx, 20, 18, 274, 84, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#262626';
    ctx.font = '900 12.5px "PingFang SC", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`荧光汽水监管公投（满 8 票通过）`, 32, 38);
    ctx.fillStyle = support >= 8 ? '#1B8F60' : '#D63A49';
    ctx.textAlign = 'right';
    ctx.fillText(`${support} / ${total}`, 282, 38);

    // 12 voter seat chips
    for (let i = 0; i < total; i += 1) {
      const sx = 34 + i * 20.5;
      const sy = 56;
      const isYes = i < support;
      ctx.fillStyle = isYes ? '#2A9D8F' : '#E2E6EC';
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 1.6;
      roundRectPath(ctx, sx, sy, 15, 22, 4);
      ctx.fill();
      ctx.stroke();
    }
    // Pass threshold dashed marker after seat #8
    const threshX = 34 + 8 * 20.5 - 3;
    ctx.strokeStyle = '#E04658';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 3]);
    ctx.beginPath();
    ctx.moveTo(threshX, 48);
    ctx.lineTo(threshX, 86);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#E04658';
    ctx.font = '800 9.5px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('通过线', threshX, 96);
    ctx.restore();

    // Top-right Opponent PR Mini-Screen
    if (state.opponentBroadcast) {
      const ob = state.opponentBroadcast;
      ctx.save();
      const ox = 626;
      const oy = 18;
      const ow = 274;
      const oh = 88;
      ctx.fillStyle = '#FFF3F1';
      ctx.strokeStyle = '#C92A3E';
      ctx.lineWidth = 2.4;
      roundRectPath(ctx, ox, oy, ow, oh, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#C92A3E';
      roundRectPath(ctx, ox, oy, ow, 22, 7);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 10.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`⚡ ${ob.label}`, ox + 10, oy + 15);

      ctx.fillStyle = '#262626';
      ctx.font = '900 12.5px "PingFang SC", sans-serif';
      ctx.fillText(ob.headline, ox + 10, oy + 46, ow - 20);
      ctx.fillStyle = '#6B5B5E';
      ctx.font = '600 10.5px "PingFang SC", sans-serif';
      ctx.fillText(ob.subline, ox + 10, oy + 68, ow - 20);
      ctx.restore();
    }
  }
}

function drawHotspotZones(ctx: CanvasRenderingContext2D, state: FactsRenderState) {
  if (state.cameraDisabled) return;

  for (const z of state.hotspots) {
    const hovered = state.hoveredHotspot?.id === z.id;
    ctx.save();
    ctx.strokeStyle = hovered ? '#E04658' : 'rgba(38, 38, 38, 0.28)';
    ctx.fillStyle = hovered ? 'rgba(255, 232, 99, 0.16)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = hovered ? 2.6 : 1.6;
    ctx.setLineDash(hovered ? [] : [6, 5]);
    roundRectPath(ctx, z.x, z.y, z.w, z.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    // Clean pill label at bottom of hotspot (place top-left for wide overlapping lab box)
    ctx.font = '800 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    const tw = ctx.measureText(z.label).width;
    const pw = tw + 18;
    const px = z.id === 'all-lab' ? z.x + 12 : z.x + z.w / 2 - pw / 2;
    const py = z.id === 'all-lab' ? z.y - 11 : z.y + z.h - 11;
    ctx.fillStyle = hovered ? '#262626' : 'rgba(255, 255, 255, 0.94)';
    ctx.strokeStyle = hovered ? '#262626' : '#8A8377';
    ctx.lineWidth = 1.6;
    roundRectPath(ctx, px, py, pw, 22, 999);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hovered ? '#FFE863' : '#262626';
    ctx.textAlign = 'center';
    ctx.fillText(z.label, px + pw / 2, py + 15);
    ctx.restore();
  }
}

function drawViewfinder(ctx: CanvasRenderingContext2D, state: FactsRenderState) {
  if (state.cameraDisabled || !state.pointer.inside) return;

  const isTight = state.zoomMode === 'tight';
  const fw = isTight ? 132 : 210;
  const fh = isTight ? 94 : 132;
  const cx = Math.max(fw / 2 + 8, Math.min(FACTS_CANVAS_W - fw / 2 - 8, state.pointer.x));
  const cy = Math.max(176, Math.min(FACTS_CANVAS_H - fh / 2 - 10, state.pointer.y));
  const x = cx - fw / 2;
  const y = cy - fh / 2;
  const locked = Boolean(state.hoveredHotspot);

  ctx.save();
  // Subtle tint inside frame
  ctx.fillStyle = locked ? 'rgba(255, 232, 99, 0.09)' : 'rgba(255, 255, 255, 0.05)';
  ctx.fillRect(x, y, fw, fh);

  // Corner L brackets
  const corner = 18;
  ctx.strokeStyle = locked ? '#E04658' : '#262626';
  ctx.lineWidth = locked ? 3.5 : 2.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // TL
  ctx.moveTo(x, y + corner);
  ctx.lineTo(x, y);
  ctx.lineTo(x + corner, y);
  // TR
  ctx.moveTo(x + fw - corner, y);
  ctx.lineTo(x + fw, y);
  ctx.lineTo(x + fw, y + corner);
  // BL
  ctx.moveTo(x, y + fh - corner);
  ctx.lineTo(x, y + fh);
  ctx.lineTo(x + corner, y + fh);
  // BR
  ctx.moveTo(x + fw - corner, y + fh);
  ctx.lineTo(x + fw, y + fh);
  ctx.lineTo(x + fw, y + fh - corner);
  ctx.stroke();

  // Center crosshair
  ctx.strokeStyle = locked ? 'rgba(224, 70, 88, 0.7)' : 'rgba(38, 38, 38, 0.4)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - 7, cy);
  ctx.lineTo(cx + 7, cy);
  ctx.moveTo(cx, cy - 7);
  ctx.lineTo(cx, cy + 7);
  ctx.stroke();

  // Top-left lens badge
  ctx.fillStyle = '#262626';
  roundRectPath(ctx, x + 6, y + 6, 74, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#E04658';
  ctx.beginPath();
  ctx.arc(x + 15, y + 15, 3.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 10px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(isTight ? '特写 85mm' : '广角 28mm', x + 22, y + 18.5);

  if (state.hoveredHotspot) {
    ctx.fillStyle = '#E04658';
    roundRectPath(ctx, x + fw - 72, y + 6, 66, 18, 4);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 10px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('点击拍摄', x + fw - 39, y + 18.5);
  }

  ctx.restore();
}

export function renderFactsCanvas(ctx: CanvasRenderingContext2D, state: FactsRenderState) {
  ctx.save();
  ctx.clearRect(0, 0, FACTS_CANVAS_W, FACTS_CANVAS_H);

  // Warm paper sky & plaza floor
  ctx.fillStyle = '#FAF7F0';
  ctx.fillRect(0, 0, FACTS_CANVAS_W, FACTS_CANVAS_H);

  // Subtle distant town horizon silhouette
  ctx.fillStyle = '#F0EAE0';
  ctx.beginPath();
  ctx.moveTo(0, 184);
  ctx.lineTo(0, 146);
  ctx.lineTo(44, 146);
  ctx.lineTo(44, 128);
  ctx.lineTo(94, 128);
  ctx.lineTo(94, 152);
  ctx.lineTo(186, 152);
  ctx.lineTo(186, 134);
  ctx.lineTo(256, 134);
  ctx.lineTo(256, 158);
  ctx.lineTo(664, 158);
  ctx.lineTo(664, 132);
  ctx.lineTo(740, 132);
  ctx.lineTo(740, 148);
  ctx.lineTo(824, 148);
  ctx.lineTo(824, 124);
  ctx.lineTo(886, 124);
  ctx.lineTo(886, 146);
  ctx.lineTo(FACTS_CANVAS_W, 146);
  ctx.lineTo(FACTS_CANVAS_W, 184);
  ctx.closePath();
  ctx.fill();

  // Plaza elliptical paving
  ctx.fillStyle = '#F3ECE0';
  ctx.strokeStyle = '#DFD6C5';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(FACTS_CANVAS_W / 2, 294, 435, 118, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Stage-specific architecture/props
  drawStageProps(ctx, state);

  // Central Giant Broadcast TV
  drawCentralTv(ctx, state.tv, state.time, state.staticFlash);

  // Clickable camera target hotspots
  drawHotspotZones(ctx, state);

  // Sort Peeps by Y for crisp depth overlap
  const sortedPeeps = [...state.peeps].sort((a, b) => a.y - b.y);
  for (const p of sortedPeeps) {
    drawPeep(ctx, p, state.time);
  }

  // Flying polaroid animation swooping into the TV
  if (state.flyingShot) {
    const f = state.flyingShot;
    const ease = 1 - Math.pow(1 - f.progress, 3);
    const tx = TV_RECT.x + TV_RECT.w / 2;
    const ty = TV_RECT.y + TV_RECT.h / 2;
    const curX = f.startX + (tx - f.startX) * ease;
    const curY = f.startY + (ty - f.startY) * ease - Math.sin(ease * Math.PI) * 32;
    const scale = 1 - ease * 0.25;
    const rot = (1 - ease) * -0.09;

    ctx.save();
    ctx.translate(curX, curY);
    ctx.rotate(rot);
    ctx.scale(scale, scale);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.4;
    roundRectPath(ctx, -74, -56, 148, 112, 6);
    ctx.fill();
    ctx.stroke();
    drawTvGraphic(ctx, -66, -48, 132, 74, f.graphic, state.time, f.freezeT ?? 0.8);
    ctx.fillStyle = '#262626';
    ctx.font = '800 10.5px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(f.headline, 0, 44, 132);
    ctx.restore();
  }

  // Interactive viewfinder reticle
  drawViewfinder(ctx, state);

  // Crisp shutter flash overlay
  if (state.shutterFlash > 0.01) {
    ctx.fillStyle = `rgba(255, 255, 255, ${state.shutterFlash * 0.82})`;
    ctx.fillRect(0, 0, FACTS_CANVAS_W, FACTS_CANVAS_H);
  }

  ctx.restore();
}
