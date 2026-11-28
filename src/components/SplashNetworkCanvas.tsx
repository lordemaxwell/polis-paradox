import { useEffect, useRef } from 'react';
import splashPeepUrl from '../assets/ui/splash_peep.png';
import { drawSplashPeep } from '../core/drawPeepCanvas';

interface FloatPeep {
  initX: number;
  initY: number;
  x: number;
  y: number;
  initRotation: number;
  rotation: number;
  radius: number;
  swing: number;
  angle: number;
  speed: number;
  flipX: number;
}

const TAU = Math.PI * 2;
// 原版 assets/splash/splash_peep.json 第 0 帧（常规豆豆眼）与第 1 帧（终章微笑腮红眼 ^ ^）精确裁切区域
const FRAME_X = 10;
const FRAME_Y = 10;
const HAPPY_FRAME_Y = 422;
const FRAME_W = 302;
const FRAME_H = 402;
// 画面里小人实际视觉中心在 302×402 帧内的偏移（确保连线精准从角色中心出发）
const PIVOT_X = 151;
const PIVOT_Y = 201;

function ringMetrics(width: number, height: number) {
  const k = Math.min(Math.max(Math.min(width / 1280, height / 680), 0.78), 1.12);
  // 复刻原版 Splash.js 的 scale: 0.3
  const spriteScale = 0.3 * Math.min(k, 1.05);
  return { k, spriteScale };
}

/**
 * 100% 移植《信任的进化》原版 js/sims/Splash.js + CC0 原版手绘小人精灵 splash_peep.png：
 * 同心椭圆漂浮小人 + 邻近灰线网 + 鼠标靠近时 200px 弹性排斥波纹！
 * 传 happy=true 时自动切换为 splash_peep.png 第 1 帧（原版终章微笑腮红小人 ^ ^）！
 */
