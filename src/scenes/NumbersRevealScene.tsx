import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { numbersCharacterReveals } from '../core/numbersData';

interface NumbersRevealSceneProps {
  kpiScore: number;
  qualityScore: number;
  onContinue: () => void;
}

export function NumbersRevealScene({ kpiScore, qualityScore, onContinue }: NumbersRevealSceneProps) {
  const gap = kpiScore - qualityScore;
  const verdict =
    gap >= 10
      ? '报表一片大好，可满桌尽是碎渣与空气——你的尺子被他们彻底摸透了！'
      : qualityScore >= 38
        ? '火眼金睛！你躲开了大部分刷分陷阱，守住了真正的蛋糕味道。'
        : '是不是发现了？同一把尺子亮出来，不同的人立刻长出了截然不同的对策。';

  const topRow = numbersCharacterReveals.slice(0, 3);
  const bottomRow = numbersCharacterReveals.slice(3, 5);

  return (
    <div className="slide reveal-slide">
      <div className="reveal-top">
        <div className="reveal-dual-nums">
          <div className="reveal-mini-metric">
            <span className="reveal-score-label">账面 KPI</span>
            <strong className="reveal-score-num reveal-score-num--sm" style={{ color: '#6C5CE7' }}>
              {kpiScore}
            </strong>
          </div>
          <span className="reveal-vs" aria-hidden="true">vs</span>
          <div className="reveal-mini-metric">
            <span className="reveal-score-label">真实美味</span>
            <strong className="reveal-score-num reveal-score-num--sm" style={{ color: '#D9820B' }}>
              {qualityScore}
            </strong>
          </div>
        </div>

        <div className="reveal-intro-text">
          <p>{verdict}</p>
          <p className="reveal-question">所以，刚才坐在考核桌对面的这五个角色，是怎么对付你的尺子的？</p>
        </div>
      </div>

      <div className="reveal-grid">
        <div className="reveal-row reveal-row--3">
          {topRow.map((char) => (
            <div className="reveal-char" key={char.kind}>
              <Peep
                kind={char.kind}
                facing="right"
                mood={char.kind === 'sloth' ? 'smug' : char.kind === 'fragile' ? 'sad' : 'neutral'}
                disguised={char.kind === 'sloth'}
                size={74}
              />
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
              <Peep
                kind={char.kind}
                facing="right"
                mood={char.kind === 'optimizer' ? 'smug' : 'happy'}
                size={74}
              />
              <p className="reveal-blurb" style={{ color: char.color }}>
                <b>{char.name}：</b>
                {char.blurb}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="reveal-footer">
        <p>如果全镇 25 个人围成一圈，把「单一数字 KPI」直接和奖励、淘汰挂钩……</p>
        <HandButton variant="outline" size="lg" onClick={onContinue}>
          ……谁会成为全镇标兵？ →
        </HandButton>
      </div>
    </div>
  );
}
