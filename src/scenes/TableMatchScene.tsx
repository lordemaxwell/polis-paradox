import { useEffect, useRef, useState } from 'react';
import { CakeSliceIcon } from '../components/CakePiece';
import { HandButton } from '../components/HandButton';
import { Peep, type PeepMood } from '../components/Peep';
import {
  getMatchAllocation,
  getOpponentSetup,
  resolveMatchRound,
  type MatchChoice,
  type RoundOutcome,
} from '../core/gameData';
import { playSound } from '../core/sound';

interface TableMatchSceneProps {
  mode: 'warmup' | 'gauntlet';
  onFinish: (score: number) => void;
}

const ROUNDS_PER_OPPONENT = 3;
const TOTAL_OPPONENTS = 5;

export function TableMatchScene({ mode, onFinish }: TableMatchSceneProps) {
  const [oppIdx, setOppIdx] = useState(0);
  const [roundIdx, setRoundIdx] = useState(0);
  const [strikeCount, setStrikeCount] = useState(0);
  const [slothFaking, setSlothFaking] = useState(false);
  const [score, setScore] = useState(0);
  const [matchPlayerCakes, setMatchPlayerCakes] = useState(0);
  const [matchOppCakes, setMatchOppCakes] = useState(0);
  const [turnSeq, setTurnSeq] = useState(0);
  const [phase, setPhase] = useState<'choose' | 'flying' | 'settling' | 'switching'>('choose');
  const [outcome, setOutcome] = useState<RoundOutcome | null>(null);
  const [bubbleLine, setBubbleLine] = useState<string | null>(null);
  const [oppMoodHold, setOppMoodHold] = useState<PeepMood>('neutral');
  const [warmupDone, setWarmupDone] = useState(false);

  const timersRef = useRef<number[]>([]);
  const isWarmup = mode === 'warmup';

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

  const setup = isWarmup
    ? {
        opponentIndex: 0,
        roundInMatch: 0,
        kind: 'plain' as const,
        playerBaked: 2,
        oppBaked: 2,
        oppNeed: 2,
        oppMeritBonus: undefined,
        disguised: false,
        isCupcake: false,
      }
    : getOpponentSetup(oppIdx, roundIdx, strikeCount, slothFaking);

  const tableCakes = setup.playerBaked + setup.oppBaked;

  function handleChoose(choice: MatchChoice) {
    if (phase !== 'choose') return;
    playSound('whoosh');

    if (isWarmup) {
      const res: RoundOutcome = {
        ...getMatchAllocation(setup, 'equal'),
        oppMood: 'happy',
        oppDisguised: false,
        reactionLine: '每人两块，完美！',
        sound: 'coin_get',
        scoreDelta: 4,
        nextStrikeCount: 0,
        nextSlothFaking: false,
      };
      setOutcome(res);
      setPhase('flying');
      schedule(() => {
        setPhase('settling');
        setBubbleLine(res.reactionLine);
        setOppMoodHold(res.oppMood);
        setWarmupDone(true);
        playSound(res.sound);
      }, 360);
      return;
    }

    const activeSetup = getOpponentSetup(oppIdx, roundIdx, strikeCount, slothFaking);
    const res = resolveMatchRound(activeSetup, choice, strikeCount);
    const nextScore = score + res.scoreDelta;

    setTurnSeq((n) => n + 1);
    setOutcome(res);
    setScore(nextScore);
    setPhase('flying');

    schedule(() => {
      setPhase('settling');
      setMatchPlayerCakes((n) => n + res.playerGot);
      setMatchOppCakes((n) => n + res.oppGot);
      setBubbleLine(res.reactionLine);
      setOppMoodHold(res.oppMood);
      playSound(res.sound);

      const nextRound = roundIdx + 1;
      if (nextRound < ROUNDS_PER_OPPONENT) {
        // 停顿一瞬看清分饼结果，随后直接准备好下一轮（气泡保留到你下次出牌）
        schedule(() => {
          setRoundIdx(nextRound);
          setStrikeCount(res.nextStrikeCount);
          setSlothFaking(res.nextSlothFaking);
          setPhase('choose');
        }, 780);
      } else if (oppIdx + 1 < TOTAL_OPPONENTS) {
        // 第 3 轮结束后留足阅读时间，自动换下一位对手入座，零繁琐跳转按钮
        schedule(() => {
          setPhase('switching');
          schedule(() => {
            setOppIdx((idx) => idx + 1);
            setRoundIdx(0);
            setStrikeCount(0);
            setSlothFaking(false);
            setMatchPlayerCakes(0);
            setMatchOppCakes(0);
            setOutcome(null);
            setBubbleLine(null);
            setOppMoodHold('neutral');
            setPhase('choose');
            playSound('page');
          }, 260);
        }, 1450);
      } else {
        schedule(() => {
          onFinish(nextScore);
        }, 1500);
      }
    }, 360);
  }

  const showLanded = phase === 'settling';
  const oppMood: PeepMood = showLanded && outcome ? outcome.oppMood : oppMoodHold;
  const oppDisguised = showLanded && outcome ? outcome.oppDisguised : setup.disguised;
  const playerMood: PeepMood =
    showLanded && outcome ? (outcome.playerGot >= 2 ? 'happy' : outcome.playerGot === 0 ? 'sad' : 'neutral') : 'neutral';

  return (
    <div className="slide match-slide">
      {/* 极简顶栏：绝不提前剧透一共有几位角色 */}
      <div className="match-header">
        {isWarmup ? (
          <p className="match-prompt">
            你烤了 <b>2</b> 块，对面也烤了 <b>2</b> 块。怎么分？
          </p>
        ) : (
          <>
            <div className="match-round-pips" aria-label={`当前第 ${roundIdx + 1} 轮`}>
              {Array.from({ length: ROUNDS_PER_OPPONENT }, (_, i) => (
                <span
                  key={i}
                  className={`round-pip ${i < roundIdx ? 'round-pip--done' : i === roundIdx ? 'round-pip--now' : ''}`}
                />
              ))}
            </div>
            <span className="match-score">
              分到的蛋糕：你 <b>{matchPlayerCakes}</b> : <b>{matchOppCakes}</b> TA
            </span>
          </>
        )}
      </div>

      {/* 核心面对面分饼舞台 */}
      <div className={`match-arena ${phase === 'switching' ? 'match-arena--switching' : ''}`}>
        {/* 左侧：你 */}
        <div className="match-side">
          <div className="match-speech-slot">
            {showLanded && outcome && <span className="score-float">+{outcome.playerGot} 块</span>}
          </div>
          <Peep kind="plain" facing="right" mood={playerMood} size={102} />
          <div className="match-plate">
            {showLanded && outcome ? (
              <div className="plate-cakes plate-cakes--land">
                {Array.from({ length: outcome.playerGot }, (_, i) => (
                  <CakeSliceIcon key={i} size={30} />
                ))}
                {outcome.playerGot === 0 && <span className="plate-empty">空盘</span>}
              </div>
            ) : (
              <span className="plate-meta">你烤了 {setup.playerBaked} 块</span>
            )}
          </div>
        </div>

        {/* 正中央：实体蛋糕餐桌 */}
        <div className="match-center">
          <div className={`center-tray ${phase === 'flying' ? 'center-tray--fly' : ''}`}>
            {!showLanded ? (
              <div className="tray-cakes">
                {Array.from({ length: tableCakes }, (_, i) => (
                  <CakeSliceIcon key={i} size={38} />
                ))}
                {tableCakes === 0 && <span className="plate-empty">桌上空空如也</span>}
              </div>
            ) : (
              <div className="tray-settled">已分完</div>
            )}
          </div>
          <div className="match-table-line" aria-hidden="true" />
          <p className="table-fact">
            {setup.isCupcake
              ? '桌上只有 1 块切不开的小蛋糕'
              : `桌上共 ${tableCakes} 块（你烤 ${setup.playerBaked}，TA 烤 ${setup.oppBaked}）`}
          </p>
          {!setup.isCupcake && !isWarmup && (
            <p className="plate-meta">
              {setup.oppMeritBonus
                ? `考核每烤 1 块记 1 分，TA 另有 ${setup.oppMeritBonus} 分加分。`
                : '按需要分时，先给 TA 够吃的份额，余下给你。'}
            </p>
          )}
        </div>

        {/* 右侧：对手（不剧透身份，气泡保留到下次操作） */}
        <div className="match-side">
          <div className="match-speech-slot">
            {bubbleLine && (
              <div className="comic-bubble" key={`${oppIdx}-${turnSeq}`}>
                {bubbleLine}
              </div>
            )}
          </div>
          <Peep
            key={`opp-${oppIdx}`}
            kind={setup.kind}
            facing="left"
            mood={oppMood}
            disguised={oppDisguised}
            size={102}
          />
          <div className="match-plate">
            <div className="plate-cakes" aria-label={`TA 吃饱需要 ${setup.oppNeed} 块`}>
              {showLanded && outcome ? (
                Array.from({ length: Math.max(setup.oppNeed, outcome.oppGot) }, (_, i) => (
                  <CakeSliceIcon key={i} size={30} ghost={i >= outcome.oppGot} />
                ))
              ) : (
                Array.from({ length: setup.oppNeed }, (_, i) => <CakeSliceIcon key={i} size={28} ghost />)
              )}
            </div>
            <span className="plate-meta">
              {showLanded && outcome
                ? `分到 ${outcome.oppGot} 块（需 ${setup.oppNeed} 块）`
                : `饭量：${setup.oppNeed} 块`}
            </span>
          </div>
        </div>
      </div>

      {/* 底部极简二选一按钮（像《信任的进化》一样利落直觉，自动进下一轮！） */}
      <div className="match-controls">
        {isWarmup ? (
          warmupDone ? (
            <HandButton variant="outline" size="lg" rays onClick={() => onFinish(4)}>
              很简单，对吧？ →
            </HandButton>
          ) : (
            <HandButton
              variant="outline"
              size="lg"
              rays
              disabled={phase !== 'choose'}
              onClick={() => handleChoose('equal')}
            >
              一人一半（2 : 2）
            </HandButton>
          )
        ) : setup.isCupcake ? (
          <>
            <HandButton
              variant="outline"
              size="lg"
              rays
              disabled={phase !== 'choose'}
              onClick={() => handleChoose('lottery')}
            >
              抽签（各 50%）
            </HandButton>
            <HandButton
              variant="outline"
              size="lg"
              rays
              disabled={phase !== 'choose'}
              onClick={() => handleChoose('gift')}
            >
              让给 TA
            </HandButton>
          </>
        ) : (
          <>
            <HandButton
              variant="outline"
              size="lg"
              rays
              disabled={phase !== 'choose'}
              onClick={() => handleChoose('merit')}
            >
              {setup.oppMeritBonus ? '按考核分' : '按功劳分'}
            </HandButton>
            <HandButton
              variant="outline"
              size="lg"
              rays
              disabled={phase !== 'choose'}
              onClick={() => handleChoose('need')}
            >
              按需要分
            </HandButton>
          </>
        )}
      </div>
    </div>
  );
}
