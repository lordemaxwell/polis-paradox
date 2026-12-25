import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { CROWDS_SPRITE_URLS, getCrowdsImageBank } from '../crowds/crowdsAssets';
import { playCrowdsButton, playCrowdsSfx, stopAllCrowdsSfx } from '../crowds/crowdsAudio';
import {
  CrowdsPencilCursor,
  CrowdsSimulation,
  type SandboxToolIndex,
} from '../crowds/crowdsEngine';
import {
  CROWDS_REFERENCES,
  CROWDS_SLIDES,
  SANDBOX_PRESETS,
  type BonusId,
  type CrowdsSlideId,
  type RefId,
} from '../crowds/crowdsSlides';

const STAGE_W = 960;
const STAGE_H = 540;
const FIXED_TICK_MS = 1000 / 60;

interface CrowdsEpisodeSceneProps {
  slideIdx: number;
  scale: number;
  runKey: number;
  onGoSlide: (idx: number, opts?: { scratch?: boolean }) => void;
  onStartMusic: () => void;
  onRestart: () => void;
  onBackToHub: () => void;
  onOpenSandbox: () => void;
}

type ModalPayload =
  | { kind: 'bonus'; id: BonusId }
  | { kind: 'ref'; id: RefId }
  | null;

interface PuzzleProgressState {
  tutorialConnected: boolean;
  tutorialDisconnected: boolean;
  majorityCount: number;
  majorityWon: boolean;
  cascadeWon: boolean;
  complexCascadeWon: boolean;
  bondingWon: boolean;
  bridgingWon: boolean;
  smallWorldWon: boolean;
}

const INITIAL_PROGRESS: PuzzleProgressState = {
  tutorialConnected: false,
  tutorialDisconnected: false,
  majorityCount: 0,
  majorityWon: false,
  cascadeWon: false,
  complexCascadeWon: false,
  bondingWon: false,
  bridgingWon: false,
  smallWorldWon: false,
};

function PeepIcon({ name }: { name: 'red' | 'yellow' | 'blue' | 'gray' }) {
  const src =
    name === 'red'
      ? CROWDS_SPRITE_URLS.iconRed
      : name === 'yellow'
        ? CROWDS_SPRITE_URLS.iconYellow
        : name === 'blue'
          ? CROWDS_SPRITE_URLS.iconBlue
          : CROWDS_SPRITE_URLS.iconGray;
  return <img className="crowds-peep-icon" src={src} alt="" aria-hidden="true" />;
}

function ArrowIcon({ down = false }: { down?: boolean }) {
  return (
    <span
      className={down ? 'crowds-arrow crowds-arrow--down' : 'crowds-arrow'}
      style={{ backgroundImage: `url(${CROWDS_SPRITE_URLS.arrow})` }}
      aria-hidden="true"
    />
  );
}

function stopPointerProp(e: React.PointerEvent) {
  e.stopPropagation();
}

