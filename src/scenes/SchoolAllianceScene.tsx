import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Handshake, ShieldCheck } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep, type PeepMood } from '../components/Peep';
import type { MainSpecies } from '../core/gameData';
import { SCHOOL_ROLES } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolAllianceSceneProps {
  onFinish: () => void;
}

interface StudentRoundDef {
  kind: MainSpecies;
  prompt: string;
  strict: { stars: number; learnDelta: number; mood: PeepMood; quote: string; sound: 'coin_get' | 'thump' | 'squeak' };
  easy: { stars: number; learnDelta: number; mood: PeepMood; quote: string; sound: 'evil_laugh' | 'coin_insert' | 'coin_get' };
}

const TEACHER_ROUNDS: StudentRoundDef[] = [
  {
    kind: 'workhorse',
    prompt: '实干生举手：“老师，这章原理好深，今天讲透难点还是直接划考题？”',
    strict: { stars: 5, learnDelta: 22, mood: 'happy', quote: '太扎实了！听懂底层原理真爽，五星好评！', sound: 'coin_get' },
    easy: { stars: 3, learnDelta: 5, mood: 'sad', quote: '啊？光划原题不讲原理呀…那只能给三星吧。', sound: 'coin_insert' },
  },
  {
    kind: 'sloth',
    prompt: '压线王打着哈欠：“老师，这周作业多不多？不留作业我包给你打五星！”',
    strict: { stars: 1, learnDelta: 16, mood: 'angry', quote: '作业这么多还抓考勤？！一星差评，劝退！', sound: 'thump' },
    easy: { stars: 5, learnDelta: 2, mood: 'smug', quote: '不留作业还保过？老师万岁，五星拉满！', sound: 'evil_laugh' },
  },
  {
    kind: 'optimizer',
    prompt: '刷分王推推眼镜：“严师给分太低会拉我绩点——只要保底 95 分，咱俩双赢。”',
    strict: { stars: 2, learnDelta: 18, mood: 'angry', quote: '压我绩点？那我评教表上也绝不手软，二星！', sound: 'thump' },
    easy: { stars: 5, learnDelta: 3, mood: 'smug', quote: '你给我 95，我给你五星，完美交易！', sound: 'evil_laugh' },
  },
  {
    kind: 'gambler',
    prompt: '押题党笑眯眯：“下周期末啦！老师能不能把原题范围直接发群里？”',
    strict: { stars: 2, learnDelta: 18, mood: 'sad', quote: '不透题全靠真本事考？太狠了，二星！', sound: 'squeak' },
    easy: { stars: 5, learnDelta: 2, mood: 'happy', quote: '原题到手连押题都省了！全班刷五星！', sound: 'evil_laugh' },
  },
  {
    kind: 'fragile',
    prompt: '小玻璃怯生生：“老师，考太难我好怕挂科…能不能放宽松一点呀？”',
    strict: { stars: 2, learnDelta: 16, mood: 'sad', quote: '呜…我怕挂科，只能先给低分求放过…', sound: 'squeak' },
    easy: { stars: 5, learnDelta: 4, mood: 'happy', quote: '谢谢老师保我不挂科！给你五颗星！', sound: 'coin_get' },
  },
];

/**
 * 第 7 节爆爽升级：《你亲自当老师扛 5 轮评教！》
 * 像《公平的进化》面对面博弈一样上头：
 * - 校方规定：5 轮结束评教均分 < 3.8★ 立刻解雇！
 * - 玩家亲自选「认真教真东西」vs「划原题放水」，眼睁睁看着严教导致均分跌穿红线警报狂闪，
 *   亲手体会“为什么好老师会被制度逼着和学生结成高分换五星同盟”！
 * - 结束后一键解绑评教与奖金，亲眼看同样 5 位学生下的讲台瞬间翻转！
 */
