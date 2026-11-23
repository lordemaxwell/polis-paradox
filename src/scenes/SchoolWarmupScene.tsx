import { useState } from 'react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { SCHOOL_ROLES, WARMUP_VISITORS } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolWarmupSceneProps {
  onFinish: () => void;
}

/**
 * 第 1 节极简热身：《三把尺子量学堂》（30 秒直觉上手）
 * 同一座小镇学堂、同一班 5 个彩帽小人，三位不同身份的访客依次要你“拿个数出来”，
 * 亲手递出三把不同的标尺，体会“还没算数，选什么来量就已经藏着立场”。
 */
export function SchoolWarmupScene({ onFinish }: SchoolWarmupSceneProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [measured, setMeasured] = useState<string[]>([]);

  const allDone = measured.length >= WARMUP_VISITORS.length;
  const activeVisitor = WARMUP_VISITORS[Math.min(stepIdx, WARMUP_VISITORS.length - 1)];
  const currentMeasured = measured.includes(activeVisitor.id);

  function handleMeasure() {
    if (currentMeasured) return;
    playSound('coin_get');
    const next = [...measured, activeVisitor.id];
    setMeasured(next);
  }

  function handleNextVisitor() {
    if (stepIdx + 1 < WARMUP_VISITORS.length) {
      playSound('page');
      setStepIdx((i) => i + 1);
    } else {
      onFinish();
    }
  }

  return (
    <div className="slide school-warmup-slide">
      <div className="school-top-bar">
        <span className="school-step-pill">热身 · 走进小镇学堂</span>
        <p className="school-top-copy">
          还没开始算数，门口已经排起长队——每个人都说：“请用<b>一个客观数字</b>，告诉我这所学堂办得好不好！”
        </p>
      </div>

      <div className="warmup-stage">
        {/* 左侧：当前来访者与气泡 */}
        <div className="warmup-visitor">
          <div className="warmup-bubble-wrap">
            <div className="comic-bubble" key={activeVisitor.id}>
              {activeVisitor.ask}
            </div>
          </div>
          <Peep
            kind={activeVisitor.kind}
            facing="right"
            mood={currentMeasured ? 'happy' : 'neutral'}
            size={96}
          />
          <strong className="warmup-visitor-name">{activeVisitor.title}</strong>
          <span className="warmup-visitor-count">
            访客 {Math.min(stepIdx + 1, WARMUP_VISITORS.length)} / {WARMUP_VISITORS.length}
          </span>
        </div>

        {/* 右侧：同一座手绘小镇学堂（5 个彩帽小人常驻其中） */}
        <div className="warmup-house-wrap">
          <div className="school-house-frame">
            <svg className="school-roof-svg" viewBox="0 0 460 56" aria-hidden="true">
              <path
                d="M12 52 L230 8 L448 52"
                fill="#FFFFFF"
                stroke="#262626"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="230" cy="31" r="10" fill="#FFE863" stroke="#262626" strokeWidth="2.5" />
            </svg>

            <div className="school-house-body">
              <div className="school-house-sign">小镇学堂 · 20 位学生</div>

              {/* 拉出的标尺结果条 */}
              <div className="warmup-rulers" aria-live="polite">
                {WARMUP_VISITORS.map((v) => {
                  const shown = measured.includes(v.id);
                  return (
                    <div
                      key={v.id}
                      className={`warmup-ruler-tag ${shown ? 'warmup-ruler-tag--on' : ''} ${activeVisitor.id === v.id && shown ? 'warmup-ruler-tag--fresh' : ''}`}
                    >
                      <span className="warmup-ruler-k">{v.measureName}</span>
                      <strong className="warmup-ruler-v">{shown ? v.resultText : '尚未测量'}</strong>
                    </div>
                  );
                })}
              </div>

              {/* 5 个原班彩帽小人在学堂里 */}
              <div className="warmup-peep-row">
                {(['workhorse', 'fragile', 'sloth', 'optimizer', 'gambler'] as const).map((kind) => {
                  const role = SCHOOL_ROLES[kind];
                  const mood =
                    currentMeasured && activeVisitor.id === 'parent'
                      ? 'happy'
                      : currentMeasured && activeVisitor.id === 'rank' && kind === 'fragile'
                        ? 'sad'
                        : 'neutral';
                  return (
                    <div className="warmup-peep-cell" key={kind}>
                      <Peep kind={kind} facing="front" mood={mood} size={60} />
                      <span style={{ color: role.color }}>{role.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="warmup-takeaway" aria-live="polite">
            {currentMeasured ? (
              <>
                <b>{activeVisitor.measureName} = {activeVisitor.resultText}。</b>
                {activeVisitor.takeaway}
              </>
            ) : (
              '点下面按钮，给这位访客递上他要的标尺。'
            )}
          </p>
        </div>
      </div>

      <div className="warmup-actions">
        {!currentMeasured ? (
          <HandButton variant="outline" size="lg" rays onClick={handleMeasure}>
            {activeVisitor.rulerLabel}
          </HandButton>
        ) : !allDone ? (
          <HandButton variant="outline" size="lg" rays onClick={handleNextVisitor}>
            下一位访客 →
          </HandButton>
        ) : (
          <div className="warmup-done-row">
            <span className="warmup-done-note">
              大家争不下，镇长拍板：“别搞复杂，直接数最硬的——多少孩子及格！”
            </span>
            <HandButton variant="outline" size="lg" rays onClick={onFinish}>
              很简单，对吧？ →
            </HandButton>
          </div>
        )}
      </div>
    </div>
  );
}
