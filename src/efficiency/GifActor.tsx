import { memo, useEffect, useRef, useState } from 'react';
import { EFFICIENCY_CAST, type EfficiencyCastId } from './efficiencyAssets';

interface GifActorProps {
  id: EfficiencyCastId;
  height?: number;
  frozen?: boolean;
  muted?: boolean;
  flip?: boolean;
  className?: string;
  label?: string;
  caption?: string;
}

/**
 * 原版 Neil Sanders 透明 GIF 活体演员组件：
 * - 正常状态：直接播放原版鲜亮循环 GIF；
 * - frozen={true}（流水线窄格 / 安静自习课）：用 Canvas 截取首帧静态定格，
 *   配合轻微降饱和，让读者肉眼立刻感受到“鲜活过程被压平定格”的落差。
 */
export const GifActor = memo(function GifActor({
  id,
  height = 128,
  frozen = false,
  muted = false,
  flip = false,
  className = '',
  label,
  caption,
}: GifActorProps) {
  const actor = EFFICIENCY_CAST[id];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [frameReady, setFrameReady] = useState(false);

  useEffect(() => {
    if (!frozen) return;
    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const w = img.naturalWidth || 240;
      const h = img.naturalHeight || 240;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      setFrameReady(true);
    };
    img.src = actor.src;
    return () => {
      cancelled = true;
    };
  }, [actor.src, frozen]);

  const visualStyle = {
    height: `${height}px`,
    width: 'auto',
    transform: flip ? 'scaleX(-1)' : undefined,
  } as const;

  return (
    <figure
      className={`eff-actor ${frozen ? 'eff-actor--frozen' : ''} ${muted ? 'eff-actor--muted' : ''} ${className}`}
    >
      <div className="eff-actor-stage" style={{ height: `${height}px` }}>
        {frozen ? (
          <>
            <canvas
              ref={canvasRef}
              className="eff-actor-media eff-actor-canvas"
              style={{
                ...visualStyle,
                display: frameReady ? 'block' : 'none',
              }}
              aria-label={actor.alt}
              role="img"
            />
            {!frameReady && (
              <img
                src={actor.src}
                alt={actor.alt}
                className="eff-actor-media eff-actor-fallback"
                style={visualStyle}
                draggable={false}
              />
            )}
          </>
        ) : (
          <img
            src={actor.src}
            alt={actor.alt}
            className="eff-actor-media"
            style={visualStyle}
            draggable={false}
          />
        )}
      </div>
      {(label || caption) && (
        <figcaption className="eff-actor-meta">
          {label && <span className="eff-actor-name">{label}</span>}
          {caption && <span className="eff-actor-cap">{caption}</span>}
        </figcaption>
      )}
    </figure>
  );
});
