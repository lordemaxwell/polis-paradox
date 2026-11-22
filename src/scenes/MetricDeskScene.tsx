import { useEffect, useRef, useState } from 'react';
import { CakeSliceIcon } from '../components/CakePiece';
import { HandButton } from '../components/HandButton';
import { Peep, type PeepMood } from '../components/Peep';
import {
  getMetricDeskSetup,
  resolveMetricDeskRound,
  type MetricDeskOutcome,
  type RulerChoice,
} from '../core/numbersData';
import { playSound } from '../core/sound';

interface MetricDeskSceneProps {
  onFinish: (result: { kpiScore: number; qualityScore: number }) => void;
}

const ROUNDS_PER_OPPONENT = 2;
const TOTAL_OPPONENTS = 5;

function CrumbChip({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <polygon
        points="4,15 11,6 20,11 17,19 7,19"
        fill="#FFE863"
        stroke="#262626"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <circle cx="11" cy="13" r="1.4" fill="#E04658" />
    </svg>
  );
}

/**
 * 核心装置 ②：面对面考核打分台（对标《公平的进化》TableMatchScene）
 * 5 位镇民依次入座，每人 2 轮：玩家选择“单一硬指标”还是“看真实质量”，
 * 亲眼看见不同性格的人如何应对尺子，以及“账面 KPI”和“真实美味”如何分道扬镳！
 */
