import { useState } from 'react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { SCHOOL_ROLES, SCHOOL_TIMETABLE } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolTimetableSceneProps {
  onFinish: () => void;
}

/**
 * 第 6 节核心装置 ④：《经费挂钩：消失的体育与美术课》
 * 三步递进剧场：
 * 0 初始态：五彩课表 + 活泼小人
 * 1 经费强挂钩主科达标率：体育⚽/美术🎨/音乐🎵 全部啪啪贴上黑胶带改成「刷题课」
 * 2 允许自定校考熟练线（NCLB）：及格线从 75 降到 60，压线王贴纸躺平
 * 3 冲刺 95% 分流慢热生（Cream-skimming）：蓝帽小玻璃被挪进“旁听角”，账面 96% 喜报炸裂！
 */
export function SchoolTimetableScene({ onFinish }: SchoolTimetableSceneProps) {
  const [step, setStep] = useState<0 | 1 | 2 | 3>(0);

  const passRate = step === 0 ? 68 : step === 1 ? 82 : step === 2 ? 89 : 96;
  const vitality = step === 0 ? 88 : step === 1 ? 48 : step === 2 ? 42 : 32;
  const fragileKept = step < 3 ? 100 : 0;

  function triggerStep(next: 1 | 2 | 3) {
    setStep(next);
    if (next === 1) playSound('tape_rip');
    else if (next === 2) playSound('evil_laugh');
    else playSound('squeak');
  }

  return (
    <div className="slide school-timetable-slide">
      {/* 左半屏：手绘周一～周五课程表 + 教室里的 5 类彩帽小人 */}
      <div className="tt-left">
        <div className="tt-header-row">
          <span className="tt-title">小镇学堂 · 周课程表</span>
          <span className={`tt-cutoff-chip ${step >= 2 ? 'tt-cutoff-chip--low' : ''}`}>
            {step >= 2 ? '校考熟练线：75 → 60 分（已下调）' : '校考熟练线：75 分'}
          </span>
        </div>

        <div className="tt-grid" aria-label="小镇学堂周一到周五课程表">
          {['周一', '周二', '周三', '周四', '周五'].map((d) => (
            <div className="tt-day-head" key={d}>
              {d}
            </div>
          ))}
          {SCHOOL_TIMETABLE.map((slot) => {
            const taped = step >= 1 && slot.kind === 'joy';
            return (
              <div
                key={slot.id}
                className={`tt-cell ${taped ? 'tt-cell--taped' : ''}`}
                style={{ backgroundColor: taped ? '#f1f1f1' : slot.color }}
              >
                <span className="tt-icon" aria-hidden="true">
                  {slot.icon}
                </span>
                <span className="tt-subj">{slot.subject}</span>
                {taped && <span className="tt-tape-strip">刷题提分</span>}
              </div>
            );
          })}
        </div>

        {/* 教室小人区域：第 3 步时蓝帽小玻璃被挪去最右侧灰暗“不计考核旁听角” */}
        <div className="tt-classroom">
          <div className="tt-main-desk">
            {(['workhorse', 'optimizer', 'sloth', 'gambler'] as const).map((k) => {
              const mood =
                step === 0
                  ? 'happy'
                  : k === 'workhorse'
                    ? 'sad'
                    : k === 'optimizer' || (k === 'sloth' && step >= 2)
                      ? 'smug'
                      : 'neutral';
              return (
                <div className="tt-peep-slot" key={k}>
                  <Peep
                    kind={k}
                    facing="front"
                    mood={mood}
                    disguised={k === 'sloth' && step >= 2}
                    size={48}
                  />
                  <span style={{ color: SCHOOL_ROLES[k].color }}>{SCHOOL_ROLES[k].name}</span>
                </div>
              );
            })}
            {step < 3 && (
              <div className="tt-peep-slot">
                <Peep kind="fragile" facing="front" mood={step === 0 ? 'happy' : 'sad'} size={48} />
                <span style={{ color: SCHOOL_ROLES.fragile.color }}>小玻璃</span>
              </div>
            )}
          </div>

          <div className={`tt-corner-box ${step >= 3 ? 'tt-corner-box--full' : ''}`}>
            <span className="tt-corner-label">不计考核旁听角</span>
            {step >= 3 ? (
              <div className="tt-corner-exiled">
                <Peep kind="fragile" facing="left" mood="sad" size={44} />
                <small>已移出分母</small>
              </div>
            ) : (
              <small className="tt-corner-empty">空</small>
            )}
          </div>
        </div>
      </div>

      {/* 右半屏：三连仪表 + 叙事 + 三步剧变按钮 */}
      <div className="tt-right">
        <div className={`dual-gauge ${step >= 1 ? 'dual-gauge--warn' : ''}`}>
          <div className="dual-gauge-row">
            <span className="dual-gauge-label">官方达标率</span>
            <div className="dual-gauge-track">
              <div className="dual-gauge-fill dual-gauge-fill--kpi" style={{ width: `${passRate}%` }} />
            </div>
            <strong className="dual-gauge-val" style={{ color: '#6C5CE7' }}>
              {passRate}%
            </strong>
          </div>
          <div className="dual-gauge-row">
            <span className="dual-gauge-label">活力与创造力</span>
            <div className="dual-gauge-track">
              <div
                className={`dual-gauge-fill ${vitality < 55 ? 'dual-gauge-fill--bad' : 'dual-gauge-fill--real'}`}
                style={{ width: `${vitality}%` }}
              />
            </div>
            <strong
              className="dual-gauge-val"
              style={{ color: vitality < 55 ? '#CC2929' : '#D9820B' }}
            >
              {vitality}%
            </strong>
          </div>
          <div className="dual-gauge-row">
            <span className="dual-gauge-label">小玻璃在班率</span>
            <div className="dual-gauge-track">
              <div
                className={`dual-gauge-fill ${fragileKept === 0 ? 'dual-gauge-fill--bad' : ''}`}
                style={{ width: `${fragileKept}%`, backgroundColor: fragileKept > 0 ? '#4089DD' : undefined }}
              />
            </div>
            <strong
              className="dual-gauge-val"
              style={{ color: fragileKept === 0 ? '#CC2929' : '#4089DD' }}
            >
              {fragileKept}%
            </strong>
          </div>
        </div>

        <p className="tt-narration" aria-live="polite">
          {step === 0 && (
            <>
              镇上决定：下学期把<b>学堂经费与奖金直接挂钩“主科达标率”</b>！不需要造假一个数字，按下面三步看看学堂会怎样自我变形：
            </>
          )}
          {step === 1 && (
            <>
              <b>体育、美术、音乐课全被贴上胶带改成刷题课！</b>因为它们难打分、不加达标率。达标率飙上 <b>82%</b>，孩子们的笑容却消失了一半。
            </>
          )}
          {step === 2 && (
            <>
              离 90% 还差一点？学堂悄悄把<b>校考熟练线从 75 降到 60</b>（原著 NCLB 法案真实套路）！压线王贴上“达标”纸条继续躺平。
            </>
          )}
          {step === 3 && (
            <>
              为了冲上 95% 模范校，最后一步开启<b>“挑肥拣瘦（Cream-skimming）”</b>——把蓝帽小玻璃请进不计考核的旁听角！墙上挂起 <b>96% 大红喜报</b>，教室却彻底空心了。
            </>
          )}
        </p>

        <div className="step-stack">
          <HandButton variant="step" wide disabled={step !== 0} onClick={() => triggerStep(1)}>
            1) 经费与主科达标率强挂钩
          </HandButton>
          <HandButton variant="step" wide disabled={step !== 1} onClick={() => triggerStep(2)}>
            2) 允许自定校考“熟练线”
          </HandButton>
          <HandButton variant="step" wide disabled={step !== 2} onClick={() => triggerStep(3)}>
            3) 冲刺 95%：分流慢热生
          </HandButton>
        </div>

        {step >= 3 && (
          <div className="tt-continue-row">
            <HandButton variant="subtle" size="sm" onClick={() => setStep(0)}>
              重看变形
            </HandButton>
            <HandButton variant="outline" size="lg" rays onClick={onFinish}>
              如果反过来，让学生评老师呢？ →
            </HandButton>
          </div>
        )}
      </div>
    </div>
  );
}
