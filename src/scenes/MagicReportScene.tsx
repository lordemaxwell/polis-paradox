import { useId, useMemo, useState, type CSSProperties } from 'react';
import { CheckCircle2, Newspaper } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { HatIcon, peepColors } from '../components/Peep';
import {
  computeReportStats,
  type ReportConfig,
  type ReportScope,
  type ReportStatMode,
} from '../core/numbersData';
import { playSound } from '../core/sound';

interface MagicReportSceneProps {
  onFinish: () => void;
}

const MAX_BAR_VALUE = 22;

const SCOPE_OPTIONS: { id: ReportScope; label: string; sub: string }[] = [
  { id: 'all', label: '全部居民', sub: '20 人' },
  { id: 'active', label: '剔除非活跃', sub: '17 人' },
  { id: 'core', label: '仅主力组', sub: '13 人' },
];

const STAT_OPTIONS: { id: ReportStatMode; label: string }[] = [
  { id: 'median', label: '看中位数' },
  { id: 'mean', label: '看平均数' },
];

function valueToPct(val: number) {
  // 适度非线性抬高小数值视觉辨识度，同时保持严格单调（0..22 -> 0..80%），顶部留足帽徽与数字空间
  return Math.min(80, Math.round((Math.sqrt(val / MAX_BAR_VALUE) * 80) * 10) / 10);
}

/**
 * 核心装置 ①：统计口径魔术桌
 * 同一批 20 位居民（烤饼产出恒定为 100 块，一个小数点都不造假），
 * 玩家只需拨动「及格线 / 分母口径 / 平均数vs中位数」，就能先写出一份喜报，再把同一批人写成一场危机！
 */
