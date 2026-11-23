import { useState } from 'react';
import { Hammer, Stamp, TrendingDown } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { DOUBLE_EDGED_CASES, HAMMER_EXPERTS } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolBillboardSceneProps {
  onFinish: () => void;
}

const NORM_STEPS = [
  { year: '第 1 年', standard: 85, actual: 68, verdict: '未达标（亮红灯！）', ok: false },
  { year: '第 2 年', standard: 75, actual: 68, verdict: '还差一点…干脆再调调标准？', ok: false },
  { year: '第 3 年', standard: 68, actual: 68, verdict: '恭喜达成「新常态」模范线！', ok: true },
];

const TARGET_SPOTS: Record<string, { x: string; y: string; item: string }> = {
  workbook: { x: '20%', y: '56%', item: '📄 错题堆' },
  builder: { x: '42%', y: '34%', item: '💡 旧灯泡' },
  counsel: { x: '64%', y: '58%', item: '😟 焦虑眉头' },
  catering: { x: '84%', y: '58%', item: '🍱 空饭盒' },
};

/**
 * 第 4 节趣味升级：《报社盖章机 & 专家砸锤子》
 * 拍 1：用两枚“夸上天红章 / 骂到惨黑章”亲自盖在同一块不变的数字牌上，看台下小人蹦跳欢呼或炸锅抗议！
 * 拍 2：点教室里 4 个角落，对应专家举起大木锤“咚”地砸下去，炸出精确到 0.01% 的“科学报告”与推销广告！
 */
