/** 清晰可数的手绘三角形草莓蛋糕小块（用于桌面与盘子里的物理动画） */
export function CakeSliceIcon({ size = 34, ghost = false }: { size?: number; ghost?: boolean }) {
  return (
    <svg width={size} height={Math.round(size * 0.88)} viewBox="0 0 44 38" aria-hidden="true">
      {ghost ? (
        <path
          d="M6 20 L34 8 L39 24 L6 31 Z"
          fill="none"
          stroke="#BBBBBB"
          strokeWidth="2.2"
          strokeDasharray="4 3"
          strokeLinejoin="round"
        />
      ) : (
        <g stroke="#262626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          {/* 蛋糕侧面多层海绵+奶油 */}
          <path d="M6 19 L38 22 L38 32 L6 30 Z" fill="#FDE08D" />
          <path d="M6 24.5 L38 26.8" stroke="#FFFFFF" strokeWidth="3.2" />
          <path d="M6 24.5 L38 26.8" stroke="#E84A5F" strokeWidth="1.2" opacity=".7" />
          {/* 顶面奶油 */}
          <path d="M6 19 L33 7 L38 22 Z" fill="#FFF8E2" />
          {/* 顶上一颗红草莓 */}
          <path d="M23 11c3-4 8-3 8 1 0 4-4 7-6 6-3-1-4-4-2-7Z" fill="#E84A5F" strokeWidth="1.8" />
          <path d="M24 8l3 2 3-2" fill="none" stroke="#5E9E47" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
}

/** 25人圆圈中央随产出缩放的手绘圆蛋糕 */
export function CenterCake({ scale = 1 }: { scale?: number }) {
  const clamped = Math.max(0.28, Math.min(1.45, scale));
  return (
    <div className="center-cake-wrap" style={{ transform: `scale(${clamped})` }}>
      <svg width="110" height="110" viewBox="0 0 110 110" aria-hidden="true">
        <circle cx="55" cy="59" r="46" fill="#262626" opacity=".08" />
        <circle cx="55" cy="55" r="45" fill="#FFFFFF" stroke="#262626" strokeWidth="2.5" />
        <circle cx="55" cy="57" r="36" fill="#E2A458" stroke="#262626" strokeWidth="2.5" />
        <circle cx="55" cy="53" r="36" fill="#FFF3C4" stroke="#262626" strokeWidth="2.5" />
        <circle cx="55" cy="53" r="28" fill="none" stroke="#E7C47B" strokeWidth="1.6" strokeDasharray="3 4" />
        {[
          [55, 37],
          [40, 50],
          [70, 50],
          [46, 65],
          [64, 65],
          [55, 52],
        ].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="5.5" fill="#E84A5F" stroke="#262626" strokeWidth="1.8" />
            <circle cx={cx - 1.5} cy={cy - 1.5} r="1.2" fill="#FFF3C4" />
          </g>
        ))}
      </svg>
    </div>
  );
}
