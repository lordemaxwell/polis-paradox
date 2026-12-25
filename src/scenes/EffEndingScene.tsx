import { ConclusionSequence, type ConclusionStage } from '../components/ConclusionSequence';
import { PolygonBadge } from '../components/PolygonBadge';

interface EffEndingSceneProps {
  onBackToSandbox: () => void;
  onRestart: () => void;
  onOpenFairness: () => void;
  onOpenSchool: () => void;
  onBackToHub: () => void;
  onStageChange?: (stage: ConclusionStage) => void;
}

function CliffBufferIcon() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <PolygonBadge species="square" mood="happy" size={42} />
      <PolygonBadge species="triangle" mood="sad" size={40} />
    </div>
  );
}

function TrustHaloIcon() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <PolygonBadge species="hexagon" mood="happy" size={44} />
      <PolygonBadge species="pentagon" mood="smug" size={38} />
    </div>
  );
}

function SproutGrowthIcon() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <PolygonBadge species="sprout" mood="happy" size={40} />
      <PolygonBadge species="circle" mood="happy" size={42} />
    </div>
  );
}

export function EffEndingScene({
  onBackToSandbox,
  onRestart,
  onOpenFairness,
  onOpenSchool,
  onBackToHub,
  onStageChange,
}: EffEndingSceneProps) {
  return (
    <ConclusionSequence
      onStageChange={onStageChange}
      introLead="刚刚走完多边形小镇的 9 个小实验，我们亲手拆开了关于「效率」最反直觉的三重真相："
      lessons={[
        {
          color: '#3255BC',
          title: '1. 压到 100% 不是高效，局部最优反而锁死全局',
          body: (
            <>
              剪掉慢吞吞的小三角能让报表瞬间飘绿，剪掉最后 20% 看似“摸鱼”的空闲却会撞上排队悬崖；而在布雷斯悖论里，免费多修一条 0 步捷径，反而让所有理性的小家伙一起变慢。
            </>
          ),
          icon: <CliffBufferIcon />,
        },
        {
          color: '#5C3EB8',
          title: '2. 市场能凭空放大产出，却靠“不产星”的底座托举',
          body: (
            <>
              自愿交换不需多造一份资源就能让总幸福翻三倍；可只要混进 20% 空壳骗子，信任雪崩就会把 100% 交易冻死。质检、契约与公共信任看似纯支出，实则是效率最高的杠杆。
            </>
          ),
          icon: <TrustHaloIcon />,
        },
        {
          color: '#1F8A70',
          title: '3. 把账本拉长十年，今天的「漏水」常常是明天的复利',
          body: (
            <>
              只看第 1 轮，用漏水管道浇灌角落的小圆芽确实亏了 20%；可一旦小芽长出小短腿连进整座网络，长期复利会远远甩开一滴不漏的短视方案。
            </>
          ),
          icon: <SproutGrowthIcon />,
        },
      ]}
      caveat={
        <>
          真实世界比多边形小镇更辽阔，还有人口流动、技术跃迁与代际差异交织其中。然而，我们别忘了…
        </>
      }
      pearlLead={
        <>
          如果说要从关于「效率」的九次反转里，
          <br />
          挑出一枚最值得随身携带的珍珠，那就是这个：
        </>
      }
      pearlHeadline={
        <b>真正的效率不是把人逼到极限的算术题，而是让一群彼此牵连的普通人，有余地、有信任、也有时间一起长大。</b>
      }
      pearlParagraphs={[
        <>
          我们当然珍惜效率——没有人喜欢白费力气，也没人拒绝自愿交换带来的惊喜。可当我们把效率简化成一张只看今年、只算局部的冷硬除法表时，很容易顺手把缓冲当浪费、把质检当累赘、把还没长出腿的小圆芽当成包袱。
        </>,
        <>
          正如政治学者 Aaron Wildavsky 所提醒的：<b>效率从不替我们决定要去向何方</b>。拆掉纽约 42 街的拥堵捷径、护住医院最后 15% 的空床、用看似“漏水”的投入去浇灌一代孩子的成长——这些在短期账本上显得笨拙的留白，恰恰撑起了整座社会最持久的活力。
        </>,
        <>
          所以，下次再听见斩钉截铁的“最优解”时，不妨回头看看画布角落里的小三角、小圆芽，和那圈透明的信任光环。当我们懂得为系统和人留出呼吸的空间…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…留一点余地，反而走得更远的美"
      finaleImageAlt="公共空间与社区活力纪实照片槽位"
      finalePlaceholderNote="待置入首尔清溪川 / 公共图书馆等真实纪实照片（建议 2:1 横图）"
      finaleCaption={
        <>
          “效率是一种比较工具，而不是终点本身。”
          <br />
          Deborah Stone · Policy Paradox, Chapter 3: Efficiency
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《效率的进化 · 多边形小镇》</b>！
          <br />
          你可以随时回到自由沙盒继续造陷阱、救小镇，或体验合集中的「公平」与「数字」篇。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》Efficiency 一章 · 致敬 Nicky Case《Parable of the Polygons》《Crowds》《信任的进化》 · 配乐 “Bleu” by Komiku (CC0)"
      actions={[
        { label: '回到多边形小镇沙盒', variant: 'gold', onClick: onBackToSandbox },
        { label: '重温《公平的进化》', variant: 'subtle', onClick: onOpenFairness },
        { label: '重温《数字怎么说话》', variant: 'subtle', onClick: onOpenSchool },
        { label: '返回政策悖论合集', variant: 'subtle', onClick: onBackToHub },
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
