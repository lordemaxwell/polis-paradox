import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { EPISODES, UPCOMING_THEMES, type EpisodeId } from '../core/episodes';

interface HubSceneProps {
  onSelectEpisode: (id: EpisodeId) => void;
}

/**
 * 「政策悖论」系列合集大厅：
 * 支持三篇并列展示（01 公平的进化 / 02-A 数字的进化·蛋糕镇 / 02-B 数字怎么说话·小镇学堂），
 * 方便直接对比试玩不同机制版本。
 */
export function HubScene({ onSelectEpisode }: HubSceneProps) {
  return (
    <div className="slide hub-slide">
      <header className="hub-header">
        <p className="hub-eyebrow">POLICY PARADOX · 可交互社会实验合集</p>
        <h1 className="hub-title">政策悖论</h1>
        <p className="hub-subtitle">
          光靠讲道理很难想明白规则的背面——挑一个主题，亲手试错、看现实如何回应。
        </p>
      </header>

      <ul className="hub-grid hub-grid--3" role="list" aria-label="可体验主题篇章">
        {EPISODES.map((ep) => (
          <li key={ep.id} className="hub-item">
            <article className="hub-card hub-card--compact">
              <div className="hub-card-top">
                <span className="hub-order" style={{ color: ep.accent }}>
                  {ep.order} · {ep.chapterTag}
                </span>
                {ep.isNew && <span className="hub-new-pill">新版</span>}
              </div>

              <div className="hub-card-visual">
                <div className="hub-peeps" aria-hidden="true">
                  {ep.id === 'fairness' ? (
                    <>
                      <Peep kind="workhorse" facing="right" mood="happy" size={48} />
                      <Peep kind="fragile" facing="left" mood="neutral" size={48} />
                    </>
                  ) : ep.id === 'numbers' ? (
                    <>
                      <Peep kind="optimizer" facing="right" mood="smug" size={48} />
                      <Peep kind="sloth" facing="left" mood="happy" disguised size={48} />
                    </>
                  ) : (
                    <>
                      <Peep kind="fragile" facing="right" mood="happy" size={48} />
                      <Peep kind="gambler" facing="left" mood="neutral" size={48} />
                    </>
                  )}
                </div>
                <div>
                  <h2 className="hub-card-title hub-card-title--sm">{ep.fullTitle}</h2>
                  {ep.subtitleTag && <span className="hub-card-subtag">{ep.subtitleTag}</span>}
                </div>
              </div>

              <p className="hub-card-hook">{ep.hook}</p>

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
