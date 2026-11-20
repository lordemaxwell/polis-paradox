import React, { useState } from 'react';
import { Critter } from '../components/Critter';
import { KnifeCanvas } from '../components/KnifeCanvas';
import { Mood } from '../types';

interface Scene1Props {
  onComplete: () => void;
  onBack: () => void;
}

export const Scene1_Size: React.FC<Scene1Props> = ({ onComplete, onBack }) => {
  const [isCut, setIsCut] = useState(false);
  const [moodA, setMoodA] = useState<Mood>('neutral');
  const [moodB, setMoodB] = useState<Mood>('neutral');
  const [dialogueA, setDialogueA] = useState<string | undefined>();
  const [dialogueB, setDialogueB] = useState<string | undefined>();
  const [cutType, setCutType] = useState<'EQUAL_SLICES' | 'EQUAL_MEALS' | 'OTHER' | null>(null);

  const handleCut = ({ leftPercent, rightPercent }: { leftPercent: number; rightPercent: number }) => {
    setIsCut(true);

    if (leftPercent >= 40 && leftPercent <= 60) {
      // 物理等分 (Equal Slices)
      setCutType('EQUAL_SLICES');
      setMoodA('happy');
      setMoodB('crying');
      setDialogueA('一人一半，挑不出毛病！');
      setDialogueB('才塞牙缝…我快饿死了！😭');
    } else if (leftPercent <= 30 && rightPercent >= 70) {
      // 按需等饱 (Equal Meals / Need)
      setCutType('EQUAL_MEALS');
      setMoodA('angry');
      setMoodB('happy');
      setDialogueA('凭什么胖子就能多分4倍？！😡');
      setDialogueB('呼…终于能吃个半饱了！😋');
    } else {
      // 其它极端切法
      setCutType('OTHER');
      setMoodA(leftPercent < 30 ? 'crying' : 'happy');
      setMoodB(rightPercent < 30 ? 'angry' : 'neutral');
      setDialogueA(leftPercent < 30 ? '这也太少了吧！' : '哈哈我赚了！');
      setDialogueB(rightPercent < 30 ? '你在打发叫花子吗？' : '还行吧…');
    }
  };

  const handleReset = () => {
    setIsCut(false);
    setMoodA('neutral');
    setMoodB('neutral');
    setDialogueA(undefined);
    setDialogueB(undefined);
    setCutType(null);
  };

  return (
    <div className="flex flex-col items-center max-w-3xl mx-auto px-4 py-8">
      {/* 关卡头 */}
      <div className="text-center mb-6">
        <span className="inline-block px-3 py-1 bg-rose-100 text-rose-800 text-xs font-bold rounded-full mb-2">
          第一关 · 体型之争
        </span>
        <h2 className="text-2xl md:text-3xl font-black text-doodle-black">
          大胃怪与小雀斑
        </h2>
        <p className="mt-2 text-sm md:text-base text-gray-600">
          这次来了一位巨大的食客。请重新为他们切分这块蛋糕。
        </p>
      </div>

      {/* 舞台 */}
      <div className="w-full flex items-center justify-around my-4">
        {/* 小雀斑 */}
        <div className="w-1/4 flex justify-center">
          <Critter
            name="小雀斑"
            tag="普通胃口 (1x)"
            color="#93C5FD"
            scale={0.9}
            mood={moodA}
            dialogue={dialogueA}
          />
        </div>

        {/* 蛋糕 */}
        <div className="w-2/4 flex justify-center">
          <KnifeCanvas onCut={handleCut} isCut={isCut} onReset={handleReset} />
        </div>

        {/* 大胃怪 */}
        <div className="w-1/4 flex justify-center">
          <Critter
            name="大胃怪"
            tag="巨型胃口 (4x)"
            color="#F87171"
            scale={1.4}
            mood={moodB}
            dialogue={dialogueB}
          />
        </div>
      </div>

      {/* 理论顿悟卡片 */}
      {cutType && (
        <div className="mt-8 p-6 bg-white border-3 border-doodle-black rounded-2xl shadow-doodle max-w-xl animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">⚖️</span>
            <h3 className="text-lg font-black text-doodle-black">
              {cutType === 'EQUAL_SLICES' && '你选择了【物理切块均等 (Equal Slices)】'}
              {cutType === 'EQUAL_MEALS' && '你选择了【饱腹感均等 (Equal Meals / Need)】'}
              {cutType === 'OTHER' && '无论怎么切，争端已经发生！'}
            </h3>
          </div>

          <p className="text-sm text-gray-700 leading-relaxed">
            {cutType === 'EQUAL_SLICES' && (
              <>
                虽然每个人拿到了一样重的蛋糕，但大胃怪的生命基础代谢远远未被满足。
                <strong>“同等的对待，在此刻制造了极度的不平等。”</strong>
              </>
            )}
            {cutType === 'EQUAL_MEALS' && (
              <>
                为了让大胃怪不挨饿，你给了他 75% 的蛋糕。但小雀斑愤怒地抗议：
                <strong>“长得大难道是一种特权吗？凭什么让我的蛋糕去补贴他的体型？”</strong>
              </>
            )}
            {cutType === 'OTHER' && (
              <>
                你可以试着重切一刀，分别体验 <strong>50:50（切块平等）</strong> 与 <strong>25:75（按需平等）</strong> 带来的两种截然相反的正义控诉。
              </>
            )}
          </p>

          <div className="mt-4 pt-3 border-t-2 border-dashed border-gray-200 text-xs text-gray-500 italic">
            📖 Deborah Stone《政策悖论》：当对象的生理/处境需求不同，“切块均等”与“结果均等”不可兼得。
          </div>

          <div className="mt-5 flex justify-between items-center">
            <button
              onClick={onBack}
              className="text-xs text-gray-500 hover:text-black font-bold underline"
            >
              ⬅️ 返回上一关
            </button>
            <button
              onClick={onComplete}
              className="px-5 py-2 bg-amber-400 hover:bg-amber-300 text-doodle-black font-black border-2 border-doodle-black rounded-full shadow-doodle active:translate-y-0.5 active:shadow-none transition-all"
            >
              进入第二关：汗水与功绩 ➡️
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
