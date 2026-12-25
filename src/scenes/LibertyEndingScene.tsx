import finaleLibertyUrl from '../assets/ui/finale_liberty.jpg';
import {
  ConclusionSequence,
  type ConclusionStage,
} from '../components/ConclusionSequence';
import { Peep } from '../components/Peep';

interface LibertyEndingSceneProps {
  onBackToSandbox: () => void;
  onRestart: () => void;
  onBackToHub: () => void;
  onStageChange?: (stage: ConclusionStage) => void;
}

function BridgeRampIconSvg() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M10 54 H30 Q48 34 66 54 H84" />
        <path d="M30 54 Q48 39 66 54" stroke="#D9820B" strokeWidth="4.2" />
        <polygon points="58,54 84,40 84,54" fill="#A9E5DC" stroke="#2A8C82" strokeWidth="2.4" />
        <circle cx="48" cy="24" r="9" fill="#FFE863" />
      </g>
    </svg>
  );
}

function ShieldNonageIconSvg() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M46 10 L72 20 V38 C72 52 58 60 46 64 C34 60 20 52 20 38 V20 Z" fill="#E8F7F4" />
        <path d="M36 37 L43 44 L58 29" fill="none" stroke="#2A8C82" strokeWidth="3.6" />
      </g>
    </svg>
  );
}

export function LibertyEndingScene({
  onBackToSandbox,
  onRestart,
  onBackToHub,
  onStageChange,
}: LibertyEndingSceneProps) {
  return (
    <ConclusionSequence
      onStageChange={onStageChange}
      introLead="手握红粉笔走完这一圈，关于「自由」真正需要看清的三件事其实是："
      lessons={[
        {
          color: '#D63A49',
          title: '1. “不伤害他人”不是终点，而是争论的起点',
          body: (
            <>
              从物理伤害、累积伤害一路到审美、心理与道德反感，各方总会把「我不喜欢」往伤害阶梯顶端包装；哪怕伤害千真万确，每把防伤害的剪刀依然在决定<b>该牺牲谁的自由</b>。
            </>
          ),
          icon: (
            <div className="lesson-line-pair">
              <Peep kind="optimizer" facing="right" mood="smug" size={42} />
              <span className="lesson-red-divider" />
              <Peep kind="gambler" facing="left" mood="sad" size={42} />
            </div>
          ),
        },
        {
          color: '#2A8C82',
          title: '2. 没人拦着你，不等于你真的自由',
          body: (
            <>
              消极自由（<i>libertas</i>）追求免于干涉，积极自由（<i>friya</i>）需要教育、健康、桥梁与无障碍坡道。有时共同体交出一点消极自由，恰恰是为了让更多人真正有能力选择人生。
            </>
          ),
          icon: <BridgeRampIconSvg />,
        },
        {
          color: '#6C5CE7',
          title: '3. 警惕“为了你好”的后门，守住说“不”的权利',
          body: (
            <>
              从宣布边缘人「心智未成熟」、给权力排斥扣上「言论自由」魔术帽，到用救济去支配受助者——保护自由靠的不是找到万能红线，而是用公开法治与申诉权，约束替别人做决定的手。
            </>
          ),
          icon: <ShieldNonageIconSvg />,
        },
      ]}
      caveat={
        <>
          当然，自由的边界从来不会一劳永逸——下一章「安全（Security）」还将追问：当人们害怕“万一发生”，红线又会如何长成高墙。不过在此之前，别忘了…
        </>
      }
      pearlLead={
        <>
          如果说要从关于「自由」的百年词源与争执里，
          <br />
          留下一枚最值得带走的珍珠，那就是这个：
        </>
      }
      pearlHeadline={<b>自由不是互不打扰的孤岛，而是在相连的共同体里，让人人既“能选择”也“能说不”。</b>}
      pearlParagraphs={[
        <>
          英语里常常混用的两个词，其实藏着截然相反的词根：<b>Liberty（<i>libertas</i>）</b>意味着解开束缚、独自前行；而 <b>Freedom（<i>friya</i>）</b>源自“挚爱与亲属”，意味着置身于一个愿意托举你的共同体。
        </>,
        <>
          如果只看前半句，山脚下没有学校的女孩、陡台阶前停步的轮椅，都会被轻描淡写地说成“没人拦着你”；如果只看后半句，善意的父爱与保护又随时可能异化成“我替你决定”。
        </>,
        <>
          真正珍贵的自由，就藏在这两种力量的清醒张力之间：一边用公共教育、资源与无障碍设计把路铺到每个人脚下，一边用透明的规则与申诉权提醒掌权者不得越界。当我们把这两件事同时记在心里…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…既不被任意束缚，也不被无声落下"
      finaleImageSrc={finaleLibertyUrl}
      finaleImageAlt="午后树影下阳光洒满一座社区公共图书馆与学堂入口：宽阔的石阶旁修着一条平缓的木质无障碍坡道，抱着书的孩子、拄拐的老人与青年学生正并肩自由走入敞开的大门"
      finaleCaption={
        <>
          “台阶旁的坡道与敞开的门” · 献给每一个既不被拦住、也不被落下的共同体
          <br />
          Deborah Stone《政策悖论》第五章 Liberty 结语配图
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《红线之外》</b>！
          <br />
          你可以回到自由镇宪章实验室继续微调规则，或返回合集大厅体验其他政策悖论篇章。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》第 5 章 Liberty · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0)"
      actions={[
        {
          label: '回到自由游乐场继续画',
          variant: 'gold',
          onClick: onBackToSandbox,
        },
        { label: '返回政策悖论合集', variant: 'subtle', onClick: onBackToHub },
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
