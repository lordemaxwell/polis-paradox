import { useEffect, useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { playSound } from '../core/sound';
import { createLevel1, createLevel2, createLevel3, createLevel4 } from './effLevels/level1to4';
import { createLevel5, createLevel6, createLevel7, createLevel8, createLevel9 } from './effLevels/level5to9';
import { TOWN_H, TOWN_W, type LevelController, type LevelHUDState } from './effLevels/types';

export type EffChapterNum = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;

interface EffPolygonSceneProps {
  chapter: EffChapterNum;
  onFinish: () => void;
}

function buildController(chapter: EffChapterNum): LevelController {
  switch (chapter) {
    case 1:
      return createLevel1();
    case 2:
      return createLevel2();
    case 3:
      return createLevel3();
    case 4:
      return createLevel4();
    case 5:
      return createLevel5();
    case 6:
      return createLevel6();
    case 7:
      return createLevel7();
    case 8:
      return createLevel8();
    case 9:
      return createLevel9();
  }
}

const INITIAL_HUD: LevelHUDState = {
  badgeText: '',
  badgeTone: 'neutral',
  headline: '',
  body: '',
  canAdvance: false,
  advanceLabel: '下一关 →',
};

/**
 * 《效率的进化 · 多边形小镇》9 章统一画廊式舞台：
 * - 无右侧大报表/大卡片框，85% 留给纯白纸面上的 60fps 活物多边形世界
 * - 顶部仅留一条极轻的状态细眉 + 暂停/重来按钮
 * - 底部是 Nicky Case 风格动态接茬短文 + 手绘继续按钮
 */
export function EffPolygonScene({ chapter, onFinish }: EffPolygonSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctrlRef = useRef<LevelController | null>(null);
  const pausedRef = useRef(false);
  const pointerRef = useRef({ x: -100, y: -100, down: false });

  const [hud, setHud] = useState<LevelHUDState>(INITIAL_HUD);
  const [chapterTag, setChapterTag] = useState('');
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const ctrl = buildController(chapter);
    ctrlRef.current = ctrl;
    setChapterTag(ctrl.tag);
    setPaused(false);
    pausedRef.current = false;

    ctrl.init((nextHud) => {
      setHud(nextHud);
    });

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(TOWN_W * dpr);
    canvas.height = Math.round(TOWN_H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const rmQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reducedMotion = rmQuery.matches;
    const onRmChange = (e: MediaQueryListEvent) => {
      reducedMotion = e.matches;
    };
    rmQuery.addEventListener('change', onRmChange);

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const tick = (ts: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
      lastTs = ts;

      if (!pausedRef.current) {
        elapsed += dt;
        ctrl.update(dt, elapsed, pointerRef.current, reducedMotion);
      }

      canvas.style.cursor = pausedRef.current ? 'default' : ctrl.getCursor();

      ctx.clearRect(0, 0, TOWN_W, TOWN_H);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, TOWN_W, TOWN_H);
      ctrl.draw(ctx, elapsed, reducedMotion);

      if (pausedRef.current) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.56)';
        ctx.fillRect(0, 0, TOWN_W, TOWN_H);
        ctx.fillStyle = '#534D46';
        ctx.font = '700 15px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('已暂停 — 点击右上角「继续」恢复小镇运转', TOWN_W / 2, TOWN_H / 2);
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      rmQuery.removeEventListener('change', onRmChange);
    };
  }, [chapter]);

  function getLogicalPoint(e: React.PointerEvent<HTMLCanvasElement>) {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * TOWN_W,
      y: ((e.clientY - rect.top) / rect.height) * TOWN_H,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (pausedRef.current) return;
    const p = getLogicalPoint(e);
    pointerRef.current = { x: p.x, y: p.y, down: true };
    e.currentTarget.setPointerCapture(e.pointerId);
    ctrlRef.current?.onPointerDown(p.x, p.y);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = getLogicalPoint(e);
    pointerRef.current.x = p.x;
    pointerRef.current.y = p.y;
    if (!pausedRef.current) {
      ctrlRef.current?.onPointerMove(p.x, p.y);
    }
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    const p = getLogicalPoint(e);
    pointerRef.current.x = p.x;
    pointerRef.current.y = p.y;
    pointerRef.current.down = false;
    if (!pausedRef.current) {
      ctrlRef.current?.onPointerUp(p.x, p.y);
    }
  }

  function handleResetLevel() {
    playSound('toggle');
    setPaused(false);
    pausedRef.current = false;
    ctrlRef.current?.init((nextHud) => setHud(nextHud));
  }

  function handleTogglePause() {
    playSound('click');
    setPaused((prev) => !prev);
  }

  function handleAction(id: string) {
    if (pausedRef.current) {
      setPaused(false);
      pausedRef.current = false;
    }
    ctrlRef.current?.onAction(id);
  }

  const isCompactSandbox = chapter === 9;

  return (
    <div className="slide ptown-slide">
      {/* 极轻顶部微状态条 */}
      <header className="ptown-top">
        <span className="ptown-chapter-tag">{chapterTag}</span>
        {hud.badgeText && (
          <div className={`ptown-badge ptown-badge--${hud.badgeTone}`} aria-live="polite">
            {hud.badgeText}
          </div>
        )}
        <div className="ptown-top-tools">
          <button type="button" className="ptown-tool-btn" onClick={handleTogglePause}>
            {paused ? '继续' : '暂停'}
          </button>
          <button
            type="button"
            className="ptown-tool-btn"
            aria-label="重置本关"
            title="重置本关"
            onClick={handleResetLevel}
          >
            <RotateCcw size={13} aria-hidden="true" />
            <span>重来</span>
          </button>
        </div>
      </header>

      {/* 纯白纸面 60fps 活物多边形大舞台 */}
      <div className="ptown-canvas-wrap">
        <canvas
          ref={canvasRef}
          className="ptown-canvas"
          width={TOWN_W}
          height={TOWN_H}
          aria-label={`第 ${chapter} 关交互画布：${hud.headline}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
      </div>

      {/* 底部：可选快捷/预测/沙盒印章行 + Nicky Case 风格精炼叙事与前进按钮 */}
      <footer className={`ptown-footer ${isCompactSandbox ? 'ptown-footer--sandbox' : ''}`}>
        {hud.inlineButtons && hud.inlineButtons.length > 0 && (
          <div className="ptown-inline-row" role="group" aria-label="本关快捷操作">
            {hud.inlineButtons.map((btn) => (
              <button
                key={btn.id}
                type="button"
                className={`ptown-pill ptown-pill--${btn.variant ?? 'default'} ${btn.active ? 'ptown-pill--active' : ''}`}
                disabled={btn.disabled}
                onClick={() => handleAction(btn.id)}
              >
                {btn.label}
              </button>
            ))}
          </div>
        )}

        <div className="ptown-story-row">
          <div className="ptown-story-copy" aria-live="polite">
            <h2 className="ptown-headline">{hud.headline}</h2>
            <p className="ptown-body">{hud.body}</p>
            {hud.caseNote && <p className="ptown-case">{hud.caseNote}</p>}
          </div>

          <div className="ptown-cta-col">
            {hud.canAdvance ? (
              <HandButton variant="outline" size="md" rays onClick={onFinish}>
                {hud.advanceLabel}
              </HandButton>
            ) : (
              <span className="ptown-waiting-hint">在上方画布亲手试一试 ↑</span>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
