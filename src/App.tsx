import React, { useState } from 'react';
import { Scene0_Intro } from './scenes/Scene0_Intro';
import { Scene1_Size } from './scenes/Scene1_Size';
import { SceneId } from './types';
import { Sparkles, RotateCcw } from 'lucide-react';

export const App: React.FC = () => {
  const [currentScene, setCurrentScene] = useState<SceneId>('intro');

  return (
    <div className="min-h-screen flex flex-col justify-between p-4 md:p-8">
      {/* 顶部状态栏 */}
      <header className="max-w-4xl w-full mx-auto flex items-center justify-between py-4 border-b-2 border-doodle-black/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-400 border-2 border-doodle-black rounded-xl shadow-doodle-sm flex items-center justify-center text-xl font-black">
            🍰
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-doodle-black">
              完美切分 <span className="text-xs md:text-sm font-bold text-gray-500">The Perfect Slice</span>
            </h1>
            <p className="text-xs text-gray-500">关于“公平”的交互式探索指南</p>
          </div>
        </div>

        {/* 关卡与重置 */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold px-3 py-1 bg-white border border-doodle-black rounded-full shadow-doodle-sm">
            {currentScene === 'intro' && '序幕：几何均分'}
            {currentScene === 'size' && '关卡 1：体型之争'}
            {currentScene === 'merit' && '关卡 2：汗水与功绩 (施工中)'}
          </span>
          <button
            onClick={() => setCurrentScene('intro')}
            title="重新开始"
            className="p-2 bg-white hover:bg-gray-100 border border-doodle-black rounded-full shadow-doodle-sm active:translate-y-0.5 transition-all"
          >
            <RotateCcw className="w-4 h-4 text-doodle-black" />
          </button>
        </div>
      </header>

      {/* 主体交互区域 */}
      <main className="flex-1 flex items-center justify-center my-6">
        {currentScene === 'intro' && (
          <Scene0_Intro onComplete={() => setCurrentScene('size')} />
        )}
        {currentScene === 'size' && (
          <Scene1_Size
            onComplete={() => setCurrentScene('merit')}
            onBack={() => setCurrentScene('intro')}
          />
        )}
        {currentScene === 'merit' && (
          <div className="p-8 bg-white border-3 border-doodle-black rounded-3xl shadow-doodle text-center max-w-md mx-auto">
            <Sparkles className="w-12 h-12 text-amber-500 mx-auto mb-4 animate-bounce" />
            <h3 className="text-xl font-black text-doodle-black mb-2">第二关：汗水与功绩</h3>
            <p className="text-sm text-gray-600 mb-6">
              第一阶段原型已成功跑通！接下来将引入“烤蛋糕的劳动者”与“先天残疾的小怪”，探索按劳分配与弱势保护的悖论。
            </p>
            <button
              onClick={() => setCurrentScene('size')}
              className="px-5 py-2 text-xs font-bold text-gray-700 bg-gray-100 border border-doodle-black rounded-full hover:bg-gray-200"
            >
              ⬅️ 返回第一关重玩
            </button>
          </div>
        )}
      </main>

      {/* 底部致敬与理论溯源 */}
      <footer className="max-w-4xl w-full mx-auto text-center py-4 text-xs text-gray-500 border-t border-gray-200">
        <p>
          灵感致敬：<a href="https://github.com/ncase/trust" target="_blank" rel="noreferrer" className="underline font-bold text-doodle-black">Nicky Case《信任的进化》</a> 
          &nbsp;·&nbsp; 理论原著：Deborah Stone《政策悖论》
        </p>
      </footer>
    </div>
  );
};
