import { peepStrokes, type PeepKind, type PeepMood } from '../components/Peep';

/**
 * 100% 描摹《信任的进化》splash_peep.png 原版手绘轮廓（用作精灵首帧加载前兜底）：
 * 柔和不规则圆润大头 + 纤细微弯小身躯 + 极浅可爱双脚缺口 + 3/4 侧颜透视椭圆形豆豆眼
 */
export function drawSplashPeep(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
  flipX: number,
  scale = 0.78,
  happy = false,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(flipX * scale, scale);
  ctx.translate(-50, -68);

  ctx.strokeStyle = '#7A7A7A';
  ctx.fillStyle = '#FFFFFF';
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 纤细微弯的 3/4 站姿身体 + 极浅可爱的双脚小拱口
  ctx.beginPath();
  ctx.moveTo(43, 73);
  ctx.bezierCurveTo(40, 83, 38, 93, 38, 102);
  ctx.lineTo(45, 102);
  ctx.lineTo(45.5, 96.5);
  ctx.quadraticCurveTo(49.5, 95, 53.5, 96);
  ctx.lineTo(54, 101.5);
  ctx.lineTo(61, 101);
  ctx.bezierCurveTo(60, 92, 58, 82, 56, 73);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 手绘微不规则圆润大头（略顶宽、柔和微斜，非死板几何椭圆）
  ctx.beginPath();
  ctx.moveTo(49, 27);
  ctx.bezierCurveTo(66, 26, 76, 38, 75, 53);
  ctx.bezierCurveTo(74, 68, 62, 75, 48, 75);
  ctx.bezierCurveTo(33, 75, 24, 65, 24, 51);
  ctx.bezierCurveTo(24, 36, 34, 28, 49, 27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (happy) {
    ctx.fillStyle = 'rgba(255, 160, 178, 0.52)';
    ctx.beginPath();
    ctx.ellipse(40, 61, 6.2, 3.6, 0, 0, Math.PI * 2);
    ctx.ellipse(67, 60, 5.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6E6E6E';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(42, 55);
    ctx.lineTo(47, 45);
    ctx.lineTo(52, 55);
    ctx.moveTo(61, 54);
    ctx.lineTo(66, 45);
    ctx.lineTo(70, 54);
    ctx.stroke();
  } else {
    // 3/4 侧颜透视豆豆眼（近眼饱满、远眼靠脸颊边缘略收窄，立体感十足！）
    ctx.fillStyle = '#737373';
    ctx.beginPath();
    ctx.ellipse(47, 53, 3.1, 3.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(67.5, 52.5, 2.3, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * 锦标赛 / 25 人圆圈专用手绘彩帽小人：
 * 100% 沿用《信任的进化》同款有机手绘大头 + 纤细小身浅脚口 + 3/4 侧颜透视眼！
 */
export function drawTournamentPeep(
  ctx: CanvasRenderingContext2D,
  opts: {
    kind: PeepKind;
    x: number;
    y: number;
    scale?: number;
    flipX?: number;
    rotation?: number;
    alpha?: number;
    mood?: PeepMood;
    disguised?: boolean;
  },
) {
  const {
    kind,
    x,
    y,
    scale = 1,
    flipX = 1,
    rotation = 0,
    alpha = 1,
    mood = 'neutral',
    disguised = false,
  } = opts;

  const stroke = peepStrokes[kind];

  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(flipX * scale, scale);
  ctx.translate(-50, -84);

  ctx.strokeStyle = stroke;
  ctx.lineWidth = 4.2;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // 纤细可爱的 3/4 手绘身体 + 浅拱小脚
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(43, 73);
  ctx.bezierCurveTo(40, 83, 38, 93, 38, 102);
  ctx.lineTo(45, 102);
  ctx.lineTo(45.5, 96.5);
  ctx.quadraticCurveTo(49.5, 95, 53.5, 96);
  ctx.lineTo(54, 101.5);
  ctx.lineTo(61, 101);
  ctx.bezierCurveTo(60, 92, 58, 82, 56, 73);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 手绘微不规则圆润大头
  ctx.beginPath();
  ctx.moveTo(49, 27);
  ctx.bezierCurveTo(66, 26, 76, 38, 75, 53);
  ctx.bezierCurveTo(74, 68, 62, 75, 48, 75);
  ctx.bezierCurveTo(33, 75, 24, 65, 24, 51);
  ctx.bezierCurveTo(24, 36, 34, 28, 49, 27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 标志彩色帽子
  drawHat(ctx, kind, disguised, stroke);

  // 3/4 侧颜透视眼与表情（自然朝向右侧，由 flipX 镜像朝向圆心）
  if (disguised) {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(43, 53);
    ctx.quadraticCurveTo(47, 56.5, 51, 53);
    ctx.stroke();
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.ellipse(67.5, 52.5, 2.4, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'angry') {
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(42, 46);
    ctx.lineTo(51, 50);
    ctx.moveTo(71, 46);
    ctx.lineTo(63, 50);
    ctx.stroke();
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.ellipse(47, 54, 3, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(67, 53.5, 2.3, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'sad') {
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.ellipse(47, 53.5, 2.9, 3.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(67, 53, 2.2, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#4089DD';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(47, 58);
    ctx.lineTo(47, 66);
    ctx.moveTo(67, 58);
    ctx.lineTo(67, 65);
    ctx.stroke();
    ctx.strokeStyle = stroke;
  } else {
    ctx.fillStyle = stroke;
    ctx.beginPath();
    ctx.ellipse(47, 53, 3.1, 3.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(67.5, 52.5, 2.3, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 规则精圆眼镜（贴合 3/4 侧颜透视比例）
  if (kind === 'optimizer') {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(47, 53, 7, 7.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(67, 52.5, 5.8, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(54, 53);
    ctx.lineTo(61.2, 52.6);
    ctx.stroke();
  }

  ctx.restore();
}

function drawHat(ctx: CanvasRenderingContext2D, kind: PeepKind, disguised: boolean, stroke: string) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 3.4;

  if (kind === 'workhorse') {
    ctx.translate(49, 29);
    ctx.rotate(-0.12);
    ctx.translate(-49, -29);
    ctx.fillStyle = '#F6B02C';
    ctx.beginPath();
    ctx.moveTo(31, 33);
    ctx.lineTo(29, 21);
    ctx.arc(37, 16, 9, Math.PI * 0.85, Math.PI * 1.9);
    ctx.arc(49, 11, 10, Math.PI, Math.PI * 2);
    ctx.arc(61, 16, 9, Math.PI * 1.1, Math.PI * 0.15);
    ctx.lineTo(67, 33);
    ctx.quadraticCurveTo(49, 29, 31, 33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'fragile') {
    ctx.translate(49, 31);
    ctx.rotate(-0.08);
    ctx.translate(-49, -31);
    ctx.fillStyle = '#56A0F2';
    ctx.beginPath();
    ctx.moveTo(27, 35);
    ctx.quadraticCurveTo(33, 14, 50, 14);
    ctx.quadraticCurveTo(67, 14, 71, 34);
    ctx.quadraticCurveTo(49, 29, 27, 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(56, 24);
    ctx.rotate(0.24);
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(-8, -4.5, 16, 9, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#E04658';
    ctx.beginPath();
    ctx.moveTo(-2.5, 0);
    ctx.lineTo(2.5, 0);
    ctx.moveTo(0, -2.5);
    ctx.lineTo(0, 2.5);
    ctx.stroke();
    ctx.restore();
  } else if (kind === 'sloth') {
    if (disguised) {
      ctx.save();
      ctx.translate(50, 31);
      ctx.rotate(-0.2);
      ctx.fillStyle = '#FFF5D6';
      ctx.setLineDash([4, 3]);
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(-18, -7, 36, 14, 3);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#E04658';
      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('?', 0, 1);
      ctx.restore();
    } else {
      ctx.fillStyle = '#76C247';
      ctx.beginPath();
      ctx.moveTo(28, 35);
      ctx.bezierCurveTo(30, 14, 44, 6, 62, 9);
      ctx.bezierCurveTo(74, 11, 81, 20, 80, 34);
      ctx.quadraticCurveTo(69, 27, 62, 32);
      ctx.quadraticCurveTo(45, 29, 28, 35);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(81, 34, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  } else if (kind === 'optimizer') {
    ctx.translate(49, 31);
    ctx.rotate(0.08);
    ctx.translate(-49, -31);
    ctx.fillStyle = '#7A68F0';
    ctx.beginPath();
    ctx.moveTo(30, 33);
    ctx.lineTo(28, 16);
    ctx.lineTo(41, 23);
    ctx.lineTo(49, 10);
    ctx.lineTo(57, 23);
    ctx.lineTo(70, 16);
    ctx.lineTo(68, 33);
    ctx.quadraticCurveTo(49, 28, 30, 33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'gambler') {
    ctx.translate(49, 31);
    ctx.rotate(0.14);
    ctx.translate(-49, -31);
    ctx.fillStyle = '#E85769';
    ctx.beginPath();
    ctx.moveTo(32, 28);
    ctx.lineTo(30, 10);
    ctx.quadraticCurveTo(49, 13, 68, 9);
    ctx.lineTo(66, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 30);
    ctx.quadraticCurveTo(49, 25, 76, 30);
    ctx.lineTo(75, 35);
    ctx.quadraticCurveTo(49, 32, 23, 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}
