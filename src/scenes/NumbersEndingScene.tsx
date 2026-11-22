import { HandButton } from '../components/HandButton';

interface NumbersEndingSceneProps {
  onBackToSandbox: () => void;
  onRestart: () => void;
  onOpenFairness: () => void;
  onBackToHub: () => void;
}

export function NumbersEndingScene({
  onBackToSandbox,
  onRestart,
  onOpenFairness,
  onBackToHub,
}: NumbersEndingSceneProps) {
  return (
    <div className="slide slide--dark ending-slide">
      <div className="ending-prose">
        <p>
          我们总以为，数字是客观冰冷的镜子；但在 Deborah Stone 的《政策悖论》里，<b>每一次计数，本质上都是一次隐形的价值选择</b>——及格线画在哪一格、把谁算在分母里、报平均数还是中位数，都在悄悄决定谁被看见、谁被抹去。
        </p>
        <p>
          更隐秘的陷阱在于：人不是不会动的木头，而是会盯着尺子改变行为的活人。无论是在蛋糕镇，还是在现实的<b>学校评价、升学率、绩效考核与算法流量</b>里，一旦把单一数字变成决定命运的生死棒，系统往往就会收获最漂亮的报表，和最空洞的现实。
        </p>
        <p>
          但这并不是叫人抛弃数字。好的统计，应当像<b>帮我们照亮盲区的手电筒</b>，而不是逼所有人削足适履的模具——每当看到一个斩钉截铁的百分比，不妨多追问两句：<b>它把谁排在了分母外面？它衡量的究竟是我们真正珍视的东西，还是仅仅衡量了最容易被数出来的东西？</b>
        </p>
      </div>

      <div className="ending-actions">
        <HandButton variant="gold" onClick={onBackToSandbox}>
          回到指标实验室
        </HandButton>
        <HandButton variant="subtle" onClick={onOpenFairness}>
          去玩《公平的进化》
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