export function CrowdsEpisodeScene({
  slideIdx,
  scale,
  runKey,
  onGoSlide,
  onStartMusic,
  onRestart,
  onBackToHub,
  onOpenSandbox,
}: CrowdsEpisodeSceneProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const simCanvasRef = useRef<HTMLCanvasElement>(null);
  const pencilCanvasRef = useRef<HTMLCanvasElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const simRef = useRef<CrowdsSimulation | null>(null);
  const pencilRef = useRef<CrowdsPencilCursor>(new CrowdsPencilCursor());
  const scaleRef = useRef(scale);
  scaleRef.current = scale;

  const slideMeta = CROWDS_SLIDES[slideIdx] ?? CROWDS_SLIDES[0];
  const slideMetaRef = useRef(slideMeta);
  slideMetaRef.current = slideMeta;

  const prevSlideIdxRef = useRef<number>(-1);
  const prevRunKeyRef = useRef<number>(runKey);

  // Per-slide mutable tracker for rAF loop (avoids stale React closures)
  const trackerRef = useRef({
    lastConnections: -1,
    didConnect: false,
    didDisconnect: false,
    ended: false,
    lastStep: 0,
    lastInfected: 1,
    timers: [] as number[],
  });

  const [simRunning, setSimRunning] = useState(false);
  const [progress, setProgress] = useState<PuzzleProgressState>(INITIAL_PROGRESS);
  const [modal, setModal] = useState<ModalPayload>(null);
  const [isTouchPointer, setIsTouchPointer] = useState(false);

  // Sandbox UI controls
  const [sandboxContagion, setSandboxContagion] = useState(0.25);
  const [sandboxColor, setSandboxColor] = useState(1);
  const [sandboxTool, setSandboxTool] = useState<SandboxToolIndex>(0);

  const goSlideRef = useRef(onGoSlide);
  goSlideRef.current = onGoSlide;

  // Preload images on mount
  useEffect(() => {
    getCrowdsImageBank();
    return () => {
      stopAllCrowdsSfx();
    };
  }, []);

  // Setup or transition simulation when slideIdx / runKey changes
  useEffect(() => {
    const t = trackerRef.current;
    t.timers.forEach((id) => window.clearTimeout(id));
    t.timers = [];
    t.lastConnections = -1;
    t.didConnect = false;
    t.didDisconnect = false;
    t.ended = false;
    t.lastStep = 0;
    t.lastInfected = 1;
    setProgress(INITIAL_PROGRESS);

    const isSequential = prevRunKeyRef.current === runKey && prevSlideIdxRef.current === slideIdx - 1;
    prevSlideIdxRef.current = slideIdx;
    prevRunKeyRef.current = runKey;

    const shouldKeepSim = Boolean(slideMeta.preserveSim && isSequential && simRef.current);

    if (shouldKeepSim && simRef.current) {
      if (slideMeta.moveSim) {
        simRef.current.tweenOrigin(slideMeta.moveSim.x, slideMeta.moveSim.y);
      }
      if (slideMeta.id === 'conclusion-bloom') {
        playCrowdsSfx('chimes');
        simRef.current.options.conclusion = true;
        simRef.current.options.conclusionGlowRadius = 0;
        const timerId = window.setTimeout(() => {
          goSlideRef.current(slideIdx + 1, { scratch: true });
        }, 6600);
        t.timers.push(timerId);
      }
      setSimRunning(simRef.current.isRunning);
    } else if (slideMeta.simConfig) {
      const sim = new CrowdsSimulation(
        slideMeta.simConfig.network,
        slideMeta.simConfig.x,
        slideMeta.simConfig.y,
        {
          winLabel: '成功！',
          ...slideMeta.simConfig.options,
        },
      );
      sim.onRunStateChange = (running) => setSimRunning(running);
      simRef.current = sim;
      setSimRunning(false);

      if (slideMeta.id === 'sandbox') {
        setSandboxContagion(slideMeta.simConfig.network.contagion);
        setSandboxColor(slideMeta.simConfig.options?.infectedFrame ?? 1);
        setSandboxTool(0);
      }

      if (slideMeta.id === 'conclusion-bloom') {
        playCrowdsSfx('chimes');
        sim.options.conclusion = true;
        sim.options.conclusionGlowRadius = 0;
        const timerId = window.setTimeout(() => {
          goSlideRef.current(slideIdx + 1, { scratch: true });
        }, 6600);
        t.timers.push(timerId);
      }
    } else {
      simRef.current = null;
      setSimRunning(false);
    }

    return () => {
      trackerRef.current.timers.forEach((id) => window.clearTimeout(id));
      trackerRef.current.timers = [];
    };
  }, [slideIdx, runKey, slideMeta]);

  // Modal native <dialog> sync + light-dismiss fallback
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (modal) {
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [modal]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg || 'closedBy' in HTMLDialogElement.prototype) return;
    const isOutside = (e: PointerEvent) => {
      const r = dlg.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOut = false;
    const onDown = (e: PointerEvent) => {
      pressedOut = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOut && isOutside(e)) setModal(null);
      pressedOut = false;
    };
    dlg.addEventListener('pointerdown', onDown);
    dlg.addEventListener('pointerup', onUp);
    return () => {
      dlg.removeEventListener('pointerdown', onDown);
      dlg.removeEventListener('pointerup', onUp);
    };
  }, []);

  // Keyboard shortcuts (exact ncase/crowds keys: 1, 2, Space, Backspace/Delete)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modal) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === ' ' || e.key === '1' || e.key === '2' || e.key === 'Backspace' || e.key === 'Delete') {
        if (e.key === ' ') e.preventDefault();
        simRef.current?.handleKeyDown(e.key);
        if (slideMetaRef.current.id === 'sandbox') {
          setSandboxTool(0);
        }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        simRef.current?.handleKeyUp(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [modal]);

  // Main 60Hz fixed-timestep rAF loop (full-bleed sim + pencil cursor + puzzle logic)
  useEffect(() => {
    let rafId = 0;
    let lastTs = performance.now();
    let accMs = 0;

    const resizeCanvases = () => {
      const root = rootRef.current;
      const simCanvas = simCanvasRef.current;
      const pencilCanvas = pencilCanvasRef.current;
      if (!root || !simCanvas || !pencilCanvas) return;
      const w = Math.max(1, root.clientWidth);
      const h = Math.max(1, root.clientHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (simCanvas.width !== targetW || simCanvas.height !== targetH) {
        simCanvas.width = targetW;
        simCanvas.height = targetH;
      }
      if (pencilCanvas.width !== targetW || pencilCanvas.height !== targetH) {
        pencilCanvas.width = targetW;
        pencilCanvas.height = targetH;
      }
    };

    const evaluateSlideProgress = (sim: CrowdsSimulation) => {
      const id = slideMetaRef.current.id;
      const tr = trackerRef.current;
      const snap = sim.getSnapshot();

      if (id === 'networks-tutorial') {
        if (tr.lastConnections < 0) tr.lastConnections = snap.connectionCount;
        let changed = false;
        if (snap.connectionCount > tr.lastConnections && !tr.didConnect) {
          tr.didConnect = true;
          changed = true;
        }
        if (snap.connectionCount < tr.lastConnections && !tr.didDisconnect) {
          tr.didDisconnect = true;
          changed = true;
        }
        tr.lastConnections = snap.connectionCount;
        if (changed) {
          setProgress((prev) => ({
            ...prev,
            tutorialConnected: tr.didConnect,
            tutorialDisconnected: tr.didDisconnect,
          }));
        }
      } else if (id === 'networks-majority') {
        const count = snap.pastThresholdCount;
        if (count !== tr.lastInfected) {
          tr.lastInfected = count;
          setProgress((prev) => ({ ...prev, majorityCount: count }));
        }
        if (!tr.ended && count === 9) {
          tr.ended = true;
          sim.win();
          setProgress((prev) => ({ ...prev, majorityCount: 9, majorityWon: true }));
        }
      } else if (id === 'simple-1') {
        if (!tr.ended && snap.peepCount > 0 && snap.infectedCount === snap.peepCount) {
          tr.ended = true;
          goSlideRef.current(slideIdx + 1, { scratch: false });
        }
      } else if (id === 'simple-cascade') {
        if (!tr.ended && snap.peepCount > 0 && snap.infectedCount === snap.peepCount) {
          tr.ended = true;
          sim.win({ small: true, x: 280, y: 200, width: 400, height: 200 });
          setProgress((prev) => ({ ...prev, cascadeWon: true }));
        }
      } else if (id === 'complex-1') {
        if (!tr.ended && snap.step >= 3) {
          tr.ended = true;
          goSlideRef.current(slideIdx + 1, { scratch: false });
        }
      } else if (id === 'complex-wisdom') {
        if (!tr.ended && snap.peepCount > 0 && snap.infectedCount === snap.peepCount) {
          tr.ended = true;
          sim.win({ small: true });
          goSlideRef.current(slideIdx + 1, { scratch: false });
        }
      } else if (id === 'complex-cascade') {
        if (!tr.ended && snap.peepCount > 0 && snap.infectedCount === snap.peepCount) {
          tr.ended = true;
          sim.win();
          setProgress((prev) => ({ ...prev, complexCascadeWon: true }));
        }
      } else if (id === 'complex-prevent') {
        if (!tr.ended) {
          if (snap.isRunning) {
            if (snap.step > tr.lastStep) {
              if (tr.lastInfected === snap.infectedCount && snap.infectedCount < snap.peepCount) {
                tr.ended = true;
                const t1 = window.setTimeout(() => {
                  sim.win({ x: 350, y: 180, width: 260, height: 260, small: true });
                }, 350);
                const t2 = window.setTimeout(() => {
                  goSlideRef.current(slideIdx + 1, { scratch: false });
                }, 1100);
                tr.timers.push(t1, t2);
              } else {
                tr.lastInfected = snap.infectedCount;
              }
            }
            tr.lastStep = snap.step;
          } else {
            tr.lastStep = 0;
            tr.lastInfected = 1;
          }
        }
      } else if (id === 'bb-bonding') {
        if (!tr.ended && snap.peeps.length >= 12) {
          let midCount = 0;
          for (let i = 6; i <= 11; i += 1) {
            if (snap.peeps[i].infected) midCount += 1;
          }
          if (midCount === 6) {
            tr.ended = true;
            sim.win({ x: 335, y: 45, width: 280, height: 280, small: true });
            setProgress((prev) => ({ ...prev, bondingWon: true }));
          }
        }
      } else if (id === 'bb-bridging') {
        if (!tr.ended && snap.peepCount > 0 && snap.infectedCount === snap.peepCount) {
          tr.ended = true;
          sim.win();
          setProgress((prev) => ({ ...prev, bridgingWon: true }));
        }
      } else if (id === 'small-world-puzzle') {
        if (!tr.ended && snap.peepCount > 0 && snap.infectedCount === snap.peepCount) {
          tr.ended = true;
          sim.win();
          setProgress((prev) => ({ ...prev, smallWorldWon: true }));
        }
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(50, Math.max(0, now - lastTs));
      lastTs = now;
      accMs += dt;

      resizeCanvases();

      const sim = simRef.current;
      const pencil = pencilRef.current;

      let ticks = 0;
      while (accMs >= FIXED_TICK_MS && ticks < 3) {
        accMs -= FIXED_TICK_MS;
        ticks += 1;
        if (sim) {
          sim.tick();
          evaluateSlideProgress(sim);
        }
        pencil.tick();
      }

      const root = rootRef.current;
      const simCanvas = simCanvasRef.current;
      const pencilCanvas = pencilCanvasRef.current;
      if (root && simCanvas && pencilCanvas) {
        const w = Math.max(1, root.clientWidth);
        const h = Math.max(1, root.clientHeight);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const s = scaleRef.current;

        const sCtx = simCanvas.getContext('2d');
        if (sCtx) {
          sCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          sCtx.clearRect(0, 0, w, h);
          if (sim) {
            sCtx.save();
            sCtx.translate(w / 2, h / 2);
            sCtx.scale(s, s);
            sCtx.translate(-STAGE_W / 2, -STAGE_H / 2);
            sim.draw(sCtx);
            sCtx.restore();
          }
        }

        const pCtx = pencilCanvas.getContext('2d');
        if (pCtx) {
          pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          pCtx.clearRect(0, 0, w, h);
          if (!modal) {
            pencil.draw(
              pCtx,
              sim ? sim.pencilFrame : 0,
              sim ? sim.sandboxTool : 0,
            );
          }
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    resizeCanvases();
    rafId = window.requestAnimationFrame(frame);
    window.addEventListener('resize', resizeCanvases);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resizeCanvases);
    };
  }, [slideIdx, modal]);

  function clientToStage(clientX: number, clientY: number) {
    const root = rootRef.current;
    if (!root) return { stageX: 0, stageY: 0, localX: 0, localY: 0 };
    const rect = root.getBoundingClientRect();
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const stageX = (localX - rect.width / 2) / scale + STAGE_W / 2;
    const stageY = (localY - rect.height / 2) / scale + STAGE_H / 2;
    return { stageX, stageY, localX, localY };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (modal) return;
    if (e.pointerType === 'touch') setIsTouchPointer(true);
    const { stageX, stageY, localX, localY } = clientToStage(e.clientX, e.clientY);
    pencilRef.current.targetX = localX;
    pencilRef.current.targetY = localY;
    pencilRef.current.pressed = true;
    pencilRef.current.visible = e.pointerType !== 'touch';
    simRef.current?.pointerDown(stageX, stageY);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (e.pointerType === 'touch') {
      setIsTouchPointer(true);
      pencilRef.current.visible = false;
    } else {
      setIsTouchPointer(false);
      pencilRef.current.visible = true;
    }
    const { stageX, stageY, localX, localY } = clientToStage(e.clientX, e.clientY);
    pencilRef.current.targetX = localX;
    pencilRef.current.targetY = localY;
    simRef.current?.pointerMove(stageX, stageY);
  }

  function handlePointerUp() {
    pencilRef.current.pressed = false;
    simRef.current?.pointerUp();
  }

  function handlePointerLeave() {
    pencilRef.current.visible = false;
    pencilRef.current.pressed = false;
    simRef.current?.pointerUp();
  }

  function advanceNext() {
    playCrowdsButton();
    const nextIdx = slideIdx + 1;
    if (nextIdx >= CROWDS_SLIDES.length) return;
    const nextSlide = CROWDS_SLIDES[nextIdx];
    onGoSlide(nextIdx, { scratch: !nextSlide.preserveSim });
  }

  function handleStartFromSplash() {
    onStartMusic();
    playCrowdsButton();
    onGoSlide(1, { scratch: false });
  }

  function handleToggleSim() {
    playCrowdsButton();
    simRef.current?.toggleRun();
  }

  function openRef(id: RefId) {
    playCrowdsButton();
    setModal({ kind: 'ref', id });
  }

  function openBonus(id: BonusId) {
    playCrowdsButton();
    setModal({ kind: 'bonus', id });
  }

  function RefBadge({ id }: { id: RefId }) {
    return (
      <button
        type="button"
        className="crowds-ref-badge"
        aria-label={`查看参考文献：${CROWDS_REFERENCES[id].title}`}
        onPointerDown={stopPointerProp}
        onClick={(e) => {
          e.stopPropagation();
          openRef(id);
        }}
      >
        *
      </button>
    );
  }

  function BonusCard({ id, title }: { id: BonusId; title: string }) {
    return (
      <button
        type="button"
        className="crowds-bonus-card"
        onPointerDown={stopPointerProp}
        onClick={(e) => {
          e.stopPropagation();
          openBonus(id);
        }}
      >
        <span
          className="crowds-bonus-card-icon"
          style={{ backgroundImage: `url(${CROWDS_SPRITE_URLS.bonusIcon})` }}
          aria-hidden="true"
        />
        <span>{title}</span>
      </button>
    );
  }

  function CrayonNextButton({
    children,
    onClick = advanceNext,
    small = false,
  }: {
    children: ReactNode;
    onClick?: () => void;
    small?: boolean;
  }) {
    return (
      <button
        type="button"
        className={small ? 'crowds-next-btn crowds-next-btn--small' : 'crowds-next-btn'}
        style={{ backgroundImage: `url(${CROWDS_SPRITE_URLS.buttonLarge})` }}
        onPointerDown={stopPointerProp}
        onClick={(e) => {
          e.stopPropagation();
          onClick();
        }}
      >
        {children}
      </button>
    );
  }

  function RedSimButton({ x, y }: { x: number; y: number }) {
    return (
      <div
        className={simRunning ? 'crowds-sim-ui crowds-sim-ui--active' : 'crowds-sim-ui'}
        style={{ left: x, top: y }}
      >
        <button
          type="button"
          className="crowds-red-btn"
          style={{ backgroundImage: `url(${CROWDS_SPRITE_URLS.redButton})` }}
          onPointerDown={stopPointerProp}
          onClick={(e) => {
            e.stopPropagation();
            handleToggleSim();
          }}
        >
          {simRunning ? '重置 & 重新绘制' : '开始模拟'}
        </button>
      </div>
    );
  }

  const id: CrowdsSlideId = slideMeta.id;
  const hideSystemCursor = !isTouchPointer && !modal && id !== 'credits';

  return (
    <div
      ref={rootRef}
      className={[
        'crowds-root',
        simRunning ? 'crowds-root--running' : '',
        slideMeta.dark ? 'crowds-root--dark' : '',
        hideSystemCursor ? 'crowds-root--pencil' : '',
      ]
        .filter(Boolean)
        .join(' ')}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    >
      {/* Layer 1: Full-bleed simulation canvas */}
      <canvas ref={simCanvasRef} className="crowds-sim-canvas" aria-label="人际网络交互模拟画布" />

      {/* Layer 2: Centered 960x540 DOM narrative & controls layer */}
      <div
        className="crowds-boxes-stage"
        style={{
          width: STAGE_W,
          height: STAGE_H,
          transform: `scale(${scale})`,
        }}
      >
        {/* ========== 0. 封面 Splash ========== */}
        {id === 'splash' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 160, top: 108, width: 640 }}>
              <p className="crowds-splash-eyebrow">POLICY PARADOX · INTERESTS &amp; CROWDS</p>
              <h1 className="crowds-splash-title">谁的声音更响</h1>
              <p className="crowds-splash-sub">
                群体的<b>智慧</b>与<b>疯狂</b> · 人际网络互动指南
              </p>
              <p className="crowds-splash-meta">体验时长：约 10 分钟</p>
            </div>
            <div className="crowds-box crowds-box--center" style={{ left: 180, top: 356, width: 600 }}>
              <CrayonNextButton onClick={handleStartFromSplash}>
                开始 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </>
        )}

        {/* ========== 1. 介绍 Introduction ========== */}
        {id === 'intro-1' && (
          <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 245, top: 82, width: 470 }}>
            <p className="crowds-p crowds-p--ring">
              艾萨克·牛顿爵士毫无疑问是个绝顶聪明的人。
              <br />
              发明微积分、发现万有引力之后，按理说他应付金融投资
              <br />
              应该游刃有余吧？可长话短说——在 1720 年全国癫狂的
              <br />
              <b>南海泡沫</b>投机潮里，他亏掉了折合现价 <b>460 万美元</b>。
            </p>
            <p className="crowds-p crowds-p--ring crowds-quote">
              “我可以计算出天体的运行轨道，
              <br />
              却无法计算人性的疯狂。”
            </p>
            <div className="crowds-btn-gap">
              <CrayonNextButton>
                心疼牛顿三秒 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </div>
        )}

        {id === 'intro-2' && (
          <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 240, top: 62, width: 480 }}>
            <p className="crowds-p crowds-p--ring">
              当然，市场、机构乃至公共议题失控不止这一次——
              <br />
              那是群体的<b>疯狂</b>。可每当你快对人类失去信心时，
              <br />
              又会看见市民在飓风中互助、社区合力解题、普通人
              <br />
              站在一起推动更公平的改变——那是群体的<b>智慧</b>！
            </p>
            <p className="crowds-p crowds-p--ring" style={{ marginTop: 14 }}>
              <b>可到底为什么，群体时而愚蠢疯狂，时而充满智慧？</b>
              <br />
              <b>网络科学</b>给出了极犀利的钥匙：要看懂人群与公共利益，
              <br />
              光盯着孤立的个人远远不够，关键在于……
            </p>
            <div className="crowds-btn-gap">
              <CrayonNextButton>
                ……他们之间的联系 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </div>
        )}

        {/* ========== 2. 连接与多数错觉 Networks ========== */}
        {id === 'networks-tutorial' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 220, top: 8, width: 520 }}>
              <b>来亲手画一张人际网络吧！</b>
              <br />
              每一根连线，代表两个人之间的朋友关系：
            </div>

            {!progress.tutorialConnected && (
              <>
                <div
                  className="crowds-box crowds-box--center crowds-hint-label"
                  style={{ left: 280, top: 175, width: 400 }}
                >
                  从小人拖到另一位小人 · 绘制连接
                </div>
                <img
                  className="crowds-img-box"
                  src={CROWDS_SPRITE_URLS.tutorialConnect}
                  alt=""
                  style={{ left: 330, top: 144, width: 300, height: 100 }}
                />
              </>
            )}

            {!progress.tutorialDisconnected && (
              <>
                <div
                  className="crowds-box crowds-box--center crowds-hint-label"
                  style={{ left: 280, top: 278, width: 400 }}
                >
                  从空白处划过连线 · 擦除连接
                </div>
                <img
                  className="crowds-img-box"
                  src={CROWDS_SPRITE_URLS.tutorialDisconnect}
                  alt=""
                  style={{ left: 327, top: 245, width: 300, height: 100 }}
                />
              </>
            )}

            {progress.tutorialConnected && progress.tutorialDisconnected && (
              <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 230, top: 396, width: 500 }}>
                <div style={{ marginBottom: 4 }}>手感不错！玩够了的话——</div>
                <CrayonNextButton>
                  我们继续 <ArrowIcon />
                </CrayonNextButton>
              </div>
            )}
          </>
        )}

        {id === 'networks-threshold' && (
          <>
            <div className="crowds-box" style={{ left: 48, top: 26, width: 405 }}>
              现实里的社交网络，可不只是画着好看的蛛网。
              <br />
              人们总会<b>通过身边的朋友来判断世界</b>。
              <br />
              比如，每个人会不自觉地估算：自己的朋友圈里，<b>有多大比例</b>是重度酗酒者 <PeepIcon name="yellow" />（不含自己）。
            </div>
            <div className="crowds-box crowds-box--center" style={{ left: 95, top: 256, width: 315 }}>
              <b>试试在右边连线或剪线，观察百分比变化！</b> <ArrowIcon />
            </div>
            <div className="crowds-box crowds-box--center" style={{ left: 95, top: 342, width: 315 }}>
              <CrayonNextButton>明白了</CrayonNextButton>
            </div>
          </>
        )}

        {id === 'networks-pre-puzzle' && (
          <div className="crowds-box crowds-prose-fade" style={{ left: 48, top: 20, width: 412 }}>
            <p className="crowds-p">
              但社交网络会<b>欺骗</b>人的眼睛。
              <br />
              就像人站在地球表面会误以为大地是平的，身处社会之中，我们也常因为<b>局部视角</b>而误判整个社会。
            </p>
            <div style={{ margin: '12px 0 8px' }}>
              <BonusCard id="books" title="点心盒子：简评《群体的智慧》一书" />
              <div className="crowds-optional-tip">↑ 可选延伸阅读 &nbsp;&nbsp;|&nbsp;&nbsp; 点正文中的 * 查看参考文献 ↓</div>
            </div>
            <p className="crowds-p">
              例如，1991 年一项著名调查<RefBadge id="drunk" />发现：“几乎所有大学生都认为，朋友比自己喝得更多。”
              <br />
              这听起来明明违背数学常识！到底怎么发生的？不如你亲手连线揭开谜底……
            </p>
            <div style={{ marginTop: 12 }}>
              <CrayonNextButton>
                去“欺骗”所有人 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </div>
        )}

        {id === 'networks-majority' && (
          <>
            <div className="crowds-box" style={{ left: 44, top: 18, width: 325 }}>
              <div className="crowds-puzzle-title">解谜时间！</div>
              <p className="crowds-p" style={{ marginTop: 6 }}>
                靠连线让<b>所有 9 个人</b>都以为：自己朋友中<b>至少 50%</b> 是酗酒者 <PeepIcon name="yellow" />
                ——哪怕他们明明只占总人数的 <b>1/3</b>！
              </p>
            </div>

            {!progress.majorityWon ? (
              <div className="crowds-box" style={{ left: 44, top: 240, width: 315 }}>
                <div className="crowds-metric-label">
                  <b>产生错觉的人数：</b> {progress.majorityCount} / 9 人
                </div>
                <div className="crowds-metric-track">
                  <div
                    className="crowds-metric-fill"
                    style={{ width: `${Math.round((progress.majorityCount / 9) * 100)}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="crowds-box crowds-prose-fade" style={{ left: 44, top: 242, width: 325 }}>
                <p className="crowds-p">
                  恭喜！你成功让一整群人都误以为：一种极不健康的习惯才是身边的主流共识！干得漂亮！
                </p>
                <div style={{ marginTop: 10 }}>
                  <CrayonNextButton>额……谢谢？</CrayonNextButton>
                </div>
              </div>
            )}
          </>
        )}

        {id === 'networks-post-puzzle' && (
          <div className="crowds-box crowds-prose-fade" style={{ left: 530, top: 22, width: 398 }}>
            <p className="crowds-p">
              你刚刚亲手造出来的现象，叫做<b>「多数错觉」（Majority Illusion）</b>
              <RefBadge id="majority" />。
              <br />
              它直接解释了为什么人们总觉得自己的政治立场才是“大多数共识”，以及为什么少数极端或高活跃的声音，听起来像铺天盖地。
            </p>
            <div style={{ margin: '12px 0' }}>
              <BonusCard id="connections" title="点心盒子：还有哪些连接方式？" />
            </div>
            <p className="crowds-p">
              不过，人们不只是被动地<b>观察</b>身边的人——我们还会主动把想法和行为<b>传播</b>出去。接下来看看网络科学里的下一个关键词……
            </p>
            <div style={{ marginTop: 10 }}>
              <CrayonNextButton>
                “传播！” <ArrowIcon />
              </CrayonNextButton>
            </div>
          </div>
        )}

        {/* ========== 3. 简单传播 Simple Contagion ========== */}
        {id === 'simple-1' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 70, top: 10, width: 820 }}>
              <i>先暂时忘掉“临界值”。</i>现在这里有一位小红脸 <PeepIcon name="red" />，带着一条劲爆的<b>假消息</b>。
              <br />
              每一天，他都会像病毒一样把谣言传给朋友，朋友再传给朋友……
              <br />
              <b>
                点下面的按钮开始模拟！<ArrowIcon down />
              </b>
              <span className="crowds-muted-inline">（提示：模拟进行时点击空白处可随时重置）</span>
            </div>
            <RedSimButton x={380} y={162} />
          </>
        )}

        {id === 'simple-2' && (
          <>
            <RedSimButton x={380} y={8} />
            <div className="crowds-box crowds-box--right crowds-prose-fade" style={{ left: 32, top: 382, width: 604 }}>
              注：虽然英文里叫 contagion（传染），但“传播”本身不分好坏。
              强有力的统计证据<RefBadge id="contagion" />表明，戒烟、健康习惯、幸福感、投票倾向与合作态度都会传播——
              甚至有证据显示自杀<RefBadge id="suicides" />与恶性事件<RefBadge id="shootings" />也存在模仿传播效应。
            </div>
            <div className="crowds-box crowds-prose-fade" style={{ left: 652, top: 428, width: 300 }}>
              <CrayonNextButton>
                听着有点沉重 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </>
        )}

        {id === 'simple-cascade' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 80, top: 8, width: 800 }}>
              的确如此。不过先进入<b>解谜时间！</b>
              <br />
              连线并点击开始模拟，让这条消息席卷<b>每一个人</b>。
              <br />
              <span className="crowds-muted-inline">（新规则：<b>粗线</b>是剪不断的——不信你可以划一刀试试看！）</span>
            </div>
            <RedSimButton x={380} y={356} />
            {progress.cascadeWon && (
              <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 330, top: 440, width: 300 }}>
                <CrayonNextButton>
                  漂亮！ <ArrowIcon />
                </CrayonNextButton>
              </div>
            )}
          </>
        )}

        {id === 'simple-post-cascade' && (
          <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 100, top: 150, width: 760 }}>
            <p className="crowds-p">
              这种滚雪球式的狂热扩散，叫做<b>「信息级联」（Information Cascade）</b>。
              <br />
              1720 年的牛顿爵士败给了它；2008 年全球金融机构也倒在这样的级联之下<RefBadge id="subprime" />。
            </p>
            <p className="crowds-p" style={{ marginTop: 18 }}>
              <b>然而——刚才那个模拟其实是错的。</b>
              <br />
              现实里，大多数真正重要的信念与行动，<b>并不会</b>像感冒病毒那样一碰就传染。
              <br />
              要让一个人真正行动起来，往往需要不止一次的社会确认。网络科学家把这称为……
            </p>
            <div className="crowds-btn-gap">
              <CrayonNextButton>
                “复杂传播！” <ArrowIcon />
              </CrayonNextButton>
            </div>
          </div>
        )}

        {/* ========== 4. 复杂传播 Complex Contagion ========== */}
        {id === 'complex-1' && (
          <>
            <div className="crowds-box" style={{ left: 38, top: 44, width: 432 }}>
              <p className="crowds-p">
                还记得刚才的“临界值”和酗酒小黄脸 <PeepIcon name="yellow" /> 吗？之前大家只是观察，并没有改变自己的行为。
              </p>
              <p className="crowds-p" style={{ marginTop: 18 }}>
                现在我们加入真实规则：<b>只有当至少 50% 的朋友都这么做时，你才会跟着加入。</b>
              </p>
              <p className="crowds-p" style={{ marginTop: 18 }}>
                先在心里猜一猜——按下按钮后，到底会有几个人被带动？
                <br />
                <b>现在运行模拟看看结果！</b> <ArrowIcon />
              </p>
            </div>
            <RedSimButton x={508} y={222} />
          </>
        )}

        {id === 'complex-2' && (
          <>
            <div className="crowds-box crowds-prose-fade" style={{ left: 38, top: 24, width: 440 }}>
              <p className="crowds-p">
                和刚才的“假新闻” <PeepIcon name="red" /> 不同，这次 <PeepIcon name="yellow" /> <b>并没有</b>传遍所有人！
                前面两位之所以被带动，是因为那 1 位朋友恰好占了他们朋友圈的 50%；但到了分叉口，后面那位朋友多，1/3 没过 50% 门槛，传播立刻卡死。
              </p>
              <p className="crowds-p" style={{ marginTop: 14 }}>
                起决定作用的，是身边行动者的<b>相对比例</b>。这就是<b>复杂传播（Complex Contagion）</b>
                <RefBadge id="complex" />与天真的病毒式<b>简单传播</b>的根本区别。
              </p>
              <p className="crowds-p" style={{ marginTop: 14 }}>
                不过，传播未必都是坏事——聊了这么多群体的<b>疯狂</b>，该看看……
              </p>
              <div style={{ marginTop: 8 }}>
                <CrayonNextButton>……群体的智慧？</CrayonNextButton>
              </div>
            </div>
            <RedSimButton x={508} y={222} />
          </>
        )}

        {id === 'complex-wisdom' && (
          <>
            <div className="crowds-box" style={{ left: 482, top: 48, width: 438 }}>
              <p className="crowds-p">
                现在登场的是一位小蓝人 <PeepIcon name="blue" />——他正号召大家参与社区互助、公益支教，或者在公共听证会上为更好的方案发声。
              </p>
              <p className="crowds-p" style={{ marginTop: 16 }}>
                这是一件“好事”，所以我们把行动门槛调低到 <b>25%</b>：只要身边有四分之一的朋友站出来，大家就愿意加入。毕竟，善意和公民行动同样需要同伴的鼓舞。
              </p>
              <p className="crowds-p" style={{ marginTop: 18 }}>
                <b>← 动笔改画左边的连接，让所有人都被这份智慧点亮！</b>
              </p>
            </div>
            <RedSimButton x={36} y={336} />
          </>
        )}

        {id === 'complex-wisdom-end' && (
          <>
            <div className="crowds-box crowds-prose-fade" style={{ left: 482, top: 18, width: 444 }}>
              <p className="crowds-p">
                <b>注意：</b>志愿参与只是复杂传播的一种！投票动员、习惯养成、改变固有偏见、花精力弄懂一项公共政策——凡是需要多次社会确认才能跨出一步的事，都是复杂传播。
              </p>
              <p className="crowds-p" style={{ marginTop: 10 }}>
                <span className="crowds-muted-inline">
                  （那什么是典型的简单传播？通常是猎奇冷知识，比如“负鼠有 13 个乳头”<RefBadge id="possum" />。）
                </span>
              </p>
              <div style={{ margin: '10px 0' }}>
                <BonusCard id="contagions" title="点心盒子：现实里还有哪些传播模型？" />
              </div>
              <p className="crowds-p">
                为了真正见识复杂传播有多反直觉，让我们重温……
              </p>
              <div style={{ marginTop: 6 }}>
                <CrayonNextButton>
                  ……刚才那道 15 人谜题 <ArrowIcon />
                </CrayonNextButton>
              </div>
            </div>
            <RedSimButton x={36} y={336} />
          </>
        )}

        {id === 'complex-cascade' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 60, top: 8, width: 840 }}>
              还记得这三组人群吗？换上 <b>25% 门槛的复杂传播</b> <PeepIcon name="blue" /> 后，单靠一根细线可过不去了。
              <br />
              <b>
                试试怎么连线，才能把复杂的智慧传遍全部 15 人！<ArrowIcon down />
              </b>
            </div>
            <RedSimButton x={380} y={362} />
            {!progress.complexCascadeWon ? (
              <div className="crowds-box crowds-box--center crowds-muted-inline" style={{ left: 300, top: 438, width: 360 }}>
                （随时点“开始模拟”反复试错，连不够就多搭几座桥！）
              </div>
            ) : (
              <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 330, top: 440, width: 300 }}>
                <CrayonNextButton>
                  太棒了！ <ArrowIcon />
                </CrayonNextButton>
              </div>
            )}
          </>
        )}

        {id === 'complex-post-cascade' && (
          <>
            <RedSimButton x={380} y={276} />
            <div className="crowds-box crowds-box--right crowds-prose-fade" style={{ left: 38, top: 392, width: 598 }}>
              看到这里你可能会想：“那岂不是简单——只要拼命多加连接，无论简单还是复杂的想法，就都能传得更快？”
              <br />
              <b>真的吗？</b>不如我们再来重温……
            </div>
            <div className="crowds-box crowds-prose-fade" style={{ left: 652, top: 430, width: 300 }}>
              <CrayonNextButton>
                ……另一道老谜题 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </>
        )}

        {id === 'complex-prevent' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 70, top: 10, width: 820 }}>
              如果现在直接点“开始模拟”，蓝色复杂传播 <PeepIcon name="blue" /> 会顺顺利利传遍每一个人。
              <br />
              但这次，我们要做件完全<b>相反</b>的事——而且粗线全剪不断：
              <b>
                靠“增加连线”，把这场传播活活拦下来！<ArrowIcon down />
              </b>
            </div>
            <RedSimButton x={380} y={138} />
          </>
        )}

        {id === 'complex-prevent-2' && (
          <>
            <RedSimButton x={380} y={6} />
            <div className="crowds-box crowds-box--right crowds-prose-fade" style={{ left: 36, top: 384, width: 602 }}>
              看见这个惊人悖论了吗？
              <br />
              更多的连接确实会让<b>简单谣言</b>飞速蔓延，但<b>过多的连接反而会稀释并窒息复杂想法的传播！</b>
              （是不是瞬间想到了今天的社交媒体？）这绝不只是纸上谈兵，有时它甚至……
            </div>
            <div className="crowds-box crowds-prose-fade" style={{ left: 652, top: 428, width: 300 }}>
              <CrayonNextButton>
                ……关乎生死 <ArrowIcon />
              </CrayonNextButton>
            </div>
          </>
        )}

        {id === 'complex-groupthink' && (
          <>
            <img
              className="crowds-img-box"
              src={CROWDS_SPRITE_URLS.nasa}
              alt="NASA 挑战者号航天飞机插画"
              style={{ left: 16, top: 32, width: 410, height: 434 }}
            />
            <div className="crowds-box crowds-prose-fade" style={{ left: 454, top: 28, width: 472 }}>
              <p className="crowds-p">
                NASA 的科学家们同样绝顶聪明——他们用牛顿的理论把人类送上了月球。
                可 1986 年，尽管一线工程师反复警告，管理层依然决定发射<b>“挑战者号”</b>航天飞机，最终升空 73 秒后解体，7 名宇航员全部遇难。直接原因：发射当天太冷，密封圈失效。
              </p>
              <p className="crowds-p" style={{ marginTop: 14 }}>
                更深层的原因，是<b>「团体迷思」（Groupthink）</b>
                <RefBadge id="groupthink" />。当一个决策小圈子连接得<b>过于</b>紧密封闭，任何挑战固有判断的复杂警告都会被内部共识稀释掉。
              </p>
              <p className="crowds-p" style={{ marginTop: 14 }}>
                既然过度紧密会走向疯狂，那怎么“设计”人群连接才能孕育<b>智慧</b>？秘诀只有四个字：
              </p>
              <div style={{ marginTop: 10 }}>
                <CrayonNextButton>
                  内聚 &amp; 桥接 <ArrowIcon />
                </CrayonNextButton>
              </div>
            </div>
          </>
        )}

        {/* ========== 5. 内聚与桥接 Bonding & Bridging ========== */}
        {id === 'bb-bonding' && (
          <>
            <div className="crowds-box crowds-box--center" style={{ left: 210, top: 10, width: 540 }}>
              ← 左边连线太少，想法传不出去。
              <br />
              右边全连满，陷入团体迷思、同样卡死。 <ArrowIcon />
            </div>
            <div className="crowds-box crowds-box--center" style={{ left: 285, top: 76, width: 390 }}>
              <b>
                请给中间这 6 个人画出恰到好处的连接，
                <br />
                让蓝色智慧顺利传遍全圈！<ArrowIcon down />
              </b>
            </div>
            <RedSimButton x={380} y={440} />
            {progress.bondingWon && (
              <div className="crowds-box crowds-prose-fade" style={{ left: 650, top: 282, width: 292 }}>
                <p className="crowds-p">
                  很直觉吧！这种<b>群体内部</b>恰到好处的连接，叫做<b>内聚型社会资本（Bonding）</b>
                  <RefBadge id="social_capital" />。
                  <br />
                  那如果是<b>不同群体之间</b>的连接呢？
                </p>
                <div style={{ marginTop: 8 }}>
                  <CrayonNextButton>看看跨群桥接</CrayonNextButton>
                </div>
              </div>
            )}
          </>
        )}

        {id === 'bb-bridging' && (
          <>
            <div className="crowds-box" style={{ left: 348, top: 22, width: 580 }}>
              没错，连接<b>不同群体</b>的纽带叫做<b>桥接型社会资本（Bridging）</b>——它能帮每个圈子打破孤立的回音室！
              <br />
              <b>请在这两个社区之间搭一座桥，把左边的复杂智慧传给右边的每一个人：</b>
            </div>
            <RedSimButton x={84} y={390} />
            {progress.bridgingWon && (
              <div className="crowds-box crowds-prose-fade" style={{ left: 646, top: 184, width: 296 }}>
                <p className="crowds-p">
                  和内聚一样，桥接也有最佳区间<RefBadge id="bridge" />！
                  <span className="crowds-muted-inline">
                    （小彩蛋：如果你把桥画得太密太宽，复杂传播反而会再次被稀释卡住！）
                  </span>
                </p>
                <p className="crowds-p" style={{ marginTop: 10 }}>
                  既然群内与群间都摸透了，接下来我们把两者合二为一——
                </p>
                <div style={{ marginTop: 8 }}>
                  <CrayonNextButton>同时设计内聚与桥接</CrayonNextButton>
                </div>
              </div>
            )}
          </>
        )}

        {/* ========== 6. 小世界网络 Small World ========== */}
        {id === 'small-world-puzzle' && (
          <>
            <div className="crowds-box" style={{ left: 26, top: 18, width: 332 }}>
              <div className="crowds-puzzle-title">终极挑战！</div>
              <p className="crowds-p" style={{ marginTop: 6 }}>
                综合运用<b>群内内聚</b>与<b>群间桥接</b>，让顶部的智慧之火传遍下方全部 18 位成员：
              </p>
            </div>
            <RedSimButton x={68} y={184} />
            {progress.smallWorldWon && (
              <div className="crowds-box crowds-prose-fade" style={{ left: 26, top: 274, width: 312 }}>
                <p className="crowds-p">
                  恭喜你！你刚刚亲手编织出一种极其珍贵的拓扑结构——兼具局部互信与跨群联通的……
                </p>
                <div style={{ marginTop: 10 }}>
                  <CrayonNextButton>
                    “小世界网络” <ArrowIcon />
                  </CrayonNextButton>
                </div>
              </div>
            )}
          </>
        )}

        {id === 'small-world-explain' && (
          <>
            <div className="crowds-box" style={{ left: 32, top: 10, width: 896 }}>
              <i>“和而不同”、“异而不离”、“合众为一”。</i>
              <br />
              不同时代与文化反复指向同一条古老智慧：<b>一个健康的社会，在群体之内与群体之间都需要恰到好处的平衡。</b>那就是：
            </div>

            <div className="crowds-box crowds-box--center crowds-sw-label" style={{ left: 10, top: 104, width: 310 }}>
              不是全盘散沙……
              <br />
              <span className="crowds-muted-inline">（好想法传不出去）</span>
            </div>
            <div className="crowds-box crowds-box--center crowds-sw-label" style={{ left: 325, top: 104, width: 310 }}>
              也不是铁板一块……
              <br />
              <span className="crowds-muted-inline">（容易沦为团体迷思）</span>
            </div>
            <div className="crowds-box crowds-box--center crowds-sw-label crowds-sw-label--strong" style={{ left: 640, top: 112, width: 310 }}>
              ……而是<b>它：</b>
            </div>

            <img
              className="crowds-img-box"
              src={CROWDS_SPRITE_URLS.smallWorld}
              alt="散沙网络、铁板网络与小世界网络三联手绘图"
              style={{ left: 8, top: 144, width: 944, height: 242 }}
            />

            <div className="crowds-box" style={{ left: 32, top: 386, width: 604 }}>
              网络科学给它起了个精确的名字：<b>小世界网络（Small-World Network）</b>
              <RefBadge id="small_world" />。
              这种内聚与桥接的黄金比例，正是人类大脑神经元的连接方式<RefBadge id="swn_neurons" />，
              它孕育了集体创造力<RefBadge id="swn_creativity" />与群体解题能力<RefBadge id="swn_social_physics" />，
              甚至帮肯尼迪在古巴导弹危机中惊险避免了核战争<RefBadge id="swn_jfk" />！
            </div>
            <div className="crowds-box crowds-box--center" style={{ left: 646, top: 428, width: 300 }}>
              <CrayonNextButton>
                让我们来总结一下… <ArrowIcon />
              </CrayonNextButton>
            </div>
          </>
        )}

        {/* ========== 7. 总结与致谢 Conclusion & Credits ========== */}
        {id === 'conclusion-1' && (
          <>
            <div className="crowds-box" style={{ left: 36, top: 16, width: 888 }}>
              <div style={{ fontSize: 22, color: '#555' }}>总而言之，决定「谁的声音更响」的关键只有两个词：</div>
              <div className="crowds-conclusion-big">传播 &amp; 连接</div>
            </div>

            <div className="crowds-box" style={{ left: 254, top: 132, width: 672 }}>
              <b>传播：</b>就像大脑里的神经元，人们在社会中彼此传递情绪、观念与行动。我们不仅影响身边的朋友，还会波及朋友的朋友，乃至三度之外的陌生人<RefBadge id="three_degrees" />。
              但就像大脑一样，光有信号远远不够，更关键的是——
            </div>

            <div className="crowds-box" style={{ left: 254, top: 266, width: 672 }}>
              <b>连接：</b>连接太少，复杂的公共诉求与理性声音会被冷漠吞没；连接过多、铁板一块，又会压死异见、酿成团体迷思。
              真正的解方，是编织<b>小世界网络</b>：既在局部彼此托举，又向外部架起宽桥。
            </div>

            <div className="crowds-box crowds-box--center" style={{ left: 244, top: 392, width: 300 }}>
              <p className="crowds-muted-inline" style={{ marginBottom: 6 }}>
                想自己动手做网络实验？
              </p>
              <button
                type="button"
                className="crowds-sandbox-pill"
                onPointerDown={stopPointerProp}
                onClick={(e) => {
                  e.stopPropagation();
                  playCrowdsButton();
                  onOpenSandbox();
                }}
              >
                ★ 打开沙盒实验室
              </button>
            </div>

            <div className="crowds-box crowds-box--right" style={{ left: 548, top: 388, width: 380 }}>
              <div style={{ marginBottom: 6 }}>那么，回到最初那个问题——为什么群体有时……</div>
              <CrayonNextButton>……如此智慧，又如此疯狂？</CrayonNextButton>
            </div>
          </>
        )}

        {id === 'conclusion-2' && (
          <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 242, top: 54, width: 476 }}>
            <p className="crowds-p crowds-p--ring">
              从牛顿到 NASA 再到网络科学，归根结底就一句话：
              <br />
              群体的盲目与失声，往往不该只归咎于<b>单个人的好坏</b>，
              <br />
              而藏在我们共同置身的<b>关系网络形状</b>里。
            </p>
            <p className="crowds-p crowds-p--ring" style={{ marginTop: 12 }}>
              但这绝不意味着个人无能为力——因为我们自己正是这张网的<b>编织者</b>。
              <br />
              面对<b>传播</b>：对讨好迎合你的话保持警惕<RefBadge id="flatter" />，愿花时间读懂复杂事实；
              <br />
              面对<b>连接</b>：不只和同类抱团取暖，也向不同圈层伸出一座桥。
            </p>
            <p className="crowds-p crowds-p--ring" style={{ marginTop: 12 }}>
              我们可以一起造就更有智慧的群体。这比在屏幕上连几条线难得多……
            </p>
            <div style={{ marginTop: 6 }}>
              <CrayonNextButton>……但无比值得。</CrayonNextButton>
            </div>
          </div>
        )}

        {id === 'conclusion-3' && (
          <div className="crowds-box crowds-box--center crowds-prose-fade" style={{ left: 210, top: 154, width: 540 }}>
            <p className="crowds-final-quote">
              “人世间大多数的伟大胜利与惨烈悲剧，
              <br />
              并非源于人性本善或本恶，
              <br />
              而只是因为——人之为人而已。”
            </p>
            <p className="crowds-final-author">~ Neil Gaiman &amp; Terry Pratchett</p>
            <div style={{ marginTop: 16 }}>
              <CrayonNextButton small>♥</CrayonNextButton>
            </div>
          </div>
        )}

        {id === 'conclusion-bloom' && (
          <div className="crowds-box crowds-box--right" style={{ left: 740, top: 492, width: 205 }}>
            <button
              type="button"
              className="crowds-skip-link"
              onPointerDown={stopPointerProp}
              onClick={(e) => {
                e.stopPropagation();
                advanceNext();
              }}
            >
              直接进入致谢 &gt;
            </button>
          </div>
        )}

        {id === 'credits' && (
          <div className="crowds-box crowds-box--center crowds-credits-box" style={{ left: 80, top: 38, width: 800 }}>
            <p className="crowds-credits-eyebrow">POLICY PARADOX · 第 4 篇 · 谁的声音更响</p>
            <h2 className="crowds-credits-title">致谢与开源许可</h2>
            <p className="crowds-credits-p">
              本篇交互架构、谜题关卡与手绘水彩视觉 100% 忠实改编自 <b>Nicky Case</b> 的公共领域（CC0 1.0）杰作
              <br />
              <b>《The Wisdom and/or Madness of Crowds》</b>（2018），并融入 Deborah Stone《政策悖论》<i>Interests</i> 视角。
            </p>
            <p className="crowds-credits-sub">
              中文润色参考社区译者 olOwOlo · foxiee · lxdlam · ekse · antfu
              <br />
              音效来源（Freesound · CC0 / CC BY / CC BY-NC 教学非商用）：JasonElrod、dmjames、beerre、Owdeo、UnderlinedDesigns、megashroom、johnnypanic、InspectorJ、greenvwbeetle、ermfilm、Bash360、dogfishkid · 配乐：Komiku（CC0）
            </p>

            <div className="crowds-credits-actions">
              <button
                type="button"
                className="crowds-credits-btn crowds-credits-btn--gold"
                onClick={() => {
                  playCrowdsButton();
                  onOpenSandbox();
                }}
              >
                ★ 进入自由沙盒模式
              </button>
              <button
                type="button"
                className="crowds-credits-btn"
                onClick={() => {
                  playCrowdsButton();
                  onBackToHub();
                }}
              >
                返回政策悖论合集
              </button>
              <button
                type="button"
                className="crowds-credits-btn"
                onClick={() => {
                  playCrowdsButton();
                  onRestart();
                }}
              >
                从头再玩一遍
              </button>
            </div>
          </div>
        )}

        {/* ========== 8. ★ 沙盒模式 Sandbox ========== */}
        {id === 'sandbox' && (
          <>
            <aside
              className="crowds-sandbox-panel"
              style={{ left: 18, top: 14, width: 258 }}
              onPointerDown={stopPointerProp}
            >
              <label className="crowds-sb-label" htmlFor="crowds-contagion-range">
                传播临界值：<b>{Math.round(sandboxContagion * 100)}%</b>（
                {sandboxContagion === 0 ? '简单传播' : '复杂传播'}）
              </label>
              <input
                id="crowds-contagion-range"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={sandboxContagion}
                className="crowds-sb-range"
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setSandboxContagion(val);
                  if (simRef.current) simRef.current.contagion = val;
                }}
              />

              <div className="crowds-sb-label" style={{ marginTop: 10 }}>
                传播颜色：
              </div>
              <div className="crowds-sb-colors" role="radiogroup" aria-label="选择传播颜色">
                {[1, 2, 3, 4, 5].map((frame) => (
                  <button
                    key={frame}
                    type="button"
                    role="radio"
                    aria-checked={sandboxColor === frame}
                    aria-label={`颜色 ${frame}`}
                    className={
                      sandboxColor === frame
                        ? 'crowds-sb-color crowds-sb-color--active'
                        : 'crowds-sb-color'
                    }
                    style={{
                      backgroundImage: `url(${CROWDS_SPRITE_URLS.peeps})`,
                      backgroundPosition: `${-36 * frame}px 0px`,
                    }}
                    onClick={() => {
                      playCrowdsButton();
                      setSandboxColor(frame);
                      if (simRef.current) simRef.current.options.infectedFrame = frame;
                    }}
                  />
                ))}
              </div>

              <div className="crowds-sb-label" style={{ marginTop: 10 }}>
                选择工具：
              </div>
              <div className="crowds-sb-tools">
                {(
                  [
                    [0, '绘制/剪线'],
                    [1, '添加小人'],
                    [2, '添加源头'],
                    [3, '拖动小人'],
                    [4, '删除小人'],
                    [5, '全部清除'],
                  ] as const
                ).map(([toolIdx, label]) => (
                  <button
                    key={toolIdx}
                    type="button"
                    className={
                      sandboxTool === toolIdx
                        ? 'crowds-sb-tool crowds-sb-tool--active'
                        : 'crowds-sb-tool'
                    }
                    onClick={() => {
                      playCrowdsButton();
                      if (toolIdx === 5) {
                        if (simRef.current) {
                          const keep = simRef.current.contagion;
                          simRef.current.clearAll();
                          simRef.current.contagion = keep;
                          playCrowdsSfx('boom');
                        }
                        return;
                      }
                      setSandboxTool(toolIdx);
                      if (simRef.current) simRef.current.sandboxTool = toolIdx;
                    }}
                  >
                    <span
                      className="crowds-sb-tool-icon"
                      style={{
                        backgroundImage: `url(${CROWDS_SPRITE_URLS.sandboxTools})`,
                        backgroundPosition: `${-16 * toolIdx}px 0px`,
                      }}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              <div className="crowds-sb-label" style={{ marginTop: 10 }}>
                经典拓扑一键载入：
              </div>
              <div className="crowds-sb-presets">
                {SANDBOX_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    className="crowds-sb-preset"
                    onClick={() => {
                      playCrowdsButton();
                      setSandboxContagion(preset.network.contagion);
                      setSandboxColor(preset.infectedFrame);
                      setSandboxTool(0);
                      if (simRef.current) {
                        simRef.current.sandboxTool = 0;
                        simRef.current.loadPreset(preset.network, {
                          infectedFrame: preset.infectedFrame,
                          sandboxMode: true,
                        });
                      }
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="crowds-sb-shortcuts">
                快捷键：[1]加小人 [2]加源头
                <br />
                [空格]拖动 [退格/Del]删除
              </div>
            </aside>

            <RedSimButton x={44} y={422} />

            <div className="crowds-box crowds-box--right" style={{ left: 640, top: 498, width: 300 }}>
              <span className="crowds-muted-inline">
                （嘘……告诉你个隐藏彩蛋？<RefBadge id="sandbox" />）
              </span>
            </div>
          </>
        )}

        {/* 右下角轻提示跳过（仅解谜页，方便课堂投屏快速演示） */}
        {slideMeta.skippable && (
          <button
            type="button"
            className="crowds-skip-link crowds-skip-corner"
            onPointerDown={stopPointerProp}
            onClick={(e) => {
              e.stopPropagation();
              advanceNext();
            }}
          >
            跳过 &gt;
          </button>
        )}
      </div>

      {/* Layer 3: Hand-drawn floating pencil cursor canvas */}
      <canvas ref={pencilCanvasRef} className="crowds-pencil-canvas" aria-hidden="true" />

      {/* Layer 4: Native accessible Bonus & Reference <dialog> */}
      <dialog
        ref={dialogRef}
        className="crowds-modal"
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => setModal(null)}
        onPointerDown={stopPointerProp}
      >
        {modal && (
          <div className="crowds-modal-inner">
            <button
              type="button"
              className="crowds-modal-close"
              aria-label="关闭弹窗"
              onClick={() => setModal(null)}
            >
              <X size={20} aria-hidden="true" />
            </button>

            {modal.kind === 'ref' && (
              <div className="crowds-modal-body">
                <h3>{CROWDS_REFERENCES[modal.id].title}</h3>
                <p>{CROWDS_REFERENCES[modal.id].body}</p>
                {CROWDS_REFERENCES[modal.id].linkUrl && (
                  <p style={{ marginTop: 12 }}>
                    <a
                      href={CROWDS_REFERENCES[modal.id].linkUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {CROWDS_REFERENCES[modal.id].linkLabel ?? '查看原文链接'} ↗
                    </a>
                  </p>
                )}
              </div>
            )}

            {modal.kind === 'bonus' && modal.id === 'books' && (
              <div className="crowds-modal-body">
                <h3>对 James Surowiecki《群体的智慧》的一段简评</h3>
                <p>
                  Surowiecki 在书中追问着同一个问题：<b>为什么群体时而明智，时而疯狂？</b>
                </p>
                <p>
                  他的经典答案是「独立性」：在集市猜牛体重时，只有当每个人<b>独立猜测</b>、不互相抄答案，群体平均数才比任何单个人都更精准；一旦互相影响，早期的偏差就会把所有人带偏。
                </p>
                <p>
                  但“彻底独立”并不是全部真相。连牛顿这样的天才也说过“我站在巨人的肩膀上”——真正伟大的智慧既需要独立思考，也需要彼此启发。所以本篇探讨的正是：<b>如何在「独立」与「互联」之间找到最佳平衡点。</b>
                </p>
              </div>
            )}

            {modal.kind === 'bonus' && modal.id === 'connections' && (
              <div className="crowds-modal-body">
                <h3>现实里还有哪些不同的连接方式？</h3>
                <p>为了直观体验，我们的模型假设所有连线都是平等双向的友谊；现实中的网络科学家还会进一步区分：</p>
                <div className="crowds-bonus-row">
                  <img src={CROWDS_SPRITE_URLS.bonusConn1} alt="定向连接示意" />
                  <div>
                    <b>定向联系（有向边）：</b>上司与下属、大 V 与粉丝、媒体与受众——影响力常常是单向的，而不是对等的双向朋友。
                  </div>
                </div>
                <div className="crowds-bonus-row">
                  <img src={CROWDS_SPRITE_URLS.bonusConn2} alt="权重关系示意" />
                  <div>
                    <b>强弱权重（加权边）：</b>点头之交与生死至交的分量完全不同。关系越强，在复杂传播中的说服力通常也越大。
                  </div>
                </div>
                <p style={{ marginTop: 12, color: '#cccccc' }}>
                  所有模型都是简化的——就像地铁图并不画出街道的每一栋房子。正因为简化，它才帮我们看清最核心的结构规律。
                </p>
              </div>
            )}

            {modal.kind === 'bonus' && modal.id === 'contagions' && (
              <div className="crowds-modal-body">
                <h3>还有哪些更丰富的传播模型？</h3>
                <div className="crowds-bonus-row">
                  <img src={CROWDS_SPRITE_URLS.bonusCont1} alt="概率传播" />
                  <div>
                    <b>概率性传播：</b>接触并不保证 100% 改变行为，而只是提高改变的概率。
                  </div>
                </div>
                <div className="crowds-bonus-row">
                  <img src={CROWDS_SPRITE_URLS.bonusCont2} alt="异质临界值" />
                  <div>
                    <b>因人而异的门槛：</b>现实里有人一点就着（低门槛，比如利益高度集中的核心群体），有人需要身边大半人都动了才肯表态（高门槛，比如分散观望的沉默多数）。
                  </div>
                </div>
                <div className="crowds-bonus-row">
                  <img src={CROWDS_SPRITE_URLS.bonusCont3} alt="多重竞争传播" />
                  <div>
                    <b>多种传播同台竞争：</b>当一条“0% 门槛的煽动谣言”和一条“25% 门槛的理性倡议”在同张网上竞争，谁会先占领人群？
                  </div>
                </div>
                <div className="crowds-bonus-row">
                  <img src={CROWDS_SPRITE_URLS.bonusCont4} alt="传播变异" />
                  <div>
                    <b>传播中的变异：</b>观点在转述中会不断变形——往往越极端、越情绪化的变体，传得越快。
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
}
