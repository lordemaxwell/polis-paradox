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
  type CircleAgent,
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

function toDisplayScore(rawScore: number) {
  return Math.max(1, Math.round(rawScore * 15));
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
  mode: CircleMode,
  circle: CircleState,
  prediction: MainSpecies | null | undefined,
  liveCounts: Record<MainSpecies, number>,
): ReactNode {
  const { generation, phase, stats, cakeTotal } = circle;

  if (mode === 'equal') {
    if (generation === 0 && phase === 'ready') {
      return prediction ? (
        <>
          刚才单次循环赛是 <Name kind="sloth" /> 赢了。现在把 25 个人放进同一圈实行<b>「人人平分」</b>，按三部曲让它一代代进化试试：
        </>
      ) : (
        <>
          25 个人围成一圈，实行<b>「人人平分」</b>。按下面三步，看看第一代会发生什么：
        </>
      );
    }
    if (generation === 0 && phase === 'distributed') {
      return (
        <>
          看！每个人拿得一样多，可 <Name kind="workhorse" /> 瞬间黑脸了——他辛苦烤了半天，分得却和打呼噜的 <Name kind="sloth" /> 一模一样！
        </>
      );
    }
    if (generation === 0 && phase === 'eliminated') {
      return (
        <>
          又累又吃亏的 <Name kind="workhorse" /> 率先消失出局。接下来，谁的做法会被新人复制？
        </>
      );
    }
    if (generation === 1 && phase === 'ready') {
      return (
        <>
          看见了吗？随着 <Name kind="workhorse" /> 五个五个地减少，<Name kind="sloth" /> 越来越多…再跑几代，看看结局！
        </>
      );
    }
    if (generation >= 3 || liveCounts.sloth >= 18) {
      return (
        <>
          整个圆圈几乎全变成了 <Name kind="sloth" /> ——结果没人烤蛋糕，蛋糕总量缩成一小撮（仅剩 <b>{Math.round(cakeTotal)}</b> 份）。<b>只讲「结果人人一样」，会先逼走做大蛋糕的人。</b>
        </>
      );
    }
    return (
      <>
        第 {generation} 代，随着 <Name kind="sloth" /> 越来越多，蛋糕总量正在肉眼可见地缩水（当前 <b>{Math.round(cakeTotal)}</b> 份）…
      </>
    );
  }

  if (mode === 'merit') {
    if (generation === 0 && phase === 'ready') {
      return (
        <>
          大锅饭让大家一起挨饿，那把规则拧到另一头：<b>「按功劳分」</b>——谁烤得多、谁抢得快，蛋糕归谁！
        </>
      );
    }
    if (generation === 0 && phase === 'distributed') {
      return (
        <>
          哇！蛋糕总量立刻暴涨到 <b>{Math.round(cakeTotal)}</b> 份！但往圆圈边上看——手脚慢的 <Name kind="fragile" /> 几乎颗粒无收。
        </>
      );
    }
    if (generation === 0 && phase === 'eliminated') {
      return (
        <>
          第一轮刚结束，所有的 <Name kind="fragile" /> 就全军覆没、彻底消失。
        </>
      );
    }
    if (generation >= 2 || liveCounts.fragile === 0) {
      return (
        <>
          蛋糕堆成了山（<b>{Math.round(cakeTotal)}</b> 份），可圆圈里再也没有 <Name kind="fragile" /> 的容身之地，而钻指标空子的 <Name kind="optimizer" /> 正在疯狂扩张。
        </>
      );
    }
    return (
      <>
        第 {generation} 代，<Name kind="optimizer" /> 和 <Name kind="workhorse" /> 把蛋糕越做越大，弱者彻底消失。
      </>
    );
  }

  if (mode === 'aid') {
    if (generation === 0 && phase === 'ready') {
      return (
        <>
          折中一下：<b>既奖励干活，又定向补贴弱者！</b>听起来完美无缺，对吧？点一下第一步看看——
        </>
      );
    }
    if (phase === 'distributed' && stats.fakeCount > 0) {
      return (
        <>
          等等！快看圆圈里的绿帽子——有 <b>{stats.fakeCount}</b> 个 <Name kind="sloth" /> 偷偷往脑门贴上了<b>假创可贴</b>，混进补贴队里白领蛋糕！
        </>
      );
    }
    if (generation >= 1) {
      return (
        <>
          冒领太轻松，<Name kind="sloth" /> 迅速膨胀，反倒把干活的 <Name kind="workhorse" /> 挤走了！看来光靠好心补贴还不够…
        </>
      );
    }
    return (
      <>
        看看在「定向补贴」下，谁消失出局，谁的做法又在悄悄蔓延…
      </>
    );
  }

  if (mode === 'strict_aid') {
    if (generation === 0 && phase === 'ready') {
      return (
        <>
          为了防住假创可贴，现在给补贴加上<b>「严格审核」</b>——查验清楚再发蛋糕！试试第一步：
        </>
      );
    }
    if (phase === 'distributed') {
      return (
        <>
          好消息：假创可贴几乎全被拦住了！坏消息：请人审核吃掉了 <b>{Math.round(stats.adminLoss)}</b> 份蛋糕
          {stats.rejectedFragile > 0 ? (
            <>
              ，繁琐手续还把 <b>{stats.rejectedFragile}</b> 个真正的 <Name kind="fragile" /> 也挡在了门外！
            </>
          ) : (
            '，蛋糕肉眼可见地缩水了一圈！'
          )}
        </>
      );
    }
    if (generation >= 1) {
      return (
        <>
          用来防漏洞的锁，往往也在消耗蛋糕、并锁死最需要帮助的 <Name kind="fragile" />。
        </>
      );
    }
    return (
      <>
        审核拦住了冒领，代价却落在了整张蛋糕和真正的弱者身上…
      </>
    );
  }

  if (generation === 0 && phase === 'ready') {
    return (
      <>
        现在进入<b>「真实社会」</b>：规则往往不是非黑即白，人群也千差万别。拖动滑块、增减不同的人，看看你能不能调出心目中的公平。
      </>
    );
  }
  if (phase === 'distributed' && stats.fakeCount > 0) {
    return (
      <>
        本轮烤出 <b>{Math.round(cakeTotal)}</b> 份，有 <b>{stats.fakeCount}</b> 个 <Name kind="sloth" /> 贴假创可贴冒领成功！
      </>
    );
  }
  const topKind = allSpecies.reduce((a, b) => (liveCounts[a] >= liveCounts[b] ? a : b));
  return (
    <>
      第 <b>{generation}</b> 代，蛋糕总量 <b>{Math.round(cakeTotal)}</b> 份，目前占上风的是 <Name kind={topKind} />（{liveCounts[topKind]} / 25 人）。
    </>
  );
}

