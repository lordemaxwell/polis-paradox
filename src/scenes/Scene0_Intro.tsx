import React, { useState } from 'react';
import { Critter } from '../components/Critter';
import { KnifeCanvas } from '../components/KnifeCanvas';
import { Mood } from '../types';
import confetti from 'canvas-confetti';

interface Scene0Props {
  onComplete: () => void;
}

export const Scene0_Intro: React.FC<Scene0Props> = ({ onComplete }) => {
  const [isCut, setIsCut] = useState(false);
  const [moodA, setMoodA] = useState<Mood>('neutral');
  const [moodB, setMoodB] = useState<Mood>('neutral');
  const [dialogueA, setDialogueA] = useState<string | undefined>();
  const [dialogueB, setDialogueB] = useState<string | undefined>();
  const [isSuccess, setIsSuccess] = useState(false);

  const handleCut = ({ leftPercent, rightPercent }: { leftPercent: number; rightPercent: number }) => {
    setIsCut(true);

    // 判定是否接近 50:50 等分 (42% ~ 58%)
    if (leftPercent >= 42 && leftPercent <= 58) {
      setMoodA('happy');
      setMoodB('happy');
      setDialogueA('好耶！一人一半！🎉');
      setDialogueB('真公平！太好吃了！😋');
      setIsSuccess(true);
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    } else if (leftPercent > 58) {
      setMoodA('chewing');
      setMoodB('crying');
      setDialogueA('哈哈！我的好大一块！');
      setDialogueB('呜呜…为什么我的这么小？😭');
      setIsSuccess(false);
    } else {
      setMoodA('crying');
      setMoodB('chewing');
      setDialogueA('不公平！我的太少了！😭');
      setDialogueB('哈哈！我赚大啦！');
      setIsSuccess(false);
    }
  };

  const handleReset = () => {
    setIsCut(false);
    setMoodA('neutral');
    setMoodB('neutral');
    setDialogueA(undefined);
    setDialogueB(undefined);
    setIsSuccess(false);
  };

  return (
    <div className="flex flex-col items-center max-w-3xl mx-auto px-4 py-8">
      {/* 关卡头与引导 */}
      <div className="text-center mb-8">
        <span className="inline-block px-3 py-1 bg-amber-100 text-amber-800 text-xs font-bold rounded-full mb-2">
          序幕 · 最直觉的切法
        </span>
        <h2 className="text-2xl md:text-3xl font-black text-doodle-black">
          每个人都懂得如何“平分”
        </h2>
        <p className="mt-2 text-sm md:text-base text-gray-600">
          桌上有两个一模一样的小伙伴。试着用鼠标划一刀，把蛋糕“公平”地分给他们。
        </p>
      </div>

      {/* 核心舞台：左小人 - 蛋糕 - 右小人 */}
      <div className="w-full flex items-center justify-around my-6">
        {/* 左侧小人 */}
        <div className="w-1/4 flex justify-center">
          <Critter
            name="小蓝 A"
            tag="食客"
            color="#60A5FA"
            scale={1}
            mood={moodA}
            dialogue={dialogueA}
          />
        </div>

        {/* 中间切蛋糕画布 */}
        <div className="w-2/4 flex justify-center">
          <KnifeCanvas onCut={handleCut} isCut={isCut} onReset={handleReset} />
        </div>

        {/* 右侧小人 */}
        <div className="w-1/4 flex justify-center">
          <Critter
            name="小蓝 B"
            tag="食客"
            color="#93C5FD"
            scale={1}
            mood={moodB}
            dialogue={dialogueB}
          />
        </div>
      </div>

      {/* 结算与理论揭示 */}
      {isSuccess && (
        <div className="mt-8 p-6 bg-white border-3 border-doodle-black rounded-2xl shadow-doodle text-center animate-fade-in max-w-lg">
          <div className="text-lg font-bold text-doodle-black">
            “数人头，切等份” —— 这似乎是人类对公平最原始的理解。
          </div>
          <p className="mt-2 text-xs md:text-sm text-gray-600">
            当所有人的胃口、处境、贡献完全相同时，均分是无可争议的。但现实世界中，真的存在两个完全相同的个体吗？
          </p>
          <button
            onClick={onComplete}
            className="mt-5 px-6 py-2.5 bg-amber-400 hover:bg-amber-300 text-doodle-black font-black border-2 border-doodle-black rounded-full shadow-doodle active:translate-y-0.5 active:shadow-none transition-all"
          >
            进入第一关：意外的食客 ➡️
          </button>
        </div>
      )}
    </div>
  );
};
