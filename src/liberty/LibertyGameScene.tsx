import { useEffect, useRef, useState } from 'react';
import { Eraser, PenTool, Play, RotateCcw, Shield, Signpost, Users } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import type { PeepKind, PeepMood } from '../components/Peep';
import { playSound } from '../core/sound';
import {
  distToSegment,
  drawChalkStroke,
  LIBERTY_LEVELS,
  spawnParticles,
  strokeBridgesZones,
  strokesIntersectSegment,
  strokesTouchCircle,
  updateAndDrawParticles,
  type ChalkStroke,
  type LibertyLevelId,
  type Particle,
  type Point,
} from './libertyLevels';
import { drawCanvasPeep, drawSpeechBubble } from './peepCanvas';
import './libertyGame.css';

interface LibertyGameSceneProps {
  levelId: LibertyLevelId;
  onFinish: () => void;
}

const CANVAS_W = 912;
const CANVAS_H = 386;

type ToolKind = 'red' | 'blue' | 'eraser' | 'nudge' | 'shield';

interface Stone {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bounced: boolean;
  life: number;
}

interface Roamer {
  id: number;
  kind: PeepKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  mood: PeepMood;
  hop: number;
  shield?: boolean;
  wheelchair?: boolean;
  bubble?: string;
  bubbleTimer?: number;
  protestText?: string;
}

interface NudgeSign {
  x: number;
  y: number;
  dx: number;
  dy: number;
}

interface HudSnapshot {
  prompt: string;
  punchline: string | null;
  ctaLabel: string;
  canAdvance: boolean;
  subStatus?: string;
}

const PARADE_CASES = [
  {
    id: 'shop',
    rung: 3, // 0=top..5=bottom
    title: '街角开了一家半价大卖场',
    leftKind: 'workhorse' as PeepKind,
    leftSay: '他要挤垮我的小店！',
    rightKind: 'optimizer' as PeepKind,
    rightSay: '没偷没抢，合法竞争！',
    prop: 'shop' as const,
  },
  {
    id: 'neon',
    rung: 4,
    title: '安静院墙竖起 24 小时巨幕霓虹',
    leftKind: 'plain' as PeepKind,
    leftSay: '亮得我彻夜睡不着！',
    rightKind: 'gambler' as PeepKind,
    rightSay: '在我墙上发光伤谁了？',
    prop: 'neon' as const,
  },
  {
    id: 'slur',
    rung: 4,
    title: '有人天天往小蓝背上贴羞辱绰号',
    leftKind: 'fragile' as PeepKind,
    leftSay: '我不敢抬头走路了…',
    rightKind: 'sloth' as PeepKind,
    rightSay: '又没动手，开玩笑嘛！',
    prop: 'slur' as const,
  },
  {
    id: 'cloak',
    rung: 5,
    title: '小红披着花披风在院里哼歌',
    leftKind: 'optimizer' as PeepKind,
    leftSay: '穿得太怪真反胃！快禁他！',
    rightKind: 'gambler' as PeepKind,
    rightSay: '我就听个歌，碍着你了？',
    prop: 'cloak' as const,
  },
  {
    id: 'money',
    rung: 2,
    title: '巨额竞选资金涌进广场买断扩音器',
    leftKind: 'workhorse' as PeepKind,
    leftSay: '钱多就能盖过所有人声音？',
    rightKind: 'optimizer' as PeepKind,
    rightSay: '准备好了吗？看我的帽子！',
    prop: 'money' as const,
  },
];

