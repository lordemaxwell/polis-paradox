import { useId, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { Award, CheckCircle2, Flame, RotateCcw } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { HatIcon, Peep, peepColors } from '../components/Peep';
import { SCHOOL_ROLES, SCHOOL_STUDENTS, type SchoolStudent } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolCountingSceneProps {
  onFinish: () => void;
}

/**
 * 第 2 节核心玩具 ①：《画一条线，贴一张榜》
 * 真正动手玩的统计魔术台：
 * - 鼠标/手指可以直接按住教室里的红色「及格线」上下拖拽！
 * - 可以直接点击教室里任意低分小人，把他“请进门外不计分母小黑屋”，听他喊冤的同时看达标率飙升！
 * - 完成喜报与危机后，一键贴上「#1~#20 红榜」，看全班气氛瞬间焦虑变脸！
 */
export function SchoolCountingScene({ onFinish }: SchoolCountingSceneProps) {
  const sliderId = useId();
  const stageRef = useRef<HTMLDivElement>(null);

  const [stage, setStage] = useState<'boom' | 'crisis' | 'rankwall'>('boom');
  const [cutoff, setCutoff] = useState(60);
  const [excludedIds, setExcludedIds] = useState<number[]>([]);
  const [statMode, setStatMode] = useState<'median' | 'mean'>('median');
  const [draggingLine, setDraggingLine] = useState(false);
  const [lastBanished, setLastBanished] = useState<SchoolStudent | null>(null);
  const [boomHit, setBoomHit] = useState(false);
  const [crisisHit, setCrisisHit] = useState(false);

  const stats = useMemo(() => {
    const excludedSet = new Set(excludedIds);
    const sortedByRank = [...SCHOOL_STUDENTS].sort((a, b) => b.score - a.score || a.id - b.id);
    const rankMap = new Map<number, number>();
    sortedByRank.forEach((s, idx) => rankMap.set(s.id, idx + 1));

    const items = SCHOOL_STUDENTS.map((student) => {
      const included = !excludedSet.has(student.id);
      const passed = included && student.score >= cutoff;
      return { student, included, passed, rank: rankMap.get(student.id) ?? 20 };
    });

    const vals = items
      .filter((i) => i.included)
      .map((i) => i.student.score)
      .sort((a, b) => a - b);

    const includedCount = vals.length;
    const excludedCount = SCHOOL_STUDENTS.length - includedCount;
    const passedCount = items.filter((i) => i.passed).length;
    const failedCount = includedCount - passedCount;
    const passRate = includedCount > 0 ? Math.round((passedCount / includedCount) * 100) : 0;
    const failRate = 100 - passRate;

    const sum = vals.reduce((a, b) => a + b, 0);
    const mean = includedCount > 0 ? Math.round((sum / includedCount) * 10) / 10 : 0;
    let median = 0;
    if (includedCount > 0) {
      const mid = Math.floor(includedCount / 2);
      median =
        includedCount % 2 === 1
          ? vals[mid]
          : Math.round(((vals[mid - 1] + vals[mid]) / 2) * 10) / 10;
    }

    const headlineValue = statMode === 'mean' ? mean : median;
    const borderlineCount = items.filter(
      (i) => i.included && !i.passed && cutoff - i.student.score <= 2,
    ).length;

    return {
      items,
      includedCount,
      excludedCount,
      passedCount,
      failedCount,
      passRate,
      failRate,
      mean,
      median,
      headlineValue,
      borderlineCount,
    };
  }, [cutoff, excludedIds, statMode]);

  const boomMet = stats.passRate >= 80 && stats.headlineValue >= 70;
  const crisisMet = stats.failRate >= 60 && stats.headlineValue <= 63;

  function checkMissionSound(nextCutoff: number, nextExcl: number[], nextStat: 'median' | 'mean') {
    const exclSet = new Set(nextExcl);
    const inc = SCHOOL_STUDENTS.filter((s) => !exclSet.has(s.id));
    if (inc.length === 0) return;
    const passed = inc.filter((s) => s.score >= nextCutoff).length;
    const pr = Math.round((passed / inc.length) * 100);
    const fr = 100 - pr;
    const vals = inc.map((s) => s.score).sort((a, b) => a - b);
    const mean = Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) / 10;
    const mid = Math.floor(vals.length / 2);
    const median = vals.length % 2 === 1 ? vals[mid] : Math.round(((vals[mid - 1] + vals[mid]) / 2) * 10) / 10;
    const hv = nextStat === 'mean' ? mean : median;

    if (stage === 'boom' && !boomHit && pr >= 80 && hv >= 70) {
      setBoomHit(true);
      playSound('coin_get');
    } else if (stage === 'crisis' && !crisisHit && fr >= 60 && hv <= 63) {
      setCrisisHit(true);
      playSound('thump');
    }
  }

  function updateCutoff(next: number) {
    const clamped = Math.max(50, Math.min(75, Math.round(next)));
    if (clamped === cutoff) return;
    setCutoff(clamped);
    playSound('coin_insert');
    checkMissionSound(clamped, excludedIds, statMode);
  }

  function toggleStudentExcluded(student: SchoolStudent) {
    const exists = excludedIds.includes(student.id);
    // 最多允许藏走 6 人，保证分母仍有意义
    if (!exists && excludedIds.length >= 6) {
      playSound('thump');
      return;
    }
    const next = exists
      ? excludedIds.filter((id) => id !== student.id)
      : [...excludedIds, student.id];
    setExcludedIds(next);
    setLastBanished(exists ? null : student);
    playSound(exists ? 'page' : 'whoosh');
    checkMissionSound(cutoff, next, statMode);
  }

  function restoreAllStudents() {
    setExcludedIds([]);
    setLastBanished(null);
    playSound('page');
    checkMissionSound(cutoff, [], statMode);
  }

  function updateCutoffFromClientY(clientY: number) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const fromBottomPct = ((rect.bottom - clientY) / rect.height) * 100;
    // 0..80% 映射到 0..100 分
    const rawScore = (fromBottomPct / 80) * 100;
    updateCutoff(rawScore);
  }

  function onLinePointerDown(e: PointerEvent<HTMLDivElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDraggingLine(true);
    updateCutoffFromClientY(e.clientY);
  }

  function onLinePointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!draggingLine) return;
    updateCutoffFromClientY(e.clientY);
  }

  function onLinePointerUp(e: PointerEvent<HTMLDivElement>) {
    if (!draggingLine) return;
    e.currentTarget.releasePointerCapture(e.pointerId);
    setDraggingLine(false);
  }

  const sliderStyle = {
    '--attr-min': 50,
    '--attr-max': 75,
    '--control-value': cutoff,
  } as CSSProperties;

  const rankedItems = useMemo(
    () => [...stats.items].sort((a, b) => a.rank - b.rank),
    [stats.items],
  );

  const cutoffPct = Math.min(80, Math.max(8, Math.round((cutoff / 100) * 80)));
  const statPct = Math.min(80, Math.max(8, Math.round((stats.headlineValue / 100) * 80)));

  if (stage === 'rankwall') {
    return (
      <div className="slide school-rankwall-slide">
        <div className="school-top-bar">
          <span className="school-step-pill school-step-pill--warn">
            <Flame size={14} aria-hidden="true" /> 红榜排名已贴上教室墙！
          </span>
          <p className="school-top-copy" aria-live="polite">
            卷面一分未改，但一贴上 <b>#1 ～ #20 公开红榜</b>，整个教室的空气瞬间变味了——
          </p>
        </div>

        <div className="rankwall-grid" role="list" aria-label="教室公开成绩排名红榜">
          {rankedItems.map(({ student, rank }) => {
            const isTop = rank <= 4;
            const isAnxious = rank >= 10 && rank <= 16;
            const isBottom = rank >= 17 || student.status === 'borderline59';
            const mood = isTop
              ? student.kind === 'optimizer'
                ? 'smug'
                : 'happy'
              : isBottom
                ? 'sad'
                : 'neutral';
            const gaze = isAnxious ? { x: rank % 2 === 0 ? -4.5 : 4.5, y: 1 } : undefined;
            const role = SCHOOL_ROLES[student.kind];
            return (
              <div
                key={student.id}
                role="listitem"
                className={`rank-card ${isTop ? 'rank-card--top' : isBottom ? 'rank-card--low' : isAnxious ? 'rank-card--nervous' : ''}`}
              >
                <span className="rank-num">#{rank}</span>
                {isAnxious && (
                  <span className="rank-sweat" aria-hidden="true">
                    💧
                  </span>
                )}
                <Peep kind={student.kind} facing="front" mood={mood} gaze={gaze} size={46} />
                <strong className="rank-score" style={{ color: role.color }}>
                  {student.score} 分
                </strong>
                <span className="rank-note">
                  {rank === 1
                    ? '专刷拉分题！'
                    : student.status === 'borderline59'
                      ? '差 1 分好丢脸…'
                      : isAnxious
                        ? '偷瞄同桌名次'
                        : isBottom
                          ? '低头藏卷子'
                          : role.name}
                </span>
              </div>
            );
          })}
        </div>

        <div className="rankwall-footer">
          <p className="rankwall-insight">
            <b>数字从来不只是算术：</b>贴上红榜后，数字变成公开规范——前排开卷刷分，中排冷汗偷瞄，差 1 分的小玻璃陷入羞耻。
          </p>
          <HandButton variant="outline" size="lg" rays onClick={onFinish}>
            那不看分数，数硬件总行吧？ →
          </HandButton>
        </div>
      </div>
    );
  }

  const paperTone =
    stage === 'boom' && boomMet ? 'boom' : stage === 'crisis' && crisisMet ? 'crisis' : 'neutral';

  return (
    <div className="slide magic-slide">
      {/* 顶部任务引导 */}
      <div className="magic-header">
        <div className="magic-mission">
          <span className={`magic-badge magic-badge--${stage}`}>
            {stage === 'boom' ? '步骤 1 / 3 · 写喜报' : '步骤 2 / 3 · 写危机'}
          </span>
          <p className="magic-prompt" aria-live="polite">
            {stage === 'boom' ? (
              <>
                <b>亲手上下拖红线</b>，或<b>点击低分小人藏进门外小黑屋</b>——不改卷子，调出{' '}
                <b>达标率 ≥ 80%</b> 且 <b>代表分 ≥ 70</b>：
              </>
            ) : (
              <>
                反手测试！把小人放回来、拉高红线，把这同一班人调成{' '}
                <b>不达标率 ≥ 60%</b> 且 <b>代表分 ≤ 63</b> 的危机警报：
              </>
            )}
          </p>
        </div>

        <div className="magic-status-action">
          {stage === 'boom' && boomMet && (
            <HandButton
              variant="outline"
              size="sm"
              rays
              onClick={() => {
                setStage('crisis');
                playSound('page');
              }}
            >
              喜报到手！反手写危机 →
            </HandButton>
          )}
          {stage === 'crisis' && crisisMet && (
            <HandButton variant="dark" size="sm" onClick={() => { setStage('rankwall'); playSound('thump'); }}>
              <Award size={15} aria-hidden="true" style={{ marginRight: 5 }} />
              贴上 1~20 名红榜！
            </HandButton>
          )}
        </div>
      </div>

      {/* 中部双栏：可拖拽红线 + 可点击踢人的 20 人教室图 + 实时公报 */}
      <div className="magic-main">
        <figure className="magic-chart-panel">
          <div className="magic-chart-head">
            <span>点任意小人可踢出/放回分母 · 上下拖红线改及格线</span>
            <span className="magic-chart-sub">
              {stats.excludedCount > 0 ? (
                <button type="button" className="banish-reset-link" onClick={restoreAllStudents}>
                  <RotateCcw size={12} aria-hidden="true" /> 小黑屋 {stats.excludedCount} 人（全放回）
                </button>
              ) : (
                '全员 20 人在教室'
              )}
            </span>
          </div>

          <div
            ref={stageRef}
            className={`magic-chart-stage ${draggingLine ? 'magic-chart-stage--dragging' : ''}`}
            role="img"
            aria-label={`20 位学生互动柱状图：当前在册 ${stats.includedCount} 人，及格线 ${cutoff} 分，达标率 ${stats.passRate}%`}
          >
            {/* 小黑屋浮层（当有小人被玩家亲手踢出分母时立刻弹出挥手喊冤！） */}
            {stats.excludedCount > 0 && (
              <div className="banish-box" aria-live="polite">
                <span className="banish-box-title">门外「不计分母小黑屋」</span>
                <div className="banish-box-peeps">
                  {stats.items
                    .filter((i) => !i.included)
                    .map(({ student }) => (
                      <button
                        key={student.id}
                        type="button"
                        className="banish-mini-btn"
                        title="点击放回教室"
                        onClick={() => toggleStudentExcluded(student)}
                      >
                        <HatIcon kind={student.kind} size={18} />
                        <span>{student.score}</span>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* 代表分线 */}
            <div
              className={`magic-ref-line magic-ref-line--stat magic-ref-line--${statMode}`}
              style={{ bottom: `${statPct}%` }}
            >
              <span>
                {statMode === 'mean' ? '平均分' : '中位数'} {stats.headlineValue.toFixed(1)}
              </span>
            </div>

            {/* 可直接拖拽的红色及格线！ */}
            <div
              className="magic-ref-line magic-ref-line--cutoff magic-ref-line--draggable"
              style={{ bottom: `${cutoffPct}%` }}
              onPointerDown={onLinePointerDown}
              onPointerMove={onLinePointerMove}
              onPointerUp={onLinePointerUp}
            >
              <span>↕ 拖动及格线 {cutoff} 分</span>
            </div>

            {/* 20 根可点击小人柱 */}
            <div className="magic-bars">
              {stats.items.map(({ student, included, passed }) => {
                const is59Alert = included && !passed && cutoff - student.score <= 2;
                const hPct = student.score === 0 ? 4 : Math.min(80, Math.round((student.score / 100) * 80));
                return (
                  <button
                    key={student.id}
                    type="button"
                    className={`magic-col magic-col--btn ${!included ? 'magic-col--excluded' : passed ? 'magic-col--pass' : 'magic-col--fail'} ${is59Alert ? 'magic-col--59' : ''}`}
                    aria-pressed={!included}
                    aria-label={`${SCHOOL_ROLES[student.kind].name} ${student.score}分（${student.tag}），点击${included ? '移出分母' : '放回教室'}`}
                    onClick={() => toggleStudentExcluded(student)}
                  >
                    <div
                      className="magic-col-bar"
                      style={{
                        height: `${hPct}%`,
                        backgroundColor: !included
                          ? '#e5e5e5'
                          : passed
                            ? peepColors[student.kind]
                            : is59Alert
                              ? '#E04658'
                              : '#b8b8b8',
                      }}
                    >
                      <span className="magic-col-val">{student.score}</span>
                      <span className="magic-col-hat" aria-hidden="true">
                        <HatIcon kind={student.kind} size={17} />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <figcaption className="magic-chart-caption" aria-live="polite">
            {lastBanished ? (
              <>
                <b style={{ color: '#CC2929' }}>{SCHOOL_ROLES[lastBanished.kind].name}（{lastBanished.score}分）在门外喊冤：</b>
                “{lastBanished.protest}”
              </>
            ) : stats.borderlineCount > 0 ? (
              <>
                <b style={{ color: '#E04658' }}>59 分悬崖：</b>差 1 分的小玻璃举卷抗议：“我 59 他 60，凭啥我就不及格？！”
              </>
            ) : (
              '小技巧：试试直接点左边几个低分小人藏进门外小黑屋，再把中位数切到平均分！'
            )}
          </figcaption>
        </figure>

        {/* 右侧：学堂公报 */}
        <aside className={`magic-paper magic-paper--${paperTone}`} aria-live="polite">
          <div className="magic-paper-mast">
            <span>小镇学堂成绩公报</span>
          </div>
          <div className="magic-paper-stamp">
            {paperTone === 'boom' ? '模范喜报' : paperTone === 'crisis' ? '危机警报' : '口径预览'}
          </div>

          <div className="magic-paper-kpis">
            <div className="magic-kpi-box">
              <span className="magic-kpi-label">{stage === 'crisis' ? '不达标率' : '达标率'}</span>
              <strong className="magic-kpi-num">
                {stage === 'crisis' ? stats.failRate : stats.passRate}%
              </strong>
              <span className="magic-kpi-meta">
                {stage === 'crisis'
                  ? `${stats.failedCount}/${stats.includedCount} 人未达标`
                  : `${stats.passedCount}/${stats.includedCount} 人达标`}
              </span>
            </div>
            <div className="magic-kpi-box">
              <span className="magic-kpi-label">
                {statMode === 'mean' ? '班均分（平均）' : '典型分（中位）'}
              </span>
              <strong className="magic-kpi-num">{stats.headlineValue.toFixed(1)}</strong>
              <span className="magic-kpi-meta">分</span>
            </div>
          </div>

          <p className="magic-paper-headline">
            {paperTone === 'boom'
              ? `特大喜讯！全班达标率 ${stats.passRate}%，班均 ${stats.headlineValue.toFixed(1)} 分！（已藏起 ${stats.excludedCount} 人）`
              : paperTone === 'crisis'
                ? `危机警报！${stats.failRate}% 学生未达标，典型成绩仅 ${stats.headlineValue.toFixed(1)} 分！`
                : `在册 ${stats.includedCount} 人，已藏门外 ${stats.excludedCount} 人。`}
          </p>

          <div className="magic-checklist">
            {stage === 'boom' ? (
              <>
                <span className={stats.passRate >= 80 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 达标率 ≥ 80%
                </span>
                <span className={stats.headlineValue >= 70 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 代表分 ≥ 70 分
                </span>
              </>
            ) : (
              <>
                <span className={stats.failRate >= 60 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 不达标率 ≥ 60%
                </span>
                <span className={stats.headlineValue <= 63 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 代表分 ≤ 63 分
                </span>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* 底部：同步无障碍滑块 + 快捷分母按钮 + 平均/中位 */}
      <div className="magic-controls">
        <div className="magic-ctrl-group">
          <div className="magic-ctrl-label-row">
            <label htmlFor={sliderId}>1. 及格线（也可直接在图上拖）</label>
            <strong>≥ {cutoff} 分</strong>
          </div>
          <input
            id={sliderId}
            type="range"
            className="branded-range"
            min={50}
            max={75}
            step={1}
            value={cutoff}
            aria-valuetext={`及格线 ${cutoff} 分`}
            style={sliderStyle}
            onChange={(e) => updateCutoff(Number(e.target.value))}
          />
        </div>

        <div className="magic-ctrl-group">
          <span className="magic-ctrl-title" id="school-excl-quick">
            2. 快捷藏人（或直接点图上小人）
          </span>
          <div className="magic-pills" role="group" aria-labelledby="school-excl-quick">
            <button
              type="button"
              className={`magic-pill ${excludedIds.includes(1) && excludedIds.includes(2) ? 'magic-pill--on' : ''}`}
              aria-pressed={excludedIds.includes(1) && excludedIds.includes(2)}
              onClick={() => {
                const both = excludedIds.includes(1) && excludedIds.includes(2);
                const next = both
                  ? excludedIds.filter((id) => id !== 1 && id !== 2)
                  : Array.from(new Set([...excludedIds, 1, 2])).slice(0, 6);
                setExcludedIds(next);
                setLastBanished(both ? null : SCHOOL_STUDENTS[0]);
                playSound(both ? 'page' : 'whoosh');
                checkMissionSound(cutoff, next, statMode);
              }}
            >
              藏起缺考/白卷
            </button>
            <button
              type="button"
              className={`magic-pill ${excludedIds.includes(3) && excludedIds.includes(4) ? 'magic-pill--on' : ''}`}
              aria-pressed={excludedIds.includes(3) && excludedIds.includes(4)}
              onClick={() => {
                const both = excludedIds.includes(3) && excludedIds.includes(4);
                const next = both
                  ? excludedIds.filter((id) => id !== 3 && id !== 4)
                  : Array.from(new Set([...excludedIds, 3, 4])).slice(0, 6);
                setExcludedIds(next);
                setLastBanished(both ? null : SCHOOL_STUDENTS[2]);
                playSound(both ? 'page' : 'whoosh');
                checkMissionSound(cutoff, next, statMode);
              }}
            >
              藏起转学生
            </button>
          </div>
        </div>

        <div className="magic-ctrl-group">
          <span className="magic-ctrl-title" id="school-stat-label">
            3. 报哪个数？
          </span>
          <div className="magic-pills" role="group" aria-labelledby="school-stat-label">
            <button
              type="button"
              className={`magic-pill ${statMode === 'median' ? 'magic-pill--on' : ''}`}
              aria-pressed={statMode === 'median'}
              onClick={() => {
                setStatMode('median');
                playSound('coin_insert');
                checkMissionSound(cutoff, excludedIds, 'median');
              }}
            >
              中位数
            </button>
            <button
              type="button"
              className={`magic-pill ${statMode === 'mean' ? 'magic-pill--on' : ''}`}
              aria-pressed={statMode === 'mean'}
              onClick={() => {
                setStatMode('mean');
                playSound('coin_insert');
                checkMissionSound(cutoff, excludedIds, 'mean');
              }}
            >
              平均分
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
