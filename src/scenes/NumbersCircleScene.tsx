import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { HandButton } from '../components/HandButton';
import { TournamentCanvas, type TournamentCanvasHandle } from '../components/TournamentCanvas';
import { allSpecies, rankSelection, type MainSpecies } from '../core/gameData';
import {
  NUMBERS_DEFAULT_COUNTS,
  createNumbersCircle,
  evaluateNumbersCircle,
  numbersCharacterByKind,
  numbersCharacterReveals,
  numbersPresets,
  type NumbersAgent,
  type NumbersCircleState,
  type NumbersPolicy,
} from '../core/numbersData';
import { playSound } from '../core/sound';

export type NumbersCircleMode = 'count' | 'cutoff' | 'overmeasure' | 'sandbox';

interface NumbersCircleSceneProps {
  mode: NumbersCircleMode;
  prediction?: MainSpecies | null;
  onContinue: () => void;
}

function Name({ kind }: { kind: MainSpecies }) {
  const c = numbersCharacterByKind[kind];
  return (
    <b style={{ color: c.color, fontWeight: 800 }}>
      {c.name}
    </b>
  );
}

const MAX_ALIGNED_GAP = 10;
const statusScore = (agent: NumbersAgent) => agent.passed ? 2 : agent.included ? 1 : 0;

function countsToKinds(counts: Record<MainSpecies, number>): MainSpecies[] {
  const arr: MainSpecies[] = [];
  for (const k of allSpecies) {
    for (let i = 0; i < counts[k]; i += 1) arr.push(k);
  }
  while (arr.length < 25) arr.push('workhorse');
  return arr.slice(0, 25);
}

const introductions: Record<NumbersCircleMode, string> = {
  count: '数量指标占主导。看看账面分、真实口感和留下来的角色怎样变化。',
  cutoff: '达标线为 0.85 分。画布上 2 表示达标、1 表示未达标、0 表示未纳入。退出与补位都按档分，同档抽签。',
  overmeasure: '调高填表负担。看看报表分数和行政耗损分别怎么变。',
  sandbox: '调节四项设置，试着缩小账面指标与真实质量的差距，并让实干派与小玻璃留下来。',
};

function getNarration(
  mode: NumbersCircleMode,
  circle: NumbersCircleState,
  prediction: MainSpecies | null | undefined,
  liveCounts: Record<MainSpecies, number>,
): ReactNode {
  const { generation, phase, stats } = circle;
  if (generation === 0 && phase === 'ready') {
    return (
      <>
        {mode === 'count' && prediction && <>刚才你选的是 <Name kind={prediction} />。 </>}
        {introductions[mode]}
      </>
    );
  }
  if (phase === 'evaluated') {
    return (
      <>
        {stats.passRate === null ? '本轮无人纳入达标统计。' : `本轮纳入者的达标率为 ${stats.passRate}%。`}
        {' '}排除 {stats.excludedCount} 人，填表耗损 {stats.paperworkLossPct}%。
        {stats.stakes === 0 && ' 本轮考核与去留解绑，所有人都会留下。'}
      </>
    );
  }
  if (phase === 'eliminated') {
    return stats.stakes === 0
      ? '本轮无人退出，也没有补位名额。'
      : `本轮有 ${25 - circle.agents.length} 人退出。接下来按${mode === 'cutoff' ? '达标档次' : '考核分'}在留下的人里选补位原型。`;
  }

  const aligned = Math.abs(stats.kpiIndex - stats.realQuality) <= MAX_ALIGNED_GAP &&
    stats.realQuality >= 98 && liveCounts.workhorse >= 5 && liveCounts.fragile >= 3;
  return (
    <>
      已完成 <b>{generation}</b> 代。上轮账面 {stats.kpiIndex}%，实际质量 {stats.realQuality}%。
      {mode === 'sandbox' && aligned && <> 两项指标相差不超过 {MAX_ALIGNED_GAP} 个百分点，实干派与小玻璃也都留了下来。</>}
    </>
  );
}

