import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Scale, ShieldCheck } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep, type PeepMood } from '../components/Peep';
import { PRINCIPAL_ROUNDS, type PrincipalChoiceOutcome } from '../core/efficiencyData';
import { playSound } from '../core/sound';

interface EffPrincipalSceneProps {
  onFinish: () => void;
}

const SURVIVAL_LINE = 60;

/**
 * 阶段二 B：《你当一回清溪镇民办校长》（4 轮真实经营抉择）
 * 不搞卡通说教，而是让玩家坐到真实竞争者的椅子上：
 * - 掐尖收高分生 vs 收下蓝帽小玻多配辅导
 * - 禁称重点班后换壳叫「火箭班」藏小字 vs 如实公开
 * - 买焦虑测评广告 vs 打磨慢热真课程
 * - 跟着隔壁搭便车拒交公共质检费 vs 主动分摊公共底线
 * 4 轮结算自然带出“市场本身依赖公共规则与信任（香蕉之外）”的核心洞见。
 */
export function EffPrincipalScene({ onFinish }: EffPrincipalSceneProps) {
  const [mode, setMode] = useState<'play' | 'verdict'>('play');
  const [roundIdx, setRoundIdx] = useState(0);
  const [paperEff, setPaperEff] = useState(50);
  const [trust, setTrust] = useState(76);
  const [ruthlessCount, setRuthlessCount] = useState(0);
  const [phase, setPhase] = useState<'choose' | 'react' | 'switch'>('choose');
  const [lastChoice, setLastChoice] = useState<'principled' | 'ruthless' | null>(null);
  const timersRef = useRef<number[]>([]);

  function schedule(fn: () => void, ms: number) {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  }

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) window.clearTimeout(id);
    };
  }, []);

  const current = PRINCIPAL_ROUNDS[Math.min(roundIdx, PRINCIPAL_ROUNDS.length - 1)];
  const activeOutcome: PrincipalChoiceOutcome | null =
    lastChoice === 'principled'
      ? current.principled
      : lastChoice === 'ruthless'
        ? current.ruthless
        : null;

  function chooseOption(pick: 'principled' | 'ruthless') {
    if (phase !== 'choose') return;
    const res = pick === 'principled' ? current.principled : current.ruthless;
    setLastChoice(pick);
    setPhase('react');
    setPaperEff((v) => Math.max(10, Math.min(100, v + res.paperDelta)));
    setTrust((v) => Math.max(8, Math.min(100, v + res.trustDelta)));
    if (pick === 'ruthless') setRuthlessCount((c) => c + 1);
    playSound(res.sound);

    schedule(() => {
      if (roundIdx + 1 < PRINCIPAL_ROUNDS.length) {
        setPhase('switch');
        schedule(() => {
          setRoundIdx((i) => i + 1);
          setLastChoice(null);
          setPhase('choose');
          playSound('page');
        }, 240);
      } else {
        setMode('verdict');
        playSound('resolve');
      }
    }, 1550);
  }

  function resetPlay() {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    setMode('play');
    setRoundIdx(0);
    setPaperEff(50);
    setTrust(76);
    setRuthlessCount(0);
    setLastChoice(null);
    setPhase('choose');
    playSound('page');
  }

  if (mode === 'verdict') {
    const survived = paperEff >= SURVIVAL_LINE;
    const hollowWin = survived && ruthlessCount >= 3;
    const bannerClass = !survived
      ? 'verdict-banner--fired'
      : hollowWin
        ? 'verdict-banner--ally'
        : 'verdict-banner--ok';

    return (
      <div className="slide eff-verdict-slide">
        <div className={`verdict-banner ${bannerClass}`}>
          {!survived ? (
            <AlertTriangle size={26} aria-hidden="true" />
          ) : hollowWin ? (
            <Scale size={26} aria-hidden="true" />
          ) : (
            <ShieldCheck size={26} aria-hidden="true" />
          )}
          <h2>
            {!survived
              ? `账面效率仅 ${paperEff} 分（低于 ${SURVIVAL_LINE} 生存线）—— 你守住了良心，学校却亏本关门了`
              : hollowWin
                ? `账面效率飙到 ${paperEff} 分 —— 你赢下了市场竞争，但清溪镇的教育信任被掏空了`
                : `账面效率 ${paperEff} 分 —— 你勉强撑过一学年，却也被竞争逼着妥协了 ${ruthlessCount} 次`}
          </h2>
        </div>

        <div className="verdict-stats-row">
          <div className="verdict-stat">
            <span>学校账面效率（Output ÷ Input）</span>
            <strong style={{ color: survived ? '#1F8A70' : '#CC2929' }}>{paperEff} 分</strong>
            <small>无规则市场生存底线：{SURVIVAL_LINE} 分</small>
          </div>
          <div className="verdict-stat">
            <span>你走过的竞争捷径</span>
            <strong style={{ color: ruthlessCount >= 2 ? '#6C5CE7' : '#2f7d18' }}>
              {ruthlessCount} / 4 轮
            </strong>
            <small>{ruthlessCount === 0 ? '步步守底线，却输掉成本战' : '掐尖 · 火箭班 · 焦虑 · 搭便车'}</small>
          </div>
          <div className="verdict-stat">
            <span>社区信任与育人温度</span>
            <strong style={{ color: trust >= 60 ? '#1F8A70' : '#CC2929' }}>{trust}%</strong>
            <small>{trust < 45 ? '留守公立校萎缩，家长不再信承诺' : '守住了良心，却难敌无底线对手'}</small>
          </div>
        </div>

        <div className="eff-banana-callout">
          <strong>为什么没有公共规则，市场自己也撑不住？</strong>
          <p>
            问题往往不是人变坏了，而是在缺乏底线的竞争里，<b>压低公共投入、把弱者挤出门外、换名「火箭班」藏起小字</b>才是最容易活下来的做法。就像 Deborah Stone 在书里说的：如果没有政府维护规则、学籍公信力与代际积累的信任，人们连比<b>「当面挑一根香蕉」</b>更复杂的交易都不敢做——何况是把孩子十年的成长托付给一所学校。
          </p>
        </div>

        <div className="eff-verdict-actions">
          <HandButton variant="subtle" size="md" onClick={resetPlay}>
            重当一次校长（换种选法试试）
          </HandButton>
          <HandButton variant="outline" size="lg" rays onClick={onFinish}>
            那补贴薄弱校，会拖垮效率吗？ →
          </HandButton>
        </div>
      </div>
    );
  }

  const inDanger = paperEff < SURVIVAL_LINE && roundIdx > 0;
  const principalMood: PeepMood =
    phase === 'react' && lastChoice
      ? lastChoice === 'ruthless'
        ? 'smug'
        : 'sad'
      : inDanger
        ? 'sad'
        : 'neutral';
  const counterMood: PeepMood = phase === 'react' && activeOutcome ? activeOutcome.mood : 'neutral';

  return (
    <div className="slide match-slide eff-principal-slide">
      {/* 顶栏：4 轮进度 + 账面效率生存线 + 社区信任 */}
      <div className="match-header">
        <div className="match-round-pips" aria-label={`第 ${roundIdx + 1} 轮经营抉择`}>
          <span className="desk-visitor-tag">民办校长抉择 {roundIdx + 1} / 4</span>
          {PRINCIPAL_ROUNDS.map((r, i) => (
            <span
              key={r.id}
              className={`round-pip ${i < roundIdx ? 'round-pip--done' : i === roundIdx ? 'round-pip--now' : ''}`}
            />
          ))}
        </div>

        <div className="desk-dual-scores">
          <span className={`desk-score-pill ${inDanger ? 'teacher-danger-pill' : ''}`}>
            账面效率（底线 {SURVIVAL_LINE}）<b>{paperEff}</b>
          </span>
          <span className="desk-score-pill desk-score-pill--real">
            育人温度与信任 <b>{trust}%</b>
          </span>
        </div>
      </div>

      {/* 面对面校长办公桌 */}
      <div className={`match-arena ${phase === 'switch' ? 'match-arena--switching' : ''}`}>
        {/* 左侧：你（民办校长） */}
        <div className="match-side">
          <div className="match-speech-slot">
            {phase === 'react' && activeOutcome && (
              <span
                className="score-float"
                style={{ color: activeOutcome.paperDelta > 0 ? '#1F8A70' : '#CC2929' }}
              >
                账面 {activeOutcome.paperDelta > 0 ? `+${activeOutcome.paperDelta}` : activeOutcome.paperDelta}
              </span>
            )}
          </div>
          <Peep kind="plain" facing="right" mood={principalMood} size={98} />
          <div className="match-plate">
            <span className="plate-meta">
              {inDanger ? '⚠️ 低于生存线，濒临关门' : '民办校长（你）'}
            </span>
          </div>
        </div>

        {/* 中央桌面与当前困境 */}
        <div className="match-center eff-principal-center">
          <span className="eff-round-tag">{current.tag}</span>
          <p className="desk-situation">{current.prompt}</p>
          <div className="eff-formula-feedback">
            {phase === 'react' && activeOutcome ? (
              <strong>{activeOutcome.formulaTag}</strong>
            ) : (
              <span>{current.contextNote}</span>
            )}
          </div>
          <div className="match-table-line" aria-hidden="true" />
        </div>

        {/* 右侧：本轮当事者 */}
        <div className="match-side">
          <div className="match-speech-slot">
            {phase === 'react' && activeOutcome && (
              <div className="comic-bubble" key={`${current.id}-${lastChoice}`}>
                {activeOutcome.quote}
              </div>
            )}
          </div>
          <Peep
            key={`pr-${current.id}`}
            kind={current.speakerKind}
            facing="left"
            mood={counterMood}
            disguised={Boolean(current.disguised)}
            size={98}
          />
          <div className="match-plate">
            <span className="plate-meta">{current.speakerName}</span>
          </div>
        </div>
      </div>

      {/* 底部二选一 */}
      <div className="match-controls eff-principal-controls">
        <HandButton
          variant="outline"
          size="md"
          rays
          disabled={phase !== 'choose'}
          onClick={() => chooseOption('principled')}
        >
          {current.principled.label}
        </HandButton>
        <HandButton
          variant="outline"
          size="md"
          rays
          disabled={phase !== 'choose'}
          onClick={() => chooseOption('ruthless')}
        >
          {current.ruthless.label}
        </HandButton>
      </div>
    </div>
  );
}
