import finaleFairnessUrl from '../assets/ui/finale_fairness.jpg';
import { CakeSliceIcon } from '../components/CakePiece';
import {
  ConclusionSequence,
  type ConclusionStage,
} from '../components/ConclusionSequence';
import { Peep } from '../components/Peep';

interface EndingSceneProps {
  onBackToSandbox: () => void;
  onRestart: () => void;
  onNextEpisode?: () => void;
  onBackToHub?: () => void;
  onStageChange?: (stage: ConclusionStage) => void;
}

function BalanceIconSvg() {
  return (
    <svg width="86" height="68" viewBox="0 0 92 72" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M46 14 V58 M30 58 H62" />
        <path d="M16 32 L76 18" strokeWidth="3.2" />
        <circle cx="46" cy="25" r="4" fill="#FFE863" />
        <path d="M16 32 L10 47 H22 Z" fill="#FFE863" />
        <path d="M76 18 L70 33 H82 Z" fill="#E8EEF7" />
      </g>
    </svg>
  );
}

export function EndingScene({
  onBackToSandbox,
  onRestart,
  onNextEpisode,
  onBackToHub,
  onStageChange,
}: EndingSceneProps) {
  return (
    <ConclusionSequence
      onStageChange={onStageChange}
      introLead="刚才这场分蛋糕的演化，向我们揭示了理解「公平」必须看清的三件事："
      lessons={[
        {
          color: '#4089DD',
          title: '1. 公平从来不止一把尺子',
          body: (
            <>
              在《政策悖论》里，围绕<b>谁有权分</b>（成员/功绩/等级/群体）、<b>分的是什么</b>（需要边界/主观价值）与<b>怎么决定</b>（竞争/抽签/投票），九种公平标准彼此拉扯——换一把尺子，分配收益与赢家输家就会彻底洗牌。
            </>
          ),
          icon: (
            <div className="lesson-peep-pair">
              <Peep kind="workhorse" facing="right" mood="happy" size={44} />
              <CakeSliceIcon size={24} />
              <Peep kind="fragile" facing="left" mood="happy" size={44} />
            </div>
          ),
        },
        {
          color: '#D99B00',
          title: '2. 某处的平等，意味着另一处的不均',
          body: (
            <>
              正如政治学者 Deborah Stone 所说，不存在一把能让所有人都鼓掌的完美餐刀——每按平一个维度的公平，另一个维度的分配收益就可能翘起，而人们往往本能地举起对自己最划算的那把尺子。
            </>
          ),
          icon: <BalanceIconSvg />,
        },
        {
          color: '#E04658',
          title: '3. 规则不只是分蛋糕，更在塑造人',
          body: (
            <>
              同一群人，换一条规则就会长出完全不同的策略。纯均分会逼走实干者，纯竞争会挤出弱者，而防漏洞的严密审核也可能吃掉蛋糕本身。
            </>
          ),
          icon: (
            <div className="lesson-tilt-peep">
              <Peep kind="sloth" facing="right" mood="smug" disguised size={56} />
            </div>
          ),
        },
      ]}
      caveat={
        <>
          当然，现实世界里的公平还会受到历史、文化、情感与突发危机等无数因素影响。然而，我们别忘了…
        </>
      }
      pearlLead={
        <>
          如果说要从关于「公平」的漫长争论里，
          <br />
          选出一枚最闪亮的珍珠为我们所用，那就是这个：
        </>
      }
      pearlHeadline={<b>公平不是把一切切碎平分，而是守护我们共同定规则的桌子。</b>}
      pearlParagraphs={[
        <>
          把整根长水管锯成一截截短管，表面上每人拿得一样多，最后却谁也喝不到水。有些东西天生<b>不能切碎分掉</b>——比如彼此的信任、共享的公共设施，以及我们共同生活的社群。
        </>,
        <>
          「规则决定人群」，听起来或许有点无奈；但反过来说，<b>短期内规则塑造了玩家，长期来说，决定规则的正是坐在桌旁的我们自己。</b>哪怕最后分到的蛋糕不一样大，至少在决定怎么切的那张桌子旁，每个人的声音都一样重。
        </>,
        <>
          所以，比起无休止地争执这一刀怎么切才算绝对完美，不如先守住透明的讨论、倾听弱者的处境、留出修正规则的空间。或许到了那个时候，我们才能放下戒备，坐回同一张长桌前…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…一起把水管接通，也一起留下彼此的美"
      finaleImageSrc={finaleFairnessUrl}
      finaleImageAlt="尼泊尔梯田前的村庄公共供水台：清澈水流注入排成一列的大小各异彩色水桶，一名小男孩在旁安静守候"
      finaleCaption={
        <>
          “共同的水源（A Shared Water Source）” · 尼泊尔公共供水设施
          <br />
          Dutch WASH Alliance, 2013 · CC BY 2.0, via Wikimedia Commons
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《公平的进化》</b>！
          <br />
          你可以回到真实社会继续实验，或前往下一篇探索「数字」的秘密。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》 · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0) · 音效 (CC0)"
      actions={[
        ...(onNextEpisode
          ? [{ label: '下一篇：数字怎么说话 →', variant: 'gold' as const, onClick: onNextEpisode }]
          : []),
        {
          label: '回到真实社会',
          variant: onNextEpisode ? 'subtle' : 'gold',
          onClick: onBackToSandbox,
        },
        ...(onBackToHub
          ? [{ label: '返回政策悖论合集', variant: 'subtle' as const, onClick: onBackToHub }]
          : []),
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
