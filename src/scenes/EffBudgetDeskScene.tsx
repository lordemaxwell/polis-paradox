import { useState } from 'react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import {
  EFF_ROLES,
  evaluateBudgetDesk,
  type BudgetDeskPlan,
} from '../core/efficiencyData';
import { playSound } from '../core/sound';

interface EffBudgetDeskSceneProps {
  onFinish: () => void;
}

/**
 * 阶段四：《重回清溪镇预算桌》
 * 回到开篇那张清溪镇预算桌，用 3 个直白决策定下你的方案；
 * 顶部同步展示「今年财务账」与「十年社区账」双视角公式，
 * 右侧由 5 位彩帽居民各自平静说出真实感受——不评满分/不及格，呈现每一次效率取舍背后的活人。
 */
export function EffBudgetDeskScene({ onFinish }: EffBudgetDeskSceneProps) {
  const [plan, setPlan] = useState<BudgetDeskPlan>({
    schools: 'bus',
    market: 'rules',
    equity: 'balanced',
  });

  const result = evaluateBudgetDesk(plan);

  function updatePlan<K extends keyof BudgetDeskPlan>(key: K, value: BudgetDeskPlan[K]) {
    setPlan((prev) => ({ ...prev, [key]: value }));
    playSound('toggle');
  }

  return (
    <div className="slide eff-desk-slide">
      <div className="eff-top-bar">
        <span className="eff-step-pill">清溪镇预算桌 · 你的最终方案</span>
        <p className="eff-top-copy">
          现在，你已经看清了分子分母的背面、市场的捷径与十年的账本。拨动这 3 项拍板，看看你的方案帮到了谁、又让谁承担了代价：
        </p>
      </div>

      {/* 顶部双视角 Output ÷ Input 账本 */}
      <div className="eff-dual-ledger" aria-live="polite">
        <div className="eff-ledger-meter">
          <div className="eff-lm-head">
            <span>今年财务账（短期 Output ÷ Input）</span>
            <strong style={{ color: '#6C5CE7' }}>{result.shortTermScore}</strong>
          </div>
          <div className="eff-lm-track">
            <div
              className="eff-lm-fill"
              style={{ width: `${result.shortTermScore}%`, backgroundColor: '#6C5CE7' }}
            />
          </div>
          <small>{result.shortTermNote}</small>
        </div>

        <div className="eff-ledger-meter">
          <div className="eff-lm-head">
            <span>十年社区账（长期育人与信任）</span>
            <strong style={{ color: '#1F8A70' }}>{result.tenYearScore}</strong>
          </div>
          <div className="eff-lm-track">
            <div
              className="eff-lm-fill"
              style={{ width: `${result.tenYearScore}%`, backgroundColor: '#1F8A70' }}
            />
          </div>
          <small>{result.tenYearNote}</small>
        </div>
      </div>

      {/* 主区域：左 3 项拍板，右 5 位镇民平静回应 */}
      <div className="eff-desk-main">
        <div className="eff-desk-decisions">
          {/* 决策 1：山脚小校 */}
          <div className="eff-dec-group">
            <span className="eff-dec-label" id="dec-schools">
              1. 山脚与河边三所小校
            </span>
            <div className="eff-dec-pills" role="group" aria-labelledby="dec-schools">
              {(
                [
                  { id: 'merge', text: '直接合并省钱' },
                  { id: 'bus', text: '合并 + 校车与托管' },
                  { id: 'keep', text: '保留山脚小校' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`eff-dec-btn ${plan.schools === opt.id ? 'eff-dec-btn--on' : ''}`}
                  aria-pressed={plan.schools === opt.id}
                  onClick={() => updatePlan('schools', opt.id)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>

          {/* 决策 2：民办与择校 */}
          <div className="eff-dec-group">
            <span className="eff-dec-label" id="dec-market">
              2. 民办校与择校市场
            </span>
            <div className="eff-dec-pills" role="group" aria-labelledby="dec-market">
              {(
                [
                  { id: 'free', text: '放任自由竞争（不设门槛）' },
                  { id: 'rules', text: '划底线（禁掐尖与「火箭班」小字）' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`eff-dec-btn ${plan.market === opt.id ? 'eff-dec-btn--on' : ''}`}
                  aria-pressed={plan.market === opt.id}
                  onClick={() => updatePlan('market', opt.id)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>

          {/* 决策 3：均衡投入 */}
          <div className="eff-dec-group">
            <span className="eff-dec-label" id="dec-equity">
              3. 薄弱校与助学均衡补贴
            </span>
            <div className="eff-dec-pills" role="group" aria-labelledby="dec-equity">
              {(
                [
                  { id: 'none', text: '各片区自理（0% · 零漏水）' },
                  { id: 'balanced', text: '适度均衡投入（25% · 托底十年）' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`eff-dec-btn ${plan.equity === opt.id ? 'eff-dec-btn--on' : ''}`}
                  aria-pressed={plan.equity === opt.id}
                  onClick={() => updatePlan('equity', opt.id)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </div>

          <p className="eff-desk-moral">
            无论怎么组合，总有人松一口气、也有人皱起眉头——因为怎么定义「投入」与「产出」，本来就只能靠大家坐回同一张民主桌前商量。
          </p>
        </div>

        {/* 右侧：5 位彩帽居民平静表态 */}
        <aside className="eff-desk-voices" aria-label="清溪镇五位居民对当前方案的看法" aria-live="polite">
          {result.reactions.map((item) => {
            const role = EFF_ROLES[item.kind];
            return (
              <div className="eff-voice-row" key={item.kind}>
                <Peep
                  kind={item.kind}
                  facing="right"
                  mood={item.mood}
                  disguised={item.kind === 'sloth' && plan.market === 'free'}
                  size={40}
                />
                <div className="eff-voice-copy">
                  <strong style={{ color: role.color }}>
                    {role.name} · {role.title}
                  </strong>
                  <p>“{item.line}”</p>
                </div>
              </div>
            );
          })}
        </aside>
      </div>

      <div className="eff-desk-foot">
        <span className="eff-progress-hint">
          试试切换不同组合，对比今年财务账与十年社区账的变化。
        </span>
        <HandButton variant="outline" size="lg" rays onClick={onFinish}>
          看看关于「效率」的结语 →
        </HandButton>
      </div>
    </div>
  );
}
