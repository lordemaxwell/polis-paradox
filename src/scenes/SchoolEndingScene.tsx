import { HandButton } from '../components/HandButton';

interface SchoolEndingSceneProps {
  onBackToCampaign: () => void;
  onRestart: () => void;
  onCompareCakeNumbers: () => void;
  onBackToHub: () => void;
}

export function SchoolEndingScene({
  onBackToCampaign,
  onRestart,
  onCompareCakeNumbers,
  onBackToHub,
}: SchoolEndingSceneProps) {
  return (
    <div className="slide slide--dark ending-slide">
      <div className="ending-prose">
        <p>
          我们总以为，数字是客观冰冷的镜子；但在 Deborah Stone 的《政策悖论》里，<b>每一次计数，本质上都是一次隐形的价值选择</b>——及格线画在哪一格、把谁排在分母外面、又把哪两样天差地别的东西并作同一个「1」，都在悄悄决定谁被看见、谁被抹去。
        </p>
        <p>
          更隐秘的陷阱在于：人不是不会动的木头，而是会盯着尺子改变行为的活人。无论是在小镇学堂，还是在现实的<b>升学率、绩效考核、评教打分与算法推荐</b>里，一旦把单一数字穿上煽动的外衣、变成决定命运的生死棒，系统往往就会收获最漂亮的报表——和消失的体育课、被藏起的弱者、以及最空洞的现实。
        </p>
        <p>
          但这并不是叫人抛弃数字。好的统计，应当像<b>帮我们照亮暗处盲区的手电筒</b>，把孤单的沉默连成被听见的共同体，而不是逼所有人削足适履的模具——每当看到一个斩钉截铁的百分比，不妨多追问三句：<b>它把谁算进去了、又排除了谁？它握着谁的锤子、穿着谁的语言外衣？谁在数、为谁数，被数的人又知道自己在被数吗？</b>
        </p>
      </div>

      <div className="ending-actions">
        <HandButton variant="gold" onClick={onBackToCampaign}>
          回到活体学堂总控台
        </HandButton>
        <HandButton variant="subtle" onClick={onCompareCakeNumbers}>
          对比《数字的进化（蛋糕镇）》
        </HandButton>
        <HandButton variant="subtle" onClick={onBackToHub}>
          返回政策悖论合集
        </HandButton>
        <HandButton variant="subtle" onClick={onRestart}>
          重头再玩
        </HandButton>
      </div>

      <p className="ending-credits">
        理论源自 Deborah Stone《政策悖论》Numbers 一章 · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0)
      </p>
    </div>
  );
}
