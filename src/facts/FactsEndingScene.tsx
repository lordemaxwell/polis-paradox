import { useEffect, useRef, useState } from 'react';
import finaleFactsUrl from '../assets/ui/finale_facts.svg';
import {
  ConclusionSequence,
  type ConclusionStage,
} from '../components/ConclusionSequence';
import { HandButton } from '../components/HandButton';
import { playSound } from '../core/sound';
import { SAMPLE_ENDING_RESULT } from './factsData';
import { drawTvGraphic } from './factsRenderer';
import type { Act5Result, ContactShot } from './factsTypes';

interface FactsEndingSceneProps {
  result: Act5Result | null;
  onReplayAct5: () => void;
  onOpenSandbox: () => void;
  onRestart: () => void;
  onBackToHub: () => void;
  onStageChange?: (stage: ConclusionStage | 'contact') => void;
}

function PolaroidThumb({ shot }: { shot: ContactShot }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 196;
    const h = 92;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.save();
    ctx.scale(dpr, dpr);
    drawTvGraphic(ctx, 0, 0, w, h, shot.graphic, 1.2, 0.8);
    ctx.restore();
  }, [shot.graphic]);

  return <canvas ref={ref} className="facts-polaroid-thumb" aria-hidden="true" />;
}

function FrameLessonIcon() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path fill="none" stroke="#E04658" strokeWidth="3.5" d="M12 24V12h12M80 24V12H68M12 46v12h12M80 46v12H68" />
        <rect x="24" y="22" width="22" height="22" rx="4" fill="#4B8BE6" />
        <circle cx="58" cy="33" r="11" fill="#F4B936" />
      </g>
    </svg>
  );
}

function ScienceLessonIcon() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <rect x="10" y="16" width="24" height="36" rx="4" fill="#FFE0E4" />
        <text x="22" y="40" textAnchor="middle" fill="#D62839" stroke="none" fontSize="16" fontWeight="900">✕</text>
        <rect x="38" y="16" width="24" height="36" rx="4" fill="#D6F5E5" />
        <text x="50" y="40" textAnchor="middle" fill="#1B8F60" stroke="none" fontSize="16" fontWeight="900">✓</text>
        <rect x="64" y="22" width="20" height="30" rx="4" fill="#FFE863" />
        <text x="74" y="42" textAnchor="middle" fill="#262626" stroke="none" fontSize="14" fontWeight="900">?</text>
      </g>
    </svg>
  );
}

function StampLessonIcon() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <rect x="18" y="42" width="56" height="14" rx="4" fill="#E04658" />
        <rect x="37" y="18" width="18" height="24" rx="6" fill="#8B5A2B" />
        <path d="M12 58h68" strokeWidth="3" />
      </g>
    </svg>
  );
}

