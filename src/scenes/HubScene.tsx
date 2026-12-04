import paperSeaCover from '../assets/ui/paper-sea-cover.jpg';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { EPISODES, FAVICONS, UPCOMING_THEMES, type PlayableEpisodeId } from '../core/episodes';

interface HubSceneProps {
  onSelectEpisode: (id: PlayableEpisodeId) => void;
}

/**
 * 「政策悖论」系列合集大厅：
 * 支持四篇紧凑 2×2 并列展示（公平的进化 / 数字的进化·蛋糕镇 / 数字怎么说话·小镇学堂 / 纸海），
 * 在 960×540 舞台内保持舒展平衡。
 */
export function HubScene({ onSelectEpisode }: HubSceneProps) {
  const isFour = EPISODES.length >= 4;
  return (
    <div className={`slide hub-slide ${isFour ? 'hub-slide--4' : ''}`}>
      <header className="hub-header">
        <p className="hub-eyebrow">POLICY PARADOX · 可交互社会实验合集</p>
        <h1 className="hub-title">政策悖论</h1>
        <p className="hub-subtitle">
          光靠讲道理很难想明白规则的背面——挑一个主题，亲手试错、看现实如何回应。
        </p>
      </header>

      <ul className={`hub-grid ${isFour ? 'hub-grid--4' : 'hub-grid--3'}`} role="list" aria-label="主题篇章">
        {EPISODES.map(({ id, ...ep }) => (
          <li key={id} className="hub-item">
            <article className={`hub-card hub-card--compact ${isFour ? 'hub-card--quad' : ''}`}>
              <div className="hub-card-top">
                <span className="hub-chapter-tag" style={{ color: ep.accent }}>
                  <img
                    className="hub-chapter-icon"
                    src={FAVICONS[id].href}
                    alt=""
                    width={22}
                    height={22}
                  />
                  <span>{ep.chapterTag}</span>
                </span>
                {ep.isNew && <span className="hub-new-pill">新版</span>}
              </div>

              <div className="hub-card-visual">
                <div className="hub-peeps" aria-hidden="true">
                  {id === 'fairness' ? (
                    <>
                      <Peep kind="workhorse" facing="right" mood="happy" size={isFour ? 42 : 48} />
                      <Peep kind="fragile" facing="left" mood="neutral" size={isFour ? 42 : 48} />
                    </>
                  ) : id === 'numbers' ? (
                    <>
                      <Peep kind="optimizer" facing="right" mood="smug" size={isFour ? 42 : 48} />
                      <Peep kind="sloth" facing="left" mood="happy" disguised size={isFour ? 42 : 48} />
                    </>
                  ) : id === 'school' ? (
                    <>
                      <Peep kind="fragile" facing="right" mood="happy" size={isFour ? 42 : 48} />
                      <Peep kind="gambler" facing="left" mood="neutral" size={isFour ? 42 : 48} />
                    </>
                  ) : (
                    <img
                      src={paperSeaCover}
                      alt=""
                      width={74}
                      height={46}
                      style={{
                        width: 74,
                        height: 46,
                        objectFit: 'cover',
                        borderRadius: 3,
                        border: '1.6px solid #262626',
                        boxShadow: '2px 2px 0 rgba(28, 26, 24, 0.14)',
                      }}
                    />
                  )}
                </div>
                <div>
                  <h2 className="hub-card-title hub-card-title--sm">{ep.fullTitle}</h2>
                  {ep.subtitleTag && <span className="hub-card-subtag">{ep.subtitleTag}</span>}
                </div>
              </div>

              <p className="hub-card-hook">{ep.hook}</p>

              <div className="hub-card-foot">
                {id === 'efficiency' ? (
                  <span className="hub-duration">仅封面展示</span>
                ) : (
                  <>
                      <span className="hub-duration">{ep.duration}</span>
                      <HandButton
                        variant="outline"
                        size="sm"
                        rays
                        aria-label={`进入${ep.fullTitle}`}
                        onClick={() => onSelectEpisode(id)}
                      >
                        开始体验 →
                      </HandButton>
                  </>
                )}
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
