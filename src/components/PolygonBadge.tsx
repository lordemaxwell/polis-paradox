import { memo } from 'react';

interface PolygonBadgeProps {
  species: 'square' | 'triangle' | 'circle' | 'pentagon' | 'hexagon' | 'sprout';
  mood?: 'happy' | 'sad' | 'smug' | 'neutral';
  size?: number;
}

/**
 * 极简手绘多边形小短腿矢量徽章（供合集大厅卡片、过渡文字页和结语页统一画风）
 */
export const PolygonBadge = memo(function PolygonBadge({
  species,
  mood = 'happy',
  size = 46,
}: PolygonBadgeProps) {
  const colors = {
    square: { fill: '#638BFF', hi: '#93B2FF', stroke: '#3255BC' },
    triangle: { fill: '#FFD754', hi: '#FFEC9B', stroke: '#C08A10' },
    circle: { fill: '#52C5A7', hi: '#8BE2CB', stroke: '#217E67' },
    pentagon: { fill: '#F27683', hi: '#FFA4AE', stroke: '#BA3C4A' },
    hexagon: { fill: '#9B7BF4', hi: '#C3AEFF', stroke: '#5C3EB8' },
    sprout: { fill: '#AEE3BF', hi: '#D6F5E0', stroke: '#358255' },
  }[species];

  const faceY = species === 'triangle' ? 35 : 30;

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" style={{ overflow: 'visible' }}>
      <ellipse cx="32" cy="56" rx="14" ry="4" fill="rgba(43,41,39,0.11)" />

      {species !== 'sprout' && (
        <g stroke={colors.stroke} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M25 44 L24 53 L19 53.5" />
          <path d="M39 44 L40 53 L45 53.5" />
        </g>
      )}

      {species === 'square' && (
        <rect x="14" y="12" width="36" height="34" rx="6" fill={colors.fill} stroke={colors.stroke} strokeWidth="3.2" />
      )}
      {species === 'triangle' && (
        <path
          d="M32 9 L53 45 Q54 47 51 47 L13 47 Q10 47 11 45 Z"
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      )}
      {(species === 'circle' || species === 'sprout') && (
        <circle cx="32" cy="30" r={species === 'sprout' ? 14 : 18} fill={colors.fill} stroke={colors.stroke} strokeWidth="3.2" />
      )}
      {species === 'pentagon' && (
        <path
          d="M32 10 L51 24 L44 46 L20 46 L13 24 Z"
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      )}
      {species === 'hexagon' && (
        <path
          d="M32 10 L50 20 L50 40 L32 50 L14 40 L14 20 Z"
          fill={colors.fill}
          stroke={colors.stroke}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
      )}

      {species === 'sprout' && (
        <g fill="#6CD48B" stroke="#2F7D50" strokeWidth="2.2" strokeLinejoin="round">
          <path d="M32 16 Q24 6 20 12 Q25 17 32 16 Z" />
          <path d="M32 16 Q40 5 44 12 Q39 17 32 16 Z" />
        </g>
      )}

      {/* Expressive low-set face */}
      <g fill={colors.stroke} stroke={colors.stroke} strokeLinecap="round" strokeLinejoin="round">
        {mood === 'happy' && (
          <>
            <ellipse cx="21.5" cy={faceY + 4} rx="3.4" ry="2" fill="rgba(255,108,128,0.38)" stroke="none" />
            <ellipse cx="42.5" cy={faceY + 4} rx="3.4" ry="2" fill="rgba(255,108,128,0.38)" stroke="none" />
          </>
        )}
        <circle cx="24.5" cy={faceY} r="2.6" stroke="none" />
        <circle cx="39.5" cy={faceY} r="2.6" stroke="none" />
        {mood === 'happy' ? (
          <path d={`M28.5 ${faceY + 3.5} Q32 ${faceY + 7.5} 35.5 ${faceY + 3.5}`} fill="none" strokeWidth="2.4" />
        ) : mood === 'sad' ? (
          <path d={`M27.5 ${faceY + 7.5} Q32 ${faceY + 1.5} 36.5 ${faceY + 7.5} Z`} stroke="none" />
        ) : mood === 'smug' ? (
          <path d={`M28 ${faceY + 4.5} Q33 ${faceY + 5.5} 36.5 ${faceY + 2.5}`} fill="none" strokeWidth="2.4" />
        ) : (
          <line x1="28.5" y1={faceY + 4.5} x2="35.5" y2={faceY + 4.5} strokeWidth="2.4" />
        )}
      </g>

      {species === 'hexagon' && (
        <g transform="translate(49 26) rotate(-18)">
          <line x1="3" y1="5" x2="8" y2="11" stroke="#5C3EB8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="0" r="6.5" fill="rgba(225,248,255,0.9)" stroke="#5C3EB8" strokeWidth="2.4" />
        </g>
      )}
    </svg>
  );
});
