import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { HandButton } from '../components/HandButton';
import { TournamentCanvas, type TournamentCanvasHandle } from '../components/TournamentCanvas';
import { allSpecies, type MainSpecies } from '../core/gameData';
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

function toDisplayScore(kpi: number) {
  return Math.max(1, Math.round(kpi * 16));
}

function countsToKinds(counts: Record<MainSpecies, number>): MainSpecies[] {
  const arr: MainSpecies[] = [];
  for (const k of allSpecies) {
    for (let i = 0; i < counts[k]; i += 1) arr.push(k);
  }
  while (arr.length < 25) arr.push('workhorse');
  return arr.slice(0, 25);
}

function getNarration(
  mode: NumbersCircleMode,
  circle: NumbersCircleState,
  prediction: MainSpecies | null | undefined,
  liveCounts: Record<MainSpecies, number>,
): ReactNode {
  const { generation, phase, stats } = circle;

  if (mode === 'count') {
    if (generation === 0 && phase === 'ready') {
      return prediction ? (
        <>
          现在把 25 位居民放进大圆圈，实行<b>「唯数量论」</b>（只数个数、直接决定淘汰与复制）。点第一步看看：
        </>
      ) : (
        <>
          25 人围成一圈，实行<b>「唯数量论」</b>：只数交上来的蛋糕个数。按三步看看会发生什么：
        </>
      );
    }
    if (generation === 0 && phase === 'evaluated') {
      return (
        <>
          看账面分数：<Name kind="optimizer" /> 把饼切碎冲上榜首，而老实烤大蛋糕的 <Name kind="workhorse" /> 和 <Name kind="fragile" /> 反而排在最底！
        </>
      );
    }
    if (generation === 0 && phase === 'eliminated') {
      return (
        <>
          最先被指标淘汰的，居然是认真烤真蛋糕的人。接下来，榜首的做法将被新人复制……
        </>
      );
    }
    if (generation >= 2 || liveCounts.optimizer >= 14) {
      return (
        <>
          看两条进度条！全镇<b>账面 KPI 暴涨到 {stats.kpiIndex}%</b>，可<b>真实美味跌到了 {stats.realQuality}%</b>——这就是<b>古德哈特定律</b>：当指标变成目标，它就不再是好指标。
        </>
      );
    }
    return (
      <>
        第 {generation} 代，<Name kind="optimizer" /> 正在迅速占领圆圈，报表越写越喜庆，真能吃的蛋糕却越来越少……
      </>
    );
  }

  if (mode === 'cutoff') {
    if (generation === 0 && phase === 'ready') {
      return (
        <>
          换把尺子：不比谁切得碎，只考核全镇的<b>「及格达标率」</b>——达标就安全，不达标就移出统计！试试第一步：
        </>
      );
    }
    if (phase === 'evaluated' && stats.excludedCount > 0) {
      return (
        <>
          看！<b>{stats.excludedCount}</b> 个离及格线差一点的 <Name kind="fragile" /> 被一刀切判 0 分，而精准压线摸鱼的 <Name kind="sloth" /> 贴着「达标」纸条稳坐钓鱼台！
        </>
      );
    }
    if (generation >= 2 || liveCounts.fragile === 0) {
      return (
        <>
          报表上的达标率飙到了 <b>{stats.passRate}%</b>！代价是所有 <Name kind="fragile" /> 从统计表上彻底消失，而压线躺平的 <Name kind="sloth" /> 正在蔓延。
        </>
      );
    }
    return (
      <>
        为了把「达标率」拉高，系统先把离门槛最近的 <Name kind="fragile" /> 踢出了分母……
      </>
    );
  }

  if (mode === 'overmeasure') {
    if (generation === 0 && phase === 'ready') {
      return (
        <>
          一个指标有漏洞？那就<b>考核拉满</b>：加设十项细则、天天填表迎检！点第一步看看会发生什么：
        </>
      );
    }
    if (phase === 'evaluated') {
      return (
        <>
          光填表迎检就吃掉了全镇 <b>{stats.paperworkLossPct}%</b> 的真实产出！<Name kind="workhorse" /> 累死在写材料上，笑到最后的竟然还是最会背细则的 <Name kind="optimizer" />！
        </>
      );
    }
    if (generation >= 1) {
      return (
        <>
          指标越繁琐，真正埋头干活的人越吃亏，系统反而筛选出了一屋子擅长应付考核的 <Name kind="optimizer" />。
        </>
      );
    }
    return (
      <>
        看看严密考核网下，谁先被繁琐表格拖垮……
      </>
    );
  }

  // sandbox
  if (generation === 0 && phase === 'ready') {
    return (
      <>
        进入<b>「指标实验室」</b>：自由调节下面四个滑块，试着让<b>账面指标</b>和<b>真实美味</b>重新对齐，并让实干派与小玻璃一起活下来！
      </>
    );
  }
  const aligned =
    stats.realQuality >= 98 && liveCounts.workhorse >= 5 && liveCounts.fragile >= 3;
  if (aligned) {
    return (
      <>
        漂亮！把数字当「体检表」而非「生死棒」时，<b>真实质量高达 {stats.realQuality}%</b>，<Name kind="workhorse" /> 和 <Name kind="fragile" /> 稳稳留了下来！
      </>
    );
  }
  const topKind = allSpecies.reduce((a, b) => (liveCounts[a] >= liveCounts[b] ? a : b));
  return (
    <>
      第 <b>{generation}</b> 代：账面 KPI <b>{stats.kpiIndex}%</b> vs 真实质量{' '}
      <b>{stats.realQuality}%</b>，目前占上风的是 <Name kind={topKind} />（{liveCounts[topKind]}/25 人）。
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
          scores: next.agents.map((a) => toDisplayScore(a.kpiScore)),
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

    if (circle.phase === 'evaluated') {
      setBusy(true);
      const ranked = circle.agents
        .map((a, idx) => ({ idx, score: a.kpiScore, kind: a.kind }))
        .sort((a, b) => a.score - b.score || a.idx - b.idx);
      const doomed = ranked.slice(0, 5);
      const doomedSet = new Set(doomed.map((d) => d.idx));

      canvasRef.current.eliminateIndices(
        doomed.map((d) => d.idx),
        autoFast,
        () => {
          setCircle((prev) => ({
            ...prev,
            phase: 'eliminated',
            agents: prev.agents.filter((_, i) => !doomedSet.has(i)),
          }));
          setBusy(false);
        },
      );
      return;
    }

    if (circle.phase === 'eliminated') {
      setBusy(true);
      const ranked = circle.agents
        .map((a, idx) => ({ idx, score: a.kpiScore, kind: a.kind }))
        .sort((a, b) => b.score - a.score || a.idx - b.idx);
      const winners = ranked.slice(0, 5);

      canvasRef.current.reproduceWinners(
        winners.map((w) => w.idx),
        autoFast,
        (nextKinds) => {
          setCircle((prev) => {
            const nextAgents: NumbersAgent[] = nextKinds.map((kind, seat) => ({
              seat,
              kind,
              kpiScore: 0,
              realValue: 1,
              mood: 'neutral',
              disguised: false,
            }));
            return {
              ...prev,
              generation: prev.generation + 1,
              phase: 'ready',
              agents: nextAgents,
            };
          });
          setBusy(false);
        },
      );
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

  const kpiWidth = Math.min(100, Math.round((circle.stats.kpiIndex / 180) * 100));
  const realWidth = Math.min(100, Math.round((circle.stats.realQuality / 140) * 100));
  const diverged = circle.stats.kpiIndex - circle.stats.realQuality >= 35;

  const sliderDefs: { key: keyof NumbersPolicy; label: string }[] = [
    { key: 'metricWeight', label: '单一硬指标权重' },
    { key: 'stakes', label: '高利害赏罚挂钩' },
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
          <span>第 {circle.generation} 代</span>
          <span>·</span>
          <span>宣称达标率 {circle.stats.passRate}%</span>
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
                playSound('coin_insert');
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
              2) 淘汰账面垫底的五个
            </HandButton>
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'eliminated' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('eliminated')}
            >
              3) 复制账面榜首的五个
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
