/* 100% 复刻主站 src/components/Peep.tsx 原版手绘小人形象（有机大头 + 纤细小身 + 3/4 透视豆豆眼 + 精致原版彩帽） */
const peepStrokes = {
  plain: "#5E5E5E",
  workhorse: "#C2740A",
  fragile: "#3B7FD1",
  sloth: "#4B8E2C",
  optimizer: "#5D4FB8",
  gambler: "#CC3C4E"
};

function drawCanvasPeep(ctx, x, y, kind, mood = "neutral", facing = "right", extra = {}) {
  const s = (extra.scale ?? 1) * 0.76;
  const hop = extra.hopPhase ? Math.abs(Math.sin(extra.hopPhase)) * 5 * s : 0;
  const squashX = extra.hopPhase ? 1 + Math.cos(extra.hopPhase * 2) * 0.04 : 1;
  const squashY = extra.hopPhase ? 1 - Math.cos(extra.hopPhase * 2) * 0.04 : 1;
  const stroke = peepStrokes[kind] || "#5E5E5E";
  const flipLeft = facing === "left";
  const isFront = facing === "front";

  ctx.save();
  ctx.translate(x, y - hop);

  // 柔和贴地阴影
  ctx.save();
  ctx.translate(0, hop + 1.5 * s);
  ctx.fillStyle = "rgba(38, 38, 38, 0.09)";
  ctx.beginPath();
  ctx.ellipse(0, 0, 16 * s, 4.4 * s, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.scale(squashX * s, squashY * s);
  if (flipLeft) ctx.scale(-1, 1);
  // 将 Peep.tsx 的 viewBox(0 0 100 112) 脚底中心 (50, 102) 对齐到原点
  ctx.translate(-50, -102);

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.strokeStyle = stroke;
  ctx.fillStyle = "#FFFFFF";
  ctx.lineWidth = 3.8;

  // 1. 纤细微弯的 3/4 站姿身体 + 浅拱小脚缺口（与 Peep.tsx 完全一致）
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

  // 2. 有机手绘微不规则圆润大头（与 Peep.tsx 完全一致）
  ctx.beginPath();
  ctx.moveTo(49, 27);
  ctx.bezierCurveTo(66, 26, 76, 38, 75, 53);
  ctx.bezierCurveTo(74, 68, 62, 75, 48, 75);
  ctx.bezierCurveTo(33, 75, 24, 65, 24, 51);
  ctx.bezierCurveTo(24, 36, 34, 28, 49, 27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 3. 原版精致彩帽
  drawPeepHat(ctx, kind, stroke);

  // 4. 3/4 侧颜透视眼与原版灵动表情
  const leftEyeX = isFront ? 40 : 47;
  const rightEyeX = isFront ? 60 : 67.5;
  const leftEyeRx = isFront ? 2.9 : 3.1;
  const rightEyeRx = isFront ? 2.9 : 2.3;
  const rawLook = typeof extra.look === "number" ? extra.look : 0;
  const gx = Math.max(-3.6, Math.min(3.6, rawLook * 1.15));

  ctx.save();
  if (gx) ctx.translate(gx, 0);
  ctx.strokeStyle = stroke;
  ctx.fillStyle = stroke;

  if (mood === "sleep") {
    // 安详闭眼打瞌睡（温柔下弯弧）
    ctx.lineWidth = 2.7;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 4.4, 52.5);
    ctx.quadraticCurveTo(leftEyeX, 57.2, leftEyeX + 4.4, 52.5);
    ctx.moveTo(rightEyeX - 3.6, 52);
    ctx.quadraticCurveTo(rightEyeX, 56.5, rightEyeX + 3.6, 52);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 158, 158, 0.36)";
    ctx.beginPath();
    ctx.ellipse(leftEyeX - 4, 59, 4.4, 2.5, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX + 1, 58.5, 3.8, 2.3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === "happy") {
    // 原版标志性 ^ ^ 笑眼 + 柔粉腮红
    ctx.lineWidth = 2.9;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 5, 55);
    ctx.lineTo(leftEyeX, 46);
    ctx.lineTo(leftEyeX + 5, 55);
    ctx.moveTo(rightEyeX - 4, 54.5);
    ctx.lineTo(rightEyeX, 46.5);
    ctx.lineTo(rightEyeX + 3.5, 54.5);
    ctx.stroke();
    ctx.fillStyle = "rgba(255, 158, 158, 0.52)";
    ctx.beginPath();
    ctx.ellipse(leftEyeX - 4, 59.5, 5.5, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX + 1, 59, 4.5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === "angry") {
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 5, 45);
    ctx.lineTo(leftEyeX + 4, 49);
    ctx.moveTo(rightEyeX + 3, 45);
    ctx.lineTo(rightEyeX - 5, 49);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(leftEyeX, 54, leftEyeRx, 3.4, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX, 53.5, rightEyeRx, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(isFront ? 45 : 51, 64);
    ctx.lineTo(isFront ? 55 : 62, 64);
    ctx.stroke();
  } else if (mood === "sad") {
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 4, 48);
    ctx.lineTo(leftEyeX + 3, 45);
    ctx.moveTo(rightEyeX + 2, 48);
    ctx.lineTo(rightEyeX - 4, 45);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(leftEyeX, 54, leftEyeRx, 3.4, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX, 53.5, rightEyeRx, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#4089DD";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(leftEyeX, 58);
    ctx.lineTo(leftEyeX, 66);
    ctx.moveTo(rightEyeX, 57.5);
    ctx.lineTo(rightEyeX, 65);
    ctx.stroke();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    const mx = isFront ? 45 : 51;
    ctx.moveTo(mx, 65);
    ctx.quadraticCurveTo(mx + 5, 61.5, mx + 10, 65);
    ctx.stroke();
  } else if (mood === "smug") {
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(leftEyeX - 5, 48);
    ctx.lineTo(leftEyeX + 4, 50.5);
    ctx.moveTo(rightEyeX - 4, 50.5);
    ctx.lineTo(rightEyeX + 3, 48);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(leftEyeX, 54, leftEyeRx, 3.2, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX, 53.5, rightEyeRx, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    const mx = isFront ? 45 : 51;
    ctx.moveTo(mx, 63);
    ctx.quadraticCurveTo(mx + 6, 65.5, mx + 10, 60.5);
    ctx.stroke();
  } else {
    // neutral：干净灵动的原版豆豆眼，不画呆滞横杠嘴
    ctx.beginPath();
    ctx.ellipse(leftEyeX, 53, leftEyeRx, 3.7, 0, 0, Math.PI * 2);
    ctx.ellipse(rightEyeX, 52.5, rightEyeRx, 3.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 阿紫（optimizer）原版同色系纤细椭圆眼镜
  if (kind === "optimizer") {
    const rRx = isFront ? 7 : 5.8;
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2.3;
    ctx.beginPath();
    ctx.ellipse(leftEyeX, 53, 7, 7.2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(rightEyeX, 52.5, rRx, 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(leftEyeX + 7, 53);
    ctx.lineTo(rightEyeX - rRx, 52.6);
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function drawPeepHat(ctx, kind, stroke) {
  ctx.save();
  ctx.strokeStyle = stroke;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  if (kind === "workhorse") {
    ctx.translate(49, 29);
    ctx.rotate(-7 * Math.PI / 180);
    ctx.translate(-49, -29);
    ctx.fillStyle = "#F6B02C";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(31, 33);
    ctx.lineTo(29, 23);
    ctx.bezierCurveTo(22, 19, 25, 9, 33, 10);
    ctx.bezierCurveTo(36, 3, 46, 2, 51, 9);
    ctx.bezierCurveTo(58, 4, 67, 8, 67, 16);
    ctx.bezierCurveTo(74, 17, 75, 25, 69, 29);
    ctx.lineTo(67, 33);
    ctx.bezierCurveTo(56, 30, 42, 30, 31, 33);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#D9820B";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(32, 31);
    ctx.quadraticCurveTo(49, 27, 66, 30);
    ctx.lineTo(65, 35);
    ctx.quadraticCurveTo(49, 32, 33, 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === "fragile") {
    ctx.translate(49, 31);
    ctx.rotate(-5 * Math.PI / 180);
    ctx.translate(-49, -31);
    ctx.fillStyle = "#56A0F2";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(27, 35);
    ctx.bezierCurveTo(30, 19, 39, 13, 50, 13);
    ctx.bezierCurveTo(61, 13, 69, 19, 72, 34);
    ctx.bezierCurveTo(58, 29, 41, 29, 27, 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(57, 26);
    ctx.rotate(14 * Math.PI / 180);
    ctx.translate(-57, -26);
    ctx.fillStyle = "#FFFFFF";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(48, 19, 16, 9, 2.5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#E04658";
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(54, 23.5);
    ctx.lineTo(58, 23.5);
    ctx.moveTo(56, 21.5);
    ctx.lineTo(56, 25.5);
    ctx.stroke();
    ctx.restore();
  } else if (kind === "sloth") {
    ctx.fillStyle = "#76C247";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(27, 35);
    ctx.bezierCurveTo(29, 13, 43, 6, 62, 9);
    ctx.bezierCurveTo(74, 11, 82, 20, 81, 34);
    ctx.bezierCurveTo(75, 28, 68, 27, 63, 29);
    ctx.lineTo(60, 35);
    ctx.bezierCurveTo(49, 32, 37, 32, 27, 35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#FFFFFF";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(27, 34);
    ctx.quadraticCurveTo(44, 28, 61, 31);
    ctx.lineTo(60, 36);
    ctx.quadraticCurveTo(44, 33, 28, 39);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(82, 34, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (kind === "optimizer") {
    ctx.translate(49, 31);
    ctx.rotate(5 * Math.PI / 180);
    ctx.translate(-49, -31);
    ctx.fillStyle = "#7A68F0";
    ctx.lineWidth = 3.2;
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
    ctx.strokeStyle = "#FFE863";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(32, 30);
    ctx.quadraticCurveTo(49, 26, 66, 30);
    ctx.stroke();
  } else if (kind === "gambler") {
    ctx.translate(49, 31);
    ctx.rotate(8 * Math.PI / 180);
    ctx.translate(-49, -31);
    ctx.fillStyle = "#E85769";
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(32, 28);
    ctx.lineTo(30, 10);
    ctx.quadraticCurveTo(49, 13, 68, 9);
    ctx.lineTo(66, 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#333333";
    ctx.lineWidth = 2.1;
    ctx.fillRect(32, 22, 34, 6);
    ctx.strokeRect(32, 22, 34, 6);
    ctx.fillStyle = "#E85769";
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(22, 30);
    ctx.quadraticCurveTo(49, 25, 76, 30);
    ctx.lineTo(75, 35);
    ctx.quadraticCurveTo(49, 33, 23, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(61, 19);
    ctx.rotate(-14 * Math.PI / 180);
    ctx.translate(-61, -19);
    ctx.fillStyle = "#FFFFFF";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(54, 12, 12, 12, 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#E04658";
    ctx.beginPath();
    ctx.arc(58, 16, 1.3, 0, Math.PI * 2);
    ctx.arc(62, 20, 1.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}
