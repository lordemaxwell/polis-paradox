import React from 'react';
import { Mood } from '../types';

interface CritterProps {
  name: string;
  tag?: string;
  color?: string;
  scale?: number; // 体型大小
  mood: Mood;
  dialogue?: string;
}

export const Critter: React.FC<CritterProps> = ({
  name,
  tag,
  color = '#60A5FA', // 默认浅蓝
  scale = 1,
  mood = 'neutral',
  dialogue,
}) => {
  return (
    <div className="flex flex-col items-center relative transition-all duration-300">
      {/* 弹幕/气泡台词 */}
      {dialogue && (
        <div className="absolute -top-16 z-20 max-w-xs px-3 py-1.5 bg-white border-2 border-doodle-black rounded-xl shadow-doodle text-xs md:text-sm font-bold text-center animate-bounce">
          {dialogue}
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-r-2 border-b-2 border-doodle-black transform rotate-45"></div>
        </div>
      )}

      {/* 小生物本体 SVG */}
      <div 
        style={{ transform: `scale(${scale})` }}
        className="transition-transform duration-500 ease-out flex items-center justify-center"
      >
        <svg width="100" height="100" viewBox="0 0 100 100" className="overflow-visible">
          {/* 身体 */}
          <ellipse
            cx="50"
            cy="55"
            rx="38"
            ry="35"
            fill={color}
            stroke="#262626"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* 腮红 */}
          <ellipse cx="26" cy="60" rx="5" ry="3" fill="#F472B6" opacity="0.6" />
          <ellipse cx="74" cy="60" rx="5" ry="3" fill="#F472B6" opacity="0.6" />

          {/* 表情变化逻辑 */}
          {mood === 'happy' && (
            <g>
              {/* 开心弯弯眼 */}
              <path d="M 30 46 Q 37 38 44 46" fill="none" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 56 46 Q 63 38 70 46" fill="none" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              {/* 大笑嘴巴 */}
              <path d="M 40 60 Q 50 72 60 60 Z" fill="#E11D48" stroke="#262626" strokeWidth="2.5" />
            </g>
          )}

          {mood === 'neutral' && (
            <g>
              {/* 正常眨巴眼睛 */}
              <circle cx="37" cy="46" r="4.5" fill="#262626" />
              <circle cx="63" cy="46" r="4.5" fill="#262626" />
              <circle cx="39" cy="44" r="1.5" fill="#FFFFFF" />
              <circle cx="65" cy="44" r="1.5" fill="#FFFFFF" />
              {/* 微笑小嘴 */}
              <path d="M 45 60 Q 50 64 55 60" fill="none" stroke="#262626" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {mood === 'shocked' && (
            <g>
              {/* 瞪大眼睛 */}
              <circle cx="36" cy="44" r="7" fill="#FFFFFF" stroke="#262626" strokeWidth="3" />
              <circle cx="36" cy="44" r="2.5" fill="#262626" />
              <circle cx="64" cy="44" r="7" fill="#FFFFFF" stroke="#262626" strokeWidth="3" />
              <circle cx="64" cy="44" r="2.5" fill="#262626" />
              {/* O 型嘴巴 */}
              <circle cx="50" cy="65" r="7" fill="#262626" />
            </g>
          )}

          {mood === 'crying' && (
            <g>
              {/* 紧闭流泪眼睛 */}
              <path d="M 32 46 L 42 46" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 58 46 L 68 46" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              {/* 眼泪面条 */}
              <path d="M 37 48 Q 33 65 37 75" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 63 48 Q 67 65 63 75" fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeLinecap="round" />
              {/* 委屈瘪嘴 */}
              <path d="M 42 66 Q 50 58 58 66" fill="none" stroke="#262626" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}

          {mood === 'angry' && (
            <g>
              {/* 愤怒倒八字眉毛与眼睛 */}
              <line x1="30" y1="40" x2="44" y2="46" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              <line x1="70" y1="40" x2="56" y2="46" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="38" cy="49" r="3.5" fill="#262626" />
              <circle cx="62" cy="49" r="3.5" fill="#262626" />
              {/* 咬牙切齿 */}
              <rect x="42" y="60" width="16" height="8" rx="2" fill="#FFFFFF" stroke="#262626" strokeWidth="2.5" />
              <line x1="50" y1="60" x2="50" y2="68" stroke="#262626" strokeWidth="1.5" />
            </g>
          )}

          {mood === 'chewing' && (
            <g>
              {/* 享受眯眯眼 */}
              <path d="M 32 46 Q 37 42 42 46" fill="none" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              <path d="M 58 46 Q 63 42 68 46" fill="none" stroke="#262626" strokeWidth="3.5" strokeLinecap="round" />
              {/* 鼓腮咀嚼嘴 */}
              <circle cx="50" cy="62" r="5" fill="#262626" className="animate-ping opacity-75" />
            </g>
          )}
        </svg>
      </div>

      {/* 底部名牌 */}
      <div className="mt-3 text-center">
        <div className="text-sm md:text-base font-extrabold text-doodle-black">{name}</div>
        {tag && (
          <span className="inline-block px-2 py-0.5 mt-0.5 text-xs bg-amber-100 text-amber-900 border border-amber-300 rounded-full font-medium">
            {tag}
          </span>
        )}
      </div>
    </div>
  );
};
