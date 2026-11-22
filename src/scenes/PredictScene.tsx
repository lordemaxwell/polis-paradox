import { useEffect, useId, useRef, useState } from 'react';
import { HandButton } from '../components/HandButton';
import { HatIcon } from '../components/Peep';
import { TournamentCanvas, type TournamentCanvasHandle } from '../components/TournamentCanvas';
import { allSpecies, characterByKind, characterReveals, type MainSpecies } from '../core/gameData';
import { playSound } from '../core/sound';

interface PredictSceneProps {
  onPredict: (pick: MainSpecies) => void;
}

interface PairMatch {
  aIdx: number;
  bIdx: number;
  scoreA: number;
  scoreB: number;
  note: string;
}

// 5 人两两循环赛（共 10 场，按「人人平分」规则结算，与原版 3_Slides_Tournament.js 完全一致的节奏）
const MATCHES: PairMatch[] = [
  { aIdx: 0, bIdx: 1, scoreA: 5, scoreB: 8, note: '烤饼狂魔辛苦烤出大半蛋糕却被平分，小玻璃倒是难得吃饱了。' },
  { aIdx: 0, bIdx: 2, scoreA: 2, scoreB: 9, note: '烤饼狂魔一怒之下关了烤箱，摆烂侠照样白吃了好几块！' },
  { aIdx: 0, bIdx: 3, scoreA: 5, scoreB: 6, note: '规则精没钻到太大空子，烤饼狂魔却依旧觉得自己吃亏。' },
  { aIdx: 0, bIdx: 4, scoreA: 5, scoreB: 6, note: '碰运气随和地平分完事，烤饼狂魔越烤越憋屈。' },
  { aIdx: 1, bIdx: 2, scoreA: 3, scoreB: 7, note: '一个烤不动、一个不想烤，桌上没剩几块，摆烂侠照样净赚。' },
  { aIdx: 1, bIdx: 3, scoreA: 5, scoreB: 6, note: '规则精精准踩着最低产出线分走一半，小玻璃勉强垫了肚子。' },
  { aIdx: 1, bIdx: 4, scoreA: 6, scoreB: 6, note: '难得一团和气，两人平平安安把蛋糕分完了。' },
  { aIdx: 2, bIdx: 3, scoreA: 8, scoreB: 5, note: '两个聪明人凑一块儿，结果比谁更偷懒——摆烂侠技高一筹！' },
  { aIdx: 2, bIdx: 4, scoreA: 9, scoreB: 4, note: '碰运气认赌服输照样平分，摆烂侠躺着笑得合不拢嘴。' },
  { aIdx: 3, bIdx: 4, scoreA: 7, scoreB: 5, note: '规则精把每块蛋糕算得明明白白，稳稳小胜一筹。' },
];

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
    nextTotals[m.aIdx] = (nextTotals[m.aIdx] ?? 0) + m.scoreA;
    nextTotals[m.bIdx] = (nextTotals[m.bIdx] ?? 0) + m.scoreB;

    setMatchIdx(idx);
    setTotals(nextTotals);
    setStep('match');

    canvasRef.current?.setHighlightPair([m.aIdx, m.bIdx]);
    canvasRef.current?.setAgentScores(nextTotals);
    playSound('coin_insert');
  }

  function showWinner() {
    canvasRef.current?.setHighlightPair(null);
    setStep('winner');
    playSound('coin_get');
  }

  const currentMatch = MATCHES[matchIdx];
  const aKind = allSpecies[currentMatch.aIdx];
  const bKind = allSpecies[currentMatch.bIdx];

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
                      playSound('coin_insert');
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
              让我们一场一场看看，这五种人两两坐到一桌分蛋糕，会发生什么。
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
              本场得分：
              <b style={{ color: characterByKind[aKind].color }}>+{currentMatch.scoreA}</b>
              <span> vs </span>
              <b style={{ color: characterByKind[bKind].color }}>+{currentMatch.scoreB}</b>
            </p>
            <p className="match-card-note">{currentMatch.note}</p>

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
              冠军是…… <Name kind="sloth" />（33 分）！
            </p>
            <p className="match-card-note">
              {picked === 'sloth' ? (
                <>被你猜中了！在「人人平分」下，不干活也能拿一半，别人越拼命他赚得越轻松。</>
              ) : (
                <>
                  没想到吧？你选的 <Name kind={picked} /> 没能赢过 <Name kind="sloth" /> ——
                  而干活最多的 <Name kind="workhorse" /> 反而排了倒数第一（17 分）。
                </>
              )}
            </p>
            <p className="match-card-note">
              不过，如果这只是单次比赛，那还不算完。如果让获胜的做法被更多人模仿、吃亏的人慢慢退出……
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
