import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { EPISODES, FAVICONS, UPCOMING_THEMES, type PlayableEpisodeId } from '../core/episodes';
import { CROWDS_SPRITE_URLS } from '../crowds/crowdsAssets';
import { EFFICIENCY_CAST } from '../efficiency/efficiencyAssets';

interface HubSceneProps {
  onSelectEpisode: (id: PlayableEpisodeId) => void;
}

/**
 * 「政策悖论」系列合集大厅：
 * 七篇时分成 4 + 3，八篇时两行各四篇，
 * 在 960×540 舞台内保持舒展呼吸感。
 */
export function HubScene({ onSelectEpisode }: HubSceneProps) {
  const count = EPISODES.length;
  const fourColumns = count >= 7;
  const isSix = count === 6;
  const isFive = count === 5;
  const isFour = count === 4;
  return (
    <div
      className={`slide hub-slide ${fourColumns ? 'hub-slide--dense' : isSix ? 'hub-slide--6' : isFive ? 'hub-slide--5' : isFour ? 'hub-slide--4' : ''}`}
    >
      <header className="hub-header">
        <p className="hub-eyebrow">POLICY PARADOX · 可交互社会实验合集</p>
        <h1 className="hub-title">政策悖论</h1>
        <p className="hub-subtitle">
          光靠讲道理很难想明白规则的背面——挑一个主题，亲手试错、看现实如何回应。
        </p>
      </header>

      <ul
        className={`hub-grid hub-grid--${count}`}
        role="list"
        aria-label="主题篇章"
      >
        {EPISODES.map(({ id, ...ep }) => (
          <li key={id} className="hub-item">
            <article className={`hub-card hub-card--compact ${count >= 4 ? 'hub-card--quad' : ''}`}>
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
                      <Peep kind="workhorse" facing="right" mood="happy" size={38} />
                      <Peep kind="fragile" facing="left" mood="neutral" size={38} />
                    </>
                  ) : id === 'numbers' ? (
                    <>
                      <Peep kind="optimizer" facing="right" mood="smug" size={38} />
                      <Peep kind="sloth" facing="left" mood="happy" disguised size={38} />
                    </>
                  ) : id === 'school' ? (
                    <>
                      <Peep kind="fragile" facing="right" mood="happy" size={38} />
                      <Peep kind="gambler" facing="left" mood="neutral" size={38} />
                    </>
                  ) : id === 'efficiency' ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'flex-end',
                        gap: 4,
                        height: 44,
                      }}
                    >
                      <img
                        src={EFFICIENCY_CAST.dog.src}
                        alt=""
                        height={42}
                        style={{ height: 42, width: 'auto', objectFit: 'contain' }}
                      />
                      <img
                        src={EFFICIENCY_CAST.green.src}
                        alt=""
                        height={38}
                        style={{ height: 38, width: 'auto', objectFit: 'contain' }}
                      />
                    </span>
                  ) : id === 'liberty' ? (
                    <span className="hub-liberty-pair">
                      <Peep kind="optimizer" facing="right" mood="happy" size={34} />
                      <span className="hub-liberty-deck">
                        <img src={FAVICONS.liberty.href} alt="" width={21} height={19} />
                      </span>
                      <Peep kind="fragile" facing="left" mood="happy" size={34} />
                    </span>
                  ) : id === 'security' ? (
                    <img src={FAVICONS.security.href} alt="" width={44} height={44} />
                  ) : id === 'facts' ? (
                    <span className="hub-facts-pair">
                      <img src={FAVICONS.facts.href} alt="" width={32} height={32} />
                    </span>
                  ) : (
                    <span className="hub-crowds-pair">
                      <img src={CROWDS_SPRITE_URLS.iconRed} alt="" width={30} height={30} />
                      <span className="hub-crowds-link" />
                      <img src={CROWDS_SPRITE_URLS.iconBlue} alt="" width={30} height={30} />
                    </span>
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
                  onClick={() => onSelectEpisode(id)}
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
