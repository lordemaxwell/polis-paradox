import { useEffect, useId, useRef, useState } from 'react';
import { HandButton } from '../components/HandButton';
import { HatIcon } from '../components/Peep';
import { TournamentCanvas, type TournamentCanvasHandle } from '../components/TournamentCanvas';
import { allSpecies, characterByKind, characterReveals, simulateEqualPair, type MainSpecies } from '../core/gameData';
import { playSound } from '../core/sound';

interface PredictSceneProps {
  onPredict: (pick: MainSpecies) => void;
}

const MATCHES = allSpecies.flatMap((first, aIdx) =>
  allSpecies.slice(aIdx + 1).map((second, offset) => {
    const [a, b] = simulateEqualPair(first, second);
    return { aIdx, bIdx: aIdx + offset + 1, share: a.share, scoreA: a.score, scoreB: b.score };
  }),
);

function addScore(total: number | null, score: number) {
  return Math.round(((total ?? 0) + score) * 100) / 100;
}

function Name({ kind }: { kind: MainSpecies }) {
  const c = characterByKind[kind];
  return <b style={{ color: c.color }}>{c.name}</b>;
}

/**
 * 100% 移植《信任的进化》3_Slides_Tournament.js：
 * 左侧固定 500×500 花瓣圆环，右侧依次完成：押宝预测 → 开赛引子 → 10 场逐场亮金弧跳分 → 冠军揭晓！
 */
