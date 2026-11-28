import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import {
  VOUCHER_CHILDREN,
  VOUCHER_SCHOOLS,
  type VoucherChild,
  type VoucherSchool,
} from '../core/efficiencyData';
import { playSound } from '../core/sound';

interface EffVoucherSceneProps {
  onFinish: () => void;
}

/**
 * 阶段二 A：《择校券的自愿交换魔法》（30 秒热身）
 * 投入完全不变（仍是 3 张教育券），但只要让 3 位孩子按各自偏好匹配心仪的特色小校，
 * 主观产出（满意度）立刻从 3/9 跃升到 9/9 —— 诚实展现自由市场理论最迷人的核心逻辑。
 */
export function EffVoucherScene({ onFinish }: EffVoucherSceneProps) {
  const [assignments, setAssignments] = useState<Record<VoucherChild['id'], VoucherSchool['id']>>({
    craft: 'art',
    quiet: 'workshop',
    story: 'reading',
  });
  const [selectedChild, setSelectedChild] = useState<VoucherChild['id'] | null>('craft');

  const matchedCount = VOUCHER_CHILDREN.filter((c) => assignments[c.id] === c.bestSchoolId).length;
  const subjectiveOutput = 3 + matchedCount * 2; // 3 -> 5 -> 7 -> 9
  const allMatched = matchedCount === VOUCHER_CHILDREN.length;

  function assignChildToSchool(childId: VoucherChild['id'], schoolId: VoucherSchool['id']) {
    const child = VOUCHER_CHILDREN.find((c) => c.id === childId);
    if (!child) return;
    setAssignments((prev) => ({ ...prev, [childId]: schoolId }));
    const isHit = child.bestSchoolId === schoolId;
    if (isHit) {
      const nextMatched = VOUCHER_CHILDREN.filter((c) =>
        c.id === childId ? true : assignments[c.id] === c.bestSchoolId,
      ).length;
      playSound(nextMatched === 3 ? 'coin_get' : 'score_tick', { step: nextMatched });
      const nextUnmatched = VOUCHER_CHILDREN.find(
        (c) => c.id !== childId && assignments[c.id] !== c.bestSchoolId,
      );
      setSelectedChild(nextUnmatched ? nextUnmatched.id : null);
    } else {
      playSound('squeak');
    }
  }

  function handleAutoMatchAll() {
    setAssignments({ craft: 'workshop', quiet: 'reading', story: 'art' });
    setSelectedChild(null);
    playSound('coin_get');
  }

  const activeChildObj = selectedChild
    ? VOUCHER_CHILDREN.find((c) => c.id === selectedChild) ?? null
    : null;

  return (
    <div className="slide eff-voucher-slide">
      <div className="eff-top-bar">
        <span className="eff-step-pill">择校券实验 · 投入不变，产出能变大吗？</span>
        <p className="eff-top-copy" aria-live="polite">
          {allMatched ? (
            <>
              一分钱都没多花，但因为<b>自愿匹配了各自偏好</b>，全员满意度从 3 跃升到 9——这就是市场理论最迷人的地方。
            </>
          ) : (
            <>
              镇上给 3 位孩子各发了 1 张择校券。现在他们被一刀切分错了校——<b>先选一位孩子，再点右边最合他心意的特色校</b>：
            </>
          )}
        </p>
      </div>

      {/* 顶部精简公式条：直观看到分母锁定不变，分子凭空变大 */}
      <div className="eff-inline-formula" aria-live="polite">
        <div className="eff-if-term">
          <small>分子 · 主观产出（满意度）</small>
          <strong className={allMatched ? 'eff-if-num--hit' : ''}>{subjectiveOutput} / 9</strong>
        </div>
        <span className="eff-if-op">÷</span>
        <div className="eff-if-term">
          <small>分母 · 总投入（固定不变）</small>
          <strong>3 张择校券</strong>
        </div>
        <span className="eff-if-op">=</span>
        <div className="eff-if-term eff-if-term--res">
          <small>效率变化</small>
          <strong className={allMatched ? 'eff-if-num--hit' : ''}>
            {matchedCount === 0 ? '1.0×' : matchedCount === 1 ? '1.7×' : matchedCount === 2 ? '2.3×' : '3.0×'}
          </strong>
        </div>
      </div>

      {/* 左右配对舞台 */}
      <div className="eff-voucher-arena">
        {/* 左：3 位持券孩子 */}
        <div className="eff-voucher-col" role="group" aria-label="选择一位持券学生">
          <span className="eff-col-title">1. 手拿择校券的 3 个孩子</span>
          {VOUCHER_CHILDREN.map((child) => {
            const curSchool = VOUCHER_SCHOOLS.find((s) => s.id === assignments[child.id]);
            const isMatched = assignments[child.id] === child.bestSchoolId;
            const isSelected = selectedChild === child.id;
            return (
              <button
                key={child.id}
                type="button"
                className={`eff-child-card ${isSelected ? 'eff-child-card--sel' : ''} ${isMatched ? 'eff-child-card--ok' : ''}`}
                aria-pressed={isSelected}
                onClick={() => {
                  setSelectedChild(child.id);
                  playSound('click');
                }}
              >
                <Peep
                  kind={child.kind}
                  facing="right"
                  mood={isMatched ? 'happy' : 'sad'}
                  size={52}
                />
                <div className="eff-child-copy">
                  <div className="eff-child-head">
                    <strong>{child.name}</strong>
                    <span className={`eff-assign-chip ${isMatched ? 'eff-assign-chip--ok' : ''}`}>
                      当前：{curSchool?.name}
                    </span>
                  </div>
                  <p>{isMatched ? `“${child.happyQuote}”` : `心愿：${child.wish}`}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* 右：3 所特色民办校 */}
        <div className="eff-voucher-col" role="group" aria-label="选择目标特色学校">
          <span className="eff-col-title">
            2. {activeChildObj ? `把「${activeChildObj.name}」送进哪所学校？` : '3 所自由竞争的特色小校'}
          </span>
          {VOUCHER_SCHOOLS.map((school) => {
            const seated = VOUCHER_CHILDREN.filter((c) => assignments[c.id] === school.id);
            const isBestForSelected = activeChildObj?.bestSchoolId === school.id;
            return (
              <button
                key={school.id}
                type="button"
                className={`eff-school-card ${activeChildObj ? 'eff-school-card--pickable' : ''} ${isBestForSelected ? 'eff-school-card--hint' : ''}`}
                disabled={!activeChildObj}
                onClick={() => {
                  if (activeChildObj) assignChildToSchool(activeChildObj.id, school.id);
                }}
              >
                <div className="eff-school-head">
                  <strong style={{ color: school.accent }}>{school.name}</strong>
                  <span className="eff-school-spec">{school.specialty}</span>
                </div>
                <div className="eff-school-seated">
                  {seated.length === 0 ? (
                    <small className="eff-empty-seat">空席待选</small>
                  ) : (
                    seated.map((c) => {
                      const ok = c.bestSchoolId === school.id;
                      return (
                        <span key={c.id} className={`eff-seat-pill ${ok ? 'eff-seat-pill--ok' : ''}`}>
                          {c.name.slice(-2)} {ok ? '✓ 满意' : '· 不合拍'}
                        </span>
                      );
                    })
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 底栏 */}
      <div className="eff-voucher-foot">
        {allMatched ? (
          <>
            <span className="eff-voucher-takeaway">
              <Sparkles size={15} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
              听起来太完美了——那如果真的放开民办校自由竞争，自己坐上校长椅子又会遇到什么？
            </span>
            <HandButton variant="outline" size="lg" rays onClick={onFinish}>
              坐上民办校长的椅子 →
            </HandButton>
          </>
        ) : (
          <>
            <span className="eff-voucher-takeaway">
              点左边不开心的小人，再点右边对应特色校，看看总投入不变时满意度怎么变。
            </span>
            <HandButton variant="subtle" size="sm" onClick={handleAutoMatchAll}>
              一键全部自愿匹配
            </HandButton>
          </>
        )}
      </div>
    </div>
  );
}