export function MetricDeskScene({ onFinish }: MetricDeskSceneProps) {
  const [oppIdx, setOppIdx] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [adaptiveFlag, setAdaptiveFlag] = useState(false);
  const [kpiScore, setKpiScore] = useState(0);
  const [qualityScore, setQualityScore] = useState(0);
  const [turnSeq, setTurnSeq] = useState(0);
  const [phase, setPhase] = useState<'choose' | 'flying' | 'settling' | 'switching'>('choose');
  const [outcome, setOutcome] = useState<MetricDeskOutcome | null>(null);
  const [bubbleLine, setBubbleLine] = useState<string | null>(null);
  const [oppMoodHold, setOppMoodHold] = useState<PeepMood>('neutral');

  const timersRef = useRef<number[]>([]);

  function schedule(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
      timersRef.current = [];
    };
  }, []);

  const setup = getMetricDeskSetup(oppIdx, roundIdx, adaptiveFlag);

  function handleChoose(choice: RulerChoice) {
    if (phase !== 'choose') return;
    playSound('whoosh');

    const activeSetup = getMetricDeskSetup(oppIdx, roundIdx, adaptiveFlag);
    const res = resolveMetricDeskRound(activeSetup, choice);
    const nextKpi = kpiScore + res.kpiDelta;
    const nextQuality = qualityScore + res.qualityDelta;

    setTurnSeq((n) => n + 1);
    setOutcome(res);
    setKpiScore(nextKpi);
    setQualityScore(nextQuality);
    setPhase('flying');

    schedule(() => {
      setPhase('settling');
      setBubbleLine(res.reactionLine);
      setOppMoodHold(res.oppMood);
      playSound(res.sound);

      const nextRound = roundIdx + 1;
      if (nextRound < ROUNDS_PER_OPPONENT) {
        schedule(() => {
          setRoundIdx(nextRound);
          setAdaptiveFlag(res.nextAdaptiveFlag);
          setPhase('choose');
        }, 900);
      } else if (oppIdx + 1 < TOTAL_OPPONENTS) {
        schedule(() => {
          setPhase('switching');
          schedule(() => {
            setOppIdx((idx) => idx + 1);
            setRoundIdx(0);
            setAdaptiveFlag(false);
            setOutcome(null);
            setBubbleLine(null);
            setOppMoodHold('neutral');
            setPhase('choose');
            playSound('page');
          }, 260);
        }, 1550);
      } else {
        schedule(() => {
          onFinish({ kpiScore: nextKpi, qualityScore: nextQuality });
        }, 1600);
      }
    }, 340);
  }

  const showLanded = phase === 'settling';
  const oppMood: PeepMood = showLanded && outcome ? outcome.oppMood : oppMoodHold;
  const oppDisguised = showLanded && outcome ? outcome.oppDisguised : setup.disguised;
  const playerMood: PeepMood =
    showLanded && outcome
      ? outcome.kpiDelta - outcome.qualityDelta >= 4
        ? 'sad'
        : outcome.qualityDelta >= 4
          ? 'happy'
          : 'neutral'
      : 'neutral';

  const displayCrumbMode = showLanded && outcome ? outcome.showCrumbs : setup.crumbMode;
  const displayPieces = showLanded && outcome ? outcome.shownPieces : setup.visualCakes;

  return (
    <div className="slide match-slide">
      {/* 顶栏：当前轮次点 + 双指标实时记分牌 */}
      <div className="match-header">
        <div className="match-round-pips" aria-label={`第 ${oppIdx + 1} 位居民，第 ${roundIdx + 1} 轮`}>
          <span className="desk-visitor-tag">来访者 #{oppIdx + 1}</span>
          {Array.from({ length: ROUNDS_PER_OPPONENT }, (_, i) => (
            <span
              key={i}
              className={`round-pip ${i < roundIdx ? 'round-pip--done' : i === roundIdx ? 'round-pip--now' : ''}`}
            />
          ))}
        </div>

        <div className="desk-dual-scores">
          <span className="desk-score-pill desk-score-pill--kpi">
            账面 KPI <b>{kpiScore}</b>
          </span>
          <span className="desk-score-pill desk-score-pill--real">
            真实美味 <b>{qualityScore}</b>
          </span>
        </div>
      </div>

      {/* 面对面考核舞台 */}
      <div className={`match-arena ${phase === 'switching' ? 'match-arena--switching' : ''}`}>
        {/* 左侧：首席统计官（你） */}
        <div className="match-side">
          <div className="match-speech-slot">
            {showLanded && outcome && (
              <div className="desk-delta-stack">
                <span className="score-float score-float--kpi">KPI +{outcome.kpiDelta}</span>
                <span className="score-float score-float--real">美味 +{outcome.qualityDelta}</span>
              </div>
            )}
          </div>
          <Peep kind="plain" facing="right" mood={playerMood} size={100} />
          <div className="match-plate">
            <span className="plate-meta">首席统计官（你）</span>
          </div>
        </div>

        {/* 正中央：考核展示桌 */}
        <div className="match-center">
          <p className="desk-situation">{setup.situation}</p>

          <div className={`center-tray ${phase === 'flying' ? 'center-tray--fly' : ''}`}>
            {displayPieces === 0 ? (
              <span className="plate-empty">桌上空盘（只有一张全勤打卡表）</span>
            ) : displayCrumbMode ? (
              <div className="tray-cakes tray-crumbs" aria-label={`${displayPieces} 粒切碎充数的小面包屑`}>
                {Array.from({ length: displayPieces }, (_, i) => (
                  <CrumbChip key={i} size={22} />
                ))}
              </div>
            ) : (
              <div className="tray-cakes" aria-label={`${displayPieces} 块扎实蛋糕`}>
                {Array.from({ length: displayPieces }, (_, i) => (
                  <CakeSliceIcon key={i} size={36} />
                ))}
              </div>
            )}
          </div>

          <div className="match-table-line" aria-hidden="true" />
          <p className="table-fact">
            {showLanded && outcome ? <b>{outcome.verdictTag}</b> : setup.tableHint}
          </p>
        </div>

        {/* 右侧：来访镇民 */}
        <div className="match-side">
          <div className="match-speech-slot">
            {bubbleLine && (
              <div className="comic-bubble" key={`${oppIdx}-${turnSeq}`}>
                {bubbleLine}
              </div>
            )}
          </div>
          <Peep
            key={`num-opp-${oppIdx}`}
            kind={setup.kind}
            facing="left"
            mood={oppMood}
            disguised={oppDisguised}
            size={100}
          />
          <div className="match-plate">
            <span className="plate-meta">
              {oppDisguised ? '贴着“全勤模范”纸条' : '等待你的尺子…'}
            </span>
          </div>
        </div>
      </div>

      {/* 底部二选一尺子按钮 */}
      <div className="match-controls">
        <HandButton
          variant="outline"
          size="md"
          rays
          disabled={phase !== 'choose'}
          onClick={() => handleChoose('proxy')}
        >
          {setup.proxyLabel}
        </HandButton>
        <HandButton
          variant="outline"
          size="md"
          rays
          disabled={phase !== 'choose'}
          onClick={() => handleChoose('real')}
        >
          {setup.realLabel}
        </HandButton>
      </div>
    </div>
  );
}