export function MagicReportScene({ onFinish }: MagicReportSceneProps) {
  const sliderId = useId();
  const [mission, setMission] = useState<'boom' | 'crisis'>('boom');
  const [config, setConfig] = useState<ReportConfig>({
    cutoff: 4,
    scope: 'all',
    statMode: 'median',
  });
  const [boomClearedOnce, setBoomClearedOnce] = useState(false);
  const [crisisClearedOnce, setCrisisClearedOnce] = useState(false);

  const stats = useMemo(() => computeReportStats(config), [config]);

  const boomMet = stats.passRate >= 80 && stats.headlineValue >= 5.0;
  const crisisMet = stats.failRate >= 65 && stats.headlineValue <= 3.0;
  const currentMet = mission === 'boom' ? boomMet : crisisMet;

  function updateConfig(next: Partial<ReportConfig>) {
    const merged = { ...config, ...next };
    const nextStats = computeReportStats(merged);
    setConfig(merged);

    if (mission === 'boom' && !boomClearedOnce && nextStats.passRate >= 80 && nextStats.headlineValue >= 5.0) {
      setBoomClearedOnce(true);
      playSound('coin_get');
    } else if (
      mission === 'crisis' &&
      !crisisClearedOnce &&
      nextStats.failRate >= 65 &&
      nextStats.headlineValue <= 3.0
    ) {
      setCrisisClearedOnce(true);
      playSound('thump');
    } else {
      playSound('cutoff' in next ? 'tick' : 'toggle');
    }
  }

  function enterCrisisMission() {
    setMission('crisis');
    playSound('page');
  }

  const newspaperTone =
    stats.passRate >= 80 && stats.headlineValue >= 5
      ? 'boom'
      : stats.failRate >= 65 && stats.headlineValue <= 3
        ? 'crisis'
        : 'neutral';

  const headlineCopy =
    newspaperTone === 'boom'
      ? `喜讯！全镇达标率高达 ${stats.passRate}%，代表产出飙至 ${stats.headlineValue.toFixed(1)} 块！`
      : newspaperTone === 'crisis'
        ? `警报！高达 ${stats.failRate}% 居民未达标，典型产出仅 ${stats.headlineValue.toFixed(1)} 块！`
        : `常规公报：当前口径下 ${stats.passedCount}/${stats.includedCount} 人达标，代表值 ${stats.headlineValue.toFixed(1)} 块。`;

  const cutoffBottomPct = valueToPct(config.cutoff);
  const statBottomPct = valueToPct(stats.headlineValue);

  const sliderStyle = {
    '--attr-min': 1,
    '--attr-max': 6,
    '--control-value': config.cutoff,
  } as CSSProperties;

  return (
    <div className="slide magic-slide">
      {/* 顶部任务引导栏 */}
      <div className="magic-header">
        <div className="magic-mission">
          <span className={`magic-badge magic-badge--${mission}`}>
            {mission === 'boom' ? '任务 1 / 2 · 写喜报' : '任务 2 / 2 · 写危机'}
          </span>
          <p className="magic-prompt" aria-live="polite">
            {mission === 'boom' ? (
              <>
                检查团下午就到！<b>不改变任何人烤的蛋糕</b>，请调口径让报表达到{' '}
                <b>达标率 ≥ 80%</b> 且 <b>代表产出 ≥ 5.0 块</b>：
              </>
            ) : (
              <>
                反转！还是这<b>一模一样的 20 个人</b>，请调口径把报表变成{' '}
                <b>不达标率 ≥ 65%</b> 且 <b>代表产出 ≤ 3.0 块</b>：
              </>
            )}
          </p>
        </div>

        <div className="magic-status-action">
          {mission === 'boom' && currentMet && (
            <HandButton variant="outline" size="sm" rays onClick={enterCrisisMission}>
              喜报发完！接反转任务 →
            </HandButton>
          )}
          {mission === 'crisis' && currentMet && (
            <HandButton variant="outline" size="sm" rays onClick={onFinish}>
              同一批人，两张嘴！继续 →
            </HandButton>
          )}
        </div>
      </div>

      {/* 中部双栏：左 20 位居民活体柱状图 + 右 实时官方日报 */}
      <div className="magic-main">
        <figure className="magic-chart-panel">
          <div className="magic-chart-head">
            <span>20 位蛋糕镇居民今日真实产出（恒定共 100 块）</span>
            <span className="magic-chart-sub">
              {stats.excludedCount > 0 ? `已从分母隐藏 ${stats.excludedCount} 人` : '全员计入统计'}
            </span>
          </div>

          <div
            className="magic-chart-stage"
            role="img"
            aria-label={`20 位居民烤饼柱状图：当前计入 ${stats.includedCount} 人，及格线 ${config.cutoff} 块，达标率 ${stats.passRate}%，${config.statMode === 'mean' ? '平均数' : '中位数'} ${stats.headlineValue.toFixed(1)} 块`}
          >
            {/* 统计代表线（中位数 vs 平均数） */}
            <div
              className={`magic-ref-line magic-ref-line--stat magic-ref-line--${config.statMode}`}
              style={{ bottom: `${statBottomPct}%` }}
            >
              <span>
                {config.statMode === 'mean' ? '平均数' : '中位数'} {stats.headlineValue.toFixed(1)}
              </span>
            </div>

            {/* 及格线 */}
            <div
              className="magic-ref-line magic-ref-line--cutoff"
              style={{ bottom: `${cutoffBottomPct}%` }}
            >
              <span>及格线 {config.cutoff} 块</span>
            </div>

            {/* 20 根小人柱（与水平参考线共享同一 100% 坐标系，保证及格线像素级对齐） */}
            <div className="magic-bars">
              {stats.residentStates.map(({ resident, included, passed }) => {
                const isOutlierBoost = config.statMode === 'mean' && included && resident.baked >= 17;
                const hPct = resident.baked === 0 ? 2.5 : valueToPct(resident.baked);
                return (
                  <div
                    key={resident.id}
                    className={`magic-col ${!included ? 'magic-col--excluded' : passed ? 'magic-col--pass' : 'magic-col--fail'} ${isOutlierBoost ? 'magic-col--outlier' : ''}`}
                  >
                    <div
                      className="magic-col-bar"
                      style={{
                        height: `${hPct}%`,
                        backgroundColor: !included
                          ? '#e5e5e5'
                          : passed
                            ? peepColors[resident.kind]
                            : '#b8b8b8',
                      }}
                    >
                      <span className="magic-col-val">{resident.baked}</span>
                      <span className="magic-col-hat" aria-hidden="true">
                        <HatIcon kind={resident.kind} size={17} />
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <figcaption className="magic-chart-caption">
            {config.statMode === 'mean'
              ? '提示：看最右侧两位超级烤饼狂魔（17、22 块）——他们直接把全镇「平均数」生生拉高了一大截！'
              : '提示：超过一半居民今天烤了 ≤ 3 块，所以「中位数」稳稳停在 3 块附近。'}
          </figcaption>
        </figure>

        {/* 右侧：实时官方统计报 */}
        <aside className={`magic-paper magic-paper--${newspaperTone}`} aria-live="polite">
          <div className="magic-paper-mast">
            <Newspaper size={16} aria-hidden="true" />
            <span>蛋糕镇官方统计报</span>
          </div>

          <div className="magic-paper-stamp">
            {newspaperTone === 'boom' ? '特大喜讯' : newspaperTone === 'crisis' ? '危机警报' : '口径预览'}
          </div>

          <div className="magic-paper-kpis">
            <div className="magic-kpi-box">
              <span className="magic-kpi-label">
                {mission === 'crisis' ? '不达标率' : '达标率'}
              </span>
              <strong className="magic-kpi-num">
                {mission === 'crisis' ? stats.failRate : stats.passRate}%
              </strong>
              <span className="magic-kpi-meta">
                {mission === 'crisis'
                  ? `${stats.failedCount} / ${stats.includedCount} 人未达标`
                  : `${stats.passedCount} / ${stats.includedCount} 人达标`}
              </span>
            </div>

            <div className="magic-kpi-box">
              <span className="magic-kpi-label">
                {config.statMode === 'mean' ? '人均产出（平均）' : '典型产出（中位）'}
              </span>
              <strong className="magic-kpi-num">{stats.headlineValue.toFixed(1)}</strong>
              <span className="magic-kpi-meta">块 / 人</span>
            </div>
          </div>

          <p className="magic-paper-headline">{headlineCopy}</p>

          <div className="magic-checklist">
            {mission === 'boom' ? (
              <>
                <span className={stats.passRate >= 80 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 达标率 ≥ 80%
                </span>
                <span className={stats.headlineValue >= 5.0 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 代表产出 ≥ 5.0 块
                </span>
              </>
            ) : (
              <>
                <span className={stats.failRate >= 65 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 不达标率 ≥ 65%
                </span>
                <span className={stats.headlineValue <= 3.0 ? 'check-ok' : ''}>
                  <CheckCircle2 size={14} aria-hidden="true" /> 代表产出 ≤ 3.0 块
                </span>
              </>
            )}
          </div>
        </aside>
      </div>

      {/* 底部三把口径控制器 */}
      <div className="magic-controls">
        <div className="magic-ctrl-group magic-ctrl-slider">
          <div className="magic-ctrl-label-row">
            <label htmlFor={sliderId}>1. 划定及格线</label>
            <strong>≥ {config.cutoff} 块算达标</strong>
          </div>
          <input
            id={sliderId}
            type="range"
            className="branded-range"
            min={1}
            max={6}
            step={1}
            value={config.cutoff}
            aria-valuetext={`及格线 ${config.cutoff} 块`}
            style={sliderStyle}
            onChange={(e) => updateConfig({ cutoff: Number(e.target.value) })}
          />
        </div>

        <div className="magic-ctrl-group">
          <span className="magic-ctrl-title" id="scope-group-label">
            2. 谁算在分母里？
          </span>
          <div className="magic-pills" role="group" aria-labelledby="scope-group-label">
            {SCOPE_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`magic-pill ${config.scope === opt.id ? 'magic-pill--on' : ''}`}
                aria-pressed={config.scope === opt.id}
                onClick={() => updateConfig({ scope: opt.id })}
              >
                {opt.label}
                <small>{opt.sub}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="magic-ctrl-group">
          <span className="magic-ctrl-title" id="stat-group-label">
            3. 报哪个数？
          </span>
          <div className="magic-pills" role="group" aria-labelledby="stat-group-label">
            {STAT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={`magic-pill ${config.statMode === opt.id ? 'magic-pill--on' : ''}`}
                aria-pressed={config.statMode === opt.id}
                onClick={() => updateConfig({ statMode: opt.id })}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
