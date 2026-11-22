import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { EPISODES, UPCOMING_THEMES, type EpisodeId } from '../core/episodes';

interface HubSceneProps {
  onSelectEpisode: (id: EpisodeId) => void;
}

/**
 * 「政策悖论」系列合集大厅：
 * 延续《信任的进化》纯白纸面 + 四周动态漂浮小人连线网构图，
 * 零重卡片堆砌，直接用手绘墨线入口展开已上线的主题篇章，并自然预留后续篇章位置。
 */
export function HubScene({ onSelectEpisode }: HubSceneProps) {
  return (
    <div className="slide hub-slide">
      <header className="hub-header">
        <p className="hub-eyebrow">POLICY PARADOX · 可交互社会实验合集</p>
        <h1 className="hub-title">政策悖论</h1>
        <p className="hub-subtitle">
          光靠讲道理很难想明白规则的背面——挑一个主题，亲手试错、看人群如何演化。
        </p>
      </header>

      <ul className="hub-grid" role="list" aria-label="可体验主题篇章">
        {EPISODES.map((ep) => (
          <li key={ep.id} className="hub-item">
            <article className="hub-card">
              <div className="hub-card-top">
                <span className="hub-order" style={{ color: ep.accent }}>
                  第 {ep.order} 篇 · {ep.chapterTag}
                </span>
                {ep.isNew && <span className="hub-new-pill">新篇章</span>}
              </div>

              <div className="hub-card-main">
                <div className="hub-peeps" aria-hidden="true">
                  {ep.id === 'fairness' ? (
                    <>
                      <Peep kind="workhorse" facing="right" mood="happy" size={56} />
                      <Peep kind="fragile" facing="left" mood="neutral" size={56} />
                    </>
                  ) : (
                    <>
                      <Peep kind="optimizer" facing="right" mood="smug" size={56} />
                      <Peep kind="sloth" facing="left" mood="happy" disguised size={56} />
                    </>
                  )}
                </div>

                <div className="hub-card-copy">
                  <h2 className="hub-card-title">{ep.fullTitle}</h2>
                  <p className="hub-card-hook">{ep.hook}</p>
                </div>
              </div>

              <div className="hub-card-foot">
                <span className="hub-duration">{ep.duration}</span>
                <HandButton
                  variant="outline"
                  size="sm"
                  rays
                  aria-label={`进入${ep.fullTitle}`}
                  onClick={() => onSelectEpisode(ep.id)}
                >
                  开始体验 →
                </HandButton>
              </div>
            </article>
          </li>
        ))}
      </ul>

      <div className="hub-roadmap" aria-label="后续计划主题">
        <span className="hub-roadmap-label">后续篇章预告</span>
        <ul className="hub-roadmap-list" role="list">
          {UPCOMING_THEMES.map((item) => (
            <li key={item.order} className="hub-roadmap-chip">
              <span>{item.order}</span> {item.label}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