/**
 * 100% 移植《信任的进化》4_Slides_Evolution.js + Tournament.js：
 * 60fps 金线雷达扫场 → circOut 飞散淘汰 → 60fps 沿圆周滑行补位繁殖！
 */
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
          scores: next.agents.map((a) => toDisplayScore(a.score)),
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

    if (circle.phase === 'distributed') {
      setBusy(true);
      const ranked = circle.agents
        .map((a, idx) => ({ idx, score: a.score, kind: a.kind }))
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
            stats: {
              ...prev.stats,
              eliminatedKinds: doomed.map((d) => d.kind),
            },
          }));
          setBusy(false);
        },
      );
      return;
    }

    if (circle.phase === 'eliminated') {
      setBusy(true);
      const ranked = circle.agents
        .map((a, idx) => ({ idx, score: a.score, kind: a.kind }))
        .sort((a, b) => b.score - a.score || a.idx - b.idx);
      const winners = ranked.slice(0, 5);

      canvasRef.current.reproduceWinners(
        winners.map((w) => w.idx),
        autoFast,
        (nextKinds) => {
          setCircle((prev) => {
            const nextAgents: CircleAgent[] = nextKinds.map((kind, seat) => ({
              seat,
              kind,
              score: 0,
              fed: true,
              mood: 'neutral',
              disguised: false,
              eliminated: false,
              newborn: false,
            }));
            return {
              ...prev,
              generation: prev.generation + 1,
              phase: 'ready',
              agents: nextAgents,
              stats: {
                ...prev.stats,
                winnerKinds: winners.map((w) => w.kind),
              },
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
          <span>蛋糕总量 {Math.round(circle.cakeTotal)} 份</span>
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
                playSound('coin_insert');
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
                  ['floor', '均分保底'],
                  ['merit', '功绩奖励'],
                  ['aid', '弱势补贴'],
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
                  onChange={(e) => setPolicy({ ...policy, lottery: e.target.checked })}
                />
                <span>余量交给抽签</span>
              </label>
            </div>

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
              2) 除掉最惨的五个
            </HandButton>
            <HandButton
              variant="step"
              wide
              disabled={circle.phase !== 'eliminated' || busy || autoStepsLeft > 0}
              onClick={() => triggerStep('eliminated')}
            >
              3) 复制最好的五个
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
