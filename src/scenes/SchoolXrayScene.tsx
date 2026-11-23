import { useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { Peep } from '../components/Peep';
import { playSound } from '../core/sound';

interface SchoolXraySceneProps {
  onFinish: () => void;
}

interface Hotspot {
  id: 'teacher' | 'room' | 'reading';
  label: string;
  // 山脚分校一侧穿帮点在 0..100% 画布中的中心坐标（右侧区域）
  cx: number;
  cy: number;
  punchline: string;
}

const HOTSPOTS: Hotspot[] = [
  {
    id: 'teacher',
    label: '合格教师 1',
    cx: 60,
    cy: 56,
    punchline: '穿帮！这位「合格教师 1」靠带 3 个社团 + 签满 8 次会凑够积分！',
  },
  {
    id: 'room',
    label: '标准教室 1',
    cx: 76,
    cy: 56,
    punchline: '穿帮！这间「标准教室 1」屋顶漏雨、桌腿还垫着砖头！',
  },
  {
    id: 'reading',
    label: '阅读课 1',
    cx: 90,
    cy: 56,
    punchline: '穿帮！这节「阅读课 1」举书合完影，马上发下模拟默写卷！',
  },
];

/**
 * 第 3 节真正好玩的手握玩具：《X 光透视放大镜 · 掀开同一个“1”》
 * 移动鼠标/手指即可握着圆形 X 光放大镜在「镇中心校 vs 山脚分校」双层手绘场景上实时透视！
 * 表面两边一模一样都挂着金色“1”，镜片一扫过去立刻穿帮，支持触屏与键盘快捷扫描！
 */
export function SchoolXrayScene({ onFinish }: SchoolXraySceneProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [lens, setLens] = useState<{ x: number; y: number; active: boolean }>({
    x: 24,
    y: 56,
    active: true,
  });
  const [found, setFound] = useState<string[]>([]);
  const [lastPunchline, setLastPunchline] = useState<string>(
    '握住发光 X 光放大镜，往右边「山脚分校」的三个“1”上扫过去看看！',
  );

  function checkHotspots(pxPct: number, pyPct: number) {
    for (const h of HOTSPOTS) {
      const dist = Math.hypot(pxPct - h.cx, (pyPct - h.cy) * 0.6);
      if (dist < 11) {
        setLastPunchline(h.punchline);
        if (!found.includes(h.id)) {
          setFound((prev) => [...prev, h.id]);
          playSound('whoosh');
        }
        return;
      }
    }
    if (pxPct < 48) {
      setLastPunchline('左边「镇中心校」透视过关：真骨干教师、真明亮教室、真围坐阅读！再往右边扫扫看→');
    }
  }

  function updateLensFromEvent(e: PointerEvent<HTMLDivElement>) {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const xPct = Math.max(4, Math.min(96, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.max(8, Math.min(92, ((e.clientY - rect.top) / rect.height) * 100));
    setLens({ x: xPct, y: yPct, active: true });
    checkHotspots(xPct, yPct);
  }

  function jumpLensTo(h: Hotspot) {
    setLens({ x: h.cx, y: h.cy, active: true });
    setLastPunchline(h.punchline);
    if (!found.includes(h.id)) {
      setFound((prev) => [...prev, h.id]);
      playSound('whoosh');
    } else {
      playSound('coin_insert');
    }
  }

  const allFound = found.length >= HOTSPOTS.length;
  const clipStyle = {
    clipPath: lens.active ? `circle(92px at ${lens.x}% ${lens.y}%)` : 'circle(0px at 50% 50%)',
  } as CSSProperties;

  return (
    <div className="slide school-xray-toy-slide">
      <div className="school-top-bar">
        <span className="school-step-pill">
          <Search size={14} aria-hidden="true" /> X 光透视镜 · 掀开同一个「1」
        </span>
        <p className="school-top-copy">
          官方表格显示两校完全相等！<b>移动鼠标（或点下方按钮）握着放大镜扫过画面</b>，找出山脚分校 3 处穿帮的「1」：
        </p>
      </div>

      {/* 双层实时 X 光透视插画舞台 */}
      <div
        ref={stageRef}
        className="xray-canvas-stage"
        onPointerMove={updateLensFromEvent}
        onPointerDown={updateLensFromEvent}
      >
        {/* 表面层：整洁体面、两边一模一样的官方报表 */}
        <div className="xray-layer xray-layer--surface">
          <div className="xray-half">
            <div className="xray-school-banner">镇中心校 · 官方验收全达标</div>
            <div className="xray-trio">
              <div className="xray-surface-card">
                <span className="xray-big-one">1</span>
                <Peep kind="plain" facing="front" mood="happy" size={58} />
                <strong>合格教师</strong>
              </div>
              <div className="xray-surface-card">
                <span className="xray-big-one">1</span>
                <span className="xray-emoji" aria-hidden="true">🏫</span>
                <strong>标准教室</strong>
              </div>
              <div className="xray-surface-card">
                <span className="xray-big-one">1</span>
                <span className="xray-emoji" aria-hidden="true">📚</span>
                <strong>阅读拓展课</strong>
              </div>
            </div>
          </div>

          <div className="xray-divider">
            <span>官方统计</span>
            <strong>=</strong>
          </div>

          <div className="xray-half">
            <div className="xray-school-banner">山脚分校 · 官方验收全达标</div>
            <div className="xray-trio">
              <div className="xray-surface-card">
                <span className="xray-big-one">1</span>
                <Peep kind="plain" facing="front" mood="happy" size={58} />
                <strong>合格教师</strong>
              </div>
              <div className="xray-surface-card">
                <span className="xray-big-one">1</span>
                <span className="xray-emoji" aria-hidden="true">🏫</span>
                <strong>标准教室</strong>
              </div>
              <div className="xray-surface-card">
                <span className="xray-big-one">1</span>
                <span className="xray-emoji" aria-hidden="true">📚</span>
                <strong>阅读拓展课</strong>
              </div>
            </div>
          </div>
        </div>

        {/* 底层 X 光层：只有圆镜照到的地方瞬间现出原形！！ */}
        <div className="xray-layer xray-layer--truth" style={clipStyle} aria-hidden="true">
          <div className="xray-half xray-half--truth-good">
            <div className="xray-school-banner xray-school-banner--truth">X 光真相：货真价实</div>
            <div className="xray-trio">
              <div className="xray-truth-card xray-truth-card--good">
                <Peep kind="workhorse" facing="front" mood="happy" size={58} />
                <strong>十年骨干名师</strong>
                <small>科班出身 · 专职教研</small>
              </div>
              <div className="xray-truth-card xray-truth-card--good">
                <span className="xray-emoji">💡📖</span>
                <strong>暖灯图书实验馆</strong>
                <small>配齐助教与护眼灯</small>
              </div>
              <div className="xray-truth-card xray-truth-card--good">
                <span className="xray-emoji">🗣️🌿</span>
                <strong>深度围坐共读</strong>
                <small>自由选书 · 畅所欲言</small>
              </div>
            </div>
          </div>

          <div className="xray-divider xray-divider--truth">
            <span>真实世界</span>
            <strong>≠</strong>
          </div>

          <div className="xray-half xray-half--truth-bad">
            <div className="xray-school-banner xray-school-banner--bad">X 光真相：表里不一！</div>
            <div className="xray-trio">
              <div className="xray-truth-card xray-truth-card--bad">
                <Peep kind="optimizer" facing="front" mood="smug" size={58} />
                <strong>社团凑满积分！</strong>
                <small>代课新手靠开会凑章</small>
              </div>
              <div className="xray-truth-card xray-truth-card--bad">
                <span className="xray-emoji">🌧️🪵</span>
                <strong>漏雨铁皮破桌！</strong>
                <small>四面墙+板凳就算 1</small>
              </div>
              <div className="xray-truth-card xray-truth-card--bad">
                <Peep kind="sloth" facing="front" mood="smug" disguised size={52} />
                <strong>举书摆拍 5 分钟！</strong>
                <small>拍完照立刻刷模拟卷</small>
              </div>
            </div>
          </div>
        </div>

        {/* 跟随光标的手绘 X 光放大镜外框 */}
        <div
          className="xray-lens-ring"
          style={{ left: `${lens.x}%`, top: `${lens.y}%` }}
          aria-hidden="true"
        >
          <span className="xray-lens-tag">X-RAY</span>
        </div>
      </div>

      {/* 底部：实时穿帮台词 + 键盘/触屏一键照亮徽章 + 推进按钮 */}
      <div className="xray-toy-footer">
        <div className="xray-discover-pills">
          {HOTSPOTS.map((h) => {
            const ok = found.includes(h.id);
            return (
              <button
                key={h.id}
                type="button"
                className={`xray-pill ${ok ? 'xray-pill--ok' : ''}`}
                onClick={() => jumpLensTo(h)}
              >
                <CheckCircle2 size={14} aria-hidden="true" />
                <span>{h.label}</span>
              </button>
            );
          })}
          <span className="xray-punchline" aria-live="polite">
            {lastPunchline}
          </span>
        </div>

        {allFound && (
          <HandButton variant="outline" size="lg" rays onClick={onFinish}>
            把不同的硬算成 1！继续 →
          </HandButton>
        )}
      </div>
    </div>
  );
}
