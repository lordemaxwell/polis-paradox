import { HandButton } from '../components/HandButton';
import type { EpisodeMeta } from '../core/episodes';

interface SplashSceneProps {
  episode: EpisodeMeta;
  onStart: () => void;
}

export function SplashScene({ episode, onStart }: SplashSceneProps) {
  const { id, fullTitle, subtitleTag, englishTitle } = episode;
  const titleClass = fullTitle.length > 5 ? 'splash-h1 splash-h1--long' : 'splash-h1';

  return (
    <div className="slide splash-slide">
      <div className="splash-center">
        <h1 className={titleClass}>{fullTitle}</h1>
        {(id === 'school' || id === 'liberty' || id === 'facts') && (
          <p className="splash-subtitle">{subtitleTag} · <span lang="en">{englishTitle}</span></p>
        )}
        <HandButton className="splash-start" rays onClick={onStart}>
          开始 <span aria-hidden="true">→</span>
        </HandButton>
      </div>
    </div>
  );
}
