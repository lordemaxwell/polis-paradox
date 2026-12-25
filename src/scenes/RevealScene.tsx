import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { characterReveals } from '../core/gameData';

interface RevealSceneProps {
  score: number;
  onContinue: () => void;
}

export function RevealScene({ score, onContinue }: RevealSceneProps) {
  const verdict =
    score >= 46
      ? '行家啊，几乎摸透了每个人的脾气！'
      : score >= 36
        ? '相当不错！你已经嗅到了不同规则的脾气。'
        : '是不是被气笑了？同一套好心，有人领情，有人钻空子。';

  const topRow = characterReveals.slice(0, 3);
  const bottomRow = characterReveals.slice(3, 5);

  return (
    <div className="slide reveal-slide">
      {/* 100% 复刻《信任的进化》原版揭秘页头部 */}
      <div className="reveal-top">
        <div className="reveal-score-block">
          <span className="reveal-score-label">你最终的得分是…</span>
          <strong className="reveal-score-num">{score}</strong>
        </div>
        <div className="reveal-intro-text">
          <p>
            {verdict}（参考范围：24 分 ～ 54 分）
          </p>
          <p className="reveal-question">所以，你刚刚一起分蛋糕的这些奇怪角色是谁呢？</p>
        </div>
      </div>

      {/* 0 卡片、0 灰底、0 边框：纯白画布上的 5 个侧视小人 + 角色专属代表色自白 */}
      <div className="reveal-grid">
        <div className="reveal-row reveal-row--3">
          {topRow.map((char) => (
            <div className="reveal-char" key={char.kind}>
              <Peep kind={char.kind} facing="right" mood={char.kind === 'sloth' ? 'smug' : 'neutral'} size={76} />
              <p className="reveal-blurb" style={{ color: char.color }}>
                <b>{char.name}：</b>
                {char.blurb}
              </p>
            </div>
          ))}
        </div>

        <div className="reveal-row reveal-row--2">
          {bottomRow.map((char) => (
            <div className="reveal-char" key={char.kind}>
              <Peep kind={char.kind} facing="right" mood={char.kind === 'optimizer' ? 'smug' : 'happy'} size={76} />
              <p className="reveal-blurb" style={{ color: char.color }}>
                <b>{char.name}：</b>
                {char.blurb}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 底部悬念衔接 + 手绘墨线椭圆大按钮 */}
      <div className="reveal-footer">
        <p>认识了这五位镇民——把同一块 12 份蛋糕端上长桌，门外还站着一位新邻居，换不同标准来切…</p>
        <HandButton variant="outline" size="lg" onClick={onContinue}>
          试试十把公平尺 →
        </HandButton>
      </div>
    </div>
  );
}