export function NumbersCircleScene({ mode, prediction, onContinue }: NumbersCircleSceneProps) {
  const sliderPrefix = useId();
  const initialPolicy: NumbersPolicy = numbersPresets[mode].policy;

  const canvasRef = useRef<TournamentCanvasHandle>(null);
  const [policy, setPolicy] = useState<NumbersPolicy>(initialPolicy);
  const [counts, setCounts] = useState<Record<MainSpecies, number>>(NUMBERS_DEFAULT_COUNTS);
  const [circle, setCircle] = useState<NumbersCircleState>(() =>
    createNumbersCircle(NUMBERS_DEFAULT_COUNTS),
  );
  const [busy, setBusy] = useState(false);
  const [autoStepsLeft, setAutoStepsLeft] = useState(0);
  const [hoveredKind, setHoveredKind] = useState<MainSpecies | null>(null);

  const initialKinds = useMemo(() => countsToKinds(NUMBERS_DEFAULT_COUNTS), []);

  const liveCounts = useMemo(() => {
    const map: Record<MainSpecies, number> = {
      workhorse: 0,
      fragile: 0,
      sloth: 0,
      optimizer: 0,
      gambler: 0,
    };
    for (const a of circle.agents) map[a.kind] += 1;
    return map;
  }, [circle.agents]);

  function runCurrentStep(autoFast: boolean) {
    if (busy || !canvasRef.current) return;

    if (circle.phase === 'ready') {
      setBusy(true);
      const next = evaluateNumbersCircle(circle, policy);
      canvasRef.current.playSweep(
        {
          scores: next.agents.map((a) => mode === 'cutoff' ? statusScore(a) : a.kpiScore),
          moods: next.agents.map((a) => a.mood),
          disguised: next.agents.map((a) => a.disguised),
        },
        autoFast,
        () => {
          if (!autoFast) {
            if (next.stats.kpiIndex - next.stats.realQuality >= 35) playSound('evil_laugh');
            else if (next.stats.realQuality < 70) playSound('thump');
          }
          setCircle(next);
          setBusy(false);
        },
      );
      return;
    }

    const removing = circle.phase === 'evaluated';
    const scores = circle.agents.map((agent) => mode === 'cutoff' ? statusScore(agent) : agent.kpiScore);
    const indices = circle.stats.stakes > 0
      ? rankSelection(scores, circle.seed + circle.generation, !removing).slice(0, 5)
      : [];
    setBusy(true);

    if (removing) {
      const removed = new Set(indices);
      canvasRef.current.eliminateIndices(indices, autoFast, () => {
        setCircle({
          ...circle,
          phase: 'eliminated',
          agents: circle.agents.filter((_, index) => !removed.has(index)),
        });
        setBusy(false);
      });
    } else {
      canvasRef.current.reproduceWinners(indices, autoFast, (nextKinds) => {
        const nextAgents: NumbersAgent[] = nextKinds.map((kind, seat) => ({
          seat,
          kind,
          kpiScore: 0,
          realValue: 1,
          included: true,
          passed: false,
          mood: 'neutral',
          disguised: false,
        }));
        setCircle({ ...circle, agents: nextAgents, generation: circle.generation + 1, phase: 'ready' });
        setBusy(false);
      });
    }
  }

  useEffect(() => {
    if (autoStepsLeft <= 0 || busy) return;
    const t = window.setTimeout(() => {
      runCurrentStep(true);
      setAutoStepsLeft((n) => n - 1);
    }, 150);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoStepsLeft, busy, circle, policy]);

  function triggerStep(expected: NumbersCircleState['phase']) {
    if (busy || autoStepsLeft > 0 || circle.phase !== expected) return;
    runCurrentStep(false);
  }

  function handleReset(nextCounts = counts, nextPolicy = policy) {
    setAutoStepsLeft(0);
    setBusy(false);
    setPolicy(nextPolicy);
    const fresh = createNumbersCircle(nextCounts);
    setCircle(fresh);
    canvasRef.current?.resetAgents(fresh.agents.map((a) => a.kind));
  }

  function adjustCount(target: MainSpecies, delta: 1 | -1) {
    setAutoStepsLeft(0);
    setBusy(false);
    setCounts((prev) => {
      const curr = prev[target];
      if (delta === -1 && curr <= 0) return prev;
      if (delta === 1 && curr >= 25) return prev;
      const donor = allSpecies
        .filter((k) => k !== target && prev[k] > 0)
        .sort((a, b) => prev[b] - prev[a])[0];
      const receiver = allSpecies
        .filter((k) => k !== target)
        .sort((a, b) => prev[a] - prev[b])[0];
      const next = { ...prev };
      if (delta === 1) {
        if (!donor) return prev;
        next[target] += 1;
        next[donor] -= 1;
      } else {
        next[target] -= 1;
        next[receiver] += 1;
      }
      const fresh = createNumbersCircle(next);
      setCircle(fresh);
      canvasRef.current?.resetAgents(fresh.agents.map((a) => a.kind));
      return next;
    });
  }

  const narration = getNarration(mode, circle, prediction, liveCounts);
  const canProceed = mode === 'sandbox' ? true : circle.generation >= 1;

  const nextLabel =
    mode === 'count'
      ? '改考核「及格达标率」试试 →'
      : mode === 'cutoff'
        ? '那把考核细则拉满呢？ →'
        : mode === 'overmeasure'
          ? '进入指标实验室 →'
          : '看看这背后的道理 →';

  const axisMax = Math.max(200, Math.ceil(Math.max(circle.stats.kpiIndex, circle.stats.realQuality) / 50) * 50);
  const kpiWidth = (circle.stats.kpiIndex / axisMax) * 100;
  const realWidth = (circle.stats.realQuality / axisMax) * 100;
  const diverged = Math.abs(circle.stats.kpiIndex - circle.stats.realQuality) > MAX_ALIGNED_GAP;

  const sliderDefs: { key: keyof NumbersPolicy; label: string }[] = [
    { key: 'metricWeight', label: '单一硬指标权重' },
    { key: 'stakes', label: '赏罚挂钩（0% 不淘汰）' },
    { key: 'exclusion', label: '允许优化分母' },
    { key: 'auditBurden', label: '填表监控负担' },
  ];

  return (
    <div className="slide tournament-slide">
      <div className="tournament-left tournament-left--evo">
        <TournamentCanvas
          ref={canvasRef}
          initialKinds={initialKinds}
          flowerMode={false}
          highlightKind={hoveredKind}
        />

        <div className="ring-meta-bar">
          <span>已完成 {circle.generation} 代</span>
          <span>·</span>
          <span>{circle.stats.passRate === null
            ? (circle.phase === 'ready' && circle.generation === 0 ? '等待首轮考核' : '无纳入对象')
            : `${circle.phase === 'ready' ? '上轮' : '本轮'}达标率 ${circle.stats.passRate}%`}</span>
          {circle.stats.paperworkLossPct >= 15 && (
            <>
              <span>·</span>
              <span style={{ color: '#CC2929' }}>填表耗损 {circle.stats.paperworkLossPct}%</span>
            </>
          )}
        </div>

        <div className="ring-legend">
          {numbersCharacterReveals.map((c) => (
            <button
              key={c.kind}
              type="button"
              className={`ring-legend-item ${hoveredKind === c.kind ? 'ring-legend-item--hot' : ''}`}
              style={{ color: c.color }}
              onMouseEnter={() => {
                setHoveredKind(c.kind);
                playSound('hover');
              }}
              onMouseLeave={() => setHoveredKind((cur) => (cur === c.kind ? null : cur))}
            >
              ● {c.name} {liveCounts[c.kind]}
            </button>
          ))}
        </div>
      </div>

      <div className="tournament-right tournament-right--numbers">
        {/* 双仪表：肉眼看见「账面 KPI」与「真实质量」撕裂或重合！ */}
        <div className={`dual-gauge ${diverged ? 'dual-gauge--warn' : ''}`}>
          <div className="dual-gauge-row">
            <span className="dual-gauge-label">账面 KPI 指数</span>
            <div className="dual-gauge-track">
              <div className="dual-gauge-fill dual-gauge-fill--kpi" style={{ width: `${kpiWidth}%` }} />
            </div>
            <strong className="dual-gauge-val" style={{ color: '#6C5CE7' }}>
              {circle.stats.kpiIndex}%
            </strong>
          </div>
          <div className="dual-gauge-row">
            <span className="dual-gauge-label">真实蛋糕质量</span>
            <div className="dual-gauge-track">
              <div
                className={`dual-gauge-fill ${circle.stats.realQuality < 65 ? 'dual-gauge-fill--bad' : 'dual-gauge-fill--real'}`}
                style={{ width: `${realWidth}%` }}
              />
            </div>
            <strong
              className="dual-gauge-val"
              style={{ color: circle.stats.realQuality < 65 ? '#CC2929' : '#D9820B' }}
            >
              {circle.stats.realQuality}%
            </strong>
          </div>
        </div>

        <p className="circle-narration circle-narration--compact" aria-live="polite">
          {narration}
        </p>

        {mode === 'sandbox' ? (
          <div className="sandbox-controls-clean">
            <div className="sandbox-sliders">
              {sliderDefs.map(({ key, label }) => {
                const inputId = `${sliderPrefix}-${key}`;
                const sliderStyle = {
                  '--attr-min': 0,
                  '--attr-max': 100,
                  '--control-value': policy[key],
                } as CSSProperties;
                return (
                  <div className="clean-slider" key={key}>
                    <div className="clean-slider-head">
                      <label htmlFor={inputId}>{label}</label>
                      <b>{policy[key]}%</b>
                    </div>
                    <input
                      id={inputId}
                      type="range"
                      className="branded-range branded-range--compact"
                      min={0}
                      max={100}
                      value={policy[key]}
                      aria-valuetext={`${policy[key]}%`}
                      style={sliderStyle}
                      onChange={(e) => {
                        setAutoStepsLeft(0);
                        setPolicy({ ...policy, [key]: Number(e.target.value) });
                      }}
                    />
                  </div>
                );
              })}
            </div>

            <div className="sandbox-pop-tweak">
              {numbersCharacterReveals.map((c) => (
                <div className="pop-chip" key={c.kind}>
                  <span style={{ color: c.color }}>{c.name}</span>
                  <div>
                    <button
                      type="button"
                      onClick={() => adjustCount(c.kind, -1)}
                      aria-label={`减少${c.name}`}
                    >
                      −
                    </button>
                    <b>{counts[c.kind]}</b>
                    <button
                      type="button"
                      onClick={() => adjustCount(c.kind, 1)}
                      aria-label={`增加${c.name}`}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="circle-sub-btns">
              <HandButton
                size="sm"
                variant="outline"
                onClick={() => (autoStepsLeft > 0 ? setAutoStepsLeft(0) : setAutoStepsLeft(15))}
              >
                {autoStepsLeft > 0 ? '暂停' : '▶ 自动演化 5 代'}
              </HandButton>
              <HandButton
                size="sm"
                variant="outline"
                onClick={() => runCurrentStep(false)}
                disabled={busy || autoStepsLeft > 0}
              >
                单步推进
              </HandButton>
              <HandButton size="sm" variant="subtle" onClick={() => handleReset()}>
                重置
              </HandButton>
            </div>
          </div>
        ) : (
          <div className="step-stack">
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'ready' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('ready')}
            >
              1) 按指标打一轮分
            </HandButton>
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'evaluated' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('evaluated')}
            >
              2) {mode === 'cutoff' ? '按达标档次退出' : '按考核分退出'}
            </HandButton>
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'eliminated' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('eliminated')}
            >
              3) 选出五位补位原型
            </HandButton>

            <div className="circle-sub-btns">
              <HandButton
                size="sm"
                variant="subtle"
                onClick={() => (autoStepsLeft > 0 ? setAutoStepsLeft(0) : setAutoStepsLeft(15))}
              >
                {autoStepsLeft > 0 ? '暂停' : '自动跑 5 代'}
              </HandButton>
              <HandButton size="sm" variant="subtle" onClick={() => handleReset()}>
                重置
              </HandButton>
            </div>
          </div>
        )}

        {canProceed && (
          <div className="circle-continue">
            <HandButton variant="outline" size="lg" rays onClick={onContinue}>
              {nextLabel}
            </HandButton>
          </div>
        )}
      </div>
    </div>
  );
}
