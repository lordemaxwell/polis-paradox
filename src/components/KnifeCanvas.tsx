import React, { useRef, useState, useEffect } from 'react';
import { calculateCircleCut, Point } from '../core/geometry';

interface KnifeCanvasProps {
  onCut: (result: { leftPercent: number; rightPercent: number }) => void;
  isCut: boolean;
  onReset: () => void;
}

export const KnifeCanvas: React.FC<KnifeCanvasProps> = ({ onCut, isCut, onReset }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [currentPoint, setCurrentPoint] = useState<Point | null>(null);
  const [cutResult, setCutResult] = useState<{ leftPercent: number; rightPercent: number } | null>(null);

  const CAKE_CENTER = { x: 160, y: 160 };
  const CAKE_RADIUS = 110;

  // 鼠标拖拽划线事件
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isCut) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setStartPoint({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setCurrentPoint(null);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!startPoint || isCut) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCurrentPoint({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  const handleMouseUp = () => {
    if (!startPoint || !currentPoint || isCut) {
      setStartPoint(null);
      setCurrentPoint(null);
      return;
    }

    const result = calculateCircleCut(CAKE_CENTER, CAKE_RADIUS, startPoint, currentPoint);
    setCutResult(result);
    onCut(result);
    setStartPoint(null);
    setCurrentPoint(null);
  };

  // 重置
  useEffect(() => {
    if (!isCut) {
      setCutResult(null);
    }
  }, [isCut]);

  return (
    <div className="flex flex-col items-center">
      {/* 提示文案 */}
      <div className="mb-2 text-sm text-gray-500 font-medium">
        {!isCut ? '👉 鼠标按住并在蛋糕上划一条切线' : '✨ 切割完成！观察小人们的反应'}
      </div>

      <div
        ref={containerRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className={`relative w-[320px] h-[320px] bg-white rounded-3xl border-3 border-doodle-black shadow-doodle select-none overflow-hidden ${
          !isCut ? 'cursor-crosshair' : 'cursor-default'
        }`}
      >
        <svg width="320" height="320" className="absolute inset-0">
          <defs>
            {/* 蛋糕纹理 */}
            <pattern id="spongePattern" width="16" height="16" patternUnits="userSpaceOnUse">
              <circle cx="8" cy="8" r="1.5" fill="#F59E0B" opacity="0.4" />
            </pattern>
          </defs>

          {/* 蛋糕主体 */}
          <g className={`transition-all duration-500 ${isCut ? 'opacity-90' : ''}`}>
            {/* 蛋糕外盘/阴影 */}
            <circle
              cx={CAKE_CENTER.x}
              cy={CAKE_CENTER.y + 6}
              r={CAKE_RADIUS}
              fill="#E5E7EB"
            />

            {/* 蛋糕本体（草莓奶油黄蛋糕） */}
            <circle
              cx={CAKE_CENTER.x}
              cy={CAKE_CENTER.y}
              r={CAKE_RADIUS}
              fill="#FEF3C7"
              stroke="#262626"
              strokeWidth="4"
            />
            {/* 蛋糕海绵层点缀 */}
            <circle
              cx={CAKE_CENTER.x}
              cy={CAKE_CENTER.y}
              r={CAKE_RADIUS - 8}
              fill="url(#spongePattern)"
            />

            {/* 顶层草莓与裱花点缀 */}
            <circle cx={CAKE_CENTER.x} cy={CAKE_CENTER.y} r="18" fill="#F43F5E" stroke="#262626" strokeWidth="2.5" />
            <circle cx={CAKE_CENTER.x - 45} cy={CAKE_CENTER.y - 20} r="12" fill="#F43F5E" stroke="#262626" strokeWidth="2" />
            <circle cx={CAKE_CENTER.x + 45} cy={CAKE_CENTER.y - 20} r="12" fill="#F43F5E" stroke="#262626" strokeWidth="2" />
            <circle cx={CAKE_CENTER.x - 30} cy={CAKE_CENTER.y + 40} r="12" fill="#F43F5E" stroke="#262626" strokeWidth="2" />
            <circle cx={CAKE_CENTER.x + 30} cy={CAKE_CENTER.y + 40} r="12" fill="#F43F5E" stroke="#262626" strokeWidth="2" />
          </g>

          {/* 正在划线的切刀虚线 */}
          {startPoint && currentPoint && (
            <line
              x1={startPoint.x}
              y1={startPoint.y}
              x2={currentPoint.x}
              y2={currentPoint.y}
              stroke="#E11D48"
              strokeWidth="3.5"
              strokeDasharray="6 4"
            />
          )}

          {/* 切割完成后的激光裂痕与占比 */}
          {isCut && cutResult && (
            <g className="animate-pulse">
              <text
                x={CAKE_CENTER.x - 55}
                y={CAKE_CENTER.y + 8}
                fill="#262626"
                fontSize="22"
                fontWeight="900"
                textAnchor="middle"
              >
                {cutResult.leftPercent}%
              </text>
              <text
                x={CAKE_CENTER.x + 55}
                y={CAKE_CENTER.y + 8}
                fill="#262626"
                fontSize="22"
                fontWeight="900"
                textAnchor="middle"
              >
                {cutResult.rightPercent}%
              </text>
            </g>
          )}
        </svg>
      </div>

      {/* 控制按钮 */}
      {isCut && (
        <button
          onClick={onReset}
          className="mt-4 px-4 py-1.5 text-xs font-bold text-gray-600 bg-white border-2 border-doodle-black rounded-full shadow-doodle-sm hover:bg-gray-50 active:translate-y-0.5 active:shadow-none transition-all"
        >
          🔄 重新切一刀
        </button>
      )}
    </div>
  );
};
