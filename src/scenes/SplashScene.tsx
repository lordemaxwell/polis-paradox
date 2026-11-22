import { HandButton } from '../components/HandButton';

interface SplashSceneProps {
  onStart: () => void;
}

/**
 * 100% 还原《信任的进化》原版 0_Slides_Intro.js 封面构图：
 * 四周为 SplashNetworkCanvas 的同心环动态漂浮小人连线网，中央只放紧凑雕塑性堆叠纯标题与开始按钮。
 */
export function SplashScene({ onStart }: SplashSceneProps) {
  return (
    <div className="slide splash-slide">
      <div className="splash-center">
        <h1 className="splash-h1">
          <span className="splash-h1-top">公平</span>
          <span className="splash-h1-bottom">的进化</span>
        </h1>
        <div className="splash-cta-wrap">
          <HandButton variant="outline" size="lg" rays onClick={onStart}>
            开始 →
          </HandButton>
        </div>
      </div>
    </div>
  );
}
