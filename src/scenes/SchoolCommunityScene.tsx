import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { COMMUNITY_EDGES, COMMUNITY_NODES } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolCommunitySceneProps {
  onFinish: () => void;
}

const FRAGILE_IDS = COMMUNITY_NODES.filter((n) => n.isHiddenFragile).map((n) => n.id);

/**
 * 第 5 节暗黑幕温情反转：《暗处的光》（计数创造共同体 & 磁铁效应）
 * 纯黑纸面上散落着 9 个以为“只有我这么倒霉”的沉默小玻璃；
 * 按下“启动匿名困扰与支持统计”后，数字从 0 飙到 9，质疑声响起，
 * 但同时暗处一个个亮起暖光并连成金色共同体网络！
 */
export function SchoolCommunityScene({ onFinish }: SchoolCommunitySceneProps) {
  const [countingStarted, setCountingStarted] = useState(false);
  const [litCount, setLitCount] = useState(0);

  useEffect(() => {
    if (!countingStarted || litCount >= FRAGILE_IDS.length) return;
    const t = window.setTimeout(() => {
      const next = litCount + 1;
      setLitCount(next);
      if (next === FRAGILE_IDS.length) {
        playSound('light_chord');
      } else {
        playSound('light_step', { step: next - 1 });
      }
    }, 300);
    return () => window.clearTimeout(t);
  }, [countingStarted, litCount]);

  const finished = litCount >= FRAGILE_IDS.length;
  const fragileNodes = COMMUNITY_NODES.filter((n) => n.isHiddenFragile);

  return (
    <div className="slide slide--dark community-slide">
      <div className="community-top">
        <div className="community-counter-wrap">
          <span className="community-counter-label">学堂公开困扰与特殊需求登记</span>
          <strong className={`community-counter-num ${litCount > 0 ? 'community-counter-num--hot' : ''}`}>
            {litCount}
            <small> 人</small>
          </strong>
        </div>

        <div className="community-headline" aria-live="polite">
          {!countingStarted ? (
            <p>
              既然数字这么容易被操纵，干脆<b>什么都别统计</b>好不好？先看看没统计时的操场暗处——
            </p>
          ) : !finished ? (
            <p className="community-alarm">
              ⚠️ 旁观者惊呼：“天哪！怎么一登记，求助人数从 0 暴涨到 {litCount}？！学堂变烂了！”
            </p>
          ) : (
            <p className="community-warm">
              <Sparkles size={16} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />
              <b>并不是坏事突然变多了</b>——而是数字打破了孤立，让 9 个沉默的孩子发现“原来不止我一个”，连成了敢于发声的<b>共同体</b>！
            </p>
          )}
        </div>
      </div>

      {/* 暗黑操场网络画布 */}
      <div className="community-field">
        <svg className="community-lines-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {COMMUNITY_EDGES.map(([aIdx, bIdx], idx) => {
            const visible = litCount > Math.max(aIdx, bIdx);
            if (!visible) return null;
            const a = fragileNodes[aIdx];
            const b = fragileNodes[bIdx];
            return (
              <line
                key={idx}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke="#FFE863"
                strokeWidth="0.45"
                strokeOpacity="0.82"
              />
            );
          })}
        </svg>

        {COMMUNITY_NODES.map((node) => {
          const fragileOrder = node.isHiddenFragile ? FRAGILE_IDS.indexOf(node.id) : -1;
          const isLit = node.isHiddenFragile && fragileOrder < litCount;
          const showWhisper =
            node.isHiddenFragile && !countingStarted && (fragileOrder === 0 || fragileOrder === 2 || fragileOrder === 4);
          const showVoice =
            isLit &&
            ((finished && (fragileOrder === 0 || fragileOrder === 4 || fragileOrder === 6)) ||
              (!finished && fragileOrder === litCount - 1));

          return (
            <div
              key={node.id}
              className={`community-node ${node.isHiddenFragile ? (isLit ? 'community-node--lit' : 'community-node--hidden') : 'community-node--bg'}`}
              style={{ left: `${node.x}%`, top: `${node.y}%` }}
            >
              {showWhisper && <span className="dark-whisper">{node.whisperBefore}</span>}
              {showVoice && <span className="gold-voice">{node.voiceAfter}</span>}
              <Peep
                kind={node.kind}
                facing="front"
                mood={node.isHiddenFragile ? (isLit ? 'happy' : 'sad') : 'neutral'}
                size={node.isHiddenFragile ? (isLit ? 48 : 40) : 34}
              />
            </div>
          );
        })}
      </div>

      <div className="community-footer">
        {!countingStarted ? (
          <HandButton
            variant="gold"
            size="lg"
            onClick={() => {
              setCountingStarted(true);
              setLitCount(1);
              playSound('light_step', { step: 0 });
            }}
          >
            启动匿名困扰登记 · 开始计数
          </HandButton>
        ) : finished ? (
          <div className="community-done-bar">
            <span className="community-done-sub">
              计数产生「磁铁效应」：把分散的统计个体，凝聚成能争取阅读助教与支持的真实力量。
            </span>
            <HandButton variant="gold" size="lg" onClick={onFinish}>
              既然计数有用，拿它发经费呢？ →
            </HandButton>
          </div>
        ) : (
          <span className="community-loading-note">一个个暗处的声音正在亮起… ({litCount} / 9)</span>
        )}
      </div>
    </div>
  );
}
