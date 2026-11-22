import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { playSound } from '../core/sound';

interface HandButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'outline' | 'dark' | 'gold' | 'subtle' | 'step';
  size?: 'md' | 'lg' | 'sm';
  rays?: boolean;
  wide?: boolean;
  children: ReactNode;
}

/**
 * 像素级复刻《信任的进化》手绘长胶囊墨线按钮：
 * - 带真实手腕微抖动的铅笔波浪轮廓
 * - 支持 `step` 形态（激活时浓黑粗墨线，禁用时优雅浅灰线，复刻 1) 2) 3) 三连按钮）
 * - 支持 `rays` 形态（hover 时四周炸开俏皮手绘放射小短线！）
 */
export function HandButton({
  variant = 'outline',
  size = 'md',
  rays = false,
  wide = false,
  className = '',
  onClick,
  children,
  ...rest
}: HandButtonProps) {
  return (
    <button
      type="button"
      className={`hand-btn hand-btn--${variant} hand-btn--${size} ${wide ? 'hand-btn--wide' : ''} ${rays ? 'hand-btn--rays' : ''} ${className}`}
      onClick={(e) => {
        playSound('click');
        onClick?.(e);
      }}
      {...rest}
    >
      {/* 真正带手工抖动波浪感的手绘外框 */}
      <svg className="hand-btn-border" viewBox="0 0 300 58" preserveAspectRatio="none" aria-hidden="true">
        <path
          d="M28 7 C 66 5, 108 9, 152 6 C 194 4, 236 8, 272 6 C 290 6, 296 16, 295 29 C 294 42, 287 50, 270 51 C 232 53, 188 49, 146 52 C 102 54, 62 50, 27 51 C 10 51, 4 41, 5 29 C 6 16, 12 8, 28 7 Z"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Hover 手绘放射小短线（复刻图 2 选角色按钮动效！） */}
      {rays && (
        <svg className="hand-btn-rays" viewBox="-20 -16 340 90" preserveAspectRatio="none" aria-hidden="true">
          <g stroke="#262626" strokeWidth="2.4" strokeLinecap="round" vectorEffect="non-scaling-stroke">
            <line x1="20" y1="-4" x2="12" y2="-12" />
            <line x1="68" y1="-5" x2="66" y2="-14" />
            <line x1="122" y1="-5" x2="122" y2="-14" />
            <line x1="178" y1="-5" x2="180" y2="-14" />
            <line x1="232" y1="-5" x2="236" y2="-14" />
            <line x1="280" y1="-4" x2="288" y2="-12" />

            <line x1="20" y1="62" x2="12" y2="70" />
            <line x1="68" y1="63" x2="65" y2="72" />
            <line x1="122" y1="63" x2="122" y2="72" />
            <line x1="178" y1="63" x2="180" y2="72" />
            <line x1="232" y1="63" x2="236" y2="72" />
            <line x1="280" y1="62" x2="288" y2="70" />

            <line x1="-6" y1="28" x2="-16" y2="28" />
            <line x1="306" y1="28" x2="316" y2="28" />
          </g>
        </svg>
      )}

      <span className="hand-btn-label">{children}</span>
    </button>
  );
}
