import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import scratchSpriteUrl from '../assets/ui/scratch.png';
import { playSound } from '../core/sound';

export interface ScratcherHandle {
  trigger: (onMidpoint: () => void) => void;
}

const TOTAL_FRAMES = 20;
const FRAME_MS = 32; // 比原版 40ms 略利落一档（约 0.64s 往返），既有黑板擦畅快感又不拖沓

/**
 * 100% 移植《信任的进化》原版 js/core/Scratcher.js + assets/ui/scratch.png（CC0）：
 * 2 列 × 20 行手绘笔触刮擦精灵表，左列 0..19 帧快速斜向涂白擦净旧场景，中点瞬间切换，右列 0..19 帧擦开露出新场景！
 */
export const ScratcherOverlay = forwardRef<ScratcherHandle>(function ScratcherOverlay(_, ref) {
  const [visible, setVisible] = useState(false);
  const [col, setCol] = useState<0 | 100>(0);
  const [frame, setFrame] = useState(0);

  const timersRef = useRef<number[]>([]);
  const activeRef = useRef(false);
  const queuedRef = useRef<(() => void) | null>(null);

  // 预加载精灵表，避免首次切场时闪一下空白
  useEffect(() => {
    const img = new Image();
    img.src = scratchSpriteUrl;
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
    };
  }, []);

  function runScratch(onMidpoint: () => void) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      onMidpoint();
      playSound('page');
      return;
    }

    if (activeRef.current) {
      // 正在擦除途中被再次点击：记录最新目标，当前擦除一结束立刻接上，绝不丢跳转！
      queuedRef.current = onMidpoint;
      return;
    }

    activeRef.current = true;
    setVisible(true);
    setCol(0);
    setFrame(0);

    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timersRef.current.push(id);
    };

    // 第 1 段（scratchIn）：左列 0 -> 19 帧斜向涂满屏幕
    schedule(() => playSound('scratch_in'), 70);
    for (let f = 1; f < TOTAL_FRAMES; f += 1) {
      schedule(() => setFrame(f), f * FRAME_MS);
    }

    // 中点：屏幕已被白色笔触 100% 遮满，安全切换底层场景！
    const midMs = TOTAL_FRAMES * FRAME_MS;
    schedule(() => {
      onMidpoint();
      setCol(100);
      setFrame(0);
      schedule(() => playSound('scratch_out'), 70);
    }, midMs);

    // 第 2 段（scratchOut）：右列 0 -> 19 帧擦开露出新场景
    for (let f = 1; f < TOTAL_FRAMES; f += 1) {
      schedule(() => setFrame(f), midMs + f * FRAME_MS);
    }

    // 收尾：隐藏遮罩并处理排队中的下一次跳转
    schedule(() => {
      setVisible(false);
      activeRef.current = false;
      timersRef.current = [];
      const nextQueued = queuedRef.current;
      queuedRef.current = null;
      if (nextQueued) runScratch(nextQueued);
    }, midMs + TOTAL_FRAMES * FRAME_MS);
  }

  useImperativeHandle(ref, () => ({
    trigger: runScratch,
  }));

  if (!visible) return null;

  const yPct = (frame / (TOTAL_FRAMES - 1)) * 100;

  return (
    <div
      className="scratcher-overlay"
      aria-hidden="true"
      style={{
        backgroundImage: `url(${scratchSpriteUrl})`,
        backgroundPosition: `${col}% ${yPct}%`,
      }}
    />
  );
});
