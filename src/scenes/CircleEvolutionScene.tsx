import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { HandButton } from '../components/HandButton';
import { TournamentCanvas, type TournamentCanvasHandle } from '../components/TournamentCanvas';
import {
  allSpecies,
  characterByKind,
  characterReveals,
  circlePresets,
  createCircle,
  distributeCircle,
  eliminateCircle,
  getCircleFunding,
  reproduceCircle,
  type CirclePolicy,
  type CircleState,
  type MainSpecies,
} from '../core/gameData';
import { playSound } from '../core/sound';

export type CircleMode = 'equal' | 'merit' | 'aid' | 'strict_aid' | 'sandbox';

interface CircleEvolutionSceneProps {
  mode: CircleMode;
  prediction?: MainSpecies | null;
  onContinue: () => void;
}

const DEFAULT_COUNTS: Record<MainSpecies, number> = {
  workhorse: 6,
  fragile: 5,
  sloth: 5,
  optimizer: 5,
  gambler: 4,
};

function Name({ kind }: { kind: MainSpecies }) {
  const c = characterByKind[kind];
  return (
    <b style={{ color: c.color, fontWeight: 800 }}>
      {c.name}
    </b>
  );
}

const formatAmount = (value: number) => value.toLocaleString('zh-CN', { maximumFractionDigits: 2 });

function countsToKinds(counts: Record<MainSpecies, number>): MainSpecies[] {
  const arr: MainSpecies[] = [];
  for (const k of allSpecies) {
    for (let i = 0; i < counts[k]; i += 1) arr.push(k);
  }
  while (arr.length < 25) arr.push('workhorse');
  return arr.slice(0, 25);
}

const introductions: Record<CircleMode, string> = {
  equal: '每个人分到一样多。看看不同的饭量和劳动反应会怎样影响留存。',
  merit: '把净蛋糕按考核权重分配。产量越高权重越大，部分角色还有额外的指标优势。',
  aid: '先划出均分份额，再从余量里发补贴。看看谁最后领到了补贴。',
  strict_aid: '沿用上一节的分配规则，只提高审核强度。看看冒领、误拒和行政成本如何变化。',
  sandbox: '设置分配规则和开局人数，观察每一代的产出、分配和人员变化。',
};

function getNarration(
  mode: CircleMode,
  circle: CircleState,
  prediction: MainSpecies | null | undefined,
  liveCounts: Record<MainSpecies, number>,
): ReactNode {
  const { generation, phase, stats, cakeTotal } = circle;

  if (phase === 'ready' && generation === 0) {
    return (
      <>
        {mode === 'equal' && prediction && <>刚才你选的是 <Name kind={prediction} />。 </>}
        {introductions[mode]}
      </>
    );
  }

  if (phase === 'distributed') {
    return (
      <>
        {mode === 'equal' && <>每人分到 <b>{formatAmount(circle.agents[0].share)}</b> 份。 </>}
        烤出 {formatAmount(stats.grossCake)} 份，分出 <b>{formatAmount(cakeTotal)}</b> 份。
        <b>{stats.fedCount} / {circle.agents.length}</b> 人吃饱。
        {(mode === 'aid' || mode === 'strict_aid' || stats.adminLoss > 0) && (
          <>
            <br />
            冒领成功 {stats.fakeCount} 人，拦下 {stats.fakeAttempts - stats.fakeCount} 人，误拒 {stats.rejectedFragile} 人。
            行政成本 {formatAmount(stats.adminLoss)} 份。
          </>
        )}
      </>
    );
  }

  if (phase === 'eliminated') {
    const removed = allSpecies.flatMap((kind) => {
      const count = stats.eliminatedKinds.filter((removedKind) => removedKind === kind).length;
      return count ? [`${characterByKind[kind].name} ${count} 人`] : [];
    });
    return <>这轮退出的是 {removed.join('、')}。接下来由留下的人中留存分最高的五位各补一位同类。</>;
  }

  const maxCount = Math.max(...Object.values(liveCounts));
  const leaders = allSpecies.filter((kind) => liveCounts[kind] === maxCount);
  return (
    <>
      已完成 <b>{generation}</b> 代。人数最多的是{' '}
      {leaders.map((kind) => characterByKind[kind].name).join('、')}（{leaders.length > 1 ? '各 ' : ''}<b>{maxCount}</b> 人）。
      上轮有 <b>{stats.fedCount}</b> 人吃饱。
    </>
  );
}