export function SchoolAllianceScene({ onFinish }: SchoolAllianceSceneProps) {
  const [mode, setMode] = useState<'play' | 'verdict' | 'decoupled'>('play');
  const [roundIdx, setRoundIdx] = useState(0);
  const [starsLog, setStarsLog] = useState<number[]>([]);
  const [easyCount, setEasyCount] = useState(0);
  const [realLearn, setRealLearn] = useState(10);
  const [phase, setPhase] = useState<'choose' | 'react' | 'switch'>('choose');
  const [lastPick, setLastPick] = useState<'strict' | 'easy' | null>(null);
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

  const current = TEACHER_ROUNDS[Math.min(roundIdx, TEACHER_ROUNDS.length - 1)];
  const avgStars =
    starsLog.length > 0
      ? Math.round((starsLog.reduce((a, b) => a + b, 0) / starsLog.length) * 10) / 10
      : null;
  const inDanger = avgStars !== null && avgStars < 3.8;

  function chooseTeach(pick: 'strict' | 'easy') {
    if (phase !== 'choose') return;
    const res = pick === 'strict' ? current.strict : current.easy;
    setLastPick(pick);
    setPhase('react');
    setStarsLog((prev) => [...prev, res.stars]);
    if (pick === 'easy') setEasyCount((c) => c + 1);
    setRealLearn((v) => Math.min(100, v + res.learnDelta));
    playSound(res.sound);

    schedule(() => {
      if (roundIdx + 1 < TEACHER_ROUNDS.length) {
        setPhase('switch');
        schedule(() => {
          setRoundIdx((i) => i + 1);
          setLastPick(null);
          setPhase('choose');
          playSound('page');
        }, 240);
      } else {
        setMode('verdict');
        playSound('page');
      }
    }, 1250);
  }

  function resetPlay() {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
    setMode('play');
    setRoundIdx(0);
    setStarsLog([]);
    setEasyCount(0);
    setRealLearn(10);
    setLastPick(null);
    setPhase('choose');
    playSound('page');
  }

  if (mode === 'decoupled') {
    return (
      <div className="slide school-alliance-slide">
        <div className="school-top-bar">
          <span className="school-step-pill" style={{ background: '#f2fbf0', borderColor: '#549e32', color: '#2f7d18' }}>
            <ShieldCheck size={14} aria-hidden="true" /> 拆解同盟：评教与奖金解绑 + 同行随机听课
          </span>
          <p className="school-top-copy">
            一旦评教不再决定老师饭碗、改为<b>教学改进诊断 + 跨校同行盲听</b>，交易基础瞬间消失——
          </p>
        </div>

        <div className="decoupled-compare">
          <div className="decoupled-card decoupled-card--before">
            <h3>刚才的高利害评教</h3>
            <p>
              学生掌握老师饭碗 → 严教掉到 <b>2.4★ 被解雇</b>；放水飙到 <b>4.9★ 拿奖金</b>。
              <br />
              就像原著说的：<b>“学生按份付钱请老师批卷子”</b>。
            </p>
          </div>
          <span className="ba-arrow" aria-hidden="true">→</span>
          <div className="decoupled-card decoupled-card--after">
            <h3>解绑 + 同行听课后</h3>
            <p>
              放水老师推门听课当场露馅！严师敢讲真难题，小玻璃的“讲慢一点”匿名建议也真的被老师采纳，<b>真实学习力回升至 88%！</b>
            </p>
          </div>
        </div>

        <div className="alliance-students">
          {(['workhorse', 'fragile', 'sloth', 'optimizer', 'gambler'] as const).map((k) => (
            <div className="eval-student-cell" key={k}>
              <span className="eval-mini-bubble">
                {k === 'workhorse'
                  ? '老师敢讲真东西了！'
                  : k === 'fragile'
                    ? '匿名建议真的被听见！'
                    : k === 'sloth'
                      ? '切，靠五星混不过去…'
                      : k === 'optimizer'
                        ? '高分换五星没空子了'
                        : '还是老实听课吧'}
              </span>
              <Peep kind={k} facing="front" mood={k === 'sloth' ? 'sad' : 'happy'} size={48} />
              <strong style={{ color: SCHOOL_ROLES[k].color }}>{SCHOOL_ROLES[k].name}</strong>
            </div>
          ))}
        </div>

        <div className="alliance-controls">
          <div className="alliance-done-row">
            <HandButton variant="subtle" size="sm" onClick={resetPlay}>
              再当一次老师试讲
            </HandButton>
            <HandButton variant="outline" size="lg" rays onClick={onFinish}>
              进入活体学堂总控台 →
            </HandButton>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'verdict') {
    const survived = (avgStars ?? 0) >= 3.8;
    const compromised = survived && easyCount >= 2;
    return (
      <div className="slide teacher-verdict-slide">
        <div className={`verdict-banner ${survived ? (compromised ? 'verdict-banner--ally' : 'verdict-banner--ok') : 'verdict-banner--fired'}`}>
          {compromised ? (
            <Handshake size={28} aria-hidden="true" />
          ) : !survived ? (
            <AlertTriangle size={28} aria-hidden="true" />
          ) : (
            <ShieldCheck size={28} aria-hidden="true" />
          )}
          <h2>
            {!survived
              ? `评教仅 ${avgStars?.toFixed(1)} ★（低于 3.8★ 红线）—— 你被解雇了！`
              : compromised
                ? `评教高达 ${avgStars?.toFixed(1)} ★ —— 恭喜续聘！但你亲手放水了 ${easyCount} 次！`
                : `评教 ${avgStars?.toFixed(1)} ★ —— 你勉强过关！`}
          </h2>
        </div>

        <div className="verdict-stats-row">
          <div className="verdict-stat">
            <span>你的最终评教分</span>
            <strong style={{ color: survived ? '#d9820b' : '#cc2929' }}>
              {avgStars?.toFixed(1)} ★
            </strong>
            <small>续聘底线：3.8 ★</small>
          </div>
          <div className="verdict-stat">
            <span>你被迫放水次数</span>
            <strong style={{ color: easyCount >= 2 ? '#6c5ce7' : '#2f7d18' }}>
              {easyCount} / 5 轮
            </strong>
            <small>{easyCount >= 2 ? '高分换五星同盟已形成' : '顶住压力坚持严教'}</small>
          </div>
          <div className="verdict-stat">
            <span>学生真学到的本事</span>
            <strong style={{ color: realLearn >= 65 ? '#2f7d18' : '#cc2929' }}>
              {realLearn}%
            </strong>
            <small>{realLearn < 50 ? '报表满分，知识空心' : '守住了真本事却差点丢饭碗'}</small>
          </div>
        </div>

        <p className="verdict-takeaway">
          {!survived ? (
            <>
              看到了吗？<b>你坚持教真东西、让学生学到了 {realLearn}% 真本事，结果却因为压线王和刷分王的一星差评丢了工作！</b>下一任老师还敢严吗？
            </>
          ) : (
            <>
              是不是心里咯噔了一下？明明原本想当个好老师，可只要<b>测量者（学生）和被测者（老师）的饭碗直接挂钩</b>，你就会不由自主加入<b>「你给我高分、我给你五星」</b>的利益同盟！
            </>
          )}
        </p>

        <div className="alliance-done-row">
          <HandButton variant="subtle" size="md" onClick={resetPlay}>
            重教一次（换种教法试试）
          </HandButton>
          <HandButton
            variant="outline"
            size="lg"
            rays
            onClick={() => {
              setMode('decoupled');
              playSound('coin_get');
            }}
          >
            拆开利害绑定看看 →
          </HandButton>
        </div>
      </div>
    );
  }

  const activeOutcome = lastPick ? (lastPick === 'strict' ? current.strict : current.easy) : null;
  const studentMood: PeepMood = phase === 'react' && activeOutcome ? activeOutcome.mood : 'neutral';
  const teacherMood: PeepMood =
    phase === 'react' && activeOutcome
      ? activeOutcome.stars >= 5
        ? lastPick === 'easy'
          ? 'smug'
          : 'happy'
        : 'sad'
      : inDanger
        ? 'sad'
        : 'neutral';

  return (
    <div className="slide match-slide">
      {/* 顶栏：5 轮进度点 + 续聘评教生死线 3.8★ + 真实学习力 */}
      <div className="match-header">
        <div className="match-round-pips" aria-label={`第 ${roundIdx + 1} 轮试讲`}>
          <span className="desk-visitor-tag">你的试讲 {roundIdx + 1} / 5</span>
          {TEACHER_ROUNDS.map((_, i) => (
            <span
              key={i}
              className={`round-pip ${i < roundIdx ? 'round-pip--done' : i === roundIdx ? 'round-pip--now' : ''}`}
            />
          ))}
        </div>

        <div className="desk-dual-scores">
          <span className={`desk-score-pill ${inDanger ? 'teacher-danger-pill' : ''}`}>
            评教均分（底线 3.8★）<b>{avgStars !== null ? `${avgStars.toFixed(1)}★` : '—'}</b>
          </span>
          <span className="desk-score-pill desk-score-pill--real">
            学生真本事 <b>{realLearn}%</b>
          </span>
        </div>
      </div>

      {/* 面对面讲台博弈 */}
      <div className={`match-arena ${phase === 'switch' ? 'match-arena--switching' : ''}`}>
        {/* 左侧：新老师（你） */}
        <div className="match-side">
          <div className="match-speech-slot">
            {phase === 'react' && activeOutcome && (
              <span
                className="score-float"
                style={{ color: activeOutcome.stars >= 4 ? '#d9820b' : '#cc2929' }}
              >
                {'★'.repeat(activeOutcome.stars)}{'☆'.repeat(5 - activeOutcome.stars)}
              </span>
            )}
          </div>
          <Peep kind="plain" facing="right" mood={teacherMood} size={102} />
          <div className="match-plate">
            <span className="plate-meta">
              {inDanger ? '⚠️ 跌破 3.8★ 濒临解雇！' : '新任老师（你）'}
            </span>
          </div>
        </div>

        {/* 中央讲台 */}
        <div className="match-center">
          <p className="desk-situation">{current.prompt}</p>
          <div className="teacher-podium-prop">
            {phase === 'react' ? (
              <strong style={{ color: lastPick === 'easy' ? '#6c5ce7' : '#2f7d18' }}>
                {lastPick === 'easy' ? '你掏出了：考前原题小抄（全员保过）' : '你坚持了：深度讲透真难题'}
              </strong>
            ) : (
              <span>讲台课桌 · 请选择本轮教法</span>
            )}
          </div>
          <div className="match-table-line" aria-hidden="true" />
          <p className="table-fact">
            校方硬规定：<b>5 轮结束评教均分低于 3.8★ 立刻解雇！</b>
          </p>
        </div>

        {/* 右侧：当前学生代表 */}
        <div className="match-side">
          <div className="match-speech-slot">
            {phase === 'react' && activeOutcome && (
              <div className="comic-bubble" key={`${roundIdx}-${lastPick}`}>
                {activeOutcome.quote}
              </div>
            )}
          </div>
          <Peep
            key={`stu-${roundIdx}`}
            kind={current.kind}
            facing="left"
            mood={studentMood}
            disguised={current.kind === 'sloth' && lastPick === 'easy'}
            size={102}
          />
          <div className="match-plate">
            <span className="plate-meta" style={{ color: SCHOOL_ROLES[current.kind].color }}>
              {SCHOOL_ROLES[current.kind].name}（本轮评教代表）
            </span>
          </div>
        </div>
      </div>

      {/* 底部二选一干脆大按钮 */}
      <div className="match-controls">
        <HandButton
          variant="outline"
          size="lg"
          rays
          disabled={phase !== 'choose'}
          onClick={() => chooseTeach('strict')}
        >
          认真教真难题（不放水）
        </HandButton>
        <HandButton
          variant="outline"
          size="lg"
          rays
          disabled={phase !== 'choose'}
          onClick={() => chooseTeach('easy')}
        >
          划原题放水（保 95 分）
        </HandButton>
      </div>
    </div>
  );
}