export function LibertyGameScene({ levelId, onFinish }: LibertyGameSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const meta = LIBERTY_LEVELS.find((l) => l.id === levelId) ?? LIBERTY_LEVELS[0];

  const [tool, setTool] = useState<ToolKind>(() => {
    if (levelId === 'cliff') return 'eraser';
    if (levelId === 'playground') return 'red';
    return 'red';
  });

  // 关卡专属少量 React UI 状态（用于弹出轻量控件，不破坏整张大画布）
  const [nudgeChecked, setNudgeChecked] = useState(true);
  const [meadowRunning, setMeadowRunning] = useState(false);
  const [cliffPhase, setCliffPhase] = useState<'erase' | 'ready' | 'ran' | 'blue'>('erase');
  const [heistStage, setHeistStage] = useState<'nudge' | 'stamp' | 'thief' | 'rescue' | 'done'>('nudge');
  const [paradeState, setParadeState] = useState<{
    idx: number;
    twist: 'none' | 'labcoat' | 'banned_smug' | 'tophat' | 'tophat_done';
    thermometer: number; // 0 (bottom) .. 5 (top)
  }>({ idx: 0, twist: 'none', thermometer: 2 });

  const [hud, setHud] = useState<HudSnapshot>({
    prompt: meta.shortPrompt,
    punchline: null,
    ctaLabel: '下一关 →',
    canAdvance: false,
  });

  // 60fps 实时模拟世界（存进 ref 避免 React 重渲染抖动）
  const worldRef = useRef<{
    t: number;
    nextId: number;
    strokes: ChalkStroke[];
    activeStroke: ChalkStroke | null;
    drawing: boolean;
    pointer: Point;
    particles: Particle[];
    // Level 1
    stones: Stone[];
    stoneCooldown: number;
    blockedStones: number;
    hitFlash: number;
    // Level 2
    meadowPhase: 'idle' | 'rush' | 'done';
    meadowRushElapsed: number;
    grassHealth: number;
    mudSpots: { x: number; y: number; r: number }[];
    meadowCrowd: Roamer[];
    meadowTriedMud: boolean;
    meadowTriedFence: boolean;
    // Level 3
    factoryCut: 'none' | 'worker' | 'town' | 'boss';
    factoryTried: Set<string>;
    factoryPeeps: Roamer[];
    // Level 4
    paradeIdx: number;
    paradeTwist: 'none' | 'labcoat' | 'banned_smug' | 'tophat' | 'tophat_done';
    paradeVerdictMsg: string;
    paradeHatY: number;
    paradeLabX: number;
    paradeRuling: 'none' | 'remove' | 'keep';
    // Level 5
    cliffPhase: 'erase' | 'ready' | 'ran' | 'blue';
    cliffFences: { id: number; x1: number; y1: number; x2: number; y2: number; alive: boolean }[];
    cliffSignalAlive: boolean;
    cliffHasBridge: boolean;
    cliffHasRamp: boolean;
    cliffHasSignal: boolean;
    cliffTaxed: boolean;
    cliffRunners: {
      optX: number;
      workX: number;
      gambX: number;
      fragX: number;
      fragY: number;
      fragHop: number;
      crashed: boolean;
    };
    // Level 6
    heistStage: 'nudge' | 'stamp' | 'thief' | 'rescue' | 'done';
    heistSlothX: number;
    heistSlothY: number;
    heistSlothRunning: boolean;
    heistSlothChained: boolean;
    heistSlothSaved: boolean;
    heistKidCaged: boolean;
    heistThiefX: number;
    heistThiefTarget: number;
    heistVictims: {
      id: number;
      kind: PeepKind;
      label: string;
      x: number;
      y: number;
      caged: boolean;
      tethered?: boolean;
      shield: boolean;
    }[];
    // Level 7
    rulerX: number;
    rulerDragging: boolean;
    rulerSeenLeft: boolean;
    rulerSeenRight: boolean;
    // Level 8 Playground
    playPeeps: Roamer[];
    playNudges: NudgeSign[];
    playHasBridge: boolean;
    playHasRamp: boolean;
    playReached: number;
  }>({
    t: 0,
    nextId: 1,
    strokes: [],
    activeStroke: null,
    drawing: false,
    pointer: { x: -100, y: -100 },
    particles: [],
    stones: [],
    stoneCooldown: 0.4,
    blockedStones: 0,
    hitFlash: 0,
    meadowPhase: 'idle',
    meadowRushElapsed: 0,
    grassHealth: 1,
    mudSpots: [],
    meadowCrowd: [],
    meadowTriedMud: false,
    meadowTriedFence: false,
    factoryCut: 'none',
    factoryTried: new Set(),
    factoryPeeps: [],
    paradeIdx: 0,
    paradeTwist: 'none',
    paradeVerdictMsg: '',
    paradeHatY: -80,
    paradeLabX: 980,
    paradeRuling: 'none',
    cliffPhase: 'erase',
    cliffFences: [],
    cliffSignalAlive: true,
    cliffHasBridge: false,
    cliffHasRamp: false,
    cliffHasSignal: false,
    cliffTaxed: false,
    cliffRunners: { optX: 70, workX: 120, gambX: 170, fragX: 225, fragY: 288, fragHop: 0, crashed: false },
    heistStage: 'nudge',
    heistSlothX: 140,
    heistSlothY: 235,
    heistSlothRunning: false,
    heistSlothChained: false,
    heistSlothSaved: false,
    heistKidCaged: false,
    heistThiefX: 950,
    heistThiefTarget: 0,
    heistVictims: [],
    rulerX: 456,
    rulerDragging: false,
    rulerSeenLeft: false,
    rulerSeenRight: false,
    playPeeps: [],
    playNudges: [],
    playHasBridge: false,
    playHasRamp: false,
    playReached: 0,
  });

  const toolRef = useRef<ToolKind>(tool);
  toolRef.current = tool;

  const nudgeCheckedRef = useRef(nudgeChecked);
  nudgeCheckedRef.current = nudgeChecked;

  // 初始化每个关卡的初始物理场景
  function initLevelWorld(target: LibertyLevelId) {
    const w = worldRef.current;
    w.t = 0;
    w.strokes = [];
    w.activeStroke = null;
    w.drawing = false;
    w.particles = [];
    w.stones = [];
    w.stoneCooldown = 0.5;
    w.blockedStones = 0;
    w.hitFlash = 0;

    w.meadowPhase = 'idle';
    w.meadowRushElapsed = 0;
    w.grassHealth = 1;
    w.mudSpots = [];
    w.meadowTriedMud = false;
    w.meadowTriedFence = false;
    w.meadowCrowd = [
      { id: 1, kind: 'sloth', x: 180, y: 215, vx: 62, vy: 0, mood: 'smug', hop: 0, bubble: '就踩一脚！' },
    ];
    setMeadowRunning(false);

    w.factoryCut = 'none';
    w.factoryTried = new Set();
    w.factoryPeeps = [
      { id: 1, kind: 'fragile', x: 155, y: 295, vx: 0, vy: 0, mood: 'sad', hop: 0 },
      { id: 2, kind: 'optimizer', x: 755, y: 120, vx: 0, vy: 0, mood: 'smug', hop: 0 },
      { id: 3, kind: 'workhorse', x: 720, y: 295, vx: 0, vy: 0, mood: 'neutral', hop: 0 },
      { id: 4, kind: 'plain', x: 785, y: 310, vx: 0, vy: 0, mood: 'neutral', hop: 0 },
    ];

    w.paradeIdx = 0;
    w.paradeTwist = 'none';
    w.paradeVerdictMsg = '';
    w.paradeHatY = -80;
    w.paradeLabX = 960;
    w.paradeRuling = 'none';
    setParadeState({ idx: 0, twist: 'none', thermometer: 3 });

    w.cliffPhase = 'erase';
    w.cliffFences = [
      { id: 1, x1: 245, y1: 145, x2: 245, y2: 292, alive: true },
      { id: 2, x1: 420, y1: 145, x2: 420, y2: 292, alive: true },
      { id: 3, x1: 680, y1: 105, x2: 680, y2: 222, alive: true },
    ];
    w.cliffSignalAlive = true;
    w.cliffHasBridge = false;
    w.cliffHasRamp = false;
    w.cliffHasSignal = false;
    w.cliffTaxed = false;
    w.cliffRunners = { optX: 65, workX: 112, gambX: 162, fragX: 205, fragY: 288, fragHop: 0, crashed: false };
    setCliffPhase('erase');

    w.heistStage = 'nudge';
    w.heistSlothX = 145;
    w.heistSlothY = 235;
    w.heistSlothRunning = false;
    w.heistSlothChained = false;
    w.heistSlothSaved = false;
    w.heistKidCaged = false;
    w.heistThiefX = 960;
    w.heistThiefTarget = 0;
    w.heistVictims = [
      { id: 1, kind: 'workhorse', label: '市民小黄', x: 470, y: 288, caged: false, shield: false },
      { id: 2, kind: 'fragile', label: '求助小蓝', x: 320, y: 295, caged: false, tethered: false, shield: false },
      { id: 3, kind: 'gambler', label: '异见小红', x: 615, y: 288, caged: false, shield: false },
    ];
    setNudgeChecked(true);
    setHeistStage('nudge');

    w.rulerX = 456;
    w.rulerDragging = false;
    w.rulerSeenLeft = false;
    w.rulerSeenRight = false;

    w.playHasBridge = false;
    w.playHasRamp = false;
    w.playReached = 0;
    w.playNudges = [];
    w.playPeeps = createPlaygroundPeeps(10);

    if (target === 'cliff') setTool('eraser');
    else setTool('red');

    const m = LIBERTY_LEVELS.find((l) => l.id === target) ?? LIBERTY_LEVELS[0];
    setHud({
      prompt: m.shortPrompt,
      punchline: null,
      ctaLabel: target === 'playground' ? '收起粉笔，看最终结语 →' : '下一关 →',
      canAdvance: target === 'playground',
    });
  }

  function createPlaygroundPeeps(count: number, startId = 1): Roamer[] {
    const kinds: PeepKind[] = ['workhorse', 'fragile', 'sloth', 'optimizer', 'gambler', 'plain'];
    const arr: Roamer[] = [];
    for (let i = 0; i < count; i += 1) {
      const kind = kinds[(startId + i) % kinds.length];
      arr.push({
        id: startId + i,
        kind,
        x: 65 + Math.random() * 240,
        y: 120 + Math.random() * 210,
        vx: (Math.random() > 0.35 ? 1 : -1) * (35 + Math.random() * 40),
        vy: (Math.random() - 0.5) * 44,
        mood: 'neutral',
        hop: Math.random() * 6,
        wheelchair: kind === 'fragile',
      });
    }
    return arr;
  }

  useEffect(() => {
    initLevelWorld(levelId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  // ================= 关卡动作触发器 =================
  function triggerMeadowRush() {
    const w = worldRef.current;
    w.meadowPhase = 'rush';
    w.meadowRushElapsed = 0;
    w.grassHealth = 1;
    w.mudSpots = [];
    setMeadowRunning(true);
    playSound('whoosh');
    const kinds: PeepKind[] = ['sloth', 'gambler', 'workhorse', 'plain', 'optimizer', 'fragile'];
    const crowd: Roamer[] = [];
    for (let i = 0; i < 16; i += 1) {
      const fromLeft = i % 2 === 0;
      crowd.push({
        id: 10 + i,
        kind: kinds[i % kinds.length],
        x: fromLeft ? 40 + (i % 4) * 35 : 870 - (i % 4) * 35,
        y: 115 + (i % 5) * 44,
        vx: fromLeft ? 88 + (i % 3) * 18 : -(88 + (i % 3) * 18),
        vy: ((i % 3) - 1) * 18,
        mood: 'neutral',
        hop: i * 0.7,
      });
    }
    w.meadowCrowd = crowd;
  }

  function resetMeadow() {
    const w = worldRef.current;
    w.strokes = [];
    w.meadowPhase = 'idle';
    w.meadowRushElapsed = 0;
    w.grassHealth = 1;
    w.mudSpots = [];
    w.meadowCrowd = [
      { id: 1, kind: 'sloth', x: 180, y: 215, vx: 62, vy: 0, mood: 'smug', hop: 0, bubble: '就踩一脚！' },
    ];
    setMeadowRunning(false);
    playSound('scratch_out');
  }

  function clearStrokes() {
    const w = worldRef.current;
    w.strokes = [];
    w.factoryCut = 'none';
    w.playHasBridge = false;
    w.playHasRamp = false;
    w.playNudges = [];
    playSound('scratch_out');
  }

  function handleParadeVerdict(choice: 'allow' | 'ban') {
    const w = worldRef.current;
    const idx = w.paradeIdx;
    const cur = PARADE_CASES[idx];

    // Case 4 (奇装异服) 触发动态分支反转！
    if (cur.id === 'cloak' && w.paradeTwist === 'none') {
      if (choice === 'allow') {
        w.paradeTwist = 'labcoat';
        w.paradeLabX = 950;
        w.paradeVerdictMsg = '他跑回去换了件白大褂杀回来了！';
        setParadeState({ idx, twist: 'labcoat', thermometer: 5 });
        playSound('whoosh');
        window.setTimeout(() => playSound('score_tick', { step: 4 }), 320);
        window.setTimeout(() => playSound('stamp'), 620);
      } else {
        w.paradeTwist = 'banned_smug';
        w.paradeVerdictMsg = '“太好用了！我说反胃你就能关人，下一个关蓝帽子！”';
        setParadeState({ idx, twist: 'banned_smug', thermometer: 0 });
        playSound('stamp');
        window.setTimeout(() => playSound('evil_laugh'), 200);
      }
      return;
    }

    // Case 5 (大钱袋) 触发言论魔术帽！
    if (cur.id === 'money' && w.paradeTwist === 'none') {
      if (choice === 'ban') {
        w.paradeTwist = 'tophat';
        w.paradeHatY = -70;
        w.paradeVerdictMsg = '红粉笔弹开了！大钱袋戴上了「言论自由」魔术帽！';
        setParadeState({ idx, twist: 'tophat', thermometer: 4 });
        playSound('poly_pop', { step: 5 });
        spawnParticles(w.particles, 550, 210, '#6C5CE7', 16);
      } else {
        w.paradeTwist = 'tophat_done';
        w.paradeRuling = 'keep';
        w.paradeVerdictMsg = '巨型扩音器震耳欲聋，普通小人的声音全被淹没了！';
        setParadeState({ idx, twist: 'tophat_done', thermometer: 4 });
        playSound('thump');
        setHud({
          prompt: '广场巡查结束！',
          punchline: '越像“身体伤害”，越容易拿到红线；越像“言论表达”，越容易躲开红线——各方都在给行动换外衣。',
          ctaLabel: '画红线太累了…干脆全擦掉？ →',
          canAdvance: true,
        });
      }
      return;
    }

    // 常规第 1~3 案直接进入下一案
    playSound(choice === 'ban' ? 'stamp' : 'toggle');
    spawnParticles(w.particles, 456, 210, choice === 'ban' ? '#E04658' : '#2A8C82', 12, choice === 'ban' ? '画红线!' : '放行!');
    advanceParade();
  }

  function advanceParade() {
    const w = worldRef.current;
    if (w.paradeIdx < PARADE_CASES.length - 1) {
      w.paradeIdx += 1;
      w.paradeTwist = 'none';
      w.paradeVerdictMsg = '';
      w.strokes = [];
      setParadeState({ idx: w.paradeIdx, twist: 'none', thermometer: 5 - PARADE_CASES[w.paradeIdx].rung });
      playSound('page');
    } else {
      setHud({
        prompt: '广场巡查结束！',
        punchline: '越像“身体伤害”，越容易拿到红线；越像“言论表达”，越容易躲开红线——各方都在给行动换外衣。',
        ctaLabel: '画红线太累了…干脆全擦掉？ →',
        canAdvance: true,
      });
    }
  }

  function handleTopHatChoice(choice: 'remove' | 'keep') {
    const w = worldRef.current;
    w.paradeTwist = 'tophat_done';
    w.paradeRuling = choice;
    w.paradeVerdictMsg =
      choice === 'remove'
        ? '你硬摘下帽子：金钱被拦在门外，可有人担心政府从此开始审查谁能发声！'
        : '你护住了帽子：避免了政府观点审查，但大钱袋的扩音器淹没了整座广场！';
    setParadeState({ idx: w.paradeIdx, twist: 'tophat_done', thermometer: 4 });
    playSound('stamp');
    setHud({
      prompt: '广场巡查结束！',
      punchline: '越像“身体伤害”，越容易拿到红线；越像“言论表达”，越容易躲开红线——各方都在给行动换外衣。',
      ctaLabel: '画红线太累了…干脆全擦掉？ →',
      canAdvance: true,
    });
  }

  function triggerCliffRun() {
    const w = worldRef.current;
    w.cliffPhase = 'ran';
    setCliffPhase('ran');
    playSound('whoosh');
    window.setTimeout(() => {
      if (worldRef.current.cliffPhase === 'ran') {
        playSound('thump');
        worldRef.current.cliffPhase = 'blue';
        setCliffPhase('blue');
        setTool('blue');
        setHud({
          prompt: '没人拦着小蓝，可他过不去！拿「蓝粉笔」跨过山谷画桥、铺平台阶、点亮红灯！',
          punchline: null,
          ctaLabel: '下一关 →',
          canAdvance: false,
        });
      }
    }, 1150);
  }

  function quickEraseAllCliff() {
    const w = worldRef.current;
    w.cliffFences.forEach((f) => {
      if (f.alive) spawnParticles(w.particles, f.x1, 215, '#E04658', 8);
      f.alive = false;
    });
    if (w.cliffSignalAlive) {
      spawnParticles(w.particles, 315, 220, '#FFE863', 8);
      w.cliffSignalAlive = false;
    }
    w.cliffPhase = 'ready';
    setCliffPhase('ready');
    playSound('scratch_out');
    setHud({
      prompt: '所有红线和红灯都擦光了！按下出发，看看 100% 不受干涉的小镇会发生什么！',
      punchline: null,
      ctaLabel: '下一关 →',
      canAdvance: false,
    });
  }

  function triggerHeistSlothRun() {
    const w = worldRef.current;
    w.heistSlothX = 145;
    w.heistSlothY = 235;
    w.heistSlothRunning = true;
    w.heistSlothChained = false;
    w.heistSlothSaved = false;
    playSound('whoosh');
  }

  function enterHeistStampStage() {
    const w = worldRef.current;
    w.heistStage = 'stamp';
    w.heistKidCaged = false;
    setHeistStage('stamp');
    playSound('page');
    setHud({
      prompt: '前面有个小孩正朝悬崖爬！点击小朋友，用「为了你好」印章罩住他！',
      punchline: null,
      ctaLabel: '下一关 →',
      canAdvance: false,
    });
  }

  function addPlaygroundCrowd() {
    const w = worldRef.current;
    if (w.playPeeps.length >= 24) return;
    const more = createPlaygroundPeeps(5, w.playPeeps.length + 20);
    w.playPeeps.push(...more);
    playSound('poly_pop', { step: 2 });
  }

  // ================= 统一 60fps 物理更新与 Canvas 渲染循环 =================
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = CANVAS_W * dpr;
    canvas.height = CANVAS_H * dpr;

    let rafId = 0;
    let lastTs = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      const w = worldRef.current;
      w.t += dt;

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      // 暖白纸面底色 + 极淡手绘点阵
      ctx.fillStyle = '#FDFDFB';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.fillStyle = 'rgba(38, 38, 38, 0.055)';
      for (let gx = 24; gx < CANVAS_W; gx += 32) {
        for (let gy = 24; gy < CANVAS_H; gy += 32) {
          ctx.fillRect(gx, gy, 1.5, 1.5);
        }
      }

      // 分关卡物理更新 + 渲染
      if (levelId === 'chalk101') renderChalk101(ctx, w, dt);
      else if (levelId === 'meadow') renderMeadow(ctx, w, dt);
      else if (levelId === 'factory') renderFactory(ctx, w, dt);
      else if (levelId === 'parade') renderParade(ctx, w, dt);
      else if (levelId === 'cliff') renderCliff(ctx, w, dt);
      else if (levelId === 'heist') renderHeist(ctx, w, dt);
      else if (levelId === 'ruler') renderRuler(ctx, w, dt);
      else if (levelId === 'playground') renderPlayground(ctx, w, dt);

      // 绘制所有手绘粉笔线条（正在画的 + 已画完的）
      for (const st of w.strokes) drawChalkStroke(ctx, st);
      if (w.activeStroke) drawChalkStroke(ctx, w.activeStroke);

      // 粒子系统
      updateAndDrawParticles(ctx, w.particles, dt);

      // 橡皮擦光标圆圈反馈
      if (toolRef.current === 'eraser' && w.pointer.x > 0) {
        ctx.save();
        ctx.strokeStyle = '#666666';
        ctx.fillStyle = 'rgba(255, 232, 99, 0.25)';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.arc(w.pointer.x, w.pointer.y, levelId === 'cliff' ? 38 : 26, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [levelId]);

  // ---------- Level 1: 第一道红线 ----------
  function renderChalk101(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    // 地面线
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(70, 290);
    ctx.lineTo(840, 290);
    ctx.stroke();

    // 若尚未画线，画极轻虚线引导动画
    if (w.strokes.length === 0 && !w.activeStroke) {
      ctx.save();
      ctx.strokeStyle = 'rgba(224, 70, 88, 0.35)';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.moveTo(456, 130);
      ctx.lineTo(456, 285);
      ctx.stroke();
      ctx.fillStyle = '#D63A49';
      ctx.font = '800 12.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('↕ 在这里拖鼠标画条红线', 456, 114);
      ctx.restore();
    }

    // 石子发射
    w.stoneCooldown -= dt;
    if (w.stoneCooldown <= 0) {
      w.stoneCooldown = 1.15;
      w.stones.push({ x: 225, y: 242, vx: 335, vy: -95, bounced: false, life: 3 });
      playSound('whoosh');
    }

    if (w.hitFlash > 0) w.hitFlash -= dt;

    for (let i = w.stones.length - 1; i >= 0; i -= 1) {
      const s = w.stones[i];
      const prev = { x: s.x, y: s.y };
      s.vy += 200 * dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.life -= dt;

      // 与玩家所有手绘红线做真实线段碰撞！
      if (!s.bounced) {
        const cur = { x: s.x, y: s.y };
        const all = w.activeStroke ? [...w.strokes, w.activeStroke] : w.strokes;
        if (strokesIntersectSegment(all, prev, cur, 'red')) {
          s.bounced = true;
          s.vx = -Math.abs(s.vx) * 0.55;
          s.vy = -120;
          w.blockedStones += 1;
          playSound('poly_pop', { step: w.blockedStones });
          spawnParticles(w.particles, s.x, s.y, '#E04658', 10);
          spawnParticles(w.particles, s.x, s.y - 16, '#2A8C82', 1, '挡住!');
          if (w.blockedStones === 2) {
            setHud({
              prompt: '漂亮！你亲手画的红线弹飞了石子！',
              punchline: '密尔的黄金准则看上去真简单——「只要不伤害别人，想干什么都行」。真的吗？',
              ctaLabel: '继续下一关 →',
              canAdvance: true,
            });
          }
        }
      }

      // 砸到右侧小蓝
      if (!s.bounced && Math.hypot(s.x - 715, s.y - 252) < 28) {
        w.hitFlash = 0.45;
        playSound('thump');
        spawnParticles(w.particles, 715, 245, '#E04658', 8);
        w.stones.splice(i, 1);
        continue;
      }

      if (s.y > 292 || s.life <= 0) {
        w.stones.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.fillStyle = s.bounced ? '#A0A8B0' : '#636B74';
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawCanvasPeep(ctx, 195, 290, 'gambler', w.blockedStones >= 2 ? 'sad' : 'smug', 'right', {
      scale: 1.25,
      hopPhase: w.t * 4,
      bubble: w.blockedStones >= 2 ? '切，扔不过去了！' : '练练投篮手感！',
    });

    drawCanvasPeep(
      ctx,
      715,
      290,
      'fragile',
      w.hitFlash > 0 ? 'angry' : w.blockedStones >= 2 ? 'happy' : 'sad',
      'left',
      {
        scale: 1.25,
        hopPhase: w.blockedStones >= 2 ? w.t * 6 : 0,
        bubble: w.hitFlash > 0 ? '哎哟！砸到头了！' : w.blockedStones >= 2 ? '太好了，安全了！' : '快画红线挡住他！',
        bubbleTone: w.hitFlash > 0 ? 'alert' : w.blockedStones >= 2 ? 'ok' : 'normal',
      },
    );
  }

  // ---------- Level 2: 一脚没事？ ----------
  function renderMeadow(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    const cx = 456;
    const cy = 205;
    const rx = 215;
    const ry = 105;

    // 公共大草坪（随踩踏次数由翠绿变泥棕！）
    const g = w.grassHealth;
    const rCol = Math.round(162 * g + 145 * (1 - g));
    const gCol = Math.round(224 * g + 114 * (1 - g));
    const bCol = Math.round(126 * g + 84 * (1 - g));

    ctx.save();
    ctx.fillStyle = `rgb(${rCol},${gCol},${bCol})`;
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 泥脚印
    ctx.fillStyle = 'rgba(92, 62, 38, 0.55)';
    for (const m of w.mudSpots) {
      ctx.beginPath();
      ctx.ellipse(m.x, m.y, m.r, m.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = g > 0.45 ? '#266114' : '#57361F';
    ctx.font = '900 13px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(
      g > 0.65 ? `镇中心草坪 · 完好度 ${Math.round(g * 100)}%` : `草坪踩烂了！完好度 ${Math.round(g * 100)}%`,
      cx,
      cy - ry - 12,
    );
    ctx.restore();

    let blockedCount = 0;
    for (const p of w.meadowCrowd) {
      const prev = { x: p.x, y: p.y };
      const nx = p.x + p.vx * dt;
      const ny = p.y + p.vy * dt;
      const next = { x: nx, y: ny };

      if (strokesIntersectSegment(w.strokes, prev, next, 'red')) {
        p.vx = -p.vx * 0.85;
        p.vy = -p.vy * 0.85;
        p.mood = 'sad';
        blockedCount += 1;
      } else {
        p.x = nx;
        p.y = ny;
      }

      if (p.x < 55 || p.x > CANVAS_W - 55) p.vx = -p.vx;
      if (p.y < 85 || p.y > CANVAS_H - 35) p.vy = -p.vy;
      p.hop += dt * 7;

      // 是否踩在草坪里
      const norm = ((p.x - cx) / rx) ** 2 + ((p.y - cy) / ry) ** 2;
      if (w.meadowPhase === 'rush' && norm < 0.92 && Math.random() < dt * 3.8) {
        if (w.mudSpots.length < 75) {
          w.mudSpots.push({ x: p.x, y: p.y, r: 9 + Math.random() * 6 });
        }
        w.grassHealth = Math.max(0.05, w.grassHealth - 0.016);
      }

      drawCanvasPeep(ctx, p.x, p.y, p.kind, p.mood, p.vx >= 0 ? 'right' : 'left', {
        scale: w.meadowPhase === 'idle' ? 1.15 : 0.9,
        hopPhase: p.hop,
        bubble: p.bubble,
      });
    }

    if (w.meadowPhase === 'rush') {
      w.meadowRushElapsed += dt;
      if (w.grassHealth <= 0.22 && !w.meadowTriedMud) {
        w.meadowTriedMud = true;
        playSound('hollow_clunk');
        setHud({
          prompt: '天哪！16 个人一起走，草坪两秒就变泥地了！',
          punchline: '一个人踩毫发无伤，一群人一起做就酿成灾难（就像排污、挤兑、退保）——个体无害不等于集体无害！',
          ctaLabel: '原来如此，下一关 →',
          canAdvance: true,
        });
      } else if (w.meadowRushElapsed > 1.8 && blockedCount >= 1 && w.grassHealth > 0.78 && !w.meadowTriedFence) {
        w.meadowTriedFence = true;
        playSound('squeak');
        setHud({
          prompt: '草坪保住了！可大伙全被红线挡在外面干瞪眼……',
          punchline: '不画线草坪踩烂，全围死又没人能用——公地里的自由边界，从来不是非黑即白。',
          ctaLabel: '进入下一关 →',
          canAdvance: true,
        });
      }
    }
  }

  // ---------- Level 3: 毒雾车间 ----------
  function renderFactory(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    const wx = 456;
    const wy = 195;

    // 三条路线（虚线底图，供玩家手绘红线截断！）
    const routes = [
      { id: 'worker' as const, a: { x: 185, y: 280 }, b: { x: 400, y: 210 }, label: '女工上班路' },
      { id: 'boss' as const, a: { x: 510, y: 175 }, b: { x: 730, y: 125 }, label: '老板利润线（改工艺）' },
      { id: 'town' as const, a: { x: 515, y: 225 }, b: { x: 725, y: 295 }, label: '全镇供货与就业线' },
    ];

    // 实时检测玩家红线截断了哪一条
    let cut: typeof w.factoryCut = 'none';
    for (const r of routes) {
      if (strokesIntersectSegment(w.strokes, r.a, r.b, 'red')) {
        cut = r.id;
        break;
      }
    }
    if (cut !== w.factoryCut) {
      w.factoryCut = cut;
      if (cut !== 'none') {
        playSound('scissor_snip');
        w.factoryTried.add(cut);
        if (cut === 'boss') {
          spawnParticles(w.particles, 755, 115, '#D9820B', 1, '-$$$ 改造费!');
          playSound('coin_get');
        }
        const triedCount = w.factoryTried.size;
        const msgMap = {
          worker: '你把育龄女工拦在门外——车间继续赚钱，但她的工作与收入自由被一刀剪断！',
          town: '你关停了整个车间——毒气消失了，可全镇人没了工作和日用品！',
          boss: '你强制老板砸钱改造无毒设备——女工保住了健康和岗位，老板气炸控诉你侵犯财产自由！',
        };
        setHud({
          prompt: msgMap[cut],
          punchline:
            triedCount >= 2
              ? '就算伤害千真万确，红线画在哪一头，决定的是“牺牲谁的自由来保护谁”。'
              : `再点「擦掉重画」，试试切断另一条路线！（已试 ${triedCount}/2 种切法）`,
          ctaLabel: '看懂了，去广场巡查 →',
          canAdvance: triedCount >= 2,
        });
      }
    }

    // 画 3 条路径
    for (const r of routes) {
      const isCut = w.factoryCut === r.id;
      ctx.save();
      ctx.strokeStyle = isCut ? '#D63A49' : '#B7C2BE';
      ctx.lineWidth = isCut ? 4 : 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(r.a.x, r.a.y);
      ctx.lineTo(r.b.x, r.b.y);
      ctx.stroke();
      ctx.fillStyle = isCut ? '#D63A49' : '#666';
      ctx.font = '800 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isCut ? `✂️ 已切断：${r.label}` : r.label, (r.a.x + r.b.x) / 2, (r.a.y + r.b.y) / 2 - 12);
      ctx.restore();
    }

    // 中央车间与毒雾
    const toxicActive = w.factoryCut === 'none';
    ctx.save();
    if (toxicActive) {
      const pulse = 58 + Math.sin(w.t * 4) * 7;
      ctx.fillStyle = 'rgba(205, 185, 36, 0.28)';
      ctx.beginPath();
      ctx.arc(wx, wy, pulse, 0, Math.PI * 2);
      ctx.fill();
    } else if (w.factoryCut === 'boss') {
      ctx.fillStyle = 'rgba(42, 140, 130, 0.16)';
      ctx.beginPath();
      ctx.arc(wx, wy, 56, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = w.factoryCut === 'town' ? '#E5E7EB' : '#FFFDF2';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(wx - 52, wy - 36, 104, 72, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = '900 13px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(w.factoryCut === 'town' ? '车间已关停' : w.factoryCut === 'boss' ? '无毒新车间' : '☠️ 毒雾车间', wx, wy + 2);
    ctx.font = '700 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.fillStyle = toxicActive ? '#C92A3B' : '#2A8C82';
    ctx.fillText(toxicActive ? '正伤害育龄女工胎儿' : '原伤害已止住', wx, wy + 21);
    ctx.restore();

    // 三方角色实时表演
    drawCanvasPeep(
      ctx,
      155,
      295,
      'fragile',
      w.factoryCut === 'boss' ? 'happy' : w.factoryCut === 'worker' ? 'angry' : 'sad',
      'right',
      {
        scale: 1.15,
        hopPhase: w.factoryCut === 'boss' ? w.t * 5 : 0,
        protestText: w.factoryCut === 'worker' ? '凭什么禁我上班!' : undefined,
        bubble:
          w.factoryCut === 'none'
            ? '车间毒气好呛！'
            : w.factoryCut === 'boss'
              ? '安全又有工作啦！'
              : w.factoryCut === 'town'
                ? '没毒了，也没工作了…'
                : undefined,
        bubbleTone: w.factoryCut === 'boss' ? 'ok' : 'normal',
      },
    );

    drawCanvasPeep(
      ctx,
      755,
      135,
      'optimizer',
      w.factoryCut === 'boss' || w.factoryCut === 'town' ? 'angry' : 'smug',
      'left',
      {
        scale: 1.15,
        protestText: w.factoryCut === 'boss' ? '逼我掏钱=抢劫!' : w.factoryCut === 'town' ? '厂子倒闭了!' : undefined,
        bubble: w.factoryCut === 'worker' ? '零成本搞定，爽！' : undefined,
      },
    );

    drawCanvasPeep(
      ctx,
      720,
      305,
      'workhorse',
      w.factoryCut === 'town' ? 'sad' : 'neutral',
      'left',
      {
        scale: 1.1,
        bubble: w.factoryCut === 'town' ? '全镇失业断供啦！' : undefined,
        bubbleTone: 'alert',
      },
    );
    drawCanvasPeep(ctx, 792, 312, 'plain', w.factoryCut === 'town' ? 'sad' : 'neutral', 'left', {
      scale: 1.0,
      hopPhase: w.t * (dt > 0 ? 1.5 : 0),
    });
  }

  // ---------- Level 4: 广场巡查（投诉狂潮 + 爬梯反转 + 魔术帽！） ----------
  function renderParade(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    const cur = PARADE_CASES[w.paradeIdx];

    // 地面
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(45, 295);
    ctx.lineTo(685, 295);
    ctx.stroke();

    // 标题横幅
    ctx.fillStyle = '#262626';
    ctx.font = '900 17px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`案件 ${w.paradeIdx + 1}/${PARADE_CASES.length} · ${cur.title}`, 365, 42);

    // 动画推进
    if (w.paradeTwist === 'labcoat' && w.paradeLabX > 220) {
      w.paradeLabX = Math.max(220, w.paradeLabX - 580 * dt);
    }
    if ((w.paradeTwist === 'tophat' || w.paradeTwist === 'tophat_done') && w.paradeHatY < 0) {
      w.paradeHatY = Math.min(0, w.paradeHatY + 340 * dt);
    }

    // 左侧投诉者
    const isLab = w.paradeTwist === 'labcoat';
    const lx = isLab ? w.paradeLabX : 210;
    drawCanvasPeep(
      ctx,
      lx,
      295,
      cur.leftKind,
      w.paradeTwist === 'banned_smug' ? 'smug' : isLab ? 'smug' : 'angry',
      'right',
      {
        scale: 1.22,
        labCoat: isLab,
        hopPhase: isLab && w.paradeLabX > 222 ? w.t * 14 : 0,
        bubble: isLab
          ? '专家报告：奇装异服诱发抑郁与高血压！'
          : w.paradeTwist === 'banned_smug'
            ? '太好用了！下一个关蓝帽子！'
            : cur.leftSay,
        bubbleTone: isLab || w.paradeTwist === 'banned_smug' ? 'alert' : 'normal',
      },
    );

    // 右侧被投诉者 / 钱袋
    if (cur.prop === 'money') {
      const mx = 535;
      const my = 245;
      ctx.save();
      ctx.fillStyle = w.paradeTwist === 'tophat' || w.paradeTwist === 'tophat_done' ? '#F3EEFF' : '#FFF4D1';
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(mx - 44, my - 46, 88, 92, 16);
      ctx.fill();
      ctx.stroke();

      if (w.paradeTwist === 'tophat' || (w.paradeTwist === 'tophat_done' && w.paradeRuling === 'keep')) {
        // 拟制人脸 + 魔术帽！
        ctx.fillStyle = '#262626';
        ctx.beginPath();
        ctx.arc(mx - 14, my - 8, 4.5, 0, Math.PI * 2);
        ctx.arc(mx + 14, my - 8, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(mx, my + 8, 12, 0.1 * Math.PI, 0.9 * Math.PI);
        ctx.stroke();
        ctx.fillStyle = '#6C5CE7';
        ctx.font = '900 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('法律拟制人', mx, my + 34);

        // 紫色大魔术帽
        ctx.save();
        ctx.translate(mx, my - 48 + w.paradeHatY);
        ctx.fillStyle = '#2B2440';
        ctx.strokeStyle = '#262626';
        ctx.lineWidth = 2.6;
        ctx.fillRect(-32, -46, 64, 38);
        ctx.strokeRect(-32, -46, 64, 38);
        ctx.fillStyle = '#FFE863';
        ctx.fillRect(-32, -16, 64, 8);
        ctx.fillStyle = '#2B2440';
        ctx.beginPath();
        ctx.roundRect(-48, -8, 96, 10, 5);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
        ctx.fillText('言论自由', 0, -25);
        ctx.restore();

        drawSpeechBubble(ctx, mx, my - 102, '砸钱打广告也是说话！别拦我！', 'magic');
      } else {
        ctx.fillStyle = '#D9820B';
        ctx.font = '900 28px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('$$$', mx, my + 4);
        ctx.fillStyle = '#555';
        ctx.font = '800 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
        ctx.fillText('巨额竞选金库', mx, my + 30);
        if (w.paradeTwist === 'tophat_done' && w.paradeRuling === 'remove') {
          drawSpeechBubble(ctx, mx, my - 56, '帽子被摘掉了…', 'alert');
        }
      }
      ctx.restore();
    } else {
      // 假红色健康危害光环（爬梯后出现）
      if (isLab) {
        ctx.save();
        ctx.strokeStyle = 'rgba(214, 58, 73, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 5]);
        ctx.beginPath();
        ctx.arc(535, 248, 48 + Math.sin(w.t * 7) * 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      drawCanvasPeep(
        ctx,
        535,
        295,
        cur.rightKind,
        w.paradeTwist === 'banned_smug' || isLab ? 'sad' : 'smug',
        'left',
        {
          scale: 1.22,
          rainbowCloak: cur.prop === 'cloak',
          caged: w.paradeTwist === 'banned_smug',
          bubble: isLab ? '我啥也没变，咋就伤身了?!' : cur.rightSay,
        },
      );
    }

    // 底部简洁反应字幕（收尾出现金句栏时让位，绝不重叠）
    if (w.paradeVerdictMsg && w.paradeTwist !== 'tophat_done') {
      ctx.fillStyle = '#B82130';
      ctx.font = '900 13.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(w.paradeVerdictMsg, 365, 344);
    }

    // 右侧极简「伤害温度计」（6 格，无提前剧透词！）
    const tx = 735;
    const ty = 44;
    const labels = ['身体伤害', '累积伤害', '经济打击', '环境宁静', '心理刺痛', '看不顺眼'];
    const colors = ['#D63A49', '#E06D22', '#C98A08', '#3B8F6E', '#4089DD', '#7A68F0'];
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(tx - 16, ty - 14, 174, 305, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#262626';
    ctx.font = '900 12px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('红线说服力阶梯 ↑', tx + 71, ty + 6);

    const activeRow = isLab ? 0 : cur.rung;
    labels.forEach((lbl, idx) => {
      const ry = ty + 24 + idx * 42;
      const lit = idx === activeRow;
      ctx.fillStyle = lit ? '#FFF0F2' : '#F6F8F7';
      ctx.strokeStyle = lit ? colors[idx] : '#DCE2DF';
      ctx.lineWidth = lit ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.roundRect(tx - 4, ry, 150, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = colors[idx];
      ctx.beginPath();
      ctx.arc(tx + 12, ry + 17, 5.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = lit ? '#262626' : '#555';
      ctx.font = `${lit ? '900' : '700'} 12px "PingFang SC", "Microsoft YaHei UI", sans-serif`;
      ctx.textAlign = 'left';
      ctx.fillText(lit && isLab ? `${lbl} 🔥 包装升级` : lbl, tx + 24, ry + 21);
    });
    ctx.restore();
  }

  // ---------- Level 5: 抹掉所有线 → 断崖 → 蓝粉笔建桥征税！ ----------
  function renderCliff(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    // 地形：平地(0..390) → 山谷(390..540) → 陡台阶(540..660) → 平台+学堂(660..900)
    ctx.save();
    ctx.fillStyle = '#F2F7F4';
    ctx.beginPath();
    ctx.moveTo(0, 290);
    ctx.lineTo(395, 290);
    ctx.lineTo(425, 360);
    ctx.lineTo(525, 360);
    ctx.lineTo(555, 290);
    ctx.lineTo(665, 224);
    ctx.lineTo(912, 224);
    ctx.lineTo(912, 386);
    ctx.lineTo(0, 386);
    ctx.closePath();
    ctx.fill();

    // 水谷
    ctx.fillStyle = '#D8ECFC';
    ctx.beginPath();
    ctx.moveTo(405, 312);
    ctx.lineTo(425, 360);
    ctx.lineTo(525, 360);
    ctx.lineTo(545, 312);
    ctx.closePath();
    ctx.fill();

    // 地面线条
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(15, 290);
    ctx.lineTo(395, 290);
    ctx.lineTo(425, 360);
    ctx.lineTo(525, 360);
    ctx.lineTo(555, 290);
    if (!w.cliffHasRamp) {
      ctx.lineTo(585, 290);
      ctx.lineTo(585, 268);
      ctx.lineTo(612, 268);
      ctx.lineTo(612, 246);
      ctx.lineTo(638, 246);
      ctx.lineTo(638, 224);
    } else {
      ctx.lineTo(655, 224);
    }
    ctx.lineTo(895, 224);
    ctx.stroke();

    // 蓝色公共木桥（玩家蓝粉笔跨画后自动成形）
    if (w.cliffHasBridge) {
      ctx.strokeStyle = '#2A8C82';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(390, 290);
      ctx.quadraticCurveTo(475, 255, 560, 290);
      ctx.stroke();
      ctx.strokeStyle = '#FFE863';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([8, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (w.cliffPhase === 'blue') {
      ctx.strokeStyle = 'rgba(42, 140, 130, 0.4)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.moveTo(395, 286);
      ctx.quadraticCurveTo(475, 254, 555, 286);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#2A8C82';
      ctx.font = '800 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('蓝色画一座桥 →', 475, 245);
    }

    // 蓝色无障碍坡道
    if (w.cliffHasRamp) {
      ctx.fillStyle = 'rgba(42, 140, 130, 0.22)';
      ctx.beginPath();
      ctx.moveTo(555, 290);
      ctx.lineTo(655, 224);
      ctx.lineTo(655, 290);
      ctx.closePath();
      ctx.fill();
    } else if (w.cliffPhase === 'blue') {
      ctx.fillStyle = '#2A8C82';
      ctx.font = '800 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('蓝粉笔铺平坡道 ↗', 608, 222);
    }

    // 路口红绿灯
    if (w.cliffSignalAlive || w.cliffHasSignal) {
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.moveTo(315, 290);
      ctx.lineTo(315, 205);
      ctx.stroke();
      ctx.fillStyle = '#262626';
      ctx.beginPath();
      ctx.roundRect(302, 178, 26, 42, 6);
      ctx.fill();
      ctx.fillStyle = w.cliffHasSignal ? '#555' : '#E04658';
      ctx.beginPath();
      ctx.arc(315, 191, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = w.cliffHasSignal ? '#76C247' : '#555';
      ctx.beginPath();
      ctx.arc(315, 208, 5.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (w.cliffPhase === 'blue') {
      ctx.fillStyle = '#2A8C82';
      ctx.font = '800 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('点这里立回红灯 ↓', 315, 205);
    }

    // 初始红线围栏（用黑板擦抹掉！）
    for (const f of w.cliffFences) {
      if (!f.alive) continue;
      ctx.strokeStyle = '#E04658';
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(f.x1, f.y1);
      ctx.lineTo(f.x2, f.y2);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // 右侧理想学堂大门
    ctx.fillStyle = '#FFE863';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(768, 152);
    ctx.lineTo(824, 112);
    ctx.lineTo(880, 152);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(778, 152, 92, 72);
    ctx.strokeRect(778, 152, 92, 72);
    ctx.fillStyle = w.cliffHasBridge && w.cliffHasRamp ? '#A9DF85' : '#EBF4FF';
    ctx.beginPath();
    ctx.roundRect(806, 178, 36, 46, [18, 18, 0, 0]);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = '900 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('理想学堂', 824, 144);
    ctx.restore();

    // 奔跑物理更新
    const r = w.cliffRunners;
    if (w.cliffPhase === 'ran' || w.cliffPhase === 'blue') {
      r.optX += (782 - r.optX) * Math.min(1, dt * 3.5);
      r.workX += (835 - r.workX) * Math.min(1, dt * 3.2);
      const gTarget = w.cliffHasSignal ? 732 : 302;
      r.gambX += (gTarget - r.gambX) * Math.min(1, dt * 3.8);
      r.crashed = !w.cliffHasSignal && Math.abs(r.gambX - 302) < 18;

      const fTargetX = w.cliffHasBridge && w.cliffHasRamp ? 684 : w.cliffHasBridge ? 550 : 374;
      r.fragX += (fTargetX - r.fragX) * Math.min(1, dt * 3.5);
      r.fragY = r.fragX > 655 ? 224 : r.fragX > 555 ? 290 - ((r.fragX - 555) / 100) * 66 : 290;
      r.fragHop = w.cliffHasBridge && w.cliffHasRamp ? 0 : w.t * 4;
    }

    const optY = r.optX > 640 ? 224 : 290;
    const workY = r.workX > 640 ? 224 : 290;
    const gambY = r.gambX > 640 ? 224 : 290;

    // 先画普通同伴，最后画大掌柜确保“收税修桥=抢我自由!”抗议牌永远完整在最上层
    drawCanvasPeep(ctx, r.workX, workY, 'workhorse', 'happy', 'right', { scale: 1.05 });
    drawCanvasPeep(ctx, r.gambX, gambY, 'gambler', r.crashed ? 'angry' : 'happy', 'right', {
      scale: 1.05,
      bubble: r.crashed ? '没红灯撞成一团啦！' : undefined,
      bubbleTone: 'alert',
    });
    drawCanvasPeep(
      ctx,
      r.fragX,
      r.fragY,
      'fragile',
      w.cliffHasBridge && w.cliffHasRamp ? 'happy' : w.cliffPhase === 'blue' ? 'sad' : 'neutral',
      'right',
      {
        scale: 1.05,
        wheelchair: true,
        bubble:
          w.cliffHasBridge && w.cliffHasRamp
            ? '我也进学堂啦！'
            : w.cliffPhase === 'blue'
              ? w.cliffHasBridge
                ? '过桥了，可轮椅上不去台阶…'
                : '没人拦我，可没桥过不去！'
              : undefined,
        bubbleTone: w.cliffHasBridge && w.cliffHasRamp ? 'ok' : 'normal',
      },
    );
    drawCanvasPeep(ctx, r.optX, optY, 'optimizer', w.cliffTaxed ? 'angry' : 'happy', 'right', {
      scale: 1.05,
      protestText: w.cliffTaxed ? '收税修桥=抢我自由!' : undefined,
    });
  }

  // ---------- Level 6: 印章大劫案（真助推 + 强权抢印章 + 发盾牌破笼！） ----------
  function renderHeist(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    if (w.heistStage === 'nudge') {
      // 上分叉：养老存钱罐；下分叉：卖身契大坑
      ctx.save();
      ctx.strokeStyle = '#262626';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(80, 235);
      ctx.lineTo(360, 235);
      ctx.stroke();

      // 绿色默认助推弧线（去存钱罐）
      ctx.strokeStyle = nudgeCheckedRef.current ? '#2A8C82' : '#CCCCCC';
      ctx.lineWidth = nudgeCheckedRef.current ? 5 : 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(360, 235);
      ctx.quadraticCurveTo(500, 140, 680, 145);
      ctx.stroke();

      // 红色下路（卖身契大坑）
      ctx.strokeStyle = !nudgeCheckedRef.current ? '#D63A49' : '#CCCCCC';
      ctx.lineWidth = !nudgeCheckedRef.current ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(360, 235);
      ctx.quadraticCurveTo(510, 295, 680, 295);
      ctx.stroke();
      ctx.setLineDash([]);

      // 存钱罐目标
      ctx.fillStyle = '#E8F7F4';
      ctx.strokeStyle = '#2A8C82';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(680, 108, 165, 68, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#19645C';
      ctx.font = '900 13.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🐷 免税养老储蓄', 762, 138);
      ctx.font = '700 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.fillText('保住未来选择权', 762, 158);

      // 卖身契大坑
      ctx.fillStyle = '#FFF0F2';
      ctx.strokeStyle = '#D63A49';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.roundRect(680, 258, 165, 68, 12);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#B82130';
      ctx.font = '900 13.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.fillText('⛓️ 永久卖身契大坑', 762, 288);
      ctx.font = '700 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.fillText('换眼前快钱，卖光明天', 762, 308);
      ctx.restore();

      if (w.heistSlothRunning) {
        w.heistSlothX += 245 * dt;
        const p = Math.max(0, Math.min(1, (w.heistSlothX - 360) / 310));
        w.heistSlothY = nudgeCheckedRef.current ? 235 - p * 85 : 235 + p * 62;
        if (w.heistSlothX >= 665) {
          w.heistSlothRunning = false;
          if (nudgeCheckedRef.current) {
            w.heistSlothSaved = true;
            playSound('poly_pop', { step: 4 });
            spawnParticles(w.particles, 665, 145, '#2A8C82', 12);
          } else {
            w.heistSlothChained = true;
            playSound('thump');
            spawnParticles(w.particles, 665, 295, '#D63A49', 12);
          }
        }
      }

      drawCanvasPeep(
        ctx,
        w.heistSlothX,
        w.heistSlothY,
        'sloth',
        w.heistSlothChained ? 'sad' : w.heistSlothSaved ? 'happy' : 'neutral',
        'right',
        {
          scale: 1.15,
          hopPhase: w.heistSlothRunning ? w.t * 10 : 0,
          chained: w.heistSlothChained,
          bubble: w.heistSlothSaved
            ? '默认勾好了真省心，还能随时退！'
            : w.heistSlothChained
              ? '完了，一次签字把未来全卖了…'
              : '路标指哪我就顺着走~',
          bubbleTone: w.heistSlothSaved ? 'ok' : w.heistSlothChained ? 'alert' : 'normal',
        },
      );
      return;
    }

    // Stage B/C/D：悬崖幼童 + 强权抢印章 + 玩家发盾牌反击！
    ctx.save();
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(145, 295);
    ctx.lineTo(860, 295);
    ctx.stroke();
    // 左侧小悬崖
    ctx.beginPath();
    ctx.moveTo(145, 295);
    ctx.lineTo(132, 375);
    ctx.stroke();
    ctx.fillStyle = '#D63A49';
    ctx.font = '800 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚠️ 悬崖边', 90, 315);
    ctx.restore();

    // 左侧小朋友
    drawCanvasPeep(ctx, 190, 295, 'plain', w.heistKidCaged ? 'happy' : 'neutral', 'left', {
      scale: 0.78,
      caged: w.heistKidCaged,
      bubble: w.heistKidCaged ? '被护栏保护住啦！' : '我想去崖边玩~',
      bubbleTone: w.heistKidCaged ? 'ok' : 'normal',
    });

    if (w.heistStage === 'stamp' && !w.heistKidCaged) {
      ctx.save();
      ctx.strokeStyle = '#D63A49';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.arc(190, 265, 42 + Math.sin(w.t * 6) * 4, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#D63A49';
      ctx.font = '900 12px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('👆 点这里盖下护栏印章', 190, 192);
      ctx.restore();
    }

    // 强权小人抢印章狂奔动画！
    if (w.heistStage === 'thief') {
      const targets = [615, 470, 320];
      const idx = w.heistThiefTarget;
      if (idx < targets.length) {
        const tx = targets[idx] + 45;
        w.heistThiefX += (tx - w.heistThiefX) * Math.min(1, dt * 6.5);
        if (Math.abs(w.heistThiefX - tx) < 16) {
          const vicIdx = idx === 0 ? 2 : idx === 1 ? 0 : 1;
          w.heistVictims[vicIdx].caged = true;
          if (vicIdx === 1) w.heistVictims[vicIdx].tethered = true;
          playSound('stamp');
          spawnParticles(w.particles, w.heistVictims[vicIdx].x, 240, '#D63A49', 14);
          w.heistThiefTarget += 1;
        }
      } else {
        w.heistStage = 'rescue';
        setHeistStage('rescue');
        setTool('shield');
        setHud({
          prompt: '大掌柜抢走印章把所有人都关起来了！快点每个被关小人，发给他们「🛡️ 申诉盾牌」破笼！',
          punchline: null,
          ctaLabel: '下一关 →',
          canAdvance: false,
        });
      }
    }

    // 绘制 3 位市民与福利红绳
    for (const v of w.heistVictims) {
      if (v.tethered && !v.shield) {
        ctx.save();
        ctx.strokeStyle = '#D63A49';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(v.x + 15, v.y - 25);
        ctx.quadraticCurveTo((v.x + w.heistThiefX) / 2, v.y - 60, w.heistThiefX - 15, 265);
        ctx.stroke();
        ctx.restore();
      } else if (v.tethered && v.shield) {
        ctx.save();
        ctx.strokeStyle = '#2A8C82';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(v.x + 15, v.y - 25);
        ctx.lineTo(w.heistThiefX - 15, 265);
        ctx.stroke();
        ctx.restore();
      }

      drawCanvasPeep(ctx, v.x, v.y, v.kind, v.shield ? 'happy' : v.caged ? 'angry' : 'neutral', 'right', {
        scale: 1.08,
        caged: v.caged && !v.shield,
        nonageStamp: v.caged && !v.shield,
        shield: v.shield,
        bubble: v.shield
          ? '我有权说不！'
          : v.tethered
            ? '领补助也得听他查账?!'
            : undefined,
        bubbleTone: v.shield ? 'ok' : v.tethered ? 'alert' : 'normal',
      });

      if (w.heistStage === 'rescue' && v.caged && !v.shield) {
        ctx.save();
        ctx.fillStyle = '#2A8C82';
        ctx.font = '900 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🛡️ 点我发盾牌', v.x, v.y + 18);
        ctx.restore();
      }
    }

    // 抢印章的大掌柜（留足右边距防止气泡贴边裁切）
    if (w.heistStage === 'thief' || w.heistStage === 'rescue' || w.heistStage === 'done') {
      const targetBossX = w.heistStage === 'done' ? 788 : w.heistStage === 'rescue' ? 772 : w.heistThiefX;
      if (w.heistStage !== 'thief') {
        w.heistThiefX += (targetBossX - w.heistThiefX) * Math.min(1, dt * 4);
      }
      drawCanvasPeep(
        ctx,
        w.heistThiefX,
        295,
        'optimizer',
        w.heistStage === 'done' ? 'sad' : 'smug',
        'left',
        {
          scale: 1.15,
          hopPhase: w.heistStage === 'thief' ? w.t * 14 : 0,
          bubble:
            w.heistStage === 'done'
              ? '都有申诉权，管不住了…'
              : '全不够成熟，归我代管！',
          bubbleTone: w.heistStage === 'done' ? 'normal' : 'alert',
        },
      );
    }
  }

  // ---------- Level 7: 同一把密尔尺（物理拔河拖动！） ----------
  function renderRuler(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, _dt: number) {
    const side = w.rulerX < 350 ? 'left' : w.rulerX > 562 ? 'right' : 'center';

    // 左右阵营背景光圈
    ctx.save();
    ctx.fillStyle = side === 'left' ? 'rgba(214, 58, 73, 0.1)' : 'rgba(38, 38, 38, 0.03)';
    ctx.strokeStyle = side === 'left' ? '#D63A49' : '#D5DCD9';
    ctx.lineWidth = side === 'left' ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.roundRect(36, 98, 285, 245, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = side === 'right' ? 'rgba(42, 140, 130, 0.11)' : 'rgba(38, 38, 38, 0.03)';
    ctx.strokeStyle = side === 'right' ? '#2A8C82' : '#D5DCD9';
    ctx.lineWidth = side === 'right' ? 2.6 : 1.6;
    ctx.beginPath();
    ctx.roundRect(591, 98, 285, 245, 16);
    ctx.fill();
    ctx.stroke();

    // 滑槽
    ctx.strokeStyle = '#C9D0CD';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(155, 58);
    ctx.lineTo(757, 58);
    ctx.stroke();
    ctx.setLineDash([]);

    // 可拖动的金色密尔尺
    ctx.fillStyle = '#FFE863';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(w.rulerX - 118, 38, 236, 38, 19);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = '900 13.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('⟷ 密尔尺：只要不伤害他人', w.rulerX, 57);
    ctx.restore();

    // 左派（支持着装禁令）
    drawCanvasPeep(ctx, 178, 280, 'workhorse', side === 'left' ? 'angry' : 'neutral', 'right', {
      scale: side === 'left' ? 1.32 : 1.05,
      bubble: side === 'left' ? '禁掉它！保护她免受群体压迫！' : '把尺子拖给我！',
      bubbleTone: side === 'left' ? 'alert' : 'normal',
    });

    // 中央佩戴手绘织纹披肩的居民
    drawCanvasPeep(ctx, 456, 288, 'plain', side === 'right' ? 'happy' : side === 'left' ? 'sad' : 'neutral', 'front', {
      scale: 1.35,
      shawl: true,
      bubble: side === 'center' ? '左右都在替我“保卫自由”' : side === 'left' ? '判决：禁止佩戴' : '判决：允许佩戴',
      bubbleTone: side === 'left' ? 'alert' : side === 'right' ? 'ok' : 'normal',
    });

    // 右派（反对禁令）
    drawCanvasPeep(ctx, 734, 280, 'fragile', side === 'right' ? 'happy' : 'neutral', 'left', {
      scale: side === 'right' ? 1.32 : 1.05,
      bubble: side === 'right' ? '允许她！没伤人，单禁才是歧视！' : '把尺子拖给我！',
      bubbleTone: side === 'right' ? 'ok' : 'normal',
    });
  }

  // ---------- Level 8: 自由游乐场（真·物理沙盒玩具！） ----------
  function renderPlayground(ctx: CanvasRenderingContext2D, w: typeof worldRef.current, dt: number) {
    // 城镇背景：中央草坪 + 右侧山谷/台阶/学堂
    ctx.save();
    ctx.fillStyle = '#EBF7E3';
    ctx.strokeStyle = '#9BC983';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(275, 215, 115, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // 右侧沟壑与学堂大门
    ctx.fillStyle = '#D8ECFC';
    ctx.fillRect(585, 85, 75, 260);
    ctx.strokeStyle = '#56A0F2';
    ctx.lineWidth = 2;
    ctx.strokeRect(585, 85, 75, 260);

    if (w.playHasBridge) {
      ctx.fillStyle = '#D8F3EE';
      ctx.strokeStyle = '#2A8C82';
      ctx.lineWidth = 3;
      ctx.fillRect(578, 175, 90, 68);
      ctx.strokeRect(578, 175, 90, 68);
      ctx.fillStyle = '#1D6B63';
      ctx.font = '800 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('公共蓝桥 ✓', 622, 165);
    } else {
      ctx.fillStyle = '#3B7FD1';
      ctx.font = '800 11px "PingFang SC", "Microsoft YaHei UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('蓝粉笔画桥→', 622, 213);
    }

    // 理想学堂大门
    ctx.fillStyle = '#FFE863';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(758, 165);
    ctx.lineTo(815, 128);
    ctx.lineTo(872, 165);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(768, 165, 94, 72);
    ctx.strokeRect(768, 165, 94, 72);
    ctx.fillStyle = '#262626';
    ctx.font = '900 11.5px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.fillText('理想学堂', 815, 157);
    ctx.restore();

    // 助推路标
    for (const s of w.playNudges) {
      ctx.save();
      ctx.fillStyle = '#E8F7F4';
      ctx.strokeStyle = '#2A8C82';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 16, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1D6B63';
      ctx.font = '900 14px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('➜', s.x, s.y + 1);
      ctx.restore();
    }

    let trappedCount = 0;
    let reached = 0;

    for (const p of w.playPeeps) {
      const prev = { x: p.x, y: p.y };

      // 受到附近助推路标轻柔牵引（不强迫，给轻微转向力）
      for (const s of w.playNudges) {
        if (Math.hypot(p.x - s.x, p.y - s.y) < 95) {
          p.vx += s.dx * 120 * dt;
          p.vy += s.dy * 120 * dt;
        }
      }
      const speed = Math.hypot(p.vx, p.vy);
      if (speed > 85) {
        p.vx = (p.vx / speed) * 85;
        p.vy = (p.vy / speed) * 85;
      }

      const nx = p.x + p.vx * dt;
      const ny = p.y + p.vy * dt;

      // 弱势轮椅小人没蓝桥过不去沟壑
      const blockedByCanyon = p.wheelchair && !w.playHasBridge && nx > 576 && prev.x <= 576;
      const hitRedWall = !p.shield && strokesIntersectSegment(w.strokes, prev, { x: nx, y: ny }, 'red');

      if (hitRedWall || blockedByCanyon) {
        p.vx = -p.vx;
        p.vy = -p.vy;
        p.mood = blockedByCanyon ? 'sad' : 'angry';
        trappedCount += 1;
        if (Math.random() < 0.08) {
          p.bubble = blockedByCanyon ? '没桥过不去！' : '被红线关住了！';
          p.bubbleTimer = 1.6;
        }
      } else {
        p.x = nx;
        p.y = ny;
      }

      if (p.x < 42 || p.x > CANVAS_W - 42) p.vx = -p.vx;
      if (p.y < 88 || p.y > CANVAS_H - 30) p.vy = -p.vy;
      p.hop += dt * 6;

      if (p.x > 665) {
        reached += 1;
        p.mood = p.kind === 'optimizer' && w.playHasBridge ? 'angry' : 'happy';
      } else if (p.shield) {
        p.mood = 'happy';
      }
      if (p.bubbleTimer && p.bubbleTimer > 0) {
        p.bubbleTimer -= dt;
        if (p.bubbleTimer <= 0) p.bubble = undefined;
      }

      drawCanvasPeep(ctx, p.x, p.y, p.kind, p.mood, p.vx >= 0 ? 'right' : 'left', {
        scale: 0.88,
        hopPhase: p.hop,
        shield: p.shield,
        wheelchair: p.wheelchair,
        protestText: p.kind === 'optimizer' && w.playHasBridge ? '税太重!' : undefined,
        bubble: p.bubble,
        bubbleTone: p.shield ? 'ok' : p.mood === 'angry' ? 'alert' : 'normal',
      });
    }

    // 左上角两枚极简实时气泡（无仪表盘！）
    const redCount = w.strokes.filter((s) => s.kind === 'red').length;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.strokeStyle = '#262626';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(14, 12, 310, 32, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#262626';
    ctx.font = '800 12px "PingFang SC", "Microsoft YaHei UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(
      `红线 ${redCount} 道 · 受阻 ${trappedCount} · 跨过学堂 ${reached}/${w.playPeeps.length}`,
      28,
      32,
    );
    ctx.restore();
  }

  // ================= 统一鼠标 / 触控交互（真画线 / 真擦除 / 真点盾 / 真拖尺） =================
  function getCanvasPoint(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getCanvasPoint(e);
    const w = worldRef.current;
    w.pointer = pt;

    // Level 7：拖动密尔尺（也支持直接点左右阵营！）
    if (levelId === 'ruler') {
      if (pt.y < 105 || Math.abs(pt.x - w.rulerX) < 120) {
        w.rulerDragging = true;
      } else if (pt.x < 350) {
        moveRulerTo(185);
      } else if (pt.x > 562) {
        moveRulerTo(725);
      }
      return;
    }

    // Level 6：点击幼童盖护栏 / 点击被关小人发盾牌！
    if (levelId === 'heist') {
      if (w.heistStage === 'stamp' && !w.heistKidCaged && Math.hypot(pt.x - 190, pt.y - 265) < 75) {
        w.heistKidCaged = true;
        playSound('stamp');
        spawnParticles(w.particles, 190, 265, '#2A8C82', 14);
        window.setTimeout(() => {
          w.heistStage = 'thief';
          w.heistThiefX = 940;
          w.heistThiefTarget = 0;
          setHeistStage('thief');
          playSound('evil_laugh');
        }, 700);
        return;
      }
      if (w.heistStage === 'rescue') {
        for (const v of w.heistVictims) {
          if (v.caged && !v.shield && Math.hypot(pt.x - v.x, pt.y - (v.y - 25)) < 58) {
            v.shield = true;
            const rescued = w.heistVictims.filter((x) => x.shield).length;
            playSound('light_step', { step: rescued + 1 });
            spawnParticles(w.particles, v.x, v.y - 25, '#FFE863', 16);
            spawnParticles(w.particles, v.x, v.y - 45, '#2A8C82', 1, '破笼!');
            if (rescued === w.heistVictims.length) {
              w.heistStage = 'done';
              setHeistStage('done');
              window.setTimeout(() => playSound('light_chord'), 180);
              setHud({
                prompt: '全部破笼反击成功！',
                punchline: '“心智未成熟”的代管印章最容易被强者抢走——能保护弱者自由的，是知情同意与申诉权盾牌。',
                ctaLabel: '进入下一关 →',
                canAdvance: true,
              });
            }
            return;
          }
        }
      }
      return;
    }

    // Level 5：蓝粉笔阶段点击路口恢复红绿灯
    if (levelId === 'cliff' && w.cliffPhase === 'blue' && Math.hypot(pt.x - 315, pt.y - 245) < 62) {
      if (!w.cliffHasSignal) {
        w.cliffHasSignal = true;
        w.cliffTaxed = true;
        playSound('light_step', { step: 3 });
        spawnParticles(w.particles, 315, 220, '#76C247', 12);
        spawnParticles(w.particles, w.cliffRunners.optX, 200, '#D9820B', 1, '-$ 公共税');
        checkCliffComplete();
      }
      return;
    }

    // Playground 特殊点击工具：助推路标 / 申诉盾牌
    if (levelId === 'playground' && toolRef.current === 'nudge') {
      w.playNudges.push({ x: pt.x, y: pt.y, dx: 1, dy: 0 });
      playSound('toggle');
      spawnParticles(w.particles, pt.x, pt.y, '#2A8C82', 8);
      return;
    }
    if (levelId === 'playground' && toolRef.current === 'shield') {
      for (const p of w.playPeeps) {
        if (Math.hypot(pt.x - p.x, pt.y - (p.y - 20)) < 42) {
          p.shield = !p.shield;
          playSound(p.shield ? 'light_step' : 'click', { step: 4 });
          spawnParticles(w.particles, p.x, p.y - 20, '#FFE863', 10);
          return;
        }
      }
      return;
    }

    // 橡皮擦模式
    if (toolRef.current === 'eraser') {
      w.drawing = true;
      eraseAt(pt);
      return;
    }

    // 粉笔绘制模式（红粉笔 / 蓝粉笔）
    if (toolRef.current === 'red' || toolRef.current === 'blue') {
      w.drawing = true;
      w.activeStroke = {
        id: w.nextId++,
        kind: toolRef.current,
        points: [pt],
      };
      playSound('rope_draw');
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const pt = getCanvasPoint(e);
    const w = worldRef.current;
    w.pointer = pt;

    if (levelId === 'ruler' && w.rulerDragging) {
      moveRulerTo(pt.x);
      return;
    }

    if (!w.drawing) return;

    if (toolRef.current === 'eraser') {
      eraseAt(pt);
      return;
    }

    if (w.activeStroke) {
      const last = w.activeStroke.points[w.activeStroke.points.length - 1];
      if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 5) {
        w.activeStroke.points.push(pt);
        playSound('rope_draw');
      }
    }
  }

  function handlePointerUp() {
    const w = worldRef.current;
    w.rulerDragging = false;
    if (!w.drawing) return;
    w.drawing = false;

    if (w.activeStroke) {
      if (w.activeStroke.points.length >= 2) {
        w.strokes.push(w.activeStroke);
        // Level 4：画红线直接等价于“拦下画红线”
        if (levelId === 'parade' && w.paradeTwist === 'none') {
          if (strokesTouchCircle([w.activeStroke], 456, 240, 150, 'red')) {
            w.strokes = [];
            handleParadeVerdict('ban');
          }
        }
        // Level 5：检测蓝粉笔跨谷画桥 / 铺平台阶！
        if (levelId === 'cliff' && w.cliffPhase === 'blue' && w.activeStroke.kind === 'blue') {
          checkCliffBlueDraw(w.activeStroke);
        }
        // Level 8 Playground：蓝粉笔跨过中央沟壑
        if (levelId === 'playground' && w.activeStroke.kind === 'blue') {
          if (
            strokeBridgesZones(
              [w.activeStroke],
              { x: 580, y: 215, r: 95 },
              { x: 665, y: 215, r: 95 },
              'blue',
            )
          ) {
            w.playHasBridge = true;
            playSound('rope_snap');
            spawnParticles(w.particles, 622, 210, '#2A8C82', 14);
          }
        }
      }
      w.activeStroke = null;
    }
  }

  function eraseAt(pt: Point) {
    const w = worldRef.current;
    const radius = levelId === 'cliff' ? 40 : 28;
    const before = w.strokes.length;
    w.strokes = w.strokes.filter(
      (st) => !st.points.some((p, i) => i > 0 && distToSegment(pt, st.points[i - 1], p) <= radius),
    );
    if (w.strokes.length < before) {
      playSound('scratch_out');
      spawnParticles(w.particles, pt.x, pt.y, '#E04658', 6);
    }

    // Level 5：用黑板擦抹掉初始红线与红绿灯
    if (levelId === 'cliff' && w.cliffPhase === 'erase') {
      let erasedSomething = false;
      for (const f of w.cliffFences) {
        if (f.alive && distToSegment(pt, { x: f.x1, y: f.y1 }, { x: f.x2, y: f.y2 }) <= 38) {
          f.alive = false;
          erasedSomething = true;
          spawnParticles(w.particles, pt.x, pt.y, '#E04658', 10);
        }
      }
      if (w.cliffSignalAlive && Math.hypot(pt.x - 315, pt.y - 230) <= 46) {
        w.cliffSignalAlive = false;
        erasedSomething = true;
        spawnParticles(w.particles, 315, 220, '#FFE863', 10);
      }
      if (erasedSomething) {
        playSound('scratch_out');
        const remaining = w.cliffFences.filter((f) => f.alive).length + (w.cliffSignalAlive ? 1 : 0);
        if (remaining === 0) {
          w.cliffPhase = 'ready';
          setCliffPhase('ready');
          setHud({
            prompt: '全镇红线和红灯都擦光了！按下出发，看看 100% 不受干涉的小镇会发生什么！',
            punchline: null,
            ctaLabel: '下一关 →',
            canAdvance: false,
          });
        }
      }
    }

    // Playground 擦除助推路标
    if (levelId === 'playground') {
      w.playNudges = w.playNudges.filter((s) => Math.hypot(s.x - pt.x, s.y - pt.y) > 26);
      if (w.strokes.filter((s) => s.kind === 'blue').length === 0) {
        w.playHasBridge = false;
      }
    }
  }

  function checkCliffBlueDraw(st: ChalkStroke) {
    const w = worldRef.current;
    let built = false;
    if (
      !w.cliffHasBridge &&
      strokeBridgesZones([st], { x: 395, y: 280, r: 65 }, { x: 555, y: 280, r: 65 }, 'blue')
    ) {
      w.cliffHasBridge = true;
      w.cliffTaxed = true;
      built = true;
      playSound('rope_snap');
      spawnParticles(w.particles, 475, 270, '#2A8C82', 14);
      spawnParticles(w.particles, w.cliffRunners.optX, 200, '#D9820B', 1, '-$$ 教育税!');
    }
    if (
      !w.cliffHasRamp &&
      strokeBridgesZones([st], { x: 560, y: 285, r: 65 }, { x: 655, y: 225, r: 65 }, 'blue')
    ) {
      w.cliffHasRamp = true;
      w.cliffTaxed = true;
      built = true;
      playSound('sprout_grow');
      spawnParticles(w.particles, 608, 255, '#2A8C82', 14);
      spawnParticles(w.particles, w.cliffRunners.optX, 200, '#D9820B', 1, '-$ 改造税!');
    }
    if (!w.cliffHasSignal && strokesTouchCircle([st], 315, 240, 56, 'blue')) {
      w.cliffHasSignal = true;
      w.cliffTaxed = true;
      built = true;
      playSound('light_step', { step: 2 });
    }
    if (built) {
      // 清除临时蓝笔划让规范手绘桥和坡道呈现更干净
      w.strokes = w.strokes.filter((x) => x.id !== st.id);
      checkCliffComplete();
    }
  }

  function checkCliffComplete() {
    const w = worldRef.current;
    if (w.cliffHasBridge && w.cliffHasRamp && w.cliffHasSignal) {
      window.setTimeout(() => playSound('light_chord'), 220);
      setHud({
        prompt: '小蓝终于进门了——可你注意到旁边大掌柜气鼓鼓举起的牌子了吗？',
        punchline: '撤掉红线是“消极自由”，架起蓝桥是“积极自由”——但修桥的蓝粉笔，总要从别人口袋里借一点消极自由。',
        ctaLabel: '进入下一关 →',
        canAdvance: true,
      });
    }
  }

  function moveRulerTo(rawX: number) {
    const w = worldRef.current;
    const prevSide = w.rulerX < 350 ? 'left' : w.rulerX > 562 ? 'right' : 'center';
    w.rulerX = Math.max(155, Math.min(757, rawX));
    const nextSide = w.rulerX < 350 ? 'left' : w.rulerX > 562 ? 'right' : 'center';
    if (nextSide !== prevSide && nextSide !== 'center') {
      playSound('stamp');
      if (nextSide === 'left') w.rulerSeenLeft = true;
      if (nextSide === 'right') w.rulerSeenRight = true;
      if (w.rulerSeenLeft && w.rulerSeenRight) {
        setHud({
          prompt: '同一把金色密尔尺，拉向两边算出了针锋相对的两份判决！',
          punchline: '“只要不伤害他人”从不是自动吐答案的机器——它是一块各方争夺解释权的战场。',
          ctaLabel: '进入自由游乐场 →',
          canAdvance: true,
        });
      }
    }
  }

  // ================= 舞台极简 HUD + 画布 + 底部道具栏 =================
  return (
    <div className="slide lg-slide">
      {/* 顶部单行极简引导（无提前剧透、无考纲括号！） */}
      <div className="lg-top">
        <span className="lg-badge">{meta.label}</span>
        <p className="lg-prompt">{hud.prompt}</p>
        {(levelId === 'chalk101' || levelId === 'factory' || levelId === 'playground') && (
          <button type="button" className="lg-mini-reset" onClick={clearStrokes} title="擦光重画">
            <RotateCcw size={13} aria-hidden="true" />
            <span>清空粉笔</span>
          </button>
        )}
      </div>

      {/* 主角：912×386 60fps 活体纸面交互大画布 */}
      <div className="lg-canvas-shell">
        <canvas
          ref={canvasRef}
          className={`lg-canvas lg-cursor--${levelId === 'ruler' ? 'grab' : tool}`}
          style={{ width: CANVAS_W, height: CANVAS_H }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            worldRef.current.pointer = { x: -100, y: -100 };
          }}
          aria-label={`${meta.label} 交互画布`}
        />

        {/* Level 6 阶段 A：真·默认勾选表单浮层（直接放在岔路口！） */}
        {levelId === 'heist' && heistStage === 'nudge' && (
          <div className="lg-nudge-card">
            <label className="lg-nudge-check">
              <input
                type="checkbox"
                checked={nudgeChecked}
                onChange={(e) => {
                  setNudgeChecked(e.target.checked);
                  playSound('toggle');
                }}
              />
              <span>自动存养老金（默认勾选，随时可取消）</span>
            </label>
            <div className="lg-nudge-btns">
              <button type="button" className="lg-action-btn lg-action-btn--gold" onClick={triggerHeistSlothRun}>
                ▶ 放他走
              </button>
              <button type="button" className="lg-action-btn" onClick={enterHeistStampStage}>
                下一幕：硬性代管印章 →
              </button>
            </div>
          </div>
        )}

        {/* 反转落定后的极简一句话金句条（绝不提前剧透！） */}
        {hud.punchline && (
          <div className="lg-punchline-bar" role="status">
            <span>{hud.punchline}</span>
          </div>
        )}
      </div>

      {/* 底部清爽工具与动作栏 */}
      <div className="lg-dock">
        {/* Level 1 */}
        {levelId === 'chalk101' && (
          <div className="lg-dock-group">
            <span className="lg-tool-hint">🔴 鼠标按住直接画红线 · 挡住 2 颗石子过关</span>
          </div>
        )}

        {/* Level 2 */}
        {levelId === 'meadow' && (
          <div className="lg-dock-group">
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'red' ? 'is-on' : ''}`}
              onClick={() => {
                setTool('red');
                playSound('click');
              }}
            >
              <PenTool size={14} aria-hidden="true" /> 红粉笔
            </button>
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'eraser' ? 'is-on' : ''}`}
              onClick={() => {
                setTool('eraser');
                playSound('click');
              }}
            >
              <Eraser size={14} aria-hidden="true" /> 橡皮擦
            </button>
            <button
              type="button"
              className="lg-action-btn lg-action-btn--gold"
              onClick={triggerMeadowRush}
            >
              <Play size={14} aria-hidden="true" /> {meadowRunning ? '再跑一周' : '开放公园一周！'}
            </button>
            {meadowRunning && (
              <button type="button" className="lg-tool-btn" onClick={resetMeadow}>
                重置草坪
              </button>
            )}
          </div>
        )}

        {/* Level 3 */}
        {levelId === 'factory' && (
          <div className="lg-dock-group">
            <span className="lg-tool-hint">🔴 用红粉笔横划切断任意一条虚线路，再点右上「清空粉笔」换条路试试！</span>
          </div>
        )}

        {/* Level 4 */}
        {levelId === 'parade' && (
          <div className="lg-dock-group">
            {paradeState.twist === 'none' && (
              <>
                <button
                  type="button"
                  className="lg-action-btn lg-action-btn--teal"
                  onClick={() => handleParadeVerdict('allow')}
                >
                  ✓ 放行进广场
                </button>
                <button
                  type="button"
                  className="lg-action-btn lg-action-btn--red"
                  onClick={() => handleParadeVerdict('ban')}
                >
                  ✕ 画红线拦下（也可直接画布划红线）
                </button>
              </>
            )}
            {(paradeState.twist === 'labcoat' || paradeState.twist === 'banned_smug') && (
              <button type="button" className="lg-action-btn lg-action-btn--gold" onClick={advanceParade}>
                看懂套路了，下一案 →
              </button>
            )}
            {paradeState.twist === 'tophat' && (
              <>
                <button
                  type="button"
                  className="lg-action-btn lg-action-btn--red"
                  onClick={() => handleTopHatChoice('remove')}
                >
                  硬摘魔术帽：按金钱权力管
                </button>
                <button
                  type="button"
                  className="lg-action-btn lg-action-btn--teal"
                  onClick={() => handleTopHatChoice('keep')}
                >
                  护住魔术帽：不许政府审查观点
                </button>
              </>
            )}
          </div>
        )}

        {/* Level 5 */}
        {levelId === 'cliff' && (
          <div className="lg-dock-group">
            {cliffPhase === 'erase' && (
              <>
                <span className="lg-tool-hint">🧼 按住鼠标在画布上来回擦掉红线与红灯</span>
                <button type="button" className="lg-tool-btn" onClick={quickEraseAllCliff}>
                  一键全擦光
                </button>
              </>
            )}
            {cliffPhase === 'ready' && (
              <button type="button" className="lg-action-btn lg-action-btn--gold" onClick={triggerCliffRun}>
                <Play size={14} aria-hidden="true" /> 全员自由出发！
              </button>
            )}
            {cliffPhase === 'blue' && (
              <>
                <span className="lg-tool-hint">🔵 蓝粉笔跨谷画桥、铺平台阶、点击路口立红灯</span>
                <button
                  type="button"
                  className="lg-tool-btn"
                  onClick={() => {
                    const w = worldRef.current;
                    w.cliffHasBridge = true;
                    w.cliffHasRamp = true;
                    w.cliffHasSignal = true;
                    w.cliffTaxed = true;
                    spawnParticles(w.particles, w.cliffRunners.optX, 200, '#D9820B', 1, '-$$$ 公共税!');
                    checkCliffComplete();
                  }}
                >
                  快捷补齐三项设施
                </button>
              </>
            )}
          </div>
        )}

        {/* Level 6 */}
        {levelId === 'heist' && (
          <div className="lg-dock-group">
            <span className="lg-tool-hint">
              {heistStage === 'nudge' && '试试勾选与取消默认框，再点「放他走」对比！'}
              {heistStage === 'stamp' && '👆 点击崖边小朋友盖下保护印章'}
              {heistStage === 'thief' && '⚠️ 糟了！大掌柜抢走印章满屏抓人了！'}
              {heistStage === 'rescue' && '🛡️ 点击画布上被关住的 3 位小人，给他们发申诉盾牌！'}
              {heistStage === 'done' && '✨ 申诉权盾牌破除了强权代管！'}
            </span>
          </div>
        )}

        {/* Level 7 */}
        {levelId === 'ruler' && (
          <div className="lg-dock-group">
            <button type="button" className="lg-tool-btn" onClick={() => moveRulerTo(185)}>
              ← 拉向禁令派
            </button>
            <button type="button" className="lg-tool-btn" onClick={() => moveRulerTo(725)}>
              拉向保护派 →
            </button>
            <span className="lg-tool-hint">也可直接拖动上方金色密尔尺</span>
          </div>
        )}

        {/* Level 8 Playground */}
        {levelId === 'playground' && (
          <div className="lg-dock-group">
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'red' ? 'is-on is-red' : ''}`}
              onClick={() => {
                setTool('red');
                playSound('click');
              }}
            >
              <PenTool size={14} aria-hidden="true" /> 红粉笔
            </button>
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'blue' ? 'is-on is-teal' : ''}`}
              onClick={() => {
                setTool('blue');
                playSound('click');
              }}
            >
              <PenTool size={14} aria-hidden="true" /> 蓝粉笔
            </button>
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'nudge' ? 'is-on' : ''}`}
              onClick={() => {
                setTool('nudge');
                playSound('click');
              }}
            >
              <Signpost size={14} aria-hidden="true" /> 助推路标
            </button>
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'shield' ? 'is-on' : ''}`}
              onClick={() => {
                setTool('shield');
                playSound('click');
              }}
            >
              <Shield size={14} aria-hidden="true" /> 申诉盾牌
            </button>
            <button
              type="button"
              className={`lg-tool-btn ${tool === 'eraser' ? 'is-on' : ''}`}
              onClick={() => {
                setTool('eraser');
                playSound('click');
              }}
            >
              <Eraser size={14} aria-hidden="true" /> 橡皮擦
            </button>
            <button type="button" className="lg-tool-btn" onClick={addPlaygroundCrowd}>
              <Users size={14} aria-hidden="true" /> +5 居民
            </button>
          </div>
        )}

        <HandButton variant="outline" size="sm" rays disabled={!hud.canAdvance} onClick={onFinish}>
          {hud.ctaLabel}
        </HandButton>
      </div>
    </div>
  );
}
