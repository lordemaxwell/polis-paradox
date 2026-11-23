import finaleNumbersUrl from '../assets/ui/finale_numbers.jpg';
import {
  ConclusionSequence,
  type ConclusionStage,
} from '../components/ConclusionSequence';
import { Peep } from '../components/Peep';

interface NumbersEndingSceneProps {
  onBackToSandbox: () => void;
  onRestart: () => void;
  onOpenFairness: () => void;
  onBackToHub: () => void;
  onStageChange?: (stage: ConclusionStage) => void;
}

function DivergeGaugeIconSvg() {
  return (
    <svg width="86" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 56 H82" />
        <path d="M16 44 L42 30 L78 14" fill="none" stroke="#6C5CE7" strokeWidth="3.4" />
        <path d="M16 44 L44 46 L78 52" fill="none" stroke="#D99B00" strokeWidth="3.4" />
        <circle cx="78" cy="14" r="4.5" fill="#6C5CE7" />
        <circle cx="78" cy="52" r="4.5" fill="#D99B00" />
      </g>
    </svg>
  );
}

export function NumbersEndingScene({
  onBackToSandbox,
  onRestart,
  onOpenFairness,
  onBackToHub,
  onStageChange,
}: NumbersEndingSceneProps) {
  return (
    <ConclusionSequence
      onStageChange={onStageChange}
      introLead="刚才在蛋糕镇里的考核演化，向我们揭示了使用「数字指标」必须看清的三件事："
      lessons={[
        {
          color: '#4089DD',
          title: '1. 口径怎么划，真相就怎么变',
          body: (
            <>
              不造假一个小数点，单靠调整及格线、分母剔除、平均数或中位数，就能把同一批人同时写成喜报和危机。
            </>
          ),
          icon: (
            <div className="lesson-line-pair">
              <Peep kind="fragile" facing="right" mood="sad" size={42} />
              <span className="lesson-red-divider" />
              <Peep kind="workhorse" facing="left" mood="happy" size={42} />
            </div>
          ),
        },
        {
          color: '#D99B00',
          title: '2. 指标变成目标，就会与现实撕裂',
          body: (
            <>
              古德哈特定律一次次在圆圈里应验：只数个数逼出碎渣充数，一刀切达标率挤走小玻璃，考核拉满则让填表吞噬产出。
            </>
          ),
          icon: <DivergeGaugeIconSvg />,
        },
        {
          color: '#E04658',
          title: '3. 人会盯着尺子进化出对策',
          body: (
            <>
              规则精切碎饼干、摆烂侠贴纸挂机、碰运气考前突击——任何单一硬指标高利害挂钩，都会筛出最擅长刷分的人。
            </>
          ),
          icon: (
            <div className="lesson-tilt-peep">
              <Peep kind="optimizer" facing="right" mood="smug" size={56} />
            </div>
          ),
        },
      ]}
      caveat={
        <>
          当然，现实里的学校评价、升学率与绩效考核比蛋糕镇更复杂。然而，我们别忘了…
        </>
      }
      pearlLead={
        <>
          如果说要从关于「数字」的种种悖论里，
          <br />
          选出一枚最闪亮的珍珠为我们所用，那就是这个：
        </>
      }
      pearlHeadline={<b>好的统计应当是照亮盲区的手电筒，而不是逼人削足适履的模具。</b>}
      pearlParagraphs={[
        <>
          我们并不是要抛弃数字。没有计数，我们就看不见真实的缺口与沉默的人群；真正危险的，是把某一个好数出来的数字当成唯一的真理与生死棒。
        </>,
        <>
          <b>短期来看，考核指标决定了人们怎么做；但长期来说，决定用什么尺子衡量价值的，正是我们自己。</b>把数字从赏罚大棒调回诊断体检表，实干者和弱者才能一起活下来。
        </>,
        <>
          每当再看到一个斩钉截铁的百分比，不妨多问两句：它把谁排在了分母外面？它衡量的是我们真正珍视的东西，还是仅仅衡量了最容易数出来的东西？当我们学会这样看数据…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…让数字服务于人、而非困住人的美"
      finaleImageSrc={finaleNumbersUrl}
      finaleImageAlt="1941 年明尼阿波利斯沃克艺术中心儿童美术课堂黑白档案照片：孩子们围坐在长桌旁专注挥笔画画"
      finaleCaption={
        <>
          “明尼阿波利斯沃克艺术中心的儿童美术课堂” · WPA Federal Art Project, 1941
          <br />
          美国国家档案馆藏（馆藏编号 196150 · Public Domain · 按展示比例裁剪）
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《数字的进化》（蛋糕镇版）</b>！
          <br />
          你可以回到指标实验室继续实验，或前往体验《公平的进化》与小镇学堂版。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》Numbers 一章 · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0)"
      actions={[
        { label: '回到指标实验室', variant: 'gold', onClick: onBackToSandbox },
        { label: '去玩《公平的进化》', variant: 'subtle', onClick: onOpenFairness },
        { label: '返回政策悖论合集', variant: 'subtle', onClick: onBackToHub },
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
