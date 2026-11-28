import { useState } from 'react';
import { ArrowLeftRight, CheckCircle2, RotateCcw } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import {
  LEDGER_KNOCKS,
  TOWN_SCHOOLS,
  type LedgerKnockId,
} from '../core/efficiencyData';
import { playSound } from '../core/sound';

interface EffLedgerSceneProps {
  onFinish: () => void;
}

/**
 * 阶段一：《撤点并校的 Output ÷ Input 翻面账本》
 * - 第一步：面对预算吃紧的清溪镇（1 中心校 + 3 迷你小校），按下「合并并校」看到漂亮的账面效率。
 * - 第二步：3 位镇民依次敲门，每点开一位，账本里对应的「投入/产出」项亲手翻面或补回隐藏代价。
 * - 第三步：全部翻面后，可在「财政与考分视角」与「家庭与社区视角」间自由切换，体会分子分母的政治性。
 */
export function EffLedgerScene({ onFinish }: EffLedgerSceneProps) {
  const [merged, setMerged] = useState(false);
  const [flippedIds, setFlippedIds] = useState<LedgerKnockId[]>([]);
  const [activeKnock, setActiveKnock] = useState<LedgerKnockId | null>(null);
  const [lens, setLens] = useState<'fiscal' | 'community'>('fiscal');

  const allFlipped = flippedIds.length >= LEDGER_KNOCKS.length;
  const teacherFlipped = flippedIds.includes('teacher');
  const studentFlipped = flippedIds.includes('student');
  const parentFlipped = flippedIds.includes('parent');

  const currentCard = activeKnock
    ? LEDGER_KNOCKS.find((c) => c.id === activeKnock) ?? null
    : null;

  function handleMerge() {
    setMerged(true);
    playSound('stamp');
  }

  function handleFlipKnock(id: LedgerKnockId) {
    setActiveKnock(id);
    if (!flippedIds.includes(id)) {
      const next = [...flippedIds, id];
      setFlippedIds(next);
      playSound(next.length === LEDGER_KNOCKS.length ? 'resolve' : 'toggle');
      if (next.length === LEDGER_KNOCKS.length) {
        setLens('community');
      }
    } else {
      playSound('click');
    }
  }

  function handleSwitchLens(next: 'fiscal' | 'community') {
    setLens(next);
    playSound('toggle');
  }

  function handleReset() {
    setMerged(false);
    setFlippedIds([]);
    setActiveKnock(null);
    setLens('fiscal');
    playSound('page');
  }

  // 计算当前展示的 Output ÷ Input 账本状态
  const showCommunityView = allFlipped && lens === 'community';
  const showFiscalMerged = merged && !showCommunityView;

  const headlineRatio = !merged
    ? '1.00×'
    : showCommunityView
      ? '0.65×'
      : teacherFlipped || studentFlipped || parentFlipped
        ? allFlipped
          ? '1.85×'
          : '？'
        : '1.85×';

  const ratioTone = !merged
    ? 'neutral'
    : showCommunityView
      ? 'warn'
      : !allFlipped && flippedIds.length > 0
        ? 'mixed'
        : 'good';

  const center = TOWN_SCHOOLS[0];

  return (
    <div className="slide eff-ledger-slide">
      {/* 顶栏引导 */}
      <div className="eff-top-bar">
        <span className="eff-step-pill">清溪镇预算桌 · 效率 = 产出 ÷ 投入</span>
        <p className="eff-top-copy" aria-live="polite">
          {!merged ? (
            <>
              镇上教育预算吃紧。3 所偏远小校学生少，但每所都要配老师和图书角——试试按下<b>「撤点并校」</b>看账本变化：
            </>
          ) : !allFlipped ? (
            <>
              账面效率瞬间飙升！但门外响起了敲门声——<b>依次点开下方 3 位镇民</b>，看看同一笔账的背面：
            </>
          ) : (
            <>
              同一场并校，切换顶部<b>两把公式尺子</b>看看——为什么账本能算出截然相反的「效率」？
            </>
          )}
        </p>
      </div>

      {/* 中部左右分栏：左侧清溪镇手绘地图，右侧活的 Output ÷ Input 公式账本 */}
      <div className="eff-ledger-grid">
        {/* 左栏：清溪镇简笔地图 */}
        <figure className="eff-map-card">
          <div className="eff-card-head">
            <span>清溪镇小学分布图</span>
            <span className="eff-map-meta">
              {merged ? '3 所小校已并入中心校' : '4 所学校运转中 · 共 370 名学生'}
            </span>
          </div>

          <svg
            className="eff-town-svg"
            viewBox="0 0 380 232"
            role="img"
            aria-label={
              merged
                ? '清溪镇撤点并校后地图：山脚、河边、老街三所小校关闭，学生经漫长路线汇聚清溪中心校'
                : '清溪镇原有四所小学分布图：清溪中心校及山脚、河边、老街三所小校'
            }
          >
            {/* 极简手绘河流与山坡轮廓 */}
            <path
              d="M12 42 Q 56 14, 114 36 T 208 26"
              fill="none"
              stroke="#d9e4df"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            <path
              d="M16 206 C 102 184, 186 218, 286 198 C 322 190, 352 196, 370 188"
              fill="none"
              stroke="#d5e6f4"
              strokeWidth="6"
              strokeLinecap="round"
            />

            {/* 连线：合并后显出漫长通勤虚线 */}
            {TOWN_SCHOOLS.filter((s) => !s.isCenter).map((s) => {
              const highlightCommute = merged && (studentFlipped || showCommunityView);
              const mx = (s.x + center.x) / 2;
              const my = (s.y + center.y) / 2 + (s.id === 'hill' ? -18 : 16);
              return (
                <g key={`path-${s.id}`}>
                  <path
                    d={`M ${s.x} ${s.y} Q ${mx} ${my}, ${center.x} ${center.y}`}
                    fill="none"
                    stroke={highlightCommute ? '#E04658' : merged ? '#94a8a0' : '#e2e2e2'}
                    strokeWidth={highlightCommute ? 2.6 : 1.8}
                    strokeDasharray={merged ? '6 5' : '3 4'}
                  />
                  {highlightCommute && (
                    <g transform={`translate(${mx - 28} ${my - 11})`}>
                      <rect
                        width="56"
                        height="20"
                        rx="9"
                        fill="#fff5f6"
                        stroke="#E04658"
                        strokeWidth="1.5"
                      />
                      <text
                        x="28"
                        y="13.5"
                        textAnchor="middle"
                        fontSize="10.5"
                        fontWeight="800"
                        fill="#CC2929"
                      >
                        {s.walkMinsAfter} 分钟
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

            {/* 4 所学校节点 */}
            {TOWN_SCHOOLS.map((s) => {
              const closed = merged && !s.isCenter;
              const r = s.isCenter ? 24 : 16;
              return (
                <g key={s.id} transform={`translate(${s.x} ${s.y})`}>
                  <circle
                    r={r}
                    fill={closed ? '#f3f3f3' : s.isCenter ? '#eaf6f2' : '#fffdf2'}
                    stroke={closed ? '#b5b5b5' : s.isCenter ? '#1F8A70' : '#262626'}
                    strokeWidth={s.isCenter ? 3 : 2.3}
                    strokeDasharray={closed ? '4 3' : undefined}
                  />
                  {/* 手绘小屋顶 */}
                  <path
                    d={s.isCenter ? 'M-11 2 L0 -9 L11 2 M-8 2 V10 H8 V2' : 'M-7 2 L0 -6 L7 2 M-5 2 V7 H5 V2'}
                    fill="none"
                    stroke={closed ? '#999999' : s.isCenter ? '#1F8A70' : '#262626'}
                    strokeWidth="2.1"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {closed && (
                    <path d="M-9 -9 L9 9 M9 -9 L-9 9" stroke="#E04658" strokeWidth="2.2" strokeLinecap="round" />
                  )}
                  <text
                    y={r + 14}
                    textAnchor="middle"
                    fontSize="11.5"
                    fontWeight="800"
                    fill={closed ? '#8c8c8c' : '#262626'}
                  >
                    {s.name}
                  </text>
                  <text
                    y={r + 27}
                    textAnchor="middle"
                    fontSize="10"
                    fontWeight="600"
                    fill={closed ? '#b0b0b0' : '#666666'}
                  >
                    {closed ? '已撤并' : `${s.isCenter && merged ? 370 : s.students} 人`}
                  </text>
                </g>
              );
            })}
          </svg>

          {/* 地图下方居民敲门按钮 */}
          {!merged ? (
            <div className="eff-merge-cta">
              <HandButton variant="outline" size="md" wide rays onClick={handleMerge}>
                执行撤点并校（3 所小校 → 中心校）
              </HandButton>
            </div>
          ) : (
            <div className="eff-knock-row" role="group" aria-label="点击听三位镇民反馈">
              {LEDGER_KNOCKS.map((card) => {
                const done = flippedIds.includes(card.id);
                const selected = activeKnock === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    className={`eff-knock-btn ${done ? 'eff-knock-btn--done' : ''} ${selected ? 'eff-knock-btn--active' : ''}`}
                    aria-pressed={selected}
                    onClick={() => handleFlipKnock(card.id)}
                  >
                    <Peep
                      kind={card.kind}
                      facing="front"
                      mood={done ? 'sad' : 'neutral'}
                      size={38}
                    />
                    <span className="eff-knock-meta">
                      <strong>{card.speaker.slice(-2)}</strong>
                      <small>{done ? '已翻面 ✓' : '点我敲门'}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </figure>

        {/* 右栏：活的 Output ÷ Input 公式账本 */}
        <section className="eff-formula-panel" aria-label="产出除以投入公式账本">
          <div className="eff-formula-head">
            <strong>清溪镇教育效率账本</strong>
            {allFlipped ? (
              <div className="eff-lens-pills" role="group" aria-label="切换效率公式视角">
                <button
                  type="button"
                  className={`magic-pill ${lens === 'fiscal' ? 'magic-pill--on' : ''}`}
                  aria-pressed={lens === 'fiscal'}
                  onClick={() => handleSwitchLens('fiscal')}
                >
                  财政与考分视角
                </button>
                <button
                  type="button"
                  className={`magic-pill ${lens === 'community' ? 'magic-pill--on' : ''}`}
                  aria-pressed={lens === 'community'}
                  onClick={() => handleSwitchLens('community')}
                >
                  家庭与社区视角
                </button>
              </div>
            ) : (
              <span className="eff-formula-sub">
                {merged ? `已翻面 ${flippedIds.length} / 3 处背面` : '合并前基准账'}
              </span>
            )}
          </div>

          {/* 醒目的分数算式框：产出 / 投入 = 效率 */}
          <div className={`eff-fraction-board eff-fraction-board--${ratioTone}`}>
            <div className="eff-fraction-stack">
              {/* 分子：产出 Output */}
              <div className="eff-frac-box eff-frac-box--out">
                <span className="eff-frac-tag">分子 · 产出 (Output)</span>
                <div className="eff-chip-list">
                  {!merged ? (
                    <>
                      <span className="eff-chip">4 校就近入学</span>
                      <span className="eff-chip">课后顺手托管</span>
                    </>
                  ) : showCommunityView ? (
                    <>
                      <span className="eff-chip">中心校新实验室</span>
                      <span className="eff-chip eff-chip--lost">托管与社区归属感 ✕</span>
                      <span className="eff-chip eff-chip--flip">本地教师家庭收入 -25 万</span>
                    </>
                  ) : (
                    <>
                      <span className="eff-chip eff-chip--gain">新建科学实验室 +</span>
                      <span className="eff-chip eff-chip--gain">预计平均分 +12%</span>
                      {teacherFlipped && !allFlipped && (
                        <span className="eff-chip eff-chip--flip">
                          <ArrowLeftRight size={11} aria-hidden="true" /> 工资翻面：本地收入 -25 万
                        </span>
                      )}
                      {parentFlipped && !allFlipped && (
                        <span className="eff-chip eff-chip--lost">漏算：托管消失 / 机会成本</span>
                      )}
                    </>
                  )}
                </div>
              </div>

              <div className="eff-frac-bar" aria-hidden="true" />

              {/* 分母：投入 Input */}
              <div className="eff-frac-box eff-frac-box--in">
                <span className="eff-frac-tag">分母 · 投入 (Input)</span>
                <div className="eff-chip-list">
                  {!merged ? (
                    <>
                      <span className="eff-chip">4 套校舍与图书角</span>
                      <span className="eff-chip">师资与运维 100 万</span>
                    </>
                  ) : showCommunityView ? (
                    <>
                      <span className="eff-chip">镇财政支出 65 万</span>
                      <span className="eff-chip eff-chip--warn">+ 山脚通勤 1 小时/日</span>
                      <span className="eff-chip eff-chip--warn">+ 家长接送 & 大班排队半小时</span>
                    </>
                  ) : (
                    <>
                      <span className="eff-chip eff-chip--gain">消除 3 处重复校舍</span>
                      <span className="eff-chip eff-chip--gain">财政预算 100 → 65 万</span>
                      {studentFlipped && !allFlipped && (
                        <span className="eff-chip eff-chip--warn">+ 隐形分母：小玻多走 1 小时</span>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="eff-frac-equals" aria-live="polite">
              <span>=</span>
              <strong>{headlineRatio}</strong>
              <small>
                {!merged
                  ? '原始基准'
                  : showCommunityView
                    ? '社区效率下降'
                    : showFiscalMerged && !allFlipped && flippedIds.length > 0
                      ? '算式开始打架'
                      : '账面效率大涨'}
              </small>
            </div>
          </div>

          {/* 居民真实回应 / 翻面详情卡 */}
          <div className="eff-knock-detail" aria-live="polite">
            {currentCard ? (
              <div className="eff-quote-box" key={currentCard.id}>
                <div className="eff-quote-top">
                  <span className="eff-concept-badge">{currentCard.conceptTag}</span>
                  <span className="eff-flip-arrow">
                    <ArrowLeftRight size={13} aria-hidden="true" /> 账本背面
                  </span>
                </div>
                <p className="eff-quote-text">
                  <b>{currentCard.speaker}：</b>“{currentCard.quote}”
                </p>
                <p className="eff-quote-note">{currentCard.ledgerShiftNote}</p>
              </div>
            ) : !merged ? (
              <p className="eff-idle-hint">
                看起来是一道很干净的除法题：只要把分母（重复校舍和工资）变小、把分子（实验室和成绩）变大，效率不就立刻变高了吗？
              </p>
            ) : (
              <p className="eff-idle-hint">
                账面已经跳到 <b>1.85×</b> 了！点左边下面 3 位敲门的镇民，亲手把账本的每一行翻过来看一眼。
              </p>
            )}
          </div>

          {/* 底部推进区 */}
          <div className="eff-ledger-foot">
            {merged && (
              <button type="button" className="eff-text-reset" onClick={handleReset}>
                <RotateCcw size={13} aria-hidden="true" /> 重看合并前
              </button>
            )}
            {allFlipped ? (
              <HandButton variant="outline" size="md" rays onClick={onFinish}>
                <CheckCircle2 size={15} aria-hidden="true" style={{ marginRight: 6 }} />
                算不清这笔账？交给市场试试 →
              </HandButton>
            ) : (
              <span className="eff-progress-hint">
                {merged ? '翻完 3 位镇民的账本背面即可继续' : '先按下左侧「执行撤点并校」'}
              </span>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
