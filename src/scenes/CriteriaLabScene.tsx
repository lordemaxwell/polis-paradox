import { useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Dices, LayoutList, Table2, UserCheck, X } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { HatIcon, Peep } from '../components/Peep';
import {
  DIMENSION_META,
  FAIRNESS_CRITERIA,
  PAYOFF_TOLERANCE,
  TABLE_ACTORS,
  TOTAL_CAKE_UNITS,
  drawTableLotteryWinner,
  evaluateFairnessCriterion,
  getActorPayoffsAcrossCriteria,
  type ActorAllocation,
  type FairnessCriterionId,
  type FairnessDimension,
} from '../core/fairnessCriteria';
import { playSound } from '../core/sound';

interface CriteriaLabSceneProps {
  onContinue: () => void;
}

const DIM_ORDER: FairnessDimension[] = ['baseline', 'recipients', 'items', 'process'];
const payoffFormat = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });

function fmt(n: number) {
  return payoffFormat.format(Math.abs(n) < PAYOFF_TOLERANCE ? 0 : n);
}

function fmtDelta(n: number) {
  if (Math.abs(n) < PAYOFF_TOLERANCE) return '持平';
  return `${n > 0 ? '+' : ''}${fmt(n)}`;
}

function describeShares(item: ActorAllocation) {
  return `${fmt(item.slice)} 份（黑巧 ${fmt(item.chocoSlice)}、草莓 ${fmt(item.strawberrySlice)}）`;
}

function describeTiedCriteria(rows: ReturnType<typeof getActorPayoffsAcrossCriteria>, payoff: number) {
  const tied = rows.filter((row) => Math.abs(row.payoff - payoff) < PAYOFF_TOLERANCE);
  return tied.length > 3 ? `${tied.length} 项并列` : tied.map((row) => `「${row.criterion.shortName}」`).join('、');
}

/**
 * 核心新增互动幕：《同一块蛋糕，十把公平尺》
 * 严格对应 Deborah Stone《政策悖论》p. 47（课程 PPT 第 5 页）：
 * 基准（简单均分）+ 受众 4 项（成员/功绩/等级/群体）+ 分配物 2 项（需要边界/主观价值）+ 程序 3 项（竞争/抽签/投票）。
 * 同一块 12 份黑巧/草莓双拼蛋糕 + 6 位角色，一键切换标准即可对比物理份额、实际收益与盈亏变化，并支持「收益总表」与「角色立场透视」。
 */
