import { useEffect, useId, useRef, useState, type CSSProperties } from 'react';
import { BookOpen, Eye, X } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { BUCKET_LEVELS, EMPIRICAL_EVIDENCE } from '../core/efficiencyData';
import { playSound } from '../core/sound';

interface EffBucketSceneProps {
  onFinish: () => void;
}

function attachLightDismissFallback(dialog: HTMLDialogElement | null) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return () => {};
  const outside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  const onDown = (e: PointerEvent) => {
    pressedOutside = outside(e);
  };
  const onUp = (e: PointerEvent) => {
    if (pressedOutside && outside(e)) dialog.close();
    pressedOutside = false;
  };
  dialog.addEventListener('pointerdown', onDown);
  dialog.addEventListener('pointerup', onUp);
  return () => {
    dialog.removeEventListener('pointerdown', onDown);
    dialog.removeEventListener('pointerup', onUp);
  };
}

const YEAR_STOPS: (1 | 5 | 10)[] = [1, 5, 10];

/**
 * 阶段三：《补全公式的两个盲区：谁的账？算几年？》
 * - 拍 1（Whose Efficiency?）：拉动「压低教育税与师资开支」，同一位小红作为「纳税人」省钱、
 *   作为「家长/年轻老师」却承受缩水；顺手可点开「总投入同为 100 万」的分配对比。
 * - 拍 2（奥肯漏水桶 × 10 年时间轴）：选择均衡补贴比例（0% / 20% / 35%），拖动 1 年 → 5 年 → 10 年，
 *   亲眼看见短期像“漏水”的公平投入，如何拉长成最划算的长期产出；附带原生 <dialog>「真实世界的账本」。
 */
