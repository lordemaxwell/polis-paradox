import finaleNumbersUrl from '../assets/ui/finale_numbers.jpg';
import {
  ConclusionSequence,
  type ConclusionStage,
} from '../components/ConclusionSequence';
import { Peep } from '../components/Peep';

interface SchoolEndingSceneProps {
  onBackToCampaign: () => void;
  onRestart: () => void;
  onCompareCakeNumbers: () => void;
  onNextEpisode?: () => void;
  onBackToHub: () => void;
  onStageChange?: (stage: ConclusionStage) => void;
}

function CostumeStampIconSvg() {
  return (
    <svg width="88" height="66" viewBox="0 0 92 70" aria-hidden="true">
      <g stroke="#262626" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <rect x="12" y="14" width="66" height="42" rx="7" fill="#FFFDF2" />
        <text x="45" y="42" textAnchor="middle" fill="#D99B00" stroke="none" fontSize="22" fontWeight="900">
          85%
        </text>
        <g transform="rotate(-12 68 18)">
          <rect x="52" y="8" width="32" height="16" rx="3" fill="#FFE863" />
          <text x="68" y="20" textAnchor="middle" fill="#262626" stroke="none" fontSize="9.5" fontWeight="900">
            喜报!
          </text>
        </g>
      </g>
    </svg>
  );
}

export function SchoolEndingScene({
  onBackToCampaign,
  onRestart,
  onCompareCakeNumbers,
  onNextEpisode,
  onBackToHub,
  onStageChange,
}: SchoolEndingSceneProps) {
  return (
    <ConclusionSequence
      onStageChange={onStageChange}
      introLead="刚才在小镇学堂里的经历，向我们揭示了看懂「数字」必须牢记的三件事："
      lessons={[
        {
          color: '#4089DD',
          title: '1. 计数之前，早就画好了线',
          body: (
            <>
              每一次统计都是隐形的价值选择——及格线画在哪一格、把谁排在分母外面、又把哪两样不同的东西并作同一个「1」，都在决定谁被看见、谁被抹去。
            </>
          ),
          icon: (
            <div className="lesson-line-pair">
              <Peep kind="fragile" facing="right" mood="sad" size={42} />
              <span className="lesson-red-divider" />
              <Peep kind="sloth" facing="left" mood="smug" size={42} />
            </div>
          ),
        },
        {
          color: '#D99B00',
          title: '2. 数字不会自己说话，它穿着故事的外衣',
          body: (
            <>
              同一个百分比盖上不同印章，就能从喜报翻成危机；手里握着什么锤子，量出的「精确到 0.01%」就会暗中指向谁的方案。
            </>
          ),
          icon: <CostumeStampIconSvg />,
        },
        {
          color: '#E04658',
          title: '3. 人不是石头，一拿尺子量就会变',
          body: (
            <>
              一旦把单一数字变成决定命运的生死棒，体育课会被贴上胶带、弱者会被分流、师生会结成五星同盟——报表越完美，现实越空洞。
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
          当然，现实世界里的数据还会涉及样本误差、算法黑箱与传播偏见。然而，我们别忘了…
        </>
      }
      pearlLead={
        <>
          如果说要从关于「数字」的种种迷雾里，
          <br />
          选出一枚最闪亮的珍珠为我们所用，那就是这个：
        </>
      }
      pearlHeadline={<b>数字不是唯一的真相；它像诗歌与手电筒，取决于谁握着它、照向哪里。</b>}
      pearlParagraphs={[
        <>
          看过这么多套路，很容易让人想干脆抛弃一切数字。可别忘了黑暗操场上的那一幕——<b>如果没有人去数、没有人记录，暗处受苦的孩子就会永远以为“只有我一个人这么倒霉”。</b>
        </>,
        <>
          数字既可以是逼人削足适履的冰冷模具，也可以是照亮盲区、把孤单连成共同体的温暖手电筒。<b>短期内，尺子塑造了我们的行为；但长期来说，决定该用什么尺子、以及怎样读懂它的，正是我们自己。</b>
        </>,
        <>
          所以，下一次再看到一个斩钉截铁的百分比，不妨先停三秒多问三句：它把谁算进去了、排除了谁？握着谁的锤子？谁在数、为谁数？当我们不再盲从分数，而是重新看见数字背后活生生的人…
        </>,
      ]}
      pearlCta="所有人发现了…"
      finaleLine="…被数字照亮、却不被数字定义的美"
      finaleImageSrc={finaleNumbersUrl}
      finaleImageAlt="1941 年明尼阿波利斯沃克艺术中心儿童美术课堂黑白档案照片：孩子们围坐在长桌旁专注挥笔画画，老师弯腰在旁温和注视"
      finaleCaption={
        <>
          “明尼阿波利斯沃克艺术中心的儿童美术课堂” · WPA Federal Art Project, 1941
          <br />
          美国国家档案馆藏（馆藏编号 196150 · Public Domain）
        </>
      }
      creditsHeadline={
        <>
          感谢你走完<b>《数字怎么说话》</b>！
          <br />
          你可以回到活体学堂总控台继续拨动电闸，或切换对比蛋糕镇版《数字的进化》。
        </>
      }
      creditsNote="理论源自 Deborah Stone《政策悖论》Numbers 一章 · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0)"
      actions={[
        ...(onNextEpisode
          ? [{ label: '下一篇：谁的效率 →', variant: 'gold' as const, onClick: onNextEpisode }]
          : []),
        {
          label: '回到活体学堂总控台',
          variant: onNextEpisode ? 'subtle' : 'gold',
          onClick: onBackToCampaign,
        },
        { label: '对比《数字的进化（蛋糕镇）》', variant: 'subtle', onClick: onCompareCakeNumbers },
        { label: '返回政策悖论合集', variant: 'subtle', onClick: onBackToHub },
        { label: '重头再玩', variant: 'subtle', onClick: onRestart },
      ]}
    />
  );
}