export function CriteriaLabScene({ onContinue }: CriteriaLabSceneProps) {
  const uid = useId();
  const [selectedId, setSelectedId] = useState<FairnessCriterionId>('equal');
  const [visited, setVisited] = useState<Set<FairnessCriterionId>>(() => new Set(['equal']));
  const [viewMode, setViewMode] = useState<'table' | 'matrix'>('table');
  const [pinnedActorId, setPinnedActorId] = useState<string | null>(null);
  const [lotteryWinnerId, setLotteryWinnerId] = useState(drawTableLotteryWinner);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const evaluation = useMemo(
    () => evaluateFairnessCriterion(selectedId, lotteryWinnerId),
    [selectedId, lotteryWinnerId],
  );

  const matrixRows = useMemo(
    () =>
      TABLE_ACTORS.map((actor) => {
        const cols = getActorPayoffsAcrossCriteria(actor);
        const maxPayoff = Math.max(...cols.map((c) => c.payoff));
        return { actor, cols, maxPayoff };
      }),
    [],
  );

  const matrixTotals = useMemo(
    () => FAIRNESS_CRITERIA.map((_, i) => matrixRows.reduce((sum, { cols }) => sum + cols[i].payoff, 0)),
    [matrixRows],
  );

  const pinnedProfile = useMemo(() => {
    if (!pinnedActorId) return null;
    const actor = TABLE_ACTORS.find((a) => a.id === pinnedActorId);
    if (!actor) return null;
    const entries = matrixRows.find((row) => row.actor.id === actor.id)!.cols;
    const ranked = [...entries].sort((a, b) => b.payoff - a.payoff);
    return { actor, ranked };
  }, [matrixRows, pinnedActorId]);

  const exploredCount = visited.size;

  function selectCriterion(id: FairnessCriterionId, opts?: { focusTab?: boolean; switchToTable?: boolean }) {
    setSelectedId(id);
    setVisited((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
    if (opts?.switchToTable) setViewMode('table');

    if (id === 'value') playSound('coin_get');
    else if (id === 'voting' || id === 'competition') playSound('thump');
    else playSound('tick');

    const idx = FAIRNESS_CRITERIA.findIndex((c) => c.id === id);
    const tabEl = tabRefs.current[idx];
    if (tabEl) {
      tabEl.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      if (opts?.focusTab) tabEl.focus();
    }
  }

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, idx: number) {
    let nextIdx: number | null = null;
    if (e.key === 'ArrowRight') nextIdx = (idx + 1) % FAIRNESS_CRITERIA.length;
    else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + FAIRNESS_CRITERIA.length) % FAIRNESS_CRITERIA.length;
    else if (e.key === 'Home') nextIdx = 0;
    else if (e.key === 'End') nextIdx = FAIRNESS_CRITERIA.length - 1;

    if (nextIdx !== null) {
      e.preventDefault();
      selectCriterion(FAIRNESS_CRITERIA[nextIdx].id, { focusTab: true });
    }
  }

  function handleRerollLottery() {
    setLotteryWinnerId(drawTableLotteryWinner());
    playSound('whoosh');
    window.setTimeout(() => playSound('coin_get'), 160);
  }

  function togglePinActor(actorId: string) {
    playSound('click');
    setPinnedActorId((prev) => (prev === actorId ? null : actorId));
  }

  const activeDim = DIMENSION_META[evaluation.criterion.dimension];
  const flavorBreakdown = selectedId === 'value' || selectedId === 'need';
  const activeTabId = `${uid}-tab-${selectedId}`;
  const tableCaptionId = `${uid}-matrix-caption`;
  const enoughExplored = exploredCount >= 4;

  // 把 10 个标准按 4 个维度分组用于顶部分组标识，同时保持在单个 tablist 一行内
  const groupedCriteria = DIM_ORDER.map((dim) => ({
    dim,
    meta: DIMENSION_META[dim],
    items: FAIRNESS_CRITERIA.filter((c) => c.dimension === dim),
  }));

  let runningTabIndex = 0;

  return (
    <div className="slide clab-slide">
      {/* 顶部标题 + 进度 + 视图切换 + 继续 */}
      <header className="clab-header">
        <div className="clab-title-wrap">
          <h1 className="clab-title">同一块蛋糕，十把公平尺</h1>
          <span className="clab-progress-pill" aria-live="polite">
            已试 {exploredCount} / {FAIRNESS_CRITERIA.length}
          </span>
        </div>

        <div className="clab-header-actions">
          <div className="clab-view-switch" role="group" aria-label="切换展示方式">
            <button
              type="button"
              className={`clab-view-btn ${viewMode === 'table' ? 'clab-view-btn--on' : ''}`}
              aria-pressed={viewMode === 'table'}
              onClick={() => {
                playSound('toggle');
                setViewMode('table');
              }}
            >
              <LayoutList size={14} aria-hidden="true" />
              <span>餐桌分法</span>
            </button>
            <button
              type="button"
              className={`clab-view-btn ${viewMode === 'matrix' ? 'clab-view-btn--on' : ''}`}
              aria-pressed={viewMode === 'matrix'}
              onClick={() => {
                playSound('toggle');
                setViewMode('matrix');
              }}
            >
              <Table2 size={14} aria-hidden="true" />
              <span>收益总表</span>
            </button>
          </div>

          <HandButton
            variant={enoughExplored ? 'gold' : 'outline'}
            size="sm"
            rays={enoughExplored}
            onClick={onContinue}
          >
            去 25 人圆圈演化 →
          </HandButton>
        </div>
      </header>

      {/* 单行水平 Tab 栏：按 Stone 三大维度分区 + 基准，严守单行不折行与 border-block-end 选中线 */}
      <div className="clab-tabs-shell">
        <div className="clab-dim-track" aria-hidden="true">
          {groupedCriteria.map((g) => (
            <div
              key={g.dim}
              className="clab-dim-span"
              style={{
                flexGrow: g.items.length,
                borderColor: g.meta.color,
                color: g.meta.color,
              }}
            >
              <b>{g.meta.label}</b>
              <span>{g.meta.prompt}</span>
            </div>
          ))}
        </div>

        <div
          className="clab-tablist"
          role="tablist"
          aria-label="选择公平定义标准"
        >
          {FAIRNESS_CRITERIA.map((criterion) => {
            const idx = runningTabIndex;
            runningTabIndex += 1;
            const isSelected = criterion.id === selectedId;
            const isVisited = visited.has(criterion.id);
            const dimColor = DIMENSION_META[criterion.dimension].color;
            const isGroupBreak =
              idx > 0 && FAIRNESS_CRITERIA[idx - 1].dimension !== criterion.dimension;

            return (
              <button
                key={criterion.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                id={`${uid}-tab-${criterion.id}`}
                type="button"
                role="tab"
                aria-selected={isSelected}
                tabIndex={isSelected ? 0 : -1}
                className={`clab-tab ${isGroupBreak ? 'clab-tab--break' : ''}`}
                style={{ '--tab-accent': dimColor } as React.CSSProperties}
                onClick={() => selectCriterion(criterion.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
              >
                <span className="clab-tab-num">{criterion.orderLabel}</span>
                <span className="clab-tab-label">{criterion.shortName}</span>
                {isVisited && <span className="clab-tab-seen" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* 主体：餐桌实景 vs 6×10 收益总表 */}
      {viewMode === 'table' ? (
        <div
          className="clab-body"
          role="tabpanel"
          aria-labelledby={activeTabId}
        >
          {/* 左列：12 份双拼蛋糕可视化切分条 + 6 位角色分配收益列表 */}
          <div className="clab-left">
            {/* 12 份蛋糕切分条 */}
            <div className="clab-cake-strip-card">
              <div className="clab-cake-strip-head">
                <span>
                  桌上共 <b>{TOTAL_CAKE_UNITS} 份</b> 双拼蛋糕（6 份黑巧 + 6 份草莓）
                </span>
                <span className="clab-cake-flavor-note">
                  {flavorBreakdown ? '按规则分配两种口味' : '默认混切（各半黑巧与草莓）'}
                </span>
              </div>

              <div
                className="clab-cake-bar"
                role="img"
                aria-label={`当前标准「${evaluation.criterion.title}」的 12 份蛋糕切分比例：${evaluation.allocations
                  .filter((a) => a.slice > 0)
                  .map((a) => `${a.actor.name} ${fmt(a.slice)} 份`)
                  .join('，')}`}
              >
                {evaluation.allocations.map((item) => {
                  if (item.slice <= 0) return null;
                  const pct = (item.slice / TOTAL_CAKE_UNITS) * 100;
                  const flavorBadge =
                    flavorBreakdown
                      ? item.chocoSlice > 0 && item.strawberrySlice === 0
                        ? '纯巧'
                        : item.strawberrySlice > 0 && item.chocoSlice === 0
                          ? '纯莓'
                          : '双拼'
                      : null;
                  const shortCakeName =
                    item.actor.id === 'workhorse'
                      ? pct >= 22
                        ? '烤饼狂魔'
                        : '狂魔'
                      : item.actor.id === 'outsider'
                        ? pct >= 22
                          ? '门外新邻居'
                          : '新邻居'
                        : item.actor.name;
                  return (
                    <div
                      key={item.actor.id}
                      className={`clab-cake-seg ${pinnedActorId === item.actor.id ? 'clab-cake-seg--pin' : ''}`}
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.actor.color,
                      }}
                      title={`${item.actor.name}分得 ${describeShares(item)}，收益 ${fmt(item.payoff)} 分`}
                    >
                      {pct >= 12 && (
                        <span className="clab-cake-seg-txt">
                          {shortCakeName} {fmt(item.slice)}
                          {flavorBadge ? `·${flavorBadge}` : ''}
                        </span>
                      )}
                      {pct >= 6 && pct < 12 && (
                        <span className="clab-cake-seg-txt">{fmt(item.slice)}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 6 位角色收益行（可点击切换个人立场） */}
            <div className="clab-actor-list">
              <div className="clab-actor-cols-head" aria-hidden="true">
                <span>角色与本标准依据（点击可透视 TA 的 10 标准收益）</span>
                <span>分得蛋糕</span>
                <span>实际收益</span>
                  <span>收益较均分</span>
              </div>

              {evaluation.allocations.map((item, rowIdx) => {
                const isPinned = pinnedActorId === item.actor.id;
                const isOutsiderRow = rowIdx === 5;
                const barWidthPct = Math.min(100, (item.slice / 6) * 100);
                const isLotteryFull = selectedId === 'lottery' && item.slice === TOTAL_CAKE_UNITS;

                return (
                  <div key={item.actor.id} className={isOutsiderRow ? 'clab-outsider-wrap' : undefined}>
                    {isOutsiderRow && (
                      <div className="clab-door-divider" aria-hidden="true">
                        <span>{item.excluded ? '── 门外（未纳入本次分配） ──' : '── 大门已打开（已纳入共同体） ──'}</span>
                      </div>
                    )}
                    <button
                      type="button"
                      className={`clab-actor-row ${item.excluded ? 'clab-actor-row--out' : ''} ${isPinned ? 'clab-actor-row--pin' : ''}`}
                      aria-pressed={isPinned}
                      onClick={() => togglePinActor(item.actor.id)}
                    >
                      <div className="clab-actor-id">
                        <Peep
                          kind={item.actor.kind}
                          mood={item.mood}
                          facing="right"
                          size={34}
                          className="clab-actor-peep"
                        />
                        <div className="clab-actor-meta">
                          <strong style={{ color: item.actor.color }}>{item.actor.name}</strong>
                          <span>{item.basisTag}</span>
                        </div>
                      </div>

                      <div className="clab-actor-bar-cell">
                        <div className="clab-mini-track" aria-hidden="true">
                          <div
                            className="clab-mini-fill"
                            style={{
                              width: isLotteryFull ? '100%' : `${barWidthPct}%`,
                              backgroundColor: item.actor.color,
                            }}
                          />
                        </div>
                        <span className="clab-num-slice" title={describeShares(item)}>{fmt(item.slice)} 份</span>
                      </div>

                      <div className="clab-num-payoff">
                        <b>{fmt(item.payoff)}</b>
                        {flavorBreakdown && !item.excluded && (
                          <small className="clab-flavor-tag">
                            {item.chocoSlice > 0 && item.strawberrySlice === 0
                              ? '纯巧'
                              : item.strawberrySlice > 0 && item.chocoSlice === 0
                                ? '纯莓'
                                : '双拼'}
                          </small>
                        )}
                      </div>

                      <span
                        className={`clab-delta ${
                        item.deltaPayoff > PAYOFF_TOLERANCE
                            ? 'clab-delta--up'
                          : item.deltaPayoff < -PAYOFF_TOLERANCE
                              ? 'clab-delta--down'
                              : 'clab-delta--flat'
                        }`}
                      >
                        {fmtDelta(item.deltaPayoff)}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 右列：当前标准拆解 或 选中角色的 10 标准个人收益榜 */}
          <aside className="clab-right" aria-live="polite">
            {pinnedProfile ? (
              <div className="clab-pin-panel">
                <div className="clab-pin-head">
                  <div className="clab-pin-title">
                    <HatIcon kind={pinnedProfile.actor.kind} size={24} />
                    <div>
                      <h2 style={{ color: pinnedProfile.actor.color }}>
                        {pinnedProfile.actor.name}的收益雷达
                      </h2>
                      <span>站在 TA 的立场，哪种「公平」最划算？</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="clab-pin-close"
                    aria-label="关闭角色收益雷达，返回标准解析"
                    onClick={() => {
                      playSound('click');
                      setPinnedActorId(null);
                    }}
                  >
                    <X size={15} aria-hidden="true" />
                  </button>
                </div>

                <div className="clab-pin-bars">
                  {pinnedProfile.ranked.map((row) => {
                    const isCurrent = row.criterion.id === selectedId;
                    const maxVal = Math.max(5, pinnedProfile.ranked[0].payoff);
                    const pct = Math.min(100, (row.payoff / maxVal) * 100);
                    return (
                      <button
                        key={row.criterion.id}
                        type="button"
                        className={`clab-pin-bar-row ${isCurrent ? 'clab-pin-bar-row--now' : ''}`}
                        onClick={() => selectCriterion(row.criterion.id)}
                      >
                        <span className="clab-pin-bar-name">
                          {row.criterion.orderLabel === '基准' ? '均分' : `${row.criterion.orderLabel}.${row.criterion.shortName}`}
                        </span>
                        <span className="clab-pin-bar-track" aria-hidden="true">
                          <span
                            className="clab-pin-bar-fill"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: isCurrent
                                ? pinnedProfile.actor.color
                                : DIMENSION_META[row.criterion.dimension].color,
                            }}
                          />
                        </span>
                        <b className="clab-pin-bar-val" title={row.isExpected ? '期望收益' : undefined}>
                          {fmt(row.payoff)}
                        </b>
                      </button>
                    );
                  })}
                </div>

                <p className="clab-pin-takeaway">
                  <UserCheck size={14} aria-hidden="true" />
                  <span>
                    对<b>{pinnedProfile.actor.name}</b>最有利的是
                    <b>{describeTiedCriteria(pinnedProfile.ranked, pinnedProfile.ranked[0].payoff)}</b>（收益{' '}
                    {fmt(pinnedProfile.ranked[0].payoff)}），收益最低的是
                    <b>{describeTiedCriteria(pinnedProfile.ranked, pinnedProfile.ranked[pinnedProfile.ranked.length - 1].payoff)}</b>（收益{' '}
                    {fmt(pinnedProfile.ranked[pinnedProfile.ranked.length - 1].payoff)}）。抽签按期望收益比较。
                  </span>
                </p>
              </div>
            ) : (
              <div className="clab-detail-panel">
                <div className="clab-detail-top">
                  <div className="clab-detail-badges">
                    <span
                      className="clab-dim-pill"
                      style={{ borderColor: activeDim.color, color: activeDim.color }}
                    >
                      {activeDim.label} · {activeDim.en}
                    </span>
                    <span className="clab-en-tag">{evaluation.criterion.english}</span>
                  </div>
                  <h2 className="clab-detail-title">
                    {evaluation.criterion.orderLabel === '基准'
                      ? evaluation.criterion.title
                      : `${evaluation.criterion.orderLabel}. ${evaluation.criterion.title}`}
                  </h2>
                  <p className="clab-dilemma">{evaluation.criterion.stoneDilemma}</p>
                </div>

                <div className="clab-rule-box">
                  <p>{evaluation.criterion.ruleFormula}</p>
                  {selectedId === 'lottery' && (
                    <div className="clab-lottery-row">
                      <span>每轮独立抽取，连续抽中同一个人也有可能。</span>
                      <button
                        type="button"
                        className="clab-reroll-btn"
                        onClick={handleRerollLottery}
                      >
                        <Dices size={14} aria-hidden="true" />
                        <span>再抽一次</span>
                      </button>
                    </div>
                  )}
                </div>

                <div className="clab-kpi-row">
                  <div className="clab-kpi">
                    <span>全桌总收益</span>
                    <strong>{fmt(evaluation.totalPayoff)}</strong>
                  </div>
                  <div className="clab-kpi">
                    <span>纳入者极差</span>
                    <strong>{fmt(evaluation.payoffSpread)}</strong>
                  </div>
                  <div className="clab-kpi">
                    <span>收益≥2.0</span>
                    <strong>
                      {evaluation.satisfiedCount} / {evaluation.includedCount} 人
                    </strong>
                  </div>
                </div>

                <div className="clab-voices">
                  {([
                    ['win', '较均分增加最多', '无人收益增加', evaluation.biggestGains],
                    ['lose', '较均分减少最多', '无人收益减少', evaluation.biggestLosses],
                  ] as const).map(([style, label, empty, actors]) => (
                    <div key={style} className={`clab-voice clab-voice--${style}`}>
                      <span className="clab-voice-tag">
                        {actors.length > 0
                          ? `${label} · ${actors.map(({ actor }) => actor.name).join('、')}（${fmtDelta(actors[0].deltaPayoff)}）`
                          : empty}
                      </span>
                      {actors.length > 0 && <p>{actors[0].actor.name}：“{actors[0].reaction}”</p>}
                    </div>
                  ))}
                </div>

                <div className="clab-paradox-box">
                  <p>
                    <b>悖论点睛：</b>
                    {evaluation.criterion.paradoxNote}
                  </p>
                  <p className="clab-edu-line">
                    <b>教育映射：</b>
                    {evaluation.criterion.eduExample}
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* 收益总表视图：6 角色 × 10 标准完整语义数据表（点击任意表头/格子可直跳该标准） */
        <div
          className="clab-matrix-panel"
          role="tabpanel"
          aria-labelledby={activeTabId}
        >
          <div className="clab-matrix-lead">
            <span>
              同一块蛋糕在不同规则下的<b>收益</b>（★ 为该角色最高收益，点击表格可查看分法）
            </span>
            <span className="clab-matrix-hint">
              抽签列采用期望收益，表尾按同一口径汇总。
            </span>
          </div>

          <div
            className="clab-table-wrap"
            tabIndex={0}
            role="region"
            aria-labelledby={tableCaptionId}
          >
            <table className="clab-matrix-table">
              <caption id={tableCaptionId} className="visually-hidden">
                六位角色在十种公平标准下的实际分配收益对比表
              </caption>
              <thead>
                <tr>
                  <th scope="col" className="clab-col-actor">
                    角色
                  </th>
                  {FAIRNESS_CRITERIA.map((c) => {
                    const isActive = c.id === selectedId;
                    const dimColor = DIMENSION_META[c.dimension].color;
                    return (
                      <th
                        key={c.id}
                        scope="col"
                        className={isActive ? 'clab-th--active' : undefined}
                        style={{ '--col-accent': dimColor } as React.CSSProperties}
                      >
                        <button
                          type="button"
                          className="clab-th-btn"
                          onClick={() => selectCriterion(c.id, { switchToTable: true })}
                        >
                          <small>{c.orderLabel}</small>
                          <span>{c.shortName}</span>
                        </button>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {matrixRows.map(({ actor, cols, maxPayoff }) => (
                  <tr key={actor.id}>
                    <th scope="row" className="clab-row-actor">
                      <span className="clab-row-actor-inner" style={{ color: actor.color }}>
                        <HatIcon kind={actor.kind} size={20} />
                        <span>{actor.name}</span>
                      </span>
                    </th>
                    {cols.map((cell) => {
                      const isBest = Math.abs(cell.payoff - maxPayoff) < PAYOFF_TOLERANCE;
                      const isZero = cell.payoff < PAYOFF_TOLERANCE;
                      const isColActive = cell.criterion.id === selectedId;
                      return (
                        <td
                          key={cell.criterion.id}
                          className={`clab-td ${isBest ? 'clab-td--best' : ''} ${isZero ? 'clab-td--zero' : ''} ${isColActive ? 'clab-td--col' : ''}`}
                        >
                          <button
                            type="button"
                            className="clab-cell-btn"
                            aria-label={`${actor.name}在「${cell.criterion.title}」下${cell.isExpected ? '期望' : '实际'}分得 ${fmt(cell.slice)} 份，收益 ${fmt(cell.payoff)}`}
                            onClick={() => {
                              setPinnedActorId(actor.id);
                              selectCriterion(cell.criterion.id, { switchToTable: true });
                            }}
                          >
                            <strong>
                              {isBest ? '★' : ''}
                              {fmt(cell.payoff)}
                            </strong>
                            {cell.isExpected && !cell.excluded ? (
                              <small>期望值</small>
                            ) : Math.abs(cell.slice - cell.payoff) >= PAYOFF_TOLERANCE ? (
                              <small>{fmt(cell.slice)}份</small>
                            ) : null}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <th scope="row" className="clab-row-actor clab-row-total">
                    全桌总收益
                  </th>
                  {matrixTotals.map((tot, i) => {
                    const c = FAIRNESS_CRITERIA[i];
                    const isMax = Math.abs(tot - Math.max(...matrixTotals)) < PAYOFF_TOLERANCE;
                    return (
                      <td
                        key={c.id}
                        className={`clab-td clab-td--foot ${isMax ? 'clab-td--foot-max' : ''}`}
                      >
                        <b>{fmt(tot)}</b>{c.id === 'lottery' && <small>（期望）</small>}
                      </td>
                    );
                  })}
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