export function SplashNetworkCanvas({ happy = false, endingContentScale = 0 }: {
  happy?: boolean;
  endingContentScale?: number;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const happyRef = useRef(happy);
  happyRef.current = happy;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: no-preference)');
    let allowMotion = mq.matches;
    const onMq = () => {
      allowMotion = mq.matches;
    };
    mq.addEventListener('change', onMq);

    const sprite = new Image();
    let spriteReady = false;
    sprite.onload = () => {
      spriteReady = true;
      render(0);
    };
    sprite.src = splashPeepUrl;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let peeps: FloatPeep[] = [];
    let edges: [number, number][] = [];
    let mouseX = -9999;
    let mouseY = -9999;
    let rafId = 0;
    let lastTime = performance.now();

    function buildRings() {
      const parent = canvas?.parentElement;
      if (!canvas || !parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      const { k } = ringMetrics(width, height);
      peeps = [];
      edges = [];

      const isEnding = happyRef.current;
      // 结语正文和照片随舞台缩放，较窄的窗口也要为它们留出同样的阅读空间。
      const ringScale = isEnding ? Math.max(k, endingContentScale * 0.96) : k;
      const createRing = (xRadius: number, count: number) => {
        const rx = xRadius * ringScale;
        const ry = rx * (isEnding ? 0.82 : 0.78);
        const increment = TAU / count + 0.0001;
        for (let a0 = 0; a0 < TAU; a0 += increment) {
          const a = a0 - TAU / 4;
          const x = width / 2 + Math.cos(a) * rx;
          const y = height / 2 + Math.sin(a) * ry;
          const initRotation = (Math.random() - 0.5) * (Math.PI - 0.4);
          peeps.push({
            initX: x,
            initY: y,
            x,
            y,
            initRotation,
            rotation: initRotation,
            radius: 5 + Math.random() * 18,
            swing: 0.05 + Math.random() * 0.45,
            angle: Math.random() * TAU,
            speed: (0.05 + Math.random() * 0.95) / 60,
            flipX: Math.random() < 0.5 ? -1 : 1,
          });
        }
      };

      if (isEnding) {
        // 让内圈靠近结语文字与照片，外圈仍延伸到画面边缘。
        createRing(370, 20);
        createRing(495, 26);
        createRing(620, 32);
        createRing(745, 38);
        createRing(865, 44);
      } else {
        createRing(335, 18);
        createRing(450, 24);
        createRing(565, 30);
        createRing(680, 36);
        createRing(795, 42);
      }

      const linkRadius = 225 * k;
      const r2 = linkRadius * linkRadius;
      for (let i = 0; i < peeps.length; i += 1) {
        const p1 = peeps[i];
        for (let j = i + 1; j < peeps.length; j += 1) {
          const p2 = peeps[j];
          const dx = p2.initX - p1.initX;
          const dy = p2.initY - p1.initY;
          if (dx * dx + dy * dy < r2) {
            edges.push([i, j]);
          }
        }
      }
    }

    function render(deltaFrames: number) {
      if (!ctx) return;
      const { spriteScale } = ringMetrics(width, height);
      const rad = 200;
      const rad2 = rad * rad;

      for (let i = 0; i < peeps.length; i += 1) {
        const p = peeps[i];
        if (allowMotion) {
          p.angle += p.speed * deltaFrames;
        }
        const x = p.initX + Math.cos(p.angle) * p.radius;
        const y = p.initY + Math.sin(p.angle) * p.radius;
        p.rotation = p.initRotation + Math.cos(p.angle) * p.swing;

        let bulgeX = 0;
        let bulgeY = 0;
        if (allowMotion) {
          const dx = mouseX - x;
          const dy = mouseY - y;
          const dist2 = dx * dx + dy * dy;
          if (dist2 < rad2) {
            const bulge = Math.sin(((rad - Math.sqrt(dist2)) / rad) * (TAU / 4)) * 50;
            const bulgeAngle = Math.atan2(-dy, -dx);
            bulgeX = Math.cos(bulgeAngle) * bulge;
            bulgeY = Math.sin(bulgeAngle) * bulge;
          }
        }

        p.x = x + bulgeX;
        p.y = y + bulgeY;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 底层细腻手绘灰网连线
      ctx.strokeStyle = '#DCDCDC';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      for (let i = 0; i < edges.length; i += 1) {
        const [a, b] = edges[i];
        const pa = peeps[a];
        const pb = peeps[b];
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
      }
      ctx.stroke();

      // 顶层直接绘制《信任的进化》CC0 原版手绘小人精灵（常规帧 / 微笑腮红帧）！
      const isHappy = happyRef.current;
      const srcY = isHappy ? HAPPY_FRAME_Y : FRAME_Y;
      for (let i = 0; i < peeps.length; i += 1) {
        const p = peeps[i];
        if (spriteReady) {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.scale(p.flipX, 1);
          ctx.drawImage(
            sprite,
            FRAME_X,
            srcY,
            FRAME_W,
            FRAME_H,
            -PIVOT_X * spriteScale,
            -PIVOT_Y * spriteScale,
            FRAME_W * spriteScale,
            FRAME_H * spriteScale,
          );
          ctx.restore();
        } else {
          drawSplashPeep(ctx, p.x, p.y, p.rotation, p.flipX, 0.78, isHappy);
        }
      }
    }

    function loop(now: number) {
      const dt = Math.min(3, (now - lastTime) / (1000 / 60));
      lastTime = now;
      render(dt);
      rafId = window.requestAnimationFrame(loop);
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      mouseX = e.clientX - rect.left;
      mouseY = e.clientY - rect.top;
    };
    const onPointerLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
    };
    const onResize = () => {
      buildRings();
      render(0);
    };

    buildRings();
    render(0);
    rafId = window.requestAnimationFrame(loop);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      window.removeEventListener('resize', onResize);
      mq.removeEventListener('change', onMq);
    };
  }, [happy, endingContentScale]);

  return <canvas ref={canvasRef} className="splash-network-canvas" aria-hidden="true" />;
}
