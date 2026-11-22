import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import type { PeepMood } from './Peep';
import type { MainSpecies } from '../core/gameData';
import { drawTournamentPeep } from '../core/drawPeepCanvas';
import { playSound } from '../core/sound';

const SIZE = 500;
const CX = 250;
const CY = 265;
const RING_R = 200;
const DIAG_ARC_R = 232;
const TAU = Math.PI * 2;

export interface TournamentAgentVisual {
  id: number;
  kind: MainSpecies;
  angle: number;
  gotoAngle: number;
  x: number;
  y: number;
  rotation: number;
  alpha: number;
  score: number;
  scoreVisible: boolean;
  mood: PeepMood;
  disguised: boolean;
  // 淘汰动画参数（复刻 TournamentAgent.eliminate 的 circOut 飞散淡出）
  dying?: {
    startX: number;
    startY: number;
    targetX: number;
    targetY: number;
    targetRot: number;
    progress: number;
    durationFrames: number;
  };
}

export interface TournamentCanvasHandle {
  resetAgents: (kinds: MainSpecies[]) => void;
  setHighlightPair: (pair: [number, number] | null) => void;
  setAgentScores: (scores: (number | null)[]) => void;
  playSweep: (
    result: { scores: number[]; moods: PeepMood[]; disguised: boolean[] },
    autoFast: boolean,
    onDone: () => void,
  ) => void;
  eliminateIndices: (indices: number[], autoFast: boolean, onDone: () => void) => void;
  reproduceWinners: (
    winnerIndices: number[],
    autoFast: boolean,
    onDone: (nextKinds: MainSpecies[]) => void,
  ) => void;
}

interface TournamentCanvasProps {
  initialKinds: MainSpecies[];
  flowerMode?: boolean;
  /** 可选：悬停指定角色（预测页悬停按钮时高亮对应全部花瓣弧线） */
  highlightKind?: MainSpecies | null;
}

function easeCircOut(t: number) {
  const u = t - 1;
  return Math.sqrt(Math.max(0, 1 - u * u));
}

function positionFromAngle(angle: number) {
  return {
    x: Math.cos(angle) * RING_R + CX,
    y: Math.sin(angle) * RING_R + CY,
  };
}

/** 绘制 5 人花瓣圆环的单条精确恒曲率圆弧（100% 还原《信任的进化》原图！） */
function strokeFlowerArc(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  aIdx: number,
  bIdx: number,
) {
  const diff = (bIdx - aIdx + 5) % 5;
  ctx.beginPath();
  if (diff === 1 || diff === 4) {
    // 外圈相邻两点：沿着半径 200 的正圆弧
    const start = Math.atan2(ay - CY, ax - CX);
    const end = Math.atan2(by - CY, bx - CX);
    ctx.arc(CX, CY, RING_R, start, end, diff === 4);
  } else {
    // 对角两点：恒半径 232 优雅内弯花瓣圆弧（统一按 (i -> i+2) 方向左弯）
    const p1x = diff === 2 ? ax : bx;
    const p1y = diff === 2 ? ay : by;
    const p2x = diff === 2 ? bx : ax;
    const p2y = diff === 2 ? by : ay;

    const dx = p2x - p1x;
    const dy = p2y - p1y;
    const d = Math.hypot(dx, dy) || 1;
    const h = Math.sqrt(Math.max(0, DIAG_ARC_R * DIAG_ARC_R - (d / 2) * (d / 2)));
    const mx = (p1x + p2x) / 2;
    const my = (p1y + p2y) / 2;
    // 屏幕 Y 向下，向 p1->p2 右侧偏移圆心并逆时针画弧 = 优雅左弯对称花瓣！
    const nx = dy / d;
    const ny = -dx / d;
    const arcCx = mx + nx * h;
    const arcCy = my + ny * h;
    const a1 = Math.atan2(p1y - arcCy, p1x - arcCx);
    const a2 = Math.atan2(p2y - arcCy, p2x - arcCx);
    ctx.arc(arcCx, arcCy, DIAG_ARC_R, a1, a2, true);
  }
  ctx.stroke();
}

