import { memo } from 'react';

export type PeepKind = 'plain' | 'workhorse' | 'fragile' | 'sloth' | 'optimizer' | 'gambler';
export type PeepMood = 'neutral' | 'happy' | 'angry' | 'sad' | 'smug' | 'dead';

export const peepColors: Record<PeepKind, string> = {
  plain: '#333333',
  workhorse: '#D9820B',
  fragile: '#4089DD',
  sloth: '#549E32',
  optimizer: '#6C5CE7',
  gambler: '#E04658',
};

// 柔和而清晰的彩墨描边色，纯白纸面上极具《信任的进化》温润手绘质感
export const peepStrokes: Record<PeepKind, string> = {
  plain: '#5E5E5E',
  workhorse: '#C2740A',
  fragile: '#3B7FD1',
  sloth: '#4B8E2C',
  optimizer: '#5D4FB8',
  gambler: '#CC3C4E',
};

interface PeepProps {
  kind: PeepKind;
  mood?: PeepMood;
  facing?: 'right' | 'left' | 'front';
  disguised?: boolean;
  eliminated?: boolean;
  coloredInk?: boolean;
  gaze?: { x: number; y: number };
  size?: number;
  className?: string;
}

function HatPaths({ kind, disguised, stroke }: { kind: PeepKind; disguised?: boolean; stroke: string }) {
  switch (kind) {
    case 'workhorse':
      return (
        <g transform="rotate(-7 49 29)">
          <path
            d="M31 33l-2-10c-7-4-4-14 4-13 3-7 13-8 18-1 7-5 16-1 16 7 7 1 8 9 2 13l-2 4c-11-3-25-3-36 0Z"
            fill="#F6B02C"
            stroke={stroke}
            strokeWidth="3.2"
          />
          <path d="M32 31q17-4 34-1l-1 5q-16-3-32 0Z" fill="#D9820B" stroke={stroke} strokeWidth="2.5" />
        </g>
      );
    case 'fragile':
      return (
        <g transform="rotate(-5 49 31)">
          <path
            d="M27 35c3-16 12-22 23-22 11 0 19 6 22 21-14-5-31-5-45 1Z"
            fill="#56A0F2"
            stroke={stroke}
            strokeWidth="3.2"
          />
          <g transform="rotate(14 57 26)">
            <rect x="48" y="19" width="16" height="9" rx="2.5" fill="#FFFFFF" stroke={stroke} strokeWidth="2.2" />
            <path d="M54 23.5h4m-2-2v4" stroke="#E04658" strokeWidth="1.9" />
          </g>
        </g>
      );
    case 'sloth':
      if (disguised) {
        return (
          <g transform="rotate(-14 50 32)">
            <rect
              x="32"
              y="24"
              width="35"
              height="13"
              rx="3"
              fill="#FFF5D6"
              stroke={stroke}
              strokeDasharray="4 3"
              strokeWidth="2.5"
            />
            <text x="49.5" y="34" textAnchor="middle" fill="#E04658" stroke="none" fontSize="10.5" fontWeight="900">
              ?
            </text>
          </g>
        );
      }
      return (
        <g>
          <path
            d="M27 35C29 13 43 6 62 9c12 2 20 11 19 25-6-6-13-7-18-5l-3 6c-11-3-23-3-33 0Z"
            fill="#76C247"
            stroke={stroke}
            strokeWidth="3.2"
          />
          <path d="M27 34q17-6 34-3l-1 5q-16-3-32 3Z" fill="#FFFFFF" stroke={stroke} strokeWidth="2.4" />
          <circle cx="82" cy="34" r="4.8" fill="#FFFFFF" stroke={stroke} strokeWidth="2.5" />
        </g>
      );
    case 'optimizer':
      return (
        <g transform="rotate(5 49 31)">
          <path
            d="M30 33L28 16l13 7 8-13 8 13 13-7-2 17q-19-5-38 0Z"
            fill="#7A68F0"
            stroke={stroke}
            strokeWidth="3.2"
          />
          <path d="M32 30q17-4 34 0" stroke="#FFE863" strokeWidth="2.8" fill="none" />
        </g>
      );
    case 'gambler':
      return (
        <g transform="rotate(8 49 31)">
          <path d="M32 28L30 10q19 3 38-1l-2 19Z" fill="#E85769" stroke={stroke} strokeWidth="3.2" />
          <path d="M32 22h34v6H32Z" fill="#333333" stroke={stroke} strokeWidth="2.1" />
          <path d="M22 30q27-5 54 0l-1 5q-26-2-52 1Z" fill="#E85769" stroke={stroke} strokeWidth="2.8" />
          <g transform="rotate(-14 61 19)">
            <rect x="54" y="12" width="12" height="12" rx="2" fill="#FFFFFF" stroke={stroke} strokeWidth="2" />
            <circle cx="58" cy="16" r="1.2" fill="#E04658" stroke="none" />
            <circle cx="62" cy="20" r="1.2" fill="#E04658" stroke="none" />
          </g>
        </g>
      );
    default:
      return null;
  }
}