export function SchoolBillboardScene({ onFinish }: SchoolBillboardSceneProps) {
  const [beat, setBeat] = useState<'stamp' | 'hammer'>('stamp');
  const [caseIdx, setCaseIdx] = useState(0);
  const [spin, setSpin] = useState<'positive' | 'negative'>('positive');
  const [stampSeq, setStampSeq] = useState(0);
  const [normStep, setNormStep] = useState(0);

  const [expertIdx, setExpertIdx] = useState<number | null>(null);
  const [whackSeq, setWhackSeq] = useState(0);
  const [seenExperts, setSeenExperts] = useState<string[]>([]);

  const activeCase = DOUBLE_EDGED_CASES[caseIdx];
  const activeCopy = spin === 'positive' ? activeCase.positive : activeCase.negative;
  const activeNorm = NORM_STEPS[normStep];
  const activeExpert = expertIdx !== null ? HAMMER_EXPERTS[expertIdx] : null;

  function slamStamp(next: 'positive' | 'negative') {
    setSpin(next);
    setStampSeq((n) => n + 1);
    playSound(next === 'positive' ? 'coin_get' : 'thump');
  }

  function advanceNorm() {
    const next = (normStep + 1) % NORM_STEPS.length;
    setNormStep(next);
    playSound(next === 2 ? 'evil_laugh' : 'coin_insert');
  }

  function whackTarget(idx: number) {
    setExpertIdx(idx);
    setWhackSeq((n) => n + 1);
    const id = HAMMER_EXPERTS[idx].id;
    if (!seenExperts.includes(id)) setSeenExperts((prev) => [...prev, id]);
    playSound('thump');
  }

  if (beat === 'hammer') {
    const canFinish = seenExperts.length >= 3;
    return (
      <div className="slide school-billboard-slide">
        <div className="school-top-bar">
          <span className="school-step-pill">
            <Hammer size={14} aria-hidden="true" /> 锤子定律 · 砸哪儿出哪儿的“科学数据”
          </span>
          <p className="school-top-copy">
            学堂孩子跟不上课，4 位专家拎着大锤冲进教室！<b>点教室里的 4 个目标砸下去</b>，看他们各自砸出什么“铁证”：
          </p>
        </div>

        {/* 活生生的教室砸锤舞台 */}
        <div className="whack-arena">
          <div className="whack-room-bg">
            <span className="whack-room-title">小镇学堂 · 同一间教室（点下方任意角落抡锤测算！）</span>
            <div className="whack-spots">
              {HAMMER_EXPERTS.map((ex, idx) => {
                const spot = TARGET_SPOTS[ex.id];
                const hit = expertIdx === idx;
                const seen = seenExperts.includes(ex.id);
                return (
                  <button
                    key={ex.id}
                    type="button"
                    className={`whack-spot ${hit ? 'whack-spot--hit' : ''} ${seen ? 'whack-spot--seen' : ''}`}
                    style={{ left: spot.x, top: spot.y }}
                    onClick={() => whackTarget(idx)}
                  >
                    <span className="whack-spot-item">{spot.item}</span>
                    <span className="whack-spot-who">{ex.title}</span>
                    {hit && (
                      <span className="whack-mallet" key={`m-${whackSeq}`} aria-hidden="true">
                        🔨
                      </span>
                    )}
                    {seen && <strong className="whack-spot-num">{ex.preciseNum}</strong>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 砸出的荒诞精准报告条 */}
          <div className="whack-result-banner" aria-live="polite">
            {activeExpert ? (
              <div className="whack-result-inner" key={`res-${whackSeq}`}>
                <Peep kind={activeExpert.kind} facing="right" mood="smug" size={62} />
                <div className="whack-result-copy">
                  <div className="whack-result-top">
                    <span className="hammer-precision-tag">精确到 0.01%</span>
                    <strong>
                      {activeExpert.metricName} = {activeExpert.preciseNum}
                    </strong>
                  </div>
                  <p className="whack-pitch-line">🔨 {activeExpert.title}：{activeExpert.hammerPitch}</p>
                </div>
              </div>
            ) : (
              <p className="whack-idle-tip">👆 点上面教室里的任意角落（错题堆 / 旧灯泡 / 焦虑眉头 / 空饭盒），看专家如何精准出数！</p>
            )}
          </div>
        </div>

        <div className="billboard-footer">
          <p className="billboard-note">
            <b>小数点自带权威光环，锤子决定指标：</b>手里握着什么生意，就会量出什么“铁证如山”的真数字。
          </p>
          <HandButton variant="outline" size="lg" rays disabled={!canFinish} onClick={onFinish}>
            {canFinish ? '数字全是套路？干脆别数了？ →' : `再砸几处看看 (${seenExperts.length}/3)`}
          </HandButton>
        </div>
      </div>
    );
  }

  const canGoHammer = stampSeq >= 1 || normStep >= 1;

  return (
    <div className="slide school-billboard-slide">
      <div className="school-top-bar">
        <span className="school-step-pill">
          <Stamp size={14} aria-hidden="true" /> 报社盖章机 · 同一个数字，两副面孔
        </span>
        <p className="school-top-copy">
          数字牌纹丝不动！<b>拿起下面两枚大印章“啪”地盖下去</b>，看台下小人怎么一秒从欢呼翻成嘘声：
        </p>
      </div>

      <div className="sword-layout">
        {/* 左：报社大印章台 */}
        <div className={`sword-board sword-board--${spin}`}>
          <div className="sword-case-switch">
            {DOUBLE_EDGED_CASES.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={`magic-pill ${caseIdx === idx ? 'magic-pill--on' : ''}`}
                aria-pressed={caseIdx === idx}
                onClick={() => {
                  setCaseIdx(idx);
                  playSound('click');
                }}
              >
                数字牌 {idx + 1}：{c.rawNumber}
              </button>
            ))}
          </div>

          <div className="sword-number-hero">
            <span className="sword-fact-label">{activeCase.factLabel}</span>
            <strong className="sword-big-num">{activeCase.rawNumber}</strong>
            {stampSeq > 0 && (
              <span
                key={`st-${stampSeq}`}
                className={`ink-slam-stamp ink-slam-stamp--${spin}`}
                aria-hidden="true"
              >
                {spin === 'positive' ? '大赞！' : '痛批！'}
              </span>
            )}
          </div>

          <div className="sword-costume-row">
            <button
              type="button"
              className={`costume-btn ${spin === 'positive' ? 'costume-btn--good' : ''}`}
              aria-pressed={spin === 'positive'}
              onClick={() => slamStamp('positive')}
            >
              🔴 啪！盖夸奖章：{activeCase.positive.costume}
            </button>
            <button
              type="button"
              className={`costume-btn ${spin === 'negative' ? 'costume-btn--bad' : ''}`}
              aria-pressed={spin === 'negative'}
              onClick={() => slamStamp('negative')}
            >
              ⚫ 啪！盖批评章：{activeCase.negative.costume}
            </button>
          </div>

          <div className="sword-headline-box" aria-live="polite">
            <span className="sword-speaker">{activeCopy.speaker}：</span>
            <b>“{activeCopy.headline}”</b>
          </div>

          <div className="sword-crowd" key={`cr-${stampSeq}`}>
            {(['workhorse', 'fragile', 'sloth', 'optimizer', 'gambler'] as const).map((k) => (
              <div className={`crowd-bounce crowd-bounce--${spin}`} key={k}>
                <Peep
                  kind={k}
                  facing="front"
                  mood={spin === 'positive' ? 'happy' : 'angry'}
                  size={44}
                />
              </div>
            ))}
            <span className="sword-crowd-react">{activeCopy.reaction}</span>
          </div>
        </div>

        {/* 右：常态漂移 */}
        <aside className="norm-drift-box">
          <div className="norm-drift-head">
            <TrendingDown size={16} aria-hidden="true" />
            <span>彩蛋：常态漂移机</span>
          </div>
          <p className="norm-drift-desc">
            连续三年考在 <b>68%</b> 上不去，怎么一秒变模范？
          </p>

          <div className={`norm-meter ${activeNorm.ok ? 'norm-meter--ok' : ''}`} aria-live="polite">
            <span className="norm-year">{activeNorm.year}</span>
            <div className="norm-nums">
              <span>实考：<b>{activeNorm.actual}%</b></span>
              <span>标准线：<b>{activeNorm.standard}%</b></span>
            </div>
            <strong className="norm-verdict">{activeNorm.verdict}</strong>
          </div>

          <HandButton variant="outline" size="sm" onClick={advanceNorm}>
            {normStep < 2 ? '偷偷把标准线往下挪' : '重置回 85%'}
          </HandButton>

          <p className="norm-drift-foot">
            达不到标准，就把“正常”的标准悄悄改低——啪，危机消失了！
          </p>
        </aside>
      </div>

      <div className="billboard-footer">
        <p className="billboard-note">
          同一个真数字，换一枚印章外衣，观众情绪立刻大逆转！
        </p>
        <HandButton
          variant="outline"
          size="lg"
          rays
          disabled={!canGoHammer}
          onClick={() => {
            setBeat('hammer');
            playSound('page');
          }}
        >
          {canGoHammer ? '再看专家拎锤砸数据 →' : '先啪一声盖个章试试'}
        </HandButton>
      </div>
    </div>
  );
}
