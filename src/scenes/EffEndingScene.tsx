import {
  ConclusionSequence,
  type ConclusionStage,
} from '../components/ConclusionSequence';

interface EffEndingSceneProps {
  onBackToDesk: () => void;
  onRestart: () => void;
  onOpenFairness: () => void;
  onOpenSchool: () => void;
  onBackToHub: () => void;
  onStageChange?: (stage: ConclusionStage) => void;
}

function FractionFlipIconSvg() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <rect x="14" y="8" width="64" height="20" rx="5" fill="#EAF6F2" />
        <text x="46" y="22" textAnchor="middle" fill="#1F8A70" stroke="none" fontSize="11.5" fontWeight="900">
          Output
        </text>
        <path d="M12 35 H80" strokeWidth="3" />
        <rect x="14" y="42" width="64" height="20" rx="5" fill="#FFF6E5" />
        <text x="46" y="56" textAnchor="middle" fill="#D9820B" stroke="none" fontSize="11.5" fontWeight="900">
          Input
        </text>
      </g>
    </svg>
  );
}

function TrustContractIconSvg() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M22 52 H70" />
        <path d="M46 16 V52" />
        <path d="M20 28 L72 22" strokeWidth="2.8" />
        <circle cx="46" cy="25" r="3.8" fill="#FFE863" />
        <path d="M20 28 L13 42 H27 Z" fill="#FFE863" />
        <path d="M72 22 L65 36 H79 Z" fill="#EAF6F2" />
      </g>
    </svg>
  );
}

function LeakySeedlingIconSvg() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M24 14 L54 14 L49 38 L29 38 Z" fill="#E8F4FA" />
        <path d="M39 42 Q36 48 39 50 Q42 48 39 42 Z" fill="#4089DD" stroke="none" />
        <path d="M58 58 V40" stroke="#1F8A70" strokeWidth="2.6" />
        <path d="M58 46 C 58 37, 68 35, 72 40 C 68 46, 62 47, 58 46 Z" fill="#66C2A8" stroke="#1F8A70" strokeWidth="2" />
        <path d="M58 49 C 56 42, 48 41, 46 46 C 50 50, 54 50, 58 49 Z" fill="#66C2A8" stroke="#1F8A70" strokeWidth="2" />
        <path d="M22 58 H74" stroke="#888888" strokeWidth="2" />
      </g>
    </svg>
  );
}

export function EffEndingScene({
  onBackToDesk,
  onRestart,
  onOpenFairness,
  onOpenSchool,
  onBackToHub,
  onStageChange,
}: EffEndingSceneProps) {
  return (
    <ConclusionSequence
      onStageChange={onStageChange}
      introLead="刚才在清溪镇算过的这几笔账，向我们揭示了看懂「效率」必须牢记的三件事："
      lessons={[
        {
          color: '#1F8A70',
          title: '1. 效率看着是 Output ÷ Input，分子分母却藏着立场',
          body: (
            <>
              财政表上的“工资支出”翻过来就是本地家庭的收入；省下的“重复小校”可能转嫁成孩子的漫长通勤。算式本身并不中立，怎么划定投入与产出，先是政治选择。
            </>
          ),
          icon: <FractionFlipIconSvg />,
        },
        {
          color: '#D99B00',
          title: '2. 市场能放大交换价值，却离不开公共规则与信任',
          body: (
            <>
              自愿匹配确实能让同样资源产生更高满足；但在缺乏底线的竞争里，掐尖、换壳「火箭班」与搭便车会逼退良心。失去公共信任，连一根香蕉之外的长期托付都难以成立。
            </>
          ),
          icon: <TrustContractIconSvg />,
        },
        {
          color: '#E04658',
          title: '3. 平等与效率并非天生宿敌，时间会改写账本',
          body: (
            <>
              我们既是想省税的消费者，也是会受影响的家长与劳动者。短期看着像“漏水”的教育均等化投入，拉长到十年，往往是在培养最厚实的社会总产出。
            </>
          ),
          icon: <LeakySeedlingIconSvg />,
        },
      ]}
      caveat={
        <>
          当然，现实里的教育财政与市场监管还要面对区域差异、人口流动与信息成本等更复杂的条件。然而，我们别忘了…
        </>
      }
      pearlLead={
        <>
          如果说要从关于「效率」的层层账本里，
          <br />
          选出一枚最闪亮的珍珠为我们所用，那就是这个：
        </>
      }
      pearlHeadline={
        <b>效率从不替我们决定要去向何方；真正重要的，是共同决定哪些人不能在“省力”的路上被落下。</b>
      }
      pearlParagraphs={[
        <>
          正如政治学者 Aaron Wildavsky 所说，效率只关心怎样用最少的力气到达目的地，却从不回答目的地在哪儿。在教育里，如果只盯着今年报表上最漂亮的那串数字，很容易把通勤的孩子、放学没人照看的家庭和需要慢一点成长的人，顺手划进“冗余成本”。
        </>,
        <>
          我们并不反对效率，也不必妖魔化市场——自由选择与精打细算都很有价值。只是别忘了：<b>市场本身也是一件靠规则和信任撑起来的公共品</b>，而对弱者的长期投入，往往正是把整座社区蛋糕做大的源泉。
        </>,
        <>
          所以，下一次再听到有人拿出斩钉截铁的“降本增效”方案，不妨先多问三句：分子里装了谁的产出？分母里藏了谁的代价？这笔账算的是今年，还是十年？当我们重新把活生生的人放回算式里…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…算清成本之后，依然把人留在账本里的美"
      finaleImageAlt="公共教育与社区图书馆档案照片槽位"
      finalePlaceholderNote="待置入清溪镇 / 公共教育真实纪实照片（建议 2:1 横图）"
      finaleCaption={
        <>
          “效率是一种比较工具，而不是终点本身。”
          <br />
          Deborah Stone · Policy Paradox, Chapter 3: Efficiency
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《谁的效率》</b>！
          <br />
          你可以回到清溪镇预算桌继续尝试不同组合，或重温「公平」与「数字」两篇。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》Efficiency 一章 · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0)"
      actions={[
        { label: '回到清溪镇预算桌', variant: 'gold', onClick: onBackToDesk },
        { label: '重温《公平的进化》', variant: 'subtle', onClick: onOpenFairness },
        { label: '重温《数字怎么说话》', variant: 'subtle', onClick: onOpenSchool },
        { label: '返回政策悖论合集', variant: 'subtle', onClick: onBackToHub },
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
