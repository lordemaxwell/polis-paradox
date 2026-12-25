import { peepStrokes, type PeepKind, type PeepMood } from '../components/Peep';

export interface CanvasPeepExtra {
  labCoat?: boolean;
  topHat?: boolean;
  shawl?: boolean;
  rainbowCloak?: boolean;
  shield?: boolean;
  caged?: boolean;
  chained?: boolean;
  nonageStamp?: boolean;
  protestText?: string;
  bubble?: string;
  bubbleTone?: 'normal' | 'alert' | 'ok' | 'magic';
  scale?: number;
  hopPhase?: number;
  wheelchair?: boolean;
}

/**
 * 在 HTML5 Canvas 上以 1:1 手绘彩墨风格绘制合集标志性的 Peep 小人 + 丰富喜剧道具
 * （保留与 src/components/Peep.tsx 完全一致的 6 种帽子、彩墨描边与灵动表情）
 */
export function drawCanvasPeep(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  kind: PeepKind,
  mood: PeepMood = 'neutral',
  facing: 'left' | 'right' | 'front' = 'right',
  extra: CanvasPeepExtra = {},
) {
  const s = extra.scale ?? 1;
  const hop = extra.hopPhase ? Math.abs(Math.sin(extra.hopPhase)) * 5 * s : 0;
  const squashX = extra.hopPhase ? 1 + Math.cos(extra.hopPhase * 2) * 0.04 : 1;
  const squashY = extra.hopPhase ? 1 - Math.cos(extra.hopPhase * 2) * 0.04 : 1;
  const stroke = peepStrokes[kind];

  ctx.save();
  ctx.translate(x, y - hop);

  // 柔和地面投影
  ctx.save();
  ctx.translate(0, hop + 2 * s);
  ctx.fillStyle = 'rgba(38, 38, 38, 0.11)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 14 * s, 4.2 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(squashX * s, squashY * s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 轮椅（用于第 5 关缺路小蓝，清晰表达无障碍坡道意象）
  if (extra.wheelchair) {
    ctx.save();
    ctx.strokeStyle = '#3B7FD1';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.arc(-4, -9, 10, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4, -19);
    ctx.lineTo(-4, -9);
    ctx.lineTo(12, -9);
    ctx.lineTo(14, -2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(13, -3, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // 彩虹披风（第 4 关“道德反感”特立独行者）
  if (extra.rainbowCloak) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.quadraticCurveTo(-22, -10, -18, 0);
    ctx.lineTo(18, 0);
    ctx.quadraticCurveTo(22, -10, 9, -24);
    ctx.closePath();
    const grad = ctx.createLinearGradient(-18, -24, 18, 0);
    grad.addColorStop(0, '#FF8FA3');
    grad.addColorStop(0.5, '#FFE863');
    grad.addColorStop(1, '#7CE0C3');
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();
  }

  // 身躯（略微有机手绘轮廓，锚点在脚底 y=0）
  ctx.save();
  if (facing === 'left') ctx.scale(-1, 1);
  ctx.fillStyle = extra.labCoat ? '#F7FBFF' : '#FFFFFF';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-10, -24);
  ctx.quadraticCurveTo(-13, -12, -11, 0);
  ctx.lineTo(-3, 0);
  ctx.lineTo(0, -4);
  ctx.lineTo(3, 0);
  ctx.lineTo(11, 0);
  ctx.quadraticCurveTo(13, -12, 10, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 专家白大褂领口与夹板
  if (extra.labCoat) {
    ctx.strokeStyle = '#2A8C82';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-5, -23);
    ctx.lineTo(0, -14);
    ctx.lineTo(5, -23);
    ctx.stroke();
    ctx.fillStyle = '#FFE863';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.6;
    ctx.fillRect(7, -18, 9, 11);
    ctx.strokeRect(7, -18, 9, 11);
  }

  // 圆润手绘大头
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, -35, 16.5, 15.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 文化披肩（第 7 关：真正垂坠感的手绘织纹披肩，告别虚线椭圆）
  if (extra.shawl) {
    ctx.save();
    ctx.fillStyle = '#2A8C82';
    ctx.strokeStyle = '#194E48';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -36, 17.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(18, -22, 14, -10);
    ctx.lineTo(8, -12);
    ctx.quadraticCurveTo(12, -25, 11, -34);
    ctx.arc(0, -36, 12.2, 0, Math.PI, true);
    ctx.quadraticCurveTo(-12, -25, -8, -12);
    ctx.lineTo(-14, -10);
    ctx.quadraticCurveTo(-18, -22, -17.5, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // 暖金花边
    ctx.strokeStyle = '#FFE863';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -36, 14.8, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.restore();
  }

  // 五官
  const eyeShift = facing === 'front' ? 0 : 3.2;
  ctx.fillStyle = stroke;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.2;

  if (mood === 'happy') {
    // 弯弯笑眼 + 腮红
    ctx.beginPath();
    ctx.arc(-5 + eyeShift, -36, 2.8, Math.PI, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5 + eyeShift, -36, 2.8, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = 'rgba(232, 74, 95, 0.25)';
    ctx.beginPath();
    ctx.arc(-9 + eyeShift, -32, 3, 0, Math.PI * 2);
    ctx.arc(9 + eyeShift, -32, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(eyeShift, -31.5, 4.2, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (mood === 'angry') {
    ctx.beginPath();
    ctx.ellipse(-5 + eyeShift, -35, 1.9, 2.3, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + eyeShift, -35, 1.9, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
    // 倒八字怒眉
    ctx.beginPath();
    ctx.moveTo(-9 + eyeShift, -40);
    ctx.lineTo(-2 + eyeShift, -37.5);
    ctx.moveTo(9 + eyeShift, -40);
    ctx.lineTo(2 + eyeShift, -37.5);
    ctx.stroke();
    // 撇嘴
    ctx.beginPath();
    ctx.arc(eyeShift, -27, 4, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (mood === 'sad') {
    ctx.beginPath();
    ctx.ellipse(-5 + eyeShift, -35, 1.8, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + eyeShift, -35, 1.8, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-9 + eyeShift, -38.5);
    ctx.lineTo(-3 + eyeShift, -40.5);
    ctx.moveTo(9 + eyeShift, -38.5);
    ctx.lineTo(3 + eyeShift, -40.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(eyeShift, -26.5, 3.8, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
    // 小泪滴
    ctx.fillStyle = '#56A0F2';
    ctx.beginPath();
    ctx.arc(-7.5 + eyeShift, -30.5, 1.8, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'smug') {
    ctx.beginPath();
    ctx.ellipse(-5 + eyeShift, -35, 2.1, 1.8, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + eyeShift, -35, 2.1, 1.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-8 + eyeShift, -38.5);
    ctx.lineTo(-2 + eyeShift, -38.5);
    ctx.moveTo(2 + eyeShift, -39.5);
    ctx.lineTo(8 + eyeShift, -38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-4 + eyeShift, -29.5);
    ctx.quadraticCurveTo(2 + eyeShift, -27, 6 + eyeShift, -31.5);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.ellipse(-5 + eyeShift, -35.5, 1.9, 2.4, 0, 0, Math.PI * 2);
    ctx.ellipse(5 + eyeShift, -35.5, 1.9, 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-3.5 + eyeShift, -29.5);
    ctx.lineTo(3.5 + eyeShift, -29.5);
    ctx.stroke();
  }

  // 专家眼镜（大掌柜自带或白大褂戴上）
  if (kind === 'optimizer' || extra.labCoat) {
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(-5 + eyeShift, -35.5, 4.4, 0, Math.PI * 2);
    ctx.moveTo(-0.6 + eyeShift, -35.5);
    ctx.lineTo(0.6 + eyeShift, -35.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(5 + eyeShift, -35.5, 4.4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 标志性彩帽（若有言论魔术帽则优先覆盖魔术帽！）
  if (extra.topHat) {
    ctx.fillStyle = '#2B2440';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.4;
    ctx.fillRect(-13, -67, 26, 18);
    ctx.strokeRect(-13, -67, 26, 18);
    ctx.fillStyle = '#FFE863';
    ctx.fillRect(-13, -54, 26, 5);
    ctx.fillStyle = '#2B2440';
    ctx.beginPath();
    ctx.roundRect(-20, -50, 40, 5.5, 3);
    ctx.fill();
    ctx.stroke();
  } else if (!extra.shawl) {
    drawPeepHat(ctx, kind, stroke);
  }

  ctx.restore(); // 取消左右翻转

  // 铁链（卖身契自毁）
  if (extra.chained) {
    ctx.strokeStyle = '#4A4A4A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-8, -2);
    ctx.lineTo(-22, -2);
    ctx.stroke();
    ctx.fillStyle = '#333333';
    ctx.beginPath();
    ctx.arc(-26, -4, 6.5, 0, Math.PI * 2);
    ctx.fill();
  }

  // 金色申诉盾牌
  if (extra.shield) {
    ctx.save();
    ctx.translate(15, -16);
    ctx.fillStyle = '#FFE863';
    ctx.strokeStyle = '#2A8C82';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -10);
    ctx.lineTo(9, -6);
    ctx.lineTo(9, 2);
    ctx.quadraticCurveTo(9, 9, 0, 12);
    ctx.quadraticCurveTo(-9, 9, -9, 2);
    ctx.lineTo(-9, -6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#1D6B63';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-3.5, 0.5);
    ctx.lineTo(-0.5, 3.8);
    ctx.lineTo(4.5, -2.5);
    ctx.stroke();
    ctx.restore();
  }

  // 红色代管笼子（被“心智未成熟”强行关住）
  if (extra.caged) {
    ctx.save();
    ctx.strokeStyle = '#D63A49';
    ctx.lineWidth = 2.6;
    ctx.fillStyle = 'rgba(214, 58, 73, 0.08)';
    ctx.beginPath();
    ctx.roundRect(-22, -62, 44, 65, 6);
    ctx.fill();
    ctx.stroke();
    for (let bx = -12; bx <= 12; bx += 12) {
      ctx.beginPath();
      ctx.moveTo(bx, -62);
      ctx.lineTo(bx, 3);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 头顶红章（心智未成熟！）
  if (extra.nonageStamp) {
    ctx.save();
    ctx.translate(0, -72);
    ctx.rotate(-0.1);
    ctx.fillStyle = '#FFF0F2';
    ctx.strokeStyle = '#D63A49';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-34, -10, 68, 19, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C92A3B';
    ctx.font = '900 10.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('心智未成熟!', 0, 0);
    ctx.restore();
  }

  // 手举小抗议牌
  if (extra.protestText) {
    ctx.save();
    ctx.translate(22, -30);
    ctx.rotate(0.08);
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.lineTo(0, -14);
    ctx.stroke();
    ctx.font = '900 10.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    const tw = Math.max(48, ctx.measureText(extra.protestText).width + 14);
    ctx.fillStyle = '#FFE863';
    ctx.strokeStyle = '#D63A49';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-tw / 2, -32, tw, 20, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#B82130';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(extra.protestText, 0, -22);
    ctx.restore();
  }

  // 极简漫画小气泡
  if (extra.bubble) {
    drawSpeechBubble(ctx, 0, extra.nonageStamp ? -96 : -74, extra.bubble, extra.bubbleTone ?? 'normal');
  }

  ctx.restore();
}

function drawPeepHat(ctx: CanvasRenderingContext2D, kind: PeepKind, stroke: string) {
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2.4;
  if (kind === 'workhorse') {
    ctx.fillStyle = '#F6B02C';
    ctx.beginPath();
    ctx.arc(-8, -53, 6.5, 0, Math.PI * 2);
    ctx.arc(0, -56, 7.5, 0, Math.PI * 2);
    ctx.arc(8, -53, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D9820B';
    ctx.beginPath();
    ctx.roundRect(-14, -52, 28, 6.5, 3);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'fragile') {
    ctx.fillStyle = '#56A0F2';
    ctx.beginPath();
    ctx.arc(0, -47, 15.5, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(2, -57, 10, 5.5);
    ctx.strokeRect(2, -57, 10, 5.5);
    ctx.strokeStyle = '#E04658';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(5.5, -54.2);
    ctx.lineTo(8.5, -54.2);
    ctx.moveTo(7, -55.8);
    ctx.lineTo(7, -52.6);
    ctx.stroke();
  } else if (kind === 'sloth') {
    ctx.fillStyle = '#76C247';
    ctx.beginPath();
    ctx.moveTo(-14, -47);
    ctx.quadraticCurveTo(-8, -66, 12, -60);
    ctx.quadraticCurveTo(20, -56, 21, -46);
    ctx.quadraticCurveTo(4, -50, -14, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(21, -46, 3.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'optimizer') {
    ctx.fillStyle = '#7A68F0';
    ctx.beginPath();
    ctx.moveTo(-13, -47);
    ctx.lineTo(-14, -60);
    ctx.lineTo(-5, -54);
    ctx.lineTo(0, -64);
    ctx.lineTo(5, -54);
    ctx.lineTo(14, -60);
    ctx.lineTo(13, -47);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'gambler') {
    ctx.fillStyle = '#E85769';
    ctx.beginPath();
    ctx.roundRect(-12, -62, 24, 15, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#333333';
    ctx.fillRect(-12, -53, 24, 4);
    ctx.fillStyle = '#E85769';
    ctx.beginPath();
    ctx.roundRect(-18, -50, 36, 4.5, 2);
    ctx.fill();
    ctx.stroke();
  }
}

export function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  text: string,
  tone: 'normal' | 'alert' | 'ok' | 'magic' = 'normal',
) {
  ctx.save();
  ctx.font = '800 12px "PingFang SC", "Microsoft YaHei UI", sans-serif';
  const metrics = ctx.measureText(text);
  const padX = 10;
  const w = Math.max(46, metrics.width + padX * 2);
  const h = 26;

  // 防止气泡飞出画布左右边界（世界坐标系里调用时由外层 clamp 更佳，这里只做局部居中）
  const bg =
    tone === 'alert'
      ? '#FFF0F2'
      : tone === 'ok'
        ? '#E8F7F4'
        : tone === 'magic'
          ? '#F3EEFF'
          : '#FFFFFF';
  const border =
    tone === 'alert'
      ? '#D63A49'
      : tone === 'ok'
        ? '#2A8C82'
        : tone === 'magic'
          ? '#6C5CE7'
          : '#262626';
  const color =
    tone === 'alert'
      ? '#B82130'
      : tone === 'ok'
        ? '#1A665E'
        : tone === 'magic'
          ? '#4D3CC2'
          : '#262626';

  ctx.fillStyle = bg;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h, w, h, 9);
  ctx.fill();
  ctx.stroke();

  // 小尖角
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(x - 5, y - 1);
  ctx.lineTo(x, y + 6);
  ctx.lineTo(x + 5, y - 1);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - 5, y);
  ctx.lineTo(x, y + 6);
  ctx.lineTo(x + 5, y);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y - h / 2 + 0.5);
  ctx.restore();
}
