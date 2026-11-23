import { HandButton } from '../components/HandButton';

interface SchoolSplashSceneProps {
  onStart: () => void;
}

/**
 * 《数字怎么说话》雕塑感极简封面：
 * 复用同款 SplashNetworkCanvas 漂浮小人连线网，中央纯大字标题 + 开始按钮。
 */
export function SchoolSplashScene({ onStart }: SchoolSplashSceneProps) {
  return (
    <div className="slide splash-slide">
      <div className="splash-center">
        <h1 className="splash-h1">
          <span className="splash-h1-top">数字</span>
          <span className="splash-h1-bottom">怎么说话</span>
        </h1>
        <p className="school-splash-sub">小镇学堂篇 · How Numbers Speak</p>
        <div className="splash-cta-wrap">
          <HandButton variant="outline" size="lg" rays onClick={onStart}>
            开始 →
          </HandButton>
        </div>
      </div>
    </div>
  );
}