export function FactsEndingScene({
  result,
  onReplayAct5,
  onOpenSandbox,
  onRestart,
  onBackToHub,
  onStageChange,
}: FactsEndingSceneProps) {
  const [phase, setPhase] = useState<'contact' | 'conclusion'>('contact');
  const activeResult = result && result.shots.length > 0 ? result : SAMPLE_ENDING_RESULT;

  useEffect(() => {
    if (phase === 'contact') {
      onStageChange?.('contact');
    }
  }, [phase, onStageChange]);

  const maxSpectrum = Math.max(...activeResult.shots.map((s) => s.spectrum));
  const crossedShot = activeResult.shots.find((s) => s.spectrum >= 65);

  const verdictNode = (() => {
    if (activeResult.passed && crossedShot) {
      return (
        <>
          你赢下了公投（<b>{activeResult.finalSupport} / {activeResult.totalVoters} 票</b>），但请看第 <b>{crossedShot.round}</b> 张底片
          （「{crossedShot.strategyName}」）。为了压过商业公关，你也在善意的名义下，亲手跨进了操纵与隐匿的灰区。
        </>
      );
    }
    if (activeResult.passed) {
      return (
        <>
          你以 <b>{activeResult.finalSupport} / {activeResult.totalVoters} 票</b> 赢下公投，且未踏入赤裸灌输——但让你赢的也不是冰冷的原始数据，而是<b>社会规范、重命名与聚焦</b>。
        </>
      );
    }
    if (activeResult.avgSpectrum <= -25) {
      return (
        <>
          你守住了理性启蒙的克制底线，却以 <b>{activeResult.finalSupport} / {activeResult.totalVoters} 票</b> 惜败。在真实城邦里，拒绝塑形信息，往往意味着把大屏拱手让给更擅长塑形的人。
        </>
      );
    }
    return (
      <>
        公投止步于 <b>{activeResult.finalSupport} / {activeResult.totalVoters} 票</b>。即便动用了城邦策略，信息战场也从不是单向广播，而是资源与耐力的拉锯。
      </>
    );
  })();

  if (phase === 'contact') {
    return (
      <div className="slide slide--dark facts-contact-slide">
        <header className="facts-contact-head">
          <div>
            <p className="facts-contact-kicker">DARKROOM CONTACT SHEET · 终局底片显影</p>
            <h1>刚才为了做成一件“好事”，你拍下了这四张底片</h1>
          </div>
          <span className="facts-contact-badge">
            公投结果：{activeResult.finalSupport} / {activeResult.totalVoters} 票 ·{' '}
            {activeResult.passed ? '通过' : '未通过'}
          </span>
        </header>

        <div className="facts-contact-grid">
          {activeResult.shots.map((shot) => {
            const tier =
              shot.spectrum <= -30
                ? 'rational'
                : shot.spectrum >= 45
                  ? 'indoctrinate'
                  : 'polis';
            return (
              <article key={shot.round} className="facts-polaroid-card">
                <PolaroidThumb shot={shot} />
                <div className="facts-polaroid-meta">
                  <span>底片 #{shot.round}</span>
                  <span className={`facts-polaroid-strategy facts-polaroid-strategy--${tier}`}>
                    {shot.strategyName}
                  </span>
                </div>
                <p className="facts-polaroid-headline">{shot.headline}</p>
                <p className="facts-polaroid-note">{shot.note}</p>
              </article>
            );
          })}
        </div>

        {/* Stone 第 14 章说服光谱 */}
        <section className="facts-spectrum-panel" aria-label="你的四次快门在说服光谱上的位置">
          <div className="facts-spectrum-labels">
            <span>◀ 理性启蒙（完整事实 · 自主审议）</span>
            <span>城邦灰色地带（命名 · 规范 · 聚焦）</span>
            <span>操纵与灌输（隐藏 · 恐惧 · 软胁迫） ▶</span>
          </div>
          <div className="facts-spectrum-bar">
            {activeResult.shots.map((shot) => {
              const pct = Math.max(4, Math.min(96, ((shot.spectrum + 100) / 200) * 100));
              return (
                <span
                  key={shot.round}
                  className="facts-spectrum-pin"
                  style={{ left: `${pct}%` }}
                  title={`第 ${shot.round} 张：${shot.strategyName}`}
                >
                  {shot.round}
                </span>
              );
            })}
          </div>
        </section>

        <footer className="facts-contact-foot">
          <p className="facts-contact-verdict">
            {verdictNode}
            {maxSpectrum >= 70 && !result && '（此为示例底片；可回到第五卷亲自拍摄 4 次快门。）'}
          </p>
          <HandButton
            variant="gold"
            rays
            onClick={() => {
              playSound('page');
              setPhase('conclusion');
            }}
          >
            继续：这章的三条启示 →
          </HandButton>
        </footer>
      </div>
    );
  }

  return (
    <ConclusionSequence
      onStageChange={(st) => onStageChange?.(st)}
      introLead="放下相机，回看这五幕广场实验，关于「事实与说服」最值得记住的三件事："
      lessons={[
        {
          color: '#E04658',
          title: '1. 事实不会自己说话，命名与定格就是立场',
          body: (
            <>
              不用编造一个假数字，仅仅把“博彩营收”换回“赌博损失”、把录像多慢放半秒，同一件真实事件就会变成两种对立的证据。人也不是白板——面对立场坚定的人，冷冰冰的权威辟谣常触发「逆火效应」。
            </>
          ),
          icon: <FrameLessonIcon />,
        },
        {
          color: '#D9820B',
          title: '2. 科学既能制造怀疑，也能制造确定性',
          body: (
            <>
              在利益冲突里，不想被监管的一方会靠“高仿学会”与挑刺把共识拖成「尚无定论」；急着过审的一方则会把阴性研究裁出取景框，只留下阳性结果拼出「100% 证实」。
            </>
          ),
          icon: <ScienceLessonIcon />,
        },
        {
          color: '#2A9D8F',
          title: '3. 灌输不需要极权大屏，它藏在规范与日常窗口里',
          body: (
            <>
              纯信息披露常常输给习惯，同伴规范却能悄然改写行为；而当温和的“为你好”背后压着审批章与处罚权时，哪怕电视彻底黑屏，街头官僚也能让人“自愿”放弃权利。
            </>
          ),
          icon: <StampLessonIcon />,
        },
      ]}
      caveat={
        <>
          看到这里，你也许会怀疑：既然事实总在被框定、被命名、被筛选，那世界上还有没有真假之分？别忘了…
        </>
      }
      pearlLead={
        <>
          Deborah Stone 在《事实》这一章里，
          <br />
          特意提醒我们绝不要滑向虚无主义：
        </>
      }
      pearlHeadline={<b>承认事实会被塑形，不等于真假毫无边界。</b>}
      pearlParagraphs={[
        <>
          大法官霍姆斯说过一句极准的话：<b>“连狗都分得清，自己是不小心被绊倒，还是被人故意踢了一脚。”</b> 准确与歪曲之间，依然有清晰可辨的尺度。
        </>,
        <>
          在城邦里，塑形信息几乎不可避免——哪怕出于善意，你也刚在第五卷里亲手体会过。所以真正关键的问题从来不是“有没有加工”，而是<b>加工之后，公民还剩多少独立判断的空间</b>。
        </>,
        <>
          理性启蒙与极权灌输这两个极端，虽然在现实里极少纯净存在，却给了我们一把极有用的标尺。下一次再被一块斩钉截铁的大屏打动时，不妨把镜头往后退半步，看看取景框外被裁掉的那一半…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…把事实放回抽屉里，也把判断权留给自己"
      finaleImageSrc={finaleFactsUrl}
      finaleImageAlt="致敬 Deborah Stone《政策悖论》第 316 页的事实档案柜插画：抽屉分别贴着我们的事实、他们的事实、中性事实、未经证实、可争议事实、铁板钉钉？"
      finaleCaption={
        <>
          致敬 Deborah Stone《政策悖论》第 14 章 <i>Facts</i>（p. 316 事实档案柜漫画）
          <br />
          “理性理想与灌输警示，依然是我们设计与审视说服政策最有用的尺子。”（p. 330）
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《眼见为实》</b>！
          <br />
          你可以回暗房重看底片、再打一遍第 5 幕试试不同策略，或去自由取景广场即兴演示。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》第 14 章 Facts（pp. 311–330） · 交互灵感致敬 Nicky Case《We Become What We Behold》 · 配乐 “Bleu” by Komiku (CC0)"
      actions={[
        {
          label: '重玩第五卷（换策略试一次）',
          variant: 'gold',
          onClick: onReplayAct5,
        },
        { label: '去自由取景广场', variant: 'subtle', onClick: onOpenSandbox },
        { label: '返回政策悖论合集', variant: 'subtle', onClick: onBackToHub },
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