export function EffBucketScene({ onFinish }: EffBucketSceneProps) {
  const cutSliderId = useId();
  const yearSliderId = useId();
  const evidenceDialogRef = useRef<HTMLDialogElement>(null);

  const [beat, setBeat] = useState<'split' | 'bucket'>('split');

  // 拍 1 状态：压低教育开支力度 0..100 + 是否掀开总投入分布幕布
  const [cutLevel, setCutLevel] = useState(20);
  const [showDist, setShowDist] = useState(false);

  // 拍 2 状态：均衡补贴档位 (0 / 1 / 2) 与时间步 (0 -> 第1年, 1 -> 第5年, 2 -> 第10年)
  const [rateIdx, setRateIdx] = useState<0 | 1 | 2>(1);
  const [yearIdx, setYearIdx] = useState<0 | 1 | 2>(0);
  const [reachedYear10, setReachedYear10] = useState(false);

  useEffect(() => attachLightDismissFallback(evidenceDialogRef.current), [beat]);

  if (beat === 'split') {
    const taxSaved = Math.round(cutLevel * 0.35);
    const wageDrop = Math.round(cutLevel * 0.32);
    const extraTutorCost = Math.round(cutLevel * 0.45);
    const cutSliderStyle = {
      '--attr-min': 0,
      '--attr-max': 100,
      '--control-value': cutLevel,
      '--slider-fill-color': '#1F8A70',
      '--slider-thumb-color': '#1F8A70',
    } as CSSProperties;

    return (
      <div className="slide eff-split-slide">
        <div className="eff-top-bar">
          <span className="eff-step-pill">盲区一 · 谁的投入，谁的产出？</span>
          <p className="eff-top-copy">
            算总账时，市场喜欢把每个人的收益简单加起来——拖动下方推杆，看看<b>压低公共教育开支</b>时，<b>同一个人</b>的两张账单：
          </p>
        </div>

        <div className="eff-split-cards">
          {/* 左：作为纳税人 / 缴费者 */}
          <div className="eff-role-card eff-role-card--left">
            <div className="eff-role-head">
              <span className="eff-role-badge">角色 A · 纳税人 / 缴费者</span>
              <strong style={{ color: '#1F8A70' }}>税费投入 -{taxSaved}%</strong>
            </div>
            <div className="eff-role-body">
              <Peep
                kind="gambler"
                facing="right"
                mood={cutLevel >= 55 ? 'happy' : 'neutral'}
                size={68}
              />
              <div className="eff-role-lines">
                <p>
                  {cutLevel < 35
                    ? '今年教育税和学杂费基本保持原样。'
                    : cutLevel < 70
                      ? '今年少缴了一笔地方教育税，手里现金宽裕了不少。'
                      : '太省钱了！税费和公办开支压到了最低，账面支出大幅缩水。'}
                </p>
                <small>只看这一面，仿佛“省钱 = 福利增加”。</small>
              </div>
            </div>
          </div>

          <div className="eff-same-badge" aria-hidden="true">
            <span>同一个</span>
            <strong>小红</strong>
          </div>

          {/* 右：作为社区家长 / 年轻老师 */}
          <div className="eff-role-card eff-role-card--right">
            <div className="eff-role-head">
              <span className="eff-role-badge">角色 B · 家长 / 年轻教师</span>
              <strong style={{ color: cutLevel >= 55 ? '#CC2929' : '#666666' }}>
                补课与隐形负担 +{extraTutorCost}%
              </strong>
            </div>
            <div className="eff-role-body">
              <Peep
                kind="gambler"
                facing="left"
                mood={cutLevel >= 65 ? 'sad' : cutLevel >= 35 ? 'neutral' : 'happy'}
                size={68}
              />
              <div className="eff-role-lines">
                <p>
                  {cutLevel < 35
                    ? '家门口公立校运转正常，青年教师待遇稳定。'
                    : cutLevel < 70
                      ? `年轻老师薪资缩水 ${wageDrop}%，好老师开始外流，家长不得不自己报班补差。`
                      : `家门口小校关停、师资薪资跌 ${wageDrop}%，省下的税钱全贴进了接送和课外补课！`}
                </p>
                <small>在真实社会里，我们从来不只是单一的“消费者”。</small>
              </div>
            </div>
          </div>
        </div>

        {/* 推杆 + 分布盲区小开关 */}
        <div className="eff-split-controls">
          <div className="eff-slider-block">
            <div className="eff-slider-label-row">
              <label htmlFor={cutSliderId}>压低公共教育税与师资开支的力度</label>
              <strong>{cutLevel}%</strong>
            </div>
            <input
              id={cutSliderId}
              type="range"
              className="branded-range"
              min={0}
              max={100}
              step={5}
              value={cutLevel}
              aria-valuetext={`压低公共教育开支 ${cutLevel}%`}
              style={cutSliderStyle}
              onChange={(e) => {
                setCutLevel(Number(e.target.value));
                playSound('tick');
              }}
            />
          </div>

          <div className="eff-dist-box">
            <button
              type="button"
              className={`magic-pill ${showDist ? 'magic-pill--on' : ''}`}
              aria-pressed={showDist}
              onClick={() => {
                setShowDist((v) => !v);
                playSound('toggle');
              }}
            >
              <Eye size={13} aria-hidden="true" style={{ marginRight: 5 }} />
              {showDist ? '收起分配对比' : '再看一眼：总投入同为 100 万，内部一样吗？'}
            </button>

            {showDist && (
              <div className="eff-dist-bars" aria-live="polite">
                <div className="eff-dist-row">
                  <span>甲镇（均衡）</span>
                  <div className="eff-dist-seg-track">
                    <span style={{ width: '25%', background: '#1F8A70' }}>25万</span>
                    <span style={{ width: '25%', background: '#38A387' }}>25万</span>
                    <span style={{ width: '25%', background: '#57B89E' }}>25万</span>
                    <span style={{ width: '25%', background: '#7DCBB6' }}>25万</span>
                  </div>
                </div>
                <div className="eff-dist-row">
                  <span>乙镇（集中）</span>
                  <div className="eff-dist-seg-track">
                    <span style={{ width: '76%', background: '#6C5CE7' }}>1 所名校 76 万</span>
                    <span style={{ width: '8%', background: '#c9c9c9', color: '#333' }}>8</span>
                    <span style={{ width: '8%', background: '#d7d7d7', color: '#333' }}>8</span>
                    <span style={{ width: '8%', background: '#e5e5e5', color: '#333' }}>8</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="eff-split-foot">
          <span className="eff-progress-hint">
            总账加法看不见角色冲突，也看不见分配不均。那把视角拉到 10 年呢？
          </span>
          <HandButton
            variant="outline"
            size="md"
            rays
            onClick={() => {
              setBeat('bucket');
              playSound('page');
            }}
          >
            看看「漏水的水桶」和十年账 →
          </HandButton>
        </div>
      </div>
    );
  }

  const activeLevel = BUCKET_LEVELS[rateIdx];
  const currentYear = YEAR_STOPS[yearIdx];
  const baselineOutput = BUCKET_LEVELS[0].outputsByYear[currentYear];
  const currentOutput = activeLevel.outputsByYear[currentYear];
  const fragileRate = activeLevel.fragileGradRate[currentYear];
  const isOutperforming = rateIdx > 0 && currentOutput > baselineOutput;

  const yearSliderStyle = {
    '--attr-min': 0,
    '--attr-max': 2,
    '--control-value': yearIdx,
    '--slider-fill-color': '#1F8A70',
    '--slider-thumb-color': '#1F8A70',
  } as CSSProperties;

  return (
    <div className="slide eff-bucket-slide">
      <div className="eff-top-bar">
        <span className="eff-step-pill">盲区二 · 奥肯「漏水的水桶」× 十年时间轴</span>
        <p className="eff-top-copy">
          选择均衡补贴力度，再<b>往右拖动「时间推杆」到第 5 年、第 10 年</b>——看看今天的“漏水投入”后来变成了什么：
        </p>
      </div>

      {/* 均衡补贴档位选择 */}
      <div className="eff-rate-row" role="group" aria-label="选择薄弱校与助学均衡补贴力度">
        {BUCKET_LEVELS.map((lvl, idx) => (
          <button
            key={lvl.rate}
            type="button"
            className={`eff-rate-btn ${rateIdx === idx ? 'eff-rate-btn--on' : ''}`}
            aria-pressed={rateIdx === idx}
            onClick={() => {
              setRateIdx(idx as 0 | 1 | 2);
              playSound('toggle');
            }}
          >
            <strong>{lvl.label}</strong>
            <span>{lvl.shortDesc}</span>
          </button>
        ))}
      </div>

      {/* 中部双栏：左为手绘奥肯漏水桶 SVG 演化，右为十年产出曲线与解读 */}
      <div className="eff-bucket-main">
        {/* 左：手绘铁皮漏水桶 + 成长回流 */}
        <figure className="eff-bucket-stage">
          <svg
            className="eff-bucket-svg"
            viewBox="0 0 380 218"
            role="img"
            aria-label={`均衡补贴 ${activeLevel.rate}% 在第 ${currentYear} 年的水桶流向图：行政损耗 ${activeLevel.leakRatio}%，全镇总产出指数 ${currentOutput}`}
          >
            {/* 左侧水池：高收入/中心片区 */}
            <rect x="14" y="136" width="84" height="62" rx="6" fill="#f5f7f6" stroke="#262626" strokeWidth="2.3" />
            <rect
              x="16"
              y={152 + rateIdx * 8}
              width="80"
              height={44 - rateIdx * 8}
              rx="4"
              fill="#b8ded3"
            />
            <text x="56" y="128" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#262626">
              镇教育税源
            </text>

            {/* 中央：奥肯铁皮水桶 */}
            <g transform="translate(152 38)">
              {/* 提手弧线 */}
              <path d="M12 12 C 12 -14, 64 -14, 64 12" fill="none" stroke="#262626" strokeWidth="2.4" />
              {/* 桶身 */}
              <path
                d="M10 12 L66 12 L58 68 L18 68 Z"
                fill={rateIdx === 0 ? '#f3f3f3' : '#e6f5f0'}
                stroke="#262626"
                strokeWidth="2.6"
                strokeLinejoin="round"
              />
              {/* 桶内水位 */}
              {rateIdx > 0 && (
                <path
                  d={rateIdx === 2 ? 'M14 26 L62 26 L56 66 L20 66 Z' : 'M16 40 L60 40 L56 66 L20 66 Z'}
                  fill="#66c2a8"
                  opacity="0.72"
                />
              )}
              <text x="38" y="48" textAnchor="middle" fontSize="11.5" fontWeight="900" fill="#1b4d3e">
                {rateIdx === 0 ? '空桶' : `转移 ${activeLevel.rate}%`}
              </text>

              {/* 桶底诚实漏水滴（行政审核与校车统筹） */}
              {rateIdx > 0 && (
                <g className="eff-leak-drops">
                  <path d="M28 73 Q25 81 28 84 Q31 81 28 73 Z" fill="#4089DD" />
                  <path d="M48 77 Q45 85 48 88 Q51 85 48 77 Z" fill="#4089DD" />
                  <text x="38" y="103" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#666666">
                    审核与校车损耗 {activeLevel.leakRatio}%
                  </text>
                  {currentYear >= 5 && (
                    <text x="38" y="117" textAnchor="middle" fontSize="10" fontWeight="800" fill="#1F8A70">
                      (也发成了本地行政与司机工资)
                    </text>
                  )}
                </g>
              )}
            </g>

            {/* 顶部输送弧线：税源 → 水桶 → 山脚校 */}
            {rateIdx > 0 && (
              <>
                <path
                  d="M66 116 Q 108 58, 152 62"
                  fill="none"
                  stroke="#1F8A70"
                  strokeWidth="2.2"
                  strokeDasharray="5 4"
                />
                <path
                  d="M226 68 Q 278 72, 316 118"
                  fill="none"
                  stroke="#1F8A70"
                  strokeWidth="2.6"
                />
              </>
            )}

            {/* 右侧水池：山脚薄弱校与小玻成长 */}
            <rect x="276" y="136" width="90" height="62" rx="6" fill="#f5f8fc" stroke="#262626" strokeWidth="2.3" />
            <rect
              x="278"
              y={196 - Math.round((fragileRate / 100) * 56)}
              width="86"
              height={Math.round((fragileRate / 100) * 56)}
              rx="4"
              fill={fragileRate >= 70 ? '#68b6f2' : '#cfd7e0'}
            />
            <text x="321" y="128" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#262626">
              山脚成才率 {fragileRate}%
            </text>

            {/* 第 5 / 10 年的长期产出回流弧线（破除零和取舍的核心画面！） */}
            {isOutperforming && (
              <g>
                <path
                  d="M276 178 C 216 212, 160 212, 98 178"
                  fill="none"
                  stroke="#D9820B"
                  strokeWidth={currentYear === 10 ? 3.5 : 2.5}
                  strokeLinecap="round"
                />
                <polygon points="98,178 108,173 106,184" fill="#D9820B" />
                <text x="188" y="212" textAnchor="middle" fontSize="11" fontWeight="900" fill="#B56A05">
                  {currentYear === 10
                    ? '毕业成才反哺全镇：总产出远超短期省钱！'
                    : '受助学生开始成长并回馈社区 →'}
                </text>
              </g>
            )}
          </svg>

          {/* 时间轴滑块（原生 range input） */}
          <div className="eff-year-control">
            <div className="eff-slider-label-row">
              <label htmlFor={yearSliderId}>拉动时间轴，看同一笔“漏水投入”的十年变化</label>
              <strong style={{ color: '#1F8A70' }}>第 {currentYear} 年</strong>
            </div>
            <input
              id={yearSliderId}
              type="range"
              className="branded-range"
              min={0}
              max={2}
              step={1}
              value={yearIdx}
              aria-valuetext={`第 ${currentYear} 年`}
              style={yearSliderStyle}
              onChange={(e) => {
                const next = Number(e.target.value) as 0 | 1 | 2;
                setYearIdx(next);
                if (next === 2) {
                  setReachedYear10(true);
                  playSound('resolve');
                } else {
                  playSound('tick');
                }
              }}
            />
            <div className="eff-year-ticks" aria-hidden="true">
              <span className={yearIdx === 0 ? 'eff-tick--now' : ''}>第 1 年（短期账）</span>
              <span className={yearIdx === 1 ? 'eff-tick--now' : ''}>第 5 年（中期）</span>
              <span className={yearIdx === 2 ? 'eff-tick--now' : ''}>第 10 年（长期账）</span>
            </div>
          </div>
        </figure>

        {/* 右：三个档位在当前年份的总产出对比 + 叙事解读 */}
        <aside className="eff-bucket-right" aria-live="polite">
          <div className="eff-year-compare-card">
            <span className="eff-compare-head">第 {currentYear} 年 · 清溪镇累计总产出（Output）对比</span>
            <div className="eff-compare-bars">
              {BUCKET_LEVELS.map((lvl, idx) => {
                const val = lvl.outputsByYear[currentYear];
                const isSelected = idx === rateIdx;
                const widthPct = Math.round((val / 180) * 100);
                return (
                  <div
                    key={lvl.rate}
                    className={`eff-cbar-row ${isSelected ? 'eff-cbar-row--sel' : ''}`}
                  >
                    <span className="eff-cbar-name">{lvl.rate}% 补贴</span>
                    <div className="eff-cbar-track">
                      <div
                        className="eff-cbar-fill"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: isSelected ? '#1F8A70' : '#b8c4c0',
                        }}
                      />
                    </div>
                    <strong className="eff-cbar-val">{val}</strong>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="eff-bucket-note">{activeLevel.yearNotes[currentYear]}</p>

          <div className="eff-evidence-bar">
            <button
              type="button"
              className="eff-evidence-btn"
              onClick={() => {
                playSound('click');
                evidenceDialogRef.current?.showModal();
              }}
            >
              <BookOpen size={15} aria-hidden="true" />
              <span>打开真实世界的账本（OECD / 美国 / 肯尼亚实证）</span>
            </button>
          </div>
        </aside>
      </div>

      {/* 底栏 */}
      <div className="eff-bucket-foot">
        <button
          type="button"
          className="eff-text-reset"
          onClick={() => {
            setBeat('split');
            playSound('page');
          }}
        >
          ← 回看双身份账单
        </button>

        <HandButton variant="outline" size="md" rays onClick={onFinish}>
          {reachedYear10 ? '回到清溪镇预算桌做决定 →' : '直接去清溪镇预算桌 →'}
        </HandButton>
      </div>

      {/* 原生模态框：承载原著 3 组真实宏观实证数据（内用原生 <details> 手风琴，零噪音） */}
      <dialog
        ref={evidenceDialogRef}
        className="eff-evidence-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="eff-evidence-title"
      >
        <div className="eff-ev-inner">
          <div className="dialog-top">
            <h2 id="eff-evidence-title">真实世界的账本：平等一定拖垮效率吗？</h2>
            <button
              type="button"
              className="dialog-x"
              aria-label="关闭真实世界实证"
              onClick={() => {
                playSound('click');
                evidenceDialogRef.current?.close();
              }}
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <p className="eff-ev-lead">
            Deborah Stone 在《政策悖论》中整理了三组跨国与历史实证，说明“平等-效率取舍”并非铁律，而是政治选择：
          </p>

          <div className="eff-ev-accordion">
            {EMPIRICAL_EVIDENCE.map((item, i) => (
              <details key={item.id} className="eff-ev-item" open={i === 0}>
                <summary className="eff-ev-summary">
                  <span className="eff-ev-title">{item.title}</span>
                  <span className="eff-ev-metric">{item.headlineMetric}</span>
                </summary>
                <div className="eff-ev-content">
                  <p>{item.summary}</p>
                  <small>{item.sourceNote}</small>
                </div>
              </details>
            ))}
          </div>

          <div className="dialog-btns">
            <button
              type="button"
              className="dialog-confirm-btn"
              onClick={() => {
                playSound('click');
                evidenceDialogRef.current?.close();
              }}
            >
              合上账本
            </button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