/**
 * 100% 移植《信任的进化》原版 js/sims/Tournament.js：
 * - flowerMode=true：5 人花瓣圆环 + 单条亮金弧 + 内圈裸分
 * - flowerMode=false：25 人 300 线几何网 + 60fps 金线雷达扫场 + circOut 飞散淘汰 + 实时滑行补位繁殖！
 */
export const TournamentCanvas = forwardRef<TournamentCanvasHandle, TournamentCanvasProps>(
  function TournamentCanvas({ initialKinds, flowerMode = false, highlightKind = null }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const highlightKindRef = useRef<MainSpecies | null>(highlightKind);
    highlightKindRef.current = highlightKind;

    const stateRef = useRef<{
      agents: TournamentAgentVisual[];
      nextId: number;
      stage: 'rest' | 'play' | 'eliminate' | 'reproduce';
      playIndex: number;
      playAutoFast: boolean;
      playPending: { scores: number[]; moods: PeepMood[]; disguised: boolean[]; onDone: () => void } | null;
      elimTimer: number;
      elimDuration: number;
      elimOnDone: (() => void) | null;
      reproT: number;
      reproAutoFast: boolean;
      reproOnDone: ((nextKinds: MainSpecies[]) => void) | null;
      highlightPair: [number, number] | null;
      hoverAgentIdx: number | null;
    }>({
      agents: [],
      nextId: 1,
      stage: 'rest',
      playIndex: 0,
      playAutoFast: false,
      playPending: null,
      elimTimer: 0,
      elimDuration: 18,
      elimOnDone: null,
      reproT: 0,
      reproAutoFast: false,
      reproOnDone: null,
      highlightPair: null,
      hoverAgentIdx: null,
    });

    function populate(kinds: MainSpecies[]) {
      const s = stateRef.current;
      s.stage = 'rest';
      s.playIndex = 0;
      s.playPending = null;
      s.elimOnDone = null;
      s.reproOnDone = null;
      s.highlightPair = null;
      s.agents = kinds.map((kind, i) => {
        const angle = (i / kinds.length) * TAU - TAU / 4;
        const pos = positionFromAngle(angle);
        return {
          id: s.nextId++,
          kind,
          angle,
          gotoAngle: angle,
          x: pos.x,
          y: pos.y,
          rotation: 0,
          alpha: 1,
          score: 0,
          scoreVisible: false,
          mood: 'neutral',
          disguised: false,
        };
      });
    }

    // 首次挂载初始化
    if (stateRef.current.agents.length === 0 && initialKinds.length > 0) {
      populate(initialKinds);
    }

    useImperativeHandle(ref, () => ({
      resetAgents(kinds) {
        populate(kinds);
      },

      setHighlightPair(pair) {
        stateRef.current.highlightPair = pair;
      },

      setAgentScores(scores) {
        const agents = stateRef.current.agents;
        for (let i = 0; i < agents.length; i += 1) {
          const val = scores[i];
          if (val === null || val === undefined) {
            agents[i].scoreVisible = false;
          } else {
            agents[i].score = val;
            agents[i].scoreVisible = true;
          }
        }
      },

      playSweep(result, autoFast, onDone) {
        const s = stateRef.current;
        if (!autoFast) playSound('coin_get');
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
          for (let i = 0; i < s.agents.length; i += 1) {
            s.agents[i].score = result.scores[i] ?? 0;
            s.agents[i].scoreVisible = true;
            s.agents[i].mood = result.moods[i] ?? 'neutral';
            s.agents[i].disguised = Boolean(result.disguised[i]);
          }
          onDone();
          return;
        }
        s.stage = 'play';
        s.playIndex = 0;
        s.playAutoFast = autoFast;
        s.playPending = { ...result, onDone };
      },

      eliminateIndices(indices, autoFast, onDone) {
        const s = stateRef.current;
        if (!autoFast) playSound('squeak');
        const doomedSet = new Set(indices);
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (reduced) {
          s.agents = s.agents.filter((_, idx) => !doomedSet.has(idx));
          onDone();
          return;
        }

        const durationFrames = autoFast ? 8 : 18; // 0.13s vs 0.3s @ 60fps（精确复刻 Tournament.js line 664）
        for (let i = 0; i < s.agents.length; i += 1) {
          if (doomedSet.has(i)) {
            const a = s.agents[i];
            a.scoreVisible = false;
            a.dying = {
              startX: a.x,
              startY: a.y,
              targetX: a.x + (Math.random() * 20 - 10),
              targetY: a.y + (Math.random() * 20 - 10),
              targetRot: Math.random() * 0.5 - 0.25,
              progress: 0,
              durationFrames,
            };
          }
        }
        s.stage = 'eliminate';
        s.elimTimer = 0;
        s.elimDuration = durationFrames;
        s.elimOnDone = onDone;
      },

      reproduceWinners(winnerIndices, autoFast, onDone) {
        const s = stateRef.current;
        if (!autoFast) playSound('thump');

        // 隐藏全部旧得分（复刻 Tournament.js line 620）
        for (const a of s.agents) {
          a.scoreVisible = false;
          a.mood = 'neutral';
          a.disguised = false;
        }

        // 先收集当前胜者引用，在每个胜者身旁（angle + 0.1）紧贴插入新克隆体！（复刻 lines 274-296）
        const winners = winnerIndices.map((idx) => s.agents[idx]).filter(Boolean);
        for (const good of winners) {
          const spawnAngle = good.angle + 0.1;
          const pos = positionFromAngle(spawnAngle);
          const baby: TournamentAgentVisual = {
            id: s.nextId++,
            kind: good.kind,
            angle: spawnAngle,
            gotoAngle: spawnAngle,
            x: pos.x,
            y: pos.y,
            rotation: 0,
            alpha: 1,
            score: 0,
            scoreVisible: false,
            mood: 'happy',
            disguised: false,
          };
          const insertIdx = s.agents.indexOf(good);
          if (insertIdx >= 0) s.agents.splice(insertIdx, 0, baby);
        }

        // 给全部 25 人分配新的均匀目标角度 gotoAngle
        for (let i = 0; i < s.agents.length; i += 1) {
          s.agents[i].gotoAngle = (i / s.agents.length) * TAU - TAU / 4;
        }

        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (reduced) {
          for (const a of s.agents) {
            a.angle = a.gotoAngle;
            const pos = positionFromAngle(a.angle);
            a.x = pos.x;
            a.y = pos.y;
          }
          onDone(s.agents.map((a) => a.kind));
          return;
        }

        s.stage = 'reproduce';
        s.reproT = 0;
        s.reproAutoFast = autoFast;
        s.reproOnDone = onDone;
      },
    }));

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = SIZE * dpr;
      canvas.height = SIZE * dpr;

      let rafId = 0;
      let lastTime = performance.now();

      function tick(dtFrames: number) {
        const s = stateRef.current;

        // 1. STAGE_PLAY：逐帧 60fps 雷达金线扫过每个小人（100% 复刻 Tournament.js lines 346-367）
        if (s.stage === 'play') {
          const step = (s.playAutoFast ? 2 : 1) * Math.max(0.6, Math.min(1.5, dtFrames));
          s.playIndex += step;
          if (s.playIndex >= s.agents.length) {
            const pending = s.playPending;
            s.stage = 'rest';
            s.playIndex = 0;
            s.playPending = null;
            if (pending) {
              for (let i = 0; i < s.agents.length; i += 1) {
                s.agents[i].score = pending.scores[i] ?? 0;
                s.agents[i].scoreVisible = true;
                s.agents[i].mood = pending.moods[i] ?? 'neutral';
                s.agents[i].disguised = Boolean(pending.disguised[i]);
              }
              pending.onDone();
            }
          }
        }

        // 2. STAGE_ELIMINATE：circOut 飞散旋转淡出（复刻 lines 370-378 & 664-671）
        if (s.stage === 'eliminate') {
          s.elimTimer += dtFrames;
          for (const a of s.agents) {
            if (!a.dying) continue;
            a.dying.progress = Math.min(1, a.dying.progress + dtFrames / a.dying.durationFrames);
            const e = easeCircOut(a.dying.progress);
            a.x = a.dying.startX + (a.dying.targetX - a.dying.startX) * e;
            a.y = a.dying.startY + (a.dying.targetY - a.dying.startY) * e;
            a.rotation = a.dying.targetRot * e;
            a.alpha = 1 - e;
          }
          if (s.elimTimer >= s.elimDuration) {
            s.agents = s.agents.filter((a) => !a.dying);
            const done = s.elimOnDone;
            s.stage = 'rest';
            s.elimOnDone = null;
            done?.();
          }
        }

        // 3. STAGE_REPRODUCE：60fps 丝滑沿圆周滑行补位（复刻 lines 381-406）
        if (s.stage === 'reproduce') {
          s.reproT = Math.min(1, s.reproT + (s.reproAutoFast ? 0.15 : 0.05) * dtFrames);
          for (const a of s.agents) {
            a.angle = a.gotoAngle * s.reproT + a.angle * (1 - s.reproT);
            const pos = positionFromAngle(a.angle);
            a.x = pos.x;
            a.y = pos.y;
          }
          if (s.reproT >= 1) {
            for (const a of s.agents) {
              a.angle = a.gotoAngle;
              const pos = positionFromAngle(a.angle);
              a.x = pos.x;
              a.y = pos.y;
            }
            const done = s.reproOnDone;
            s.stage = 'rest';
            s.reproOnDone = null;
            done?.(s.agents.map((a) => a.kind));
          }
        }
      }

      function draw() {
        if (!ctx) return;
        const s = stateRef.current;
        const agents = s.agents;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, SIZE, SIZE);

        const activePlayIdx = s.stage === 'play' ? Math.floor(s.playIndex) : -1;
        const hPair = s.highlightPair;
        const hKind = highlightKindRef.current;
        const hAgent = s.hoverAgentIdx;

        // 活着的节点才连线（淘汰瞬间立刻断线，复刻 TournamentAgent.eliminate line 660）
        if (flowerMode) {
          // === 5 人花瓣圆环连线 ===
          ctx.lineCap = 'round';
          // 先画全部基础灰弧
          ctx.strokeStyle = '#D0D0D0';
          ctx.lineWidth = 3.2;
          for (let i = 0; i < agents.length; i += 1) {
            for (let j = i + 1; j < agents.length; j += 1) {
              strokeFlowerArc(ctx, agents[i].x, agents[i].y, agents[j].x, agents[j].y, i, j);
            }
          }

          // 再画亮金高亮弧（单场对阵 / 悬停角色 / 悬停圆环小人）
          ctx.strokeStyle = '#FFD000';
          ctx.lineWidth = 5;
          for (let i = 0; i < agents.length; i += 1) {
            for (let j = i + 1; j < agents.length; j += 1) {
              const pairMatch =
                hPair && ((hPair[0] === i && hPair[1] === j) || (hPair[0] === j && hPair[1] === i));
              const kindMatch = hKind && (agents[i].kind === hKind || agents[j].kind === hKind);
              const hoverMatch = hAgent !== null && (hAgent === i || hAgent === j);
              if (pairMatch || kindMatch || hoverMatch) {
                strokeFlowerArc(ctx, agents[i].x, agents[i].y, agents[j].x, agents[j].y, i, j);
              }
            }
          }
        } else {
          // === 25 人几何全连线网（100% 复刻 Tournament.js 直线 1px 灰网 + 3px 金线雷达扫场！） ===
          ctx.strokeStyle = '#CCCCCC';
          ctx.lineWidth = 1;
          ctx.globalAlpha = 0.45;
          ctx.beginPath();
          for (let i = 0; i < agents.length; i += 1) {
            const a = agents[i];
            if (a.dying) continue;
            for (let j = i + 1; j < agents.length; j += 1) {
              const b = agents[j];
              if (b.dying) continue;
              ctx.moveTo(a.x, a.y);
              ctx.lineTo(b.x, b.y);
            }
          }
          ctx.stroke();
          ctx.globalAlpha = 1;

          // 高亮金线（扫场中的 activePlayIdx，或鼠标悬停的 hAgent / 图例 hKind）
          const hasGold = activePlayIdx >= 0 || hAgent !== null || hKind !== null;
          if (hasGold) {
            ctx.strokeStyle = '#F5C400';
            ctx.lineWidth = 2.6;
            ctx.beginPath();
            for (let i = 0; i < agents.length; i += 1) {
              const a = agents[i];
              if (a.dying) continue;
              const aHot =
                i === activePlayIdx || i === hAgent || (hKind !== null && a.kind === hKind);
              for (let j = i + 1; j < agents.length; j += 1) {
                const b = agents[j];
                if (b.dying) continue;
                const bHot =
                  j === activePlayIdx || j === hAgent || (hKind !== null && b.kind === hKind);
                if (aHot || bHot) {
                  ctx.moveTo(a.x, a.y);
                  ctx.lineTo(b.x, b.y);
                }
              }
            }
            ctx.stroke();
          }
        }

        // === 按 Y 轴由上到下深度排序绘制所有手绘小人（复刻 sortAgentsByDepth lines 119-123） ===
        const drawOrder = agents
          .map((agent, idx) => ({ agent, idx }))
          .sort((a, b) => a.agent.y - b.agent.y);

        const peepScale = flowerMode ? 0.72 : 0.48;
        for (const { agent, idx } of drawOrder) {
          const flipX = Math.cos(agent.angle) < 0 ? 1 : -1;
          const isHot =
            idx === hAgent ||
            (hKind !== null && agent.kind === hKind) ||
            (hPair !== null && (hPair[0] === idx || hPair[1] === idx));
          drawTournamentPeep(ctx, {
            kind: agent.kind,
            x: agent.x,
            y: agent.y,
            scale: isHot ? peepScale * 1.12 : peepScale,
            flipX,
            rotation: agent.rotation,
            alpha: agent.alpha,
            mood: agent.mood,
            disguised: agent.disguised,
          });
        }

        // === 内圈裸露分数（精确复刻 TournamentAgent scoreText: -cos*40, -sin*48 - 22） ===
        ctx.font = flowerMode
          ? '600 18px "PingFang SC", "Microsoft YaHei UI", sans-serif'
          : '600 13.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const { agent, idx } of drawOrder) {
          if (!agent.scoreVisible || agent.dying) continue;
          const sx = agent.x - Math.cos(agent.angle) * (flowerMode ? 44 : 34);
          const sy = agent.y - Math.sin(agent.angle) * (flowerMode ? 50 : 38) - (flowerMode ? 6 : 4);
          const isHot = idx === hAgent || (hPair !== null && (hPair[0] === idx || hPair[1] === idx));
          ctx.fillStyle = isHot ? '#111111' : '#444444';
          ctx.fillText(String(agent.score), sx, sy);
        }
      }

      function loop(now: number) {
        const dt = Math.min(3, (now - lastTime) / (1000 / 60));
        lastTime = now;
        tick(dt);
        draw();
        rafId = window.requestAnimationFrame(loop);
      }

      const onPointerMove = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        const mx = ((e.clientX - rect.left) / rect.width) * SIZE;
        const my = ((e.clientY - rect.top) / rect.height) * SIZE;
        const agents = stateRef.current.agents;
        const hitR = flowerMode ? 36 : 22;
        let found: number | null = null;
        for (let i = 0; i < agents.length; i += 1) {
          const a = agents[i];
          if (a.dying) continue;
          if (Math.hypot(mx - a.x, my - (a.y - 12)) < hitR) {
            found = i;
            break;
          }
        }
        if (found !== stateRef.current.hoverAgentIdx) {
          stateRef.current.hoverAgentIdx = found;
          if (found !== null) playSound('coin_insert');
        }
      };
      const onPointerLeave = () => {
        stateRef.current.hoverAgentIdx = null;
      };

      canvas.addEventListener('pointermove', onPointerMove);
      canvas.addEventListener('pointerleave', onPointerLeave);
      rafId = window.requestAnimationFrame(loop);

      return () => {
        window.cancelAnimationFrame(rafId);
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerleave', onPointerLeave);
      };
    }, [flowerMode]);

    return (
      <canvas
        ref={canvasRef}
        className="tournament-canvas"
        style={{ width: SIZE, height: SIZE }}
        aria-label={flowerMode ? '五位角色对战花瓣圆环' : '25 人演化圆环'}
      />
    );
  },
);