export function PredictScene({ onPredict }: PredictSceneProps) {
  const tipPrefix = useId();
  const canvasRef = useRef<TournamentCanvasHandle>(null);
  const [step, setStep] = useState<'bet' | 'intro' | 'match' | 'winner'>('bet');
  const [picked, setPicked] = useState<MainSpecies>('workhorse');
  const [hoveredKind, setHoveredKind] = useState<MainSpecies | null>(null);
  const [matchIdx, setMatchIdx] = useState(0);
  const [totals, setTotals] = useState<(number | null)[]>([null, null, null, null, null]);

  useEffect(() => {
    if (!hoveredKind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setHoveredKind(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hoveredKind]);

  function chooseBet(kind: MainSpecies) {
    setPicked(kind);
    setHoveredKind(null);
    setStep('intro');
    playSound('click');
  }

  function runMatch(idx: number, currentTotals: (number | null)[]) {
    const m = MATCHES[idx];
    const nextTotals = [...currentTotals];
    nextTotals[m.aIdx] = addScore(nextTotals[m.aIdx], m.scoreA);
    nextTotals[m.bIdx] = addScore(nextTotals[m.bIdx], m.scoreB);

    setMatchIdx(idx);
    setTotals(nextTotals);
    setStep('match');

    canvasRef.current?.setHighlightPair([m.aIdx, m.bIdx]);
    canvasRef.current?.setAgentScores(nextTotals);
    playSound('score_tick', { step: idx });
  }

  function showWinner() {
    canvasRef.current?.setHighlightPair(null);
    setStep('winner');
    playSound('coin_get');
  }

  const currentMatch = MATCHES[matchIdx];
  const aKind = allSpecies[currentMatch.aIdx];
  const bKind = allSpecies[currentMatch.bIdx];
  const bestScore = Math.max(...totals.filter((score): score is number => score !== null));
  const winners = allSpecies.filter((_, index) => totals[index] === bestScore);

  return (
    <div className="slide tournament-slide">
      {/* 左半屏：原版同款 500×500 花瓣圆环画布 */}
      <div className="tournament-left">
        <TournamentCanvas
          ref={canvasRef}
          initialKinds={allSpecies}
          flowerMode
          highlightKind={step === 'bet' ? hoveredKind : null}
        />
      </div>

      {/* 右半屏：与 3_Slides_Tournament.js 完全一致的四步叙事 */}
      <div className="tournament-right">
        {step === 'bet' && (
          <>
            <div className="predict-copy">
              <p>
                是时候上场啦！现在，这五种人围在一起，两两配对、每一轮都把蛋糕<b>平均分给大家</b>。
              </p>
              <p>
                你觉得哪个角色总分最高、能笑到最后呢？<b>仔细想清楚，然后…请做出你的选择：</b>
              </p>
            </div>

            <div className="predict-choices">
              {characterReveals.map((char) => {
                const isOpen = hoveredKind === char.kind;
                const tipId = `${tipPrefix}-${char.kind}`;
                return (
                  <div
                    key={char.kind}
                    className={`predict-choice-wrap ${isOpen ? 'predict-choice-wrap--open' : ''}`}
                    onMouseEnter={() => {
                      setHoveredKind(char.kind);
                      playSound('hover');
                    }}
                    onMouseLeave={() => setHoveredKind((cur) => (cur === char.kind ? null : cur))}
                  >
                    <HandButton
                      variant="outline"
                      rays
                      className="predict-choice-btn"
                      aria-describedby={tipId}
                      onFocus={() => setHoveredKind(char.kind)}
                      onBlur={() => setHoveredKind((cur) => (cur === char.kind ? null : cur))}
                      onClick={() => chooseBet(char.kind)}
                    >
                      <span className="predict-btn-inner" style={{ color: char.color }}>
                        <HatIcon kind={char.kind} size={26} />
                        <span>{char.name}</span>
                      </span>
                    </HandButton>
                    <div
                      id={tipId}
                      role="tooltip"
                      className={`choice-tooltip ${isOpen ? 'choice-tooltip--open' : ''}`}
                    >
                      <strong className="choice-tooltip-name" style={{ color: char.color }}>
                        {char.name}
                      </strong>
                      <span>{char.hoverTip}</span>
                    </div>
                  </div>
                );
              })}
              <p className="predict-hint">（忘了谁是谁？把鼠标移到按钮上即可查看）</p>
            </div>
          </>
        )}

        {step === 'intro' && (
          <div className="tournament-beat" key="intro">
            <p className="tournament-lead">
              好，你押的是 <Name kind={picked} />！
              <br />
              每场两人各拿一半。留存分等于分到量除以饭量，罢工状态另扣 0.38 分。
            </p>
            <div className="tournament-cta">
              <HandButton
                variant="outline"
                size="lg"
                rays
                onClick={() => runMatch(0, [null, null, null, null, null])}
              >
                第一场 →
              </HandButton>
            </div>
          </div>
        )}

        {step === 'match' && (
          <div className="tournament-beat" key={`match-${matchIdx}`}>
            <p className="match-card-title">
              第 {matchIdx + 1} / {MATCHES.length} 场：
              <Name kind={aKind} /> 对阵 <Name kind={bKind} />
            </p>
            <p className="match-card-score">
              本场留存分
              <b style={{ color: characterByKind[aKind].color }}>{currentMatch.scoreA}</b>
              <span> vs </span>
              <b style={{ color: characterByKind[bKind].color }}>{currentMatch.scoreB}</b>
            </p>
            <p className="match-card-note">
              双方各分到 {currentMatch.share.toLocaleString('zh-CN', { maximumFractionDigits: 3 })} 份蛋糕。
            </p>

            <div className="tournament-cta">
              {matchIdx + 1 < MATCHES.length ? (
                <HandButton
                  variant="outline"
                  size="lg"
                  wide
                  rays
                  onClick={() => runMatch(matchIdx + 1, totals)}
                >
                  下一场 →
                </HandButton>
              ) : (
                <HandButton variant="outline" size="lg" wide rays onClick={showWinner}>
                  揭晓冠军！ →
                </HandButton>
              )}
            </div>
          </div>
        )}

        {step === 'winner' && (
          <div className="tournament-beat" key="winner">
            <p className="tournament-lead">
              {winners.length > 1 ? '并列最高分' : '最高分'}是{' '}
              {winners.map((kind) => characterByKind[kind].name).join('、')}（{bestScore} 分）。
            </p>
            <p className="match-card-note">
              {winners.includes(picked) ? '被你猜中了！' : <>你刚才选的是 <Name kind={picked} />。</>}
              {' '}每场分到的量一样，饭量和罢工状态会让留存分不同。
            </p>
            <p className="match-card-note">
              接下来把五种角色放进同一个 25 人圆圈，看看反复分配和补位会怎样改变人数。
            </p>
            <div className="tournament-cta">
              <HandButton variant="outline" size="lg" wide rays onClick={() => onPredict(picked)}>
                接下来，让规则进化！ →
              </HandButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
