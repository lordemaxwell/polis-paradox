import { HandButton } from '../components/HandButton';

interface NumbersSplashSceneProps {
  onStart: () => void;
}

/**
 * 与《公平的进化》完全一致的雕塑感极简封面构图：
 * 四周为 SplashNetworkCanvas 同心环动态漂浮小人连线网，中央只放纯标题与开始按钮。
 */
export function NumbersSplashScene({ onStart }: NumbersSplashSceneProps) {
  return (
    <div className="slide splash-slide">
      <div className="splash-center">
        <h1 className="splash-h1">
          <span className="splash-h1-top">数字</span>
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
