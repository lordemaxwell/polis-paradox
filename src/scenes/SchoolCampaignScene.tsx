import { useEffect, useRef, useState } from 'react';
import { DoorOpen, Play, Sparkles } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep, type PeepMood } from '../components/Peep';
import { SCHOOL_ROLES, SCHOOL_TIMETABLE } from '../core/schoolData';
import { playSound } from '../core/sound';

interface SchoolCampaignSceneProps {
  onFinish: () => void;
}

interface SwitchConfig {
  tieBudgetToScore: boolean; // 经费挂钩主科分数 -> 贴黑胶带砍体美
  keepSupportLog: boolean; // 保留匿名困扰登记 -> 照亮暗处小玻璃
  allowExcludeSlow: boolean; // 允许分流慢热生 -> 小玻璃移去门外
  tieEvalToBonus: boolean; // 评教直挂老师奖金 -> 师生五星同盟
}

const PRESETS: { id: string; label: string; cfg: SwitchConfig }[] = [
  {
    id: 'hollow',
    label: '空心 96% 模范校',
    cfg: { tieBudgetToScore: true, keepSupportLog: false, allowExcludeSlow: true, tieEvalToBonus: true },
  },
  {
    id: 'zero',
    label: '彻底零数字',
    cfg: { tieBudgetToScore: false, keepSupportLog: false, allowExcludeSlow: false, tieEvalToBonus: false },
  },
  {
    id: 'flashlight',
    label: '手电筒平衡态',
    cfg: { tieBudgetToScore: false, keepSupportLog: true, allowExcludeSlow: false, tieEvalToBonus: false },
  },
];

const JOY_SLOTS = SCHOOL_TIMETABLE.filter((s) => s.kind === 'joy');

/**
 * 第 8 节彻底重做（告别 A/B/C 文字选择题！）：《活体学堂总控台 × 督学推门实况秀》
 * 4 枚清脆物理电闸开关 + 3 个一键极端对比预设 +「▶ 推门听课！跑一学期」喜剧互动秀：
 * - 实时看课表撕掉/贴上黑胶带、小玻璃进出教室、暗处灯光亮灭、头版新闻变脸！
 * - 每次按「▶ 推门听课」，督学小人从门口探头进来——无论制度调得多完美，
 *   教室里总有 2 个小人条件反射地一秒跳起来挺直腰板、藏起漫画书喊“快坐直，有人在记数！”，
 *   用最会心一笑的动画彩蛋演活原著“反身性永不归零”！
 */
