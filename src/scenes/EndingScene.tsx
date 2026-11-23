import { HandButton } from '../components/HandButton';

interface EndingSceneProps {
  onBackToSandbox: () => void;
  onRestart: () => void;
  onNextEpisode?: () => void;
  onBackToHub?: () => void;
}

export function EndingScene({
  onBackToSandbox,
  onRestart,
  onNextEpisode,
  onBackToHub,
}: EndingSceneProps) {
  return (
    <div className="slide slide--dark ending-slide">
      <div className="ending-prose">
        <p>
          我们总以为，现实里的争吵发生在「公平」和「不公平」之间；其实，争吵往往发生在<b>彼此冲突的公平标准</b>之间。
        </p>
        <p>
          政治学者 Deborah Stone 在《政策悖论》中说过：<b>某一个维度上的平等，在另一个维度上往往意味着不均。</b>无论是谁有资格分、分的究竟是什么，还是按什么规则去分，世界上并不存在一把能让所有人都鼓掌的完美餐刀。
        </p>
        <p>
          但这并不是叫人放弃公平。比起无休止地争论“这一块怎么切”，有两件事更值得守住：有些东西<b>不能切碎分掉</b>——比如彼此的信任、共同的规则与我们一起生活的社群，只能靠大家共同维护；而归根到底，最根本的平等是<b>话语权的平等</b>——哪怕最后每人分到的蛋糕不一样大，至少在决定规则的那张桌子旁，<b>每个人的声音都一样重</b>。
        </p>
      </div>

      <div className="ending-actions">
        {onNextEpisode && (
          <HandButton variant="gold" onClick={onNextEpisode}>
            下一篇：数字怎么说话 →
          </HandButton>
        )}
        <HandButton variant={onNextEpisode ? 'subtle' : 'gold'} onClick={onBackToSandbox}>
          回到真实社会
        </HandButton>
        {onBackToHub && (
          <HandButton variant="subtle" onClick={onBackToHub}>
            返回政策悖论合集
          </HandButton>
        )}
        <HandButton variant="subtle" onClick={onRestart}>
          重头再玩
        </HandButton>
      </div>

      <p className="ending-credits">
        理论源自 Deborah Stone《政策悖论》 · 致敬 Nicky Case《信任的进化》 · 配乐 “Bleu” by Komiku (CC0) · 音效 (CC0)
      </p>
    </div>
  );
}