export function HatIcon({ kind, size = 28 }: { kind: PeepKind; size?: number }) {
  const stroke = peepStrokes[kind];
  return (
    <svg width={size} height={size} viewBox="18 4 72 44" aria-hidden="true" style={{ overflow: 'visible' }}>
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <HatPaths kind={kind} stroke={stroke} />
      </g>
    </svg>
  );
}

/**
 * 100% 描摹《信任的进化》splash_peep.png 的有机手绘小人画风：
 * 略不规则圆润手绘大头 + 纤细微弯小身躯 + 极浅可爱双脚缺口 + 3/4 侧颜透视椭圆豆豆眼
 */
export const Peep = memo(function Peep({
  kind,
  mood = 'neutral',
  facing = 'right',
  disguised = false,
  eliminated = false,
  coloredInk = true,
  gaze,
  size = 92,
  className = '',
}: PeepProps) {
  const stroke = coloredInk ? peepStrokes[kind] : '#5E5E5E';
  const flipLeft = facing === 'left';
  const isFront = facing === 'front';
  const gx = gaze?.x ?? 0;
  const gy = gaze?.y ?? 0;

  // 3/4 侧颜双目坐标（近眼饱满，远眼靠脸颊边缘略收窄；正面时对称居中）
  const leftEyeX = isFront ? 40 : 47;
  const rightEyeX = isFront ? 60 : 67.5;
  const leftEyeRx = isFront ? 2.9 : 3.1;
  const rightEyeRx = isFront ? 2.9 : 2.3;

  return (
    <svg
      width={size}
      height={Math.round(size * 1.12)}
      viewBox="0 0 100 112"
      className={`peep-svg ${eliminated ? 'peep-svg--gone' : ''} ${className}`}
      aria-hidden="true"
    >
      <g
        transform={flipLeft ? 'translate(100 0) scale(-1 1)' : undefined}
        stroke={stroke}
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        {/* 纤细微弯的 3/4 站姿小身 + 极浅可爱双脚缺口 */}
        <path
          d="M43 73 C40 83, 38 93, 38 102 L45 102 L45.5 96.5 Q49.5 95, 53.5 96 L54 101.5 L61 101 C60 92, 58 82, 56 73 Z"
          fill="#FFFFFF"
        />
        {/* 有机手绘微不规则圆润大头 */}
        <path
          d="M49 27 C66 26, 76 38, 75 53 C74 68, 62 75, 48 75 C33 75, 24 65, 24 51 C24 36, 34 28, 49 27 Z"
          fill="#FFFFFF"
        />

        <HatPaths kind={kind} disguised={disguised} stroke={stroke} />

        <g transform={gx || gy ? `translate(${flipLeft ? -gx : gx} ${gy})` : undefined}>
          {disguised ? (
            <>
              <path d={`M${leftEyeX - 4} 53 q4 3.5 8 0`} strokeWidth="2.8" />
              <ellipse cx={rightEyeX} cy="52.5" rx={rightEyeRx} ry="3.4" fill={stroke} stroke="none" />
              <path d="M51 62q6 3 10-2" strokeWidth="2.5" />
            </>
          ) : mood === 'happy' ? (
            <>
              <path d={`M${leftEyeX - 5} 55 L${leftEyeX} 46 L${leftEyeX + 5} 55`} strokeWidth="2.9" />
              <path d={`M${rightEyeX - 4} 54.5 L${rightEyeX} 46.5 L${rightEyeX + 3.5} 54.5`} strokeWidth="2.9" />
              <ellipse cx={leftEyeX - 4} cy="59.5" rx="5.5" ry="3.2" fill="#FF9E9E" opacity="0.52" stroke="none" />
              <ellipse cx={rightEyeX + 1} cy="59" rx="4.5" ry="3" fill="#FF9E9E" opacity="0.52" stroke="none" />
            </>
          ) : mood === 'angry' ? (
            <>
              <path d={`M${leftEyeX - 5} 45 l9 4`} strokeWidth="3" />
              <path d={`M${rightEyeX + 3} 45 l-8 4`} strokeWidth="3" />
              <ellipse cx={leftEyeX} cy="54" rx={leftEyeRx} ry="3.4" fill={stroke} stroke="none" />
              <ellipse cx={rightEyeX} cy="53.5" rx={rightEyeRx} ry="3.2" fill={stroke} stroke="none" />
              <path d="M51 64h11" strokeWidth="2.6" />
            </>
          ) : mood === 'sad' ? (
            <>
              <path d={`M${leftEyeX - 4} 48 l7-3`} strokeWidth="2.4" />
              <path d={`M${rightEyeX + 2} 48 l-6-3`} strokeWidth="2.4" />
              <ellipse cx={leftEyeX} cy="54" rx={leftEyeRx} ry="3.4" fill={stroke} stroke="none" />
              <ellipse cx={rightEyeX} cy="53.5" rx={rightEyeRx} ry="3.2" fill={stroke} stroke="none" />
              <path d={`M${leftEyeX} 58v8 M${rightEyeX} 57.5v7.5`} stroke="#4089DD" strokeWidth="2.5" />
              <path d="M51 65q5-3.5 10 0" strokeWidth="2.4" />
            </>
          ) : mood === 'smug' ? (
            <>
              <path d={`M${leftEyeX - 5} 48 l9 2.5`} strokeWidth="2.6" />
              <path d={`M${rightEyeX - 4} 50.5 l7-2.5`} strokeWidth="2.6" />
              <ellipse cx={leftEyeX} cy="54" rx={leftEyeRx} ry="3.2" fill={stroke} stroke="none" />
              <ellipse cx={rightEyeX} cy="53.5" rx={rightEyeRx} ry="3" fill={stroke} stroke="none" />
              <path d="M51 63q6 2.5 10-2.5" strokeWidth="2.5" />
            </>
          ) : mood === 'dead' ? (
            <>
              <path d={`M${leftEyeX - 3} 50l6 6m0-6l-6 6`} strokeWidth="2.5" />
              <path d={`M${rightEyeX - 2.5} 50l5 6m0-6l-5 6`} strokeWidth="2.5" />
              <path d="M51 64h9" strokeWidth="2.4" />
            </>
          ) : (
            <>
              <ellipse cx={leftEyeX} cy="53" rx={leftEyeRx} ry="3.7" fill={stroke} stroke="none" />
              <ellipse cx={rightEyeX} cy="52.5" rx={rightEyeRx} ry="3.5" fill={stroke} stroke="none" />
            </>
          )}

          {kind === 'optimizer' && (
            <g strokeWidth="2.3" fill="none">
              <ellipse cx={leftEyeX} cy="53" rx="7" ry="7.2" />
              <ellipse cx={rightEyeX} cy="52.5" rx={isFront ? 7 : 5.8} ry="7" />
              <path d={`M${leftEyeX + 7} 53 L${rightEyeX - (isFront ? 7 : 5.8)} 52.6`} />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
});