export function SchoolCampaignScene({ onFinish }: SchoolCampaignSceneProps) {
  const [cfg, setCfg] = useState<SwitchConfig>(PRESETS[0].cfg);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [runCount, setRunCount] = useState(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  function toggleSwitch(key: keyof SwitchConfig) {
    setInspectorOpen(false);
    setCfg((prev) => ({ ...prev, [key]: !prev[key] }));
    playSound('click');
  }

  function applyPreset(next: SwitchConfig) {
    setInspectorOpen(false);
    setCfg(next);
    playSound('page');
  }

  function triggerInspect() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setInspectorOpen(true);
    setRunCount((n) => n + 1);
    playSound('whoosh');
    timerRef.current = window.setTimeout(() => {
      playSound('stamp');
    }, 260);
  }

  // 根据 4 枚电闸即时计算学堂活体生态
  const tapedCount = cfg.tieBudgetToScore ? JOY_SLOTS.length : 0;
  const paperPassRate =
    66 +
    (cfg.tieBudgetToScore ? 14 : 0) +
    (cfg.allowExcludeSlow ? 14 : 0) +
    (cfg.tieEvalToBonus ? 2 : 0);
  const realGrowth =
    82 -
    (cfg.tieBudgetToScore ? 28 : 0) -
    (cfg.allowExcludeSlow ? 14 : 0) -
    (cfg.tieEvalToBonus ? 22 : 0) +
    (cfg.keepSupportLog ? 10 : -12);

  const isZeroNumbers =
    !cfg.tieBudgetToScore && !cfg.keepSupportLog && !cfg.allowExcludeSlow && !cfg.tieEvalToBonus;
  const isHealthy =
    !cfg.tieBudgetToScore && cfg.keepSupportLog && !cfg.allowExcludeSlow && !cfg.tieEvalToBonus;
  const isHollow = cfg.tieBudgetToScore && cfg.allowExcludeSlow;

  const newspaperLine = isHollow
    ? `《镇日报》喜报：学堂达标率冲上 ${paperPassRate}%！（注：已替换 ${tapedCount} 节非主科课并分流慢热生）`
    : isZeroNumbers
      ? '《镇日报》快讯：学堂彻底取消统计——课表很自由，但暗处求助的孩子再也没人看见…'
      : isHealthy
        ? `《镇日报》热议：达标率回落至诚实的 ${paperPassRate}%、困扰登记亮起 9 盏灯，但体美课与小玻璃全回来了！`
        : `《镇日报》观察：当前账面达标 ${paperPassRate}%，真实活力 ${realGrowth}%，各方仍在博弈拉扯中。`;

  const switchDefs: { key: keyof SwitchConfig; label: string; onHint: string; offHint: string }[] = [
    {
      key: 'tieBudgetToScore',
      label: '经费挂钩主科分数',
      onHint: '开：体育美术全贴黑胶带改刷题',
      offHint: '关：课表恢复五彩体育与美术',
    },
    {
      key: 'keepSupportLog',
      label: '保留匿名困扰登记',
      onHint: '开：暗处小玻璃被点亮、获助教帮扶',
      offHint: '关：彻底零统计，弱者重新隐身',
    },
    {
      key: 'allowExcludeSlow',
      label: '允许分流慢热生',
      onHint: '开：小玻璃被请去门外旁听角',
      offHint: '关：全员在册，拒绝篡改分母',
    },
    {
      key: 'tieEvalToBonus',
      label: '评教直挂老师奖金',
      onHint: '开：师生秒结「高分换五星」同盟',
      offHint: '关：解绑奖金 + 跨校同行盲听',
    },
  ];

  return (
    <div className="slide sandbox-live-slide">
      {/* 左侧：活体小镇学堂实景舞台（课表 + 活蹦乱跳的教室 + 推门督学 + 报纸横幅） */}
      <div className="live-stage-left">
        <div className="live-stage-top">
          <strong>小镇学堂 · 活体实验舞台</strong>
          <div className="live-quick-nums">
            <span style={{ color: '#6C5CE7' }}>{isZeroNumbers ? '达标率未统计' : `账面 ${paperPassRate}%`}</span>
            <span>·</span>
            <span style={{ color: realGrowth >= 75 ? '#2f7d18' : '#cc2929' }}>真实活力 {realGrowth}%</span>
          </div>
        </div>

        {/* 活体彩色课表条 */}
        <div className="mini-tt-wrap">
          <div className="mini-tt-strip">
            {JOY_SLOTS.map((slot, i) => {
              const taped = i < tapedCount;
              return (
                <div
                  key={slot.id}
                  className={`mini-tt-chip ${taped ? 'mini-tt-chip--taped' : ''}`}
                  style={{ backgroundColor: taped ? '#262626' : slot.color }}
                >
                  <span aria-hidden="true">{slot.icon}</span>
                  <small>{taped ? '刷题' : slot.subject}</small>
                </div>
              );
            })}
          </div>
        </div>

        {/* 活体教室（小人实时变表情、进出旁听角、以及督学推门全员一秒挺直腰板！） */}
        <div className={`live-classroom ${!cfg.keepSupportLog && !cfg.allowExcludeSlow ? 'live-classroom--dim' : ''}`}>
          {cfg.tieEvalToBonus && (
            <span className="live-badge live-badge--ally">🤝 师生五星同盟生效中</span>
          )}
          {cfg.keepSupportLog && !cfg.allowExcludeSlow && (
            <span className="live-badge live-badge--light">🔦 暗处共同体已点亮</span>
          )}

          {/* 右上角督学推门彩蛋！ */}
          <div className={`inspector-door ${inspectorOpen ? 'inspector-door--open' : ''}`}>
            <DoorOpen size={16} aria-hidden="true" />
            <span>{inspectorOpen ? '督学推门听课！' : '教室后门'}</span>
            {inspectorOpen && (
              <div className="inspector-peek">
                <Peep kind="plain" facing="left" mood="neutral" size={44} />
              </div>
            )}
          </div>

          <div className="live-desks-row">
            {(['workhorse', 'optimizer', 'sloth', 'gambler'] as const).map((k) => {
              const boltUpright = inspectorOpen && (k === 'sloth' || k === 'gambler');
              const mood: PeepMood = boltUpright
                ? 'happy'
                : cfg.tieBudgetToScore && k === 'workhorse'
                  ? 'sad'
                  : (cfg.tieBudgetToScore || cfg.tieEvalToBonus) && k === 'optimizer'
                    ? 'smug'
                    : isHealthy
                      ? 'happy'
                      : 'neutral';
              return (
                <div
                  key={k}
                  className={`live-peep-actor ${boltUpright ? 'live-peep-actor--upright' : ''}`}
                >
                  {boltUpright && (
                    <span className="tiptoe-bubble">
                      {k === 'sloth' ? '快坐直装认真！' : '漫画书藏好了！'}
                    </span>
                  )}
                  <Peep
                    kind={k}
                    facing="front"
                    mood={mood}
                    disguised={k === 'sloth' && cfg.tieBudgetToScore && !inspectorOpen}
                    size={54}
                  />
                  <small style={{ color: SCHOOL_ROLES[k].color }}>{SCHOOL_ROLES[k].name}</small>
                </div>
              );
            })}

            {/* 蓝帽小玻璃：随分母分流与困扰登记实时变身！ */}
            <div
              className={`live-peep-actor ${cfg.allowExcludeSlow ? 'live-peep-actor--exiled' : !cfg.keepSupportLog ? 'live-peep-actor--dark' : 'live-peep-actor--glow'}`}
            >
              {!cfg.allowExcludeSlow && !cfg.keepSupportLog && (
                <span className="tiptoe-bubble tiptoe-bubble--dim">没人统计我…</span>
              )}
              {cfg.allowExcludeSlow && (
                <span className="tiptoe-bubble tiptoe-bubble--red">被分流门外</span>
              )}
              <Peep
                kind="fragile"
                facing="front"
                mood={!cfg.allowExcludeSlow && cfg.keepSupportLog ? 'happy' : 'sad'}
                eliminated={cfg.allowExcludeSlow}
                size={54}
              />
              <small style={{ color: SCHOOL_ROLES.fragile.color }}>小玻璃</small>
            </div>
          </div>
        </div>

        {/* 底部实时报纸滚动头条 */}
        <p className="live-newspaper" aria-live="polite">
          {newspaperLine}
        </p>
      </div>

      {/* 右侧：3 个一键预设 + 4 枚物理电闸开关 + 推门听课按钮 */}
      <div className="live-stage-right">
        <div className="live-presets" role="group" aria-label="快捷实验预设">
          {PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              className="live-preset-btn"
              onClick={() => applyPreset(p.cfg)}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="switch-rack">
          {switchDefs.map((sw) => {
            const on = cfg[sw.key];
            return (
              <button
                key={sw.key}
                type="button"
                className={`toggle-breaker ${on ? 'toggle-breaker--on' : ''}`}
                aria-pressed={on}
                onClick={() => toggleSwitch(sw.key)}
              >
                <div className="breaker-copy">
                  <strong>{sw.label}</strong>
                  <span>{on ? sw.onHint : sw.offHint}</span>
                </div>
                <span className="breaker-pill" aria-hidden="true">
                  {on ? '开' : '关'}
                </span>
              </button>
            );
          })}
        </div>

        {inspectorOpen && (
          <p className="inspector-note" aria-live="polite">
            <Sparkles size={14} aria-hidden="true" style={{ display: 'inline', verticalAlign: '-2px', marginRight: 5 }} />
            <b>推门彩蛋：</b>哪怕调到「手电筒平衡态」，督学一推门，压线王和押题党还是条件反射蹦起来坐直——<b>因为被测的永远是活人，反身性永不归零！</b>
          </p>
        )}

        <div className="live-right-actions">
          <HandButton variant="dark" size="md" onClick={triggerInspect}>
            <Play size={15} aria-hidden="true" style={{ marginRight: 6 }} />
            推门听课！看看实况
          </HandButton>

          <HandButton variant="outline" size="md" rays onClick={onFinish}>
            {runCount >= 1 ? '听听数字背后的结语 →' : '直接看结语 →'}
          </HandButton>
        </div>
      </div>
    </div>
  );
}