export function CircleEvolutionScene({ mode, prediction, onContinue }: CircleEvolutionSceneProps) {
  const initialPolicy: CirclePolicy =
    mode === 'equal'
      ? circlePresets.equal.policy
      : mode === 'merit'
        ? circlePresets.merit.policy
        : mode === 'aid'
          ? circlePresets.aid.policy
          : mode === 'strict_aid'
            ? circlePresets.strict_aid.policy
            : circlePresets.balance.policy;

  const canvasRef = useRef<TournamentCanvasHandle>(null);
  const [policy, setPolicy] = useState<CirclePolicy>(initialPolicy);
  const [counts, setCounts] = useState<Record<MainSpecies, number>>(DEFAULT_COUNTS);
  const [circle, setCircle] = useState<CircleState>(() => createCircle(DEFAULT_COUNTS));
  const [busy, setBusy] = useState(false);
  const [autoStepsLeft, setAutoStepsLeft] = useState(0);
  const [hoveredKind, setHoveredKind] = useState<MainSpecies | null>(null);

  const initialKinds = useMemo(() => countsToKinds(DEFAULT_COUNTS), []);

  const liveCounts = useMemo(() => {
    const map: Record<MainSpecies, number> = { workhorse: 0, fragile: 0, sloth: 0, optimizer: 0, gambler: 0 };
    for (const a of circle.agents) {
      map[a.kind] += 1;
    }
    return map;
  }, [circle.agents]);

  function runCurrentStep(autoFast: boolean) {
    if (busy || !canvasRef.current) return;

    if (circle.phase === 'ready') {
      setBusy(true);
      const next = distributeCircle(circle, policy);
      canvasRef.current.playSweep(
        {
          scores: next.agents.map((a) => a.score),
          moods: next.agents.map((a) => a.mood),
          disguised: next.agents.map((a) => a.disguised),
        },
        autoFast,
        () => {
          if (!autoFast) {
            if (next.stats.fakeCount > 0) playSound('evil_laugh');
            else if (next.cakeTotal < 16) playSound('thump');
          }
          setCircle(next);
          setBusy(false);
        },
      );
      return;
    }

    const action = circle.phase === 'distributed' ? eliminateCircle : reproduceCircle;
    const { next, indices } = action(circle);
    setBusy(true);
    const finish = () => {
      setCircle(next);
      setBusy(false);
    };
    if (circle.phase === 'distributed') {
      canvasRef.current.eliminateIndices(indices, autoFast, finish);
    } else {
      canvasRef.current.reproduceWinners(indices, autoFast, finish);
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

  function triggerStep(expected: CircleState['phase']) {
    if (busy || autoStepsLeft > 0 || circle.phase !== expected) return;
    runCurrentStep(false);
  }

  function handleReset(nextCounts = counts, nextPolicy = policy) {
    setAutoStepsLeft(0);
    setBusy(false);
    setPolicy(nextPolicy);
    const fresh = createCircle(nextCounts);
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
      const donor = allSpecies.filter((k) => k !== target && prev[k] > 0).sort((a, b) => prev[b] - prev[a])[0];
      const receiver = allSpecies.filter((k) => k !== target).sort((a, b) => prev[a] - prev[b])[0];
      const next = { ...prev };
      if (delta === 1) {
        if (!donor) return prev;
        next[target] += 1;
        next[donor] -= 1;
      } else {
        next[target] -= 1;
        next[receiver] += 1;
      }
      const fresh = createCircle(next);
      setCircle(fresh);
      canvasRef.current?.resetAgents(fresh.agents.map((a) => a.kind));
      return next;
    });
  }

  const funding = getCircleFunding(policy);
  const lastFunding = circle.stats.funding;
  const fundingText = ({ floor, merit, aid, lottery }: typeof funding) =>
    `均分 ${formatAmount(floor * 100)}% · 补贴 ${formatAmount(aid * 100)}% · 功绩 ${formatAmount(merit * 100)}% · 抽签 ${formatAmount(lottery * 100)}%`;

  const narration = getNarration(mode, circle, prediction, liveCounts);
  const canProceed = mode === 'sandbox' ? true : circle.generation >= 1;

  const nextLabel =
    mode === 'equal'
      ? '换「按功劳分」试试 →'
      : mode === 'merit'
        ? '那折中一下呢？ →'
        : mode === 'aid'
          ? '加上严格审核呢？ →'
          : mode === 'strict_aid'
            ? '进入真实社会 →'
            : '看看这背后的道理 →';

  return (
    <div className="slide tournament-slide">
      {/* 左半屏：原版同款 500×500 实时演化圆环画布 */}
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
          <span>{lastFunding
            ? `${circle.phase === 'ready' ? '上轮' : '本轮'}实发 ${formatAmount(circle.cakeTotal)} 份`
            : '等待首轮产出'}</span>
        </div>

        <div className="ring-legend">
          {characterReveals.map((c) => (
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

      {/* 右半屏：与原版 4_Slides_Evolution.js 一致的极简叙事 + 3 颗垂直手绘长按钮 */}
      <div className="tournament-right">
        <p className="circle-narration" aria-live="polite">
          {narration}
        </p>

        {mode === 'sandbox' ? (
          <div className="sandbox-controls-clean">
            <div className="sandbox-sliders">
              {(
                [
                  ['floor', '均分占总量'],
                  ['merit', '考核加权强度'],
                  ['aid', '补贴占均分后余量'],
                  ['audit', '审核严度'],
                ] as const
              ).map(([key, label]) => (
                <label className="clean-slider" key={key}>
                  <span>
                    {label} <b>{policy[key]}%</b>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={policy[key]}
                    onChange={(e) => {
                      setAutoStepsLeft(0);
                      setPolicy({ ...policy, [key]: Number(e.target.value) });
                    }}
                  />
                </label>
              ))}
              <label className="clean-check">
                <input
                  type="checkbox"
                  checked={policy.lottery}
                  onChange={(e) => {
                    setAutoStepsLeft(0);
                    setPolicy({ ...policy, lottery: e.target.checked });
                  }}
                />
                <span>补贴后余量的 45% 用于抽签</span>
              </label>
            </div>

            <div className="plate-meta" aria-live="polite">
              <p>计划分配　{fundingText(funding)}</p>
              {lastFunding && <p>最近实发　{fundingText(lastFunding)}</p>}
            </div>
            <p className="plate-meta">开局人数 · 修改后重跑</p>
            <div className="sandbox-pop-tweak">
              {characterReveals.map((c) => (
                <div className="pop-chip" key={c.kind}>
                  <span style={{ color: c.color }}>{c.name}</span>
                  <div>
                    <button type="button" onClick={() => adjustCount(c.kind, -1)} aria-label={`减少${c.name}`}>−</button>
                    <b>{counts[c.kind]}</b>
                    <button type="button" onClick={() => adjustCount(c.kind, 1)} aria-label={`增加${c.name}`}>+</button>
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
              1) 分一轮蛋糕
            </HandButton>
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'distributed' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('distributed')}
            >
              2) 留存分末位五人退出
            </HandButton>
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'eliminated' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('eliminated')}
            >
              3) 留存分最高的五人补位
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
