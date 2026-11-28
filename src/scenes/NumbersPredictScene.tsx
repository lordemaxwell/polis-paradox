import { useEffect, useId, useRef, useState } from 'react';
import { HandButton } from '../components/HandButton';
import { HatIcon } from '../components/Peep';
import { TournamentCanvas, type TournamentCanvasHandle } from '../components/TournamentCanvas';
import { allSpecies, type MainSpecies } from '../core/gameData';
import {
  NUMBERS_MATCHES,
  numbersCharacterByKind,
  numbersCharacterReveals,
} from '../core/numbersData';
import { playSound } from '../core/sound';

interface NumbersPredictSceneProps {
  onPredict: (pick: MainSpecies) => void;
}

function Name({ kind }: { kind: MainSpecies }) {
  const c = numbersCharacterByKind[kind];
  return <b style={{ color: c.color }}>{c.name}</b>;
}

const FINAL_TOTALS = allSpecies.map((_, index) =>
  NUMBERS_MATCHES.reduce((total, match) =>
    total + (match.aIdx === index ? match.scoreA : match.bIdx === index ? match.scoreB : 0), 0),
);
const TOP_SCORE = Math.max(...FINAL_TOTALS);
const WINNERS = allSpecies.filter((_, index) => FINAL_TOTALS[index] === TOP_SCORE);

export function NumbersPredictScene({ onPredict }: NumbersPredictSceneProps) {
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
    const m = NUMBERS_MATCHES[idx];
    const nextTotals = [...currentTotals];
    nextTotals[m.aIdx] = (nextTotals[m.aIdx] ?? 0) + m.scoreA;
    nextTotals[m.bIdx] = (nextTotals[m.bIdx] ?? 0) + m.scoreB;

    setMatchIdx(idx);
    setTotals(nextTotals);
    setStep('match');

    canvasRef.current?.setHighlightPair([m.aIdx, m.bIdx]);
    canvasRef.current?.setAgentScores(nextTotals);
    playSound('score_tick', { step: idx });
  }

  function showWinner() {
    canvasRef.current?.setHighlightPair(null);
    canvasRef.current?.setAgentScores(FINAL_TOTALS);
    setTotals(FINAL_TOTALS);
    setStep('winner');
    playSound('evil_laugh');
  }

  const currentMatch = NUMBERS_MATCHES[matchIdx];
  const aKind = allSpecies[currentMatch.aIdx];
  const bKind = allSpecies[currentMatch.bIdx];

  return (
    <div className="slide tournament-slide">
      <div className="tournament-left">
        <TournamentCanvas
          ref={canvasRef}
          initialKinds={allSpecies}
          flowerMode
          highlightKind={step === 'bet' ? hoveredKind : null}
        />
      </div>

      <div className="tournament-right">
        {step === 'bet' && (
          <>
            <div className="predict-copy">
              <p>
                现在，蛋糕镇正式启用<b>「硬指标排位赛」</b>：两两比拼，只认<b>账面个数与及格线</b>，不问过程。
              </p>
              <p>
                你猜谁能拿下最高 KPI 总分、戴上全镇标兵大红花？<b>请押宝：</b>
              </p>
            </div>

            <div className="predict-choices">
              {numbersCharacterReveals.map((char) => {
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
              <p className="predict-hint">（鼠标移到按钮上可回顾策略）</p>
            </div>
          </>
        )}

        {step === 'intro' && (
          <div className="tournament-beat" key="intro">
            <p className="tournament-lead">
              好，你押的是 <Name kind={picked} />！
              <br />
              来看看这五位在「只认硬数字」的赛场上，账面分数怎么跳。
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
          <div className="tournament-beat" key={`num-match-${matchIdx}`}>
            <p className="match-card-title">
              第 {matchIdx + 1} / {NUMBERS_MATCHES.length} 场：
              <Name kind={aKind} /> 对阵 <Name kind={bKind} />
            </p>
            <p className="match-card-score">
              本场示例分
              <b style={{ color: numbersCharacterByKind[aKind].color }}>+{currentMatch.scoreA}</b>
              <span> vs </span>
              <b style={{ color: numbersCharacterByKind[bKind].color }}>+{currentMatch.scoreB}</b>
            </p>
            <p className="match-card-note">{currentMatch.note}</p>

            <div className="tournament-cta tournament-cta--row">
              {matchIdx + 1 < NUMBERS_MATCHES.length ? (
                <>
                  <HandButton
                    variant="outline"
                    size="lg"
                    rays
                    onClick={() => runMatch(matchIdx + 1, totals)}
                  >
                    下一场 →
                  </HandButton>
                  <HandButton variant="subtle" size="sm" onClick={showWinner}>
                    直看冠军
                  </HandButton>
                </>
              ) : (
                <HandButton variant="outline" size="lg" wide rays onClick={showWinner}>
                  揭晓标兵冠军！ →
                </HandButton>
              )}
            </div>
          </div>
        )}

        {step === 'winner' && (
          <div className="tournament-beat" key="winner">
            <p className="tournament-lead">
              {WINNERS.length > 1 ? '并列最高分' : '最高分'}是{' '}
              {WINNERS.map((kind) => numbersCharacterByKind[kind].name).join('、')}（{TOP_SCORE} 分）。
            </p>
            <p className="match-card-note">
              {WINNERS.includes(picked) ? '你选中了本场最高分的角色。' : <>你刚才选的是 <Name kind={picked} />。</>}
              {' '}实干派共 {FINAL_TOTALS[0]} 分，小玻璃共 {FINAL_TOTALS[1]} 分。
            </p>
            <p className="match-card-note">
              接下来更关键：如果全镇 25 人都按类似指标<b>淘汰垫底、模仿标兵</b>，几代之后镇子会变成什么样？
            </p>
            <div className="tournament-cta">
              <HandButton variant="outline" size="lg" wide rays onClick={() => onPredict(picked)}>
                放进 25 人圆圈演化！ →
              </HandButton>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
