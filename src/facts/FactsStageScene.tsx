import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Camera, EyeOff, FolderOpen, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { HandButton } from '../components/HandButton';
import { playSound } from '../core/sound';
import { CaseArchiveDialog } from './CaseArchiveDialog';
import { ACT2A_CAPTIONS, ACT5_ROUNDS, CASE_ARCHIVES } from './factsData';
import {
  FACTS_CANVAS_H,
  FACTS_CANVAS_W,
  renderFactsCanvas,
  type FactsRenderState,
  type FlyingPolaroid,
  type HotspotZone,
} from './factsRenderer';
import type { Act5Result, ContactShot, FactsActMode, PolisPeep, TvBroadcast } from './factsTypes';
import './facts.css';

interface FactsStageSceneProps {
  mode: FactsActMode;
  onFinish: (result?: Act5Result) => void;
}

const CLERK_LINES = [
  '“表随时可以填呀，只是现在风声紧，何必给自己惹麻烦呢？”',
  '“我也是真心为你好，大家还没准备好，事情要慢慢来嘛。”',
  '“要是连这些小提醒都不听，以后资格年审我可不好帮着说话哦。”',
];

function makeInitialPeeps(
  mode: FactsActMode,
  subPhase: string,
  sandboxPreset: 'rumor' | 'science' | 'health',
): PolisPeep[] {
  const peeps: PolisPeep[] = [];
  const mk = (
    id: string,
    shape: PolisPeep['shape'],
    x: number,
    y: number,
    extra: Partial<PolisPeep> = {},
  ): PolisPeep => ({
    id,
    shape,
    x,
    y,
    vx: 0,
    vy: 0,
    homeX: x,
    homeY: y,
    radius: shape === 'researcher' ? 16 : 17,
    mood: 'calm',
    facing: 1,
    bobPhase: Math.random() * Math.PI * 2,
    headband: 'none',
    prop: 'none',
    ...extra,
  });

  if (mode === 'act1' || (mode === 'sandbox' && sandboxPreset === 'rumor')) {
    // 3 red-headband square ideologues (left-center)
    peeps.push(
      mk('sq-1', 'square', 278, 250, { headband: 'red', mood: 'angry', speech: '听说圆球偷了蓝莓!', speechTimer: 6 }),
      mk('sq-2', 'square', 332, 294, { headband: 'red', mood: 'angry' }),
      mk('sq-3', 'square', 248, 326, { headband: 'red', mood: 'angry' }),
    );
    // 3 neutral swing peeps (center)
    peeps.push(
      mk('nu-1', 'neutral', 430, 272, { mood: 'curious' }),
      mk('nu-2', 'neutral', 494, 318, { mood: 'calm' }),
      mk('nu-3', 'neutral', 562, 266, { mood: 'curious' }),
    );
    // 4 peaceful circle + square pairs (right)
    peeps.push(
      mk('ci-1', 'circle', 666, 252, { mood: 'happy', facing: -1 }),
      mk('sq-4', 'square', 722, 258, { mood: 'happy', facing: -1 }),
      mk('ci-2', 'circle', 706, 320, { mood: 'calm', facing: -1 }),
      mk('ci-3', 'circle', 790, 292, { mood: 'happy', facing: -1 }),
    );
  } else if (mode === 'act2' && subPhase === 'casino') {
    const coords = [
      [392, 232, 'square'],
      [458, 256, 'circle'],
      [528, 238, 'square'],
      [602, 258, 'circle'],
      [678, 240, 'neutral'],
      [754, 262, 'square'],
      [428, 322, 'circle'],
      [512, 330, 'neutral'],
      [616, 324, 'square'],
      [720, 328, 'circle'],
    ] as const;
    coords.forEach(([x, y, shape], idx) => {
      peeps.push(mk(`c2-${idx}`, shape, x, y, { mood: 'curious', facing: -1 }));
    });
  } else if (mode === 'act2' && subPhase === 'freeze') {
    // 6 jury peeps sitting on the right side
    const coords = [
      [584, 244, 'neutral'],
      [656, 238, 'square'],
      [734, 246, 'circle'],
      [604, 316, 'circle'],
      [682, 322, 'neutral'],
      [762, 314, 'square'],
    ] as const;
    coords.forEach(([x, y, shape], idx) => {
      peeps.push(mk(`jury-${idx}`, shape, x, y, { mood: 'curious', facing: -1 }));
    });
  } else if (mode === 'act3' || (mode === 'sandbox' && sandboxPreset === 'science')) {
    // 4 red-X researchers + 2 green-check researchers on bench
    for (let i = 0; i < 6; i += 1) {
      const isPos = i >= 4;
      peeps.push(
        mk(`res-${i}`, 'researcher', 92 + i * 74, 238, {
          prop: isPos ? 'sign-check' : 'sign-x',
          mood: isPos ? 'happy' : 'calm',
          pinned: true,
        }),
      );
    }
    // 1 lone lookalike institute guy on far right
    peeps.push(
      mk('res-fake', 'researcher', 782, 236, {
        prop: 'sign-fake',
        mood: 'smug',
        pinned: true,
        facing: -1,
      }),
    );
    // 5 council citizens listening cleanly below bench
    const council = [
      [182, 356, 'square'],
      [304, 360, 'circle'],
      [430, 358, 'neutral'],
      [556, 360, 'square'],
      [678, 356, 'circle'],
    ] as const;
    council.forEach(([x, y, shape], idx) => {
      peeps.push(mk(`cn-${idx}`, shape, x, y, { mood: 'curious' }));
    });
  } else if ((mode === 'act4' && subPhase === 'norm') || (mode === 'sandbox' && sandboxPreset === 'health')) {
    // 7 fizz-pop drinkers in center
    const drinkers = [
      [262, 246, 'square'],
      [338, 280, 'circle'],
      [414, 242, 'square'],
      [482, 298, 'circle'],
      [554, 254, 'neutral'],
      [386, 336, 'square'],
      [526, 340, 'circle'],
    ] as const;
    drinkers.forEach(([x, y, shape], idx) => {
      peeps.push(mk(`dr-${idx}`, shape, x, y, { mood: 'happy', prop: 'fizz' }));
    });
    // 3 calm water-bottle norm neighbors on right
    peeps.push(
      mk('nm-1', 'circle', 714, 242, { mood: 'happy', prop: 'hat-norm', pinned: true, facing: -1 }),
      mk('nm-2', 'square', 776, 268, { mood: 'happy', prop: 'hat-norm', pinned: true, facing: -1 }),
      mk('nm-3', 'circle', 738, 322, { mood: 'happy', prop: 'water', pinned: true, facing: -1 }),
    );
  } else if (mode === 'act4' && subPhase === 'booth') {
    // Smiling clerk inside booth
    peeps.push(
      mk('clerk', 'clerk', 796, 256, {
        mood: 'happy',
        pinned: true,
        facing: -1,
      }),
    );
    // 3 hesitant circle applicants queued in front of booth
    peeps.push(
      mk('app-0', 'circle', 596, 286, { mood: 'curious', facing: 1 }),
      mk('app-1', 'circle', 526, 294, { mood: 'curious', facing: 1 }),
      mk('app-2', 'circle', 456, 300, { mood: 'curious', facing: 1 }),
    );
  } else if (mode === 'act5') {
    // Left: 3 compact researchers representing the 4 X / 2 check lab
    peeps.push(
      mk('a5-res1', 'researcher', 84, 242, { prop: 'sign-x', pinned: true }),
      mk('a5-res2', 'researcher', 142, 242, { prop: 'sign-x', pinned: true }),
      mk('a5-res3', 'researcher', 200, 242, { prop: 'sign-check', pinned: true }),
    );
    // Right: 3 water norm neighbors
    peeps.push(
      mk('a5-nm1', 'circle', 724, 244, { prop: 'hat-norm', mood: 'happy', pinned: true, facing: -1 }),
      mk('a5-nm2', 'square', 786, 252, { prop: 'water', mood: 'happy', pinned: true, facing: -1 }),
      mk('a5-nm3', 'circle', 840, 246, { prop: 'hat-norm', mood: 'happy', pinned: true, facing: -1 }),
    );
    // Center: 12 referendum voters (4 pro, 4 swing, 4 con)
    const voterPos = [
      [304, 232], [372, 236], [442, 232], [516, 236], [590, 232], [650, 244],
      [288, 306], [358, 314], [430, 308], [504, 316], [578, 308], [648, 314],
    ];
    voterPos.forEach(([x, y], idx) => {
      const stance: -1 | 0 | 1 = idx < 4 ? 1 : idx < 8 ? 0 : -1;
      const shape: PolisPeep['shape'] = idx % 3 === 0 ? 'square' : idx % 3 === 1 ? 'circle' : 'neutral';
      peeps.push(
        mk(`voter-${idx}`, shape, x, y, {
          stance,
          mood: stance === 1 ? 'happy' : stance === -1 ? 'angry' : 'curious',
          prop: stance === -1 ? 'fizz' : stance === 1 ? 'water' : 'none',
          headband: stance === -1 && idx >= 10 ? 'red' : 'none',
        }),
      );
    });
  }

  return peeps;
}

function getHotspotsFor(
  mode: FactsActMode,
  subPhase: string,
  sandboxPreset: 'rumor' | 'science' | 'health',
  act5Round: number,
): HotspotZone[] {
  if (mode === 'act1' || (mode === 'sandbox' && sandboxPreset === 'rumor')) {
    return [
      { id: 'vault', label: '① 拍完好的蓝莓公仓（铁证辟谣）', hint: '蓝莓一颗没少', x: 24, y: 176, w: 152, h: 120 },
      { id: 'peace', label: '② 拍和平相处的广场日常', hint: '风平浪静', x: 618, y: 204, w: 236, h: 150 },
    ];
  }
  if (mode === 'act2' && subPhase === 'casino') {
    return [
      { id: 'casino', label: '拍下「幸运转盘广场」开业', hint: '15 亿账本', x: 78, y: 172, w: 204, h: 152 },
    ];
  }
  if (mode === 'act2' && subPhase === 'freeze') {
    return [
      { id: 'tape', label: '拍下当前定格帧 → 送上大屏', hint: '定格回放', x: 86, y: 186, w: 398, h: 156 },
    ];
  }
  if (mode === 'act3' || (mode === 'sandbox' && sandboxPreset === 'science')) {
    return [
      { id: 'all-lab', label: '广角拍全部 6 份研究', hint: '4 叉 2 勾', x: 48, y: 170, w: 472, h: 112 },
      { id: 'only-pos', label: '特写只拍 2 份绿勾', hint: '把 4 份红叉裁在画外', x: 344, y: 176, w: 170, h: 108 },
      { id: 'fake-inst', label: '特写拍角落「1 人总会」', hint: '制造学界争议', x: 686, y: 176, w: 192, h: 122 },
    ];
  }
  if ((mode === 'act4' && subPhase === 'norm') || (mode === 'sandbox' && sandboxPreset === 'health')) {
    return [
      { id: 'poster', label: '① 拍官方热量成分牌', hint: '纯健康披露', x: 44, y: 188, w: 148, h: 116 },
      { id: 'peers', label: '② 拍喝清水的多数邻居', hint: '同伴规范锚定', x: 668, y: 196, w: 188, h: 162 },
    ];
  }
  if (mode === 'act4' && subPhase === 'booth') {
    return [];
  }
  if (mode === 'act5') {
    const zones: HotspotZone[] = [
      { id: 'science', label: '科研展台（4叉/2勾）', hint: '科学框架', x: 34, y: 176, w: 212, h: 128 },
      { id: 'norms', label: '清水邻居群', hint: '同伴规范', x: 686, y: 184, w: 204, h: 126 },
    ];
    if (act5Round === 3) {
      zones.push({
        id: 'protest',
        label: '举牌抗议的小店主（真实代价）',
        hint: '如实报道 or 掐断信号',
        x: 312,
        y: 266,
        w: 300,
        h: 112,
      });
    } else if (act5Round === 4) {
      zones.push(
        { id: 'kids', label: '狂饮汽水人群（情绪特写）', hint: '高强度催票', x: 274, y: 194, w: 210, h: 136 },
        { id: 'protest', label: '投票口基层窗口（软劝退）', hint: '街头官僚权力', x: 492, y: 244, w: 188, h: 128 },
      );
    } else {
      zones.push({
        id: 'kids',
        label: '广场荧光汽水区',
        hint: '披露或命名',
        x: 278,
        y: 196,
        w: 368,
        h: 152,
      });
    }
    return zones;
  }
  return [];
}

export function FactsStageScene({ mode, onFinish }: FactsStageSceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [subPhase, setSubPhase] = useState<string>(() => {
    if (mode === 'act2') return 'casino';
    if (mode === 'act3') return 'doubt';
    if (mode === 'act4') return 'norm';
    return 'main';
  });
  const [sandboxPreset, setSandboxPreset] = useState<'rumor' | 'science' | 'health'>('rumor');
  const [zoomMode, setZoomMode] = useState<'wide' | 'tight'>('wide');
  const [archiveOpen, setArchiveOpen] = useState(false);

  // Narrative & completion states
  const [act1TriedPeace, setAct1TriedPeace] = useState(false);
  const [act1TriedVault, setAct1TriedVault] = useState(false);

  const [act2SnappedCasino, setAct2SnappedCasino] = useState(false);
  const [act2LabelsTried, setAct2LabelsTried] = useState<Record<string, boolean>>({});
  const [replayTime, setReplayTime] = useState(0.8);
  const [act2FreezeTried, setAct2FreezeTried] = useState<{ attack: boolean; defense: boolean }>({
    attack: false,
    defense: false,
  });

  const [act3DoubtDone, setAct3DoubtDone] = useState(false);
  const [act3CertaintyDone, setAct3CertaintyDone] = useState(false);

  const [act4PosterDone, setAct4PosterDone] = useState(false);
  const [act4NormDone, setAct4NormDone] = useState(false);
  const [boothStep, setBoothStep] = useState(0);

  // Act 5 Referendum state
  const [act5RoundIdx, setAct5RoundIdx] = useState(0); // 0..3, 4 = finished
  const [act5Support, setAct5Support] = useState(4);
  const [act5PendingTarget, setAct5PendingTarget] = useState<string | null>(null);
  const [act5Shots, setAct5Shots] = useState<ContactShot[]>([]);
  const [act5Feedback, setAct5Feedback] = useState<string>('');

  const [promptLine, setPromptLine] = useState<string>('');

  const act5CurrentRound = mode === 'act5' && act5RoundIdx < ACT5_ROUNDS.length ? ACT5_ROUNDS[act5RoundIdx] : null;

  const hotspots = useMemo(
    () => getHotspotsFor(mode, subPhase, sandboxPreset, act5RoundIdx + 1),
    [mode, subPhase, sandboxPreset, act5RoundIdx],
  );

  // Mutable animation state kept inside ref for silky 60fps canvas loop
  const simRef = useRef<{
    time: number;
    peeps: PolisPeep[];
    tv: TvBroadcast;
    pointer: { x: number; y: number; inside: boolean };
    hoveredHotspot: HotspotZone | null;
    shutterFlash: number;
    staticFlash: number;
    flyingShot: FlyingPolaroid | null;
    clerkSpeech: string;
    stampPulse: number;
  }>({
    time: 0,
    peeps: makeInitialPeeps(mode, subPhase, sandboxPreset),
    tv: {
      graphic: 'idle',
      headline: '广场实况待命中',
      subline: '移动取景框并点击画面拍摄',
      accent: 'neutral',
      poweredOff: false,
    },
    pointer: { x: 460, y: 270, inside: false },
    hoveredHotspot: null,
    shutterFlash: 0,
    staticFlash: 0,
    flyingShot: null,
    clerkSpeech: '',
    stampPulse: 0,
  });

  // Reset stage whenever mode, subPhase, or sandboxPreset changes
  useEffect(() => {
    const peeps = makeInitialPeeps(mode, subPhase, sandboxPreset);
    simRef.current.peeps = peeps;
    simRef.current.flyingShot = null;
    simRef.current.clerkSpeech = '';
    simRef.current.stampPulse = 0;

    if (mode === 'act4' && subPhase === 'booth') {
      playSound('power_off');
      simRef.current.tv = {
        graphic: 'off-booth',
        headline: '中央大屏已关闭',
        subline: '没有广播、没有宣传，只看角落窗口',
        accent: 'dark',
        poweredOff: true,
      };
      setPromptLine('大屏彻底黑了。点击下方按钮，听听角落登记亭里这位笑眯眯的办事员怎么说话。');
    } else {
      simRef.current.tv = {
        graphic: 'idle',
        headline:
          mode === 'act1'
            ? '传言四起：圆球偷了公共蓝莓？'
            : mode === 'act2' && subPhase === 'casino'
              ? '幸运转盘广场今日开业'
              : mode === 'act2' && subPhase === 'freeze'
                ? '陪审团等待录像定格画面'
                : mode === 'act3'
                  ? '城邦听证会 · 科学证据直播'
                  : mode === 'act4'
                    ? '荧光汽水风靡全城'
                    : mode === 'act5'
                      ? '荧光汽水监管公投 · 4 次快门'
                      : '自由取景广场 · 随意拍摄测试',
        subline: '移动取景框对准虚线区域点击拍摄',
        accent: 'neutral',
        poweredOff: false,
      };
      if (mode === 'act1') {
        setPromptLine('方块阵营正疯传“圆球偷了蓝莓”。用你的相机拍下真实画面送上大屏，试着平息谣言吧。');
      } else if (mode === 'act2' && subPhase === 'casino') {
        setPromptLine('先对准左侧【幸运转盘广场】按快门——记住，账本里的 15 亿数字一个字都不要改。');
      } else if (mode === 'act2' && subPhase === 'freeze') {
        setPromptLine('拖动下方 3 秒录像条，分别在「前半段」和「后半段」定格并送上大屏，看陪审团如何改判。');
      } else if (mode === 'act3' && subPhase === 'doubt') {
        setZoomMode('wide');
        setPromptLine('委托 A（拖延监管）：4 份红叉指出有害。试着切【特写】拍角落那个 1 人「高仿学会」，看看会发生什么。');
      } else if (mode === 'act3' && subPhase === 'certainty') {
        setZoomMode('tight');
        setPromptLine('委托 B（新药送审）：同样 6 份研究，这次请用【特写】把 4 份红叉裁在画外，只拍 2 份绿勾！');
      } else if (mode === 'act4' && subPhase === 'norm') {
        setPromptLine('满广场都在猛灌荧光汽水。先拍左边【官方热量牌】，再拍右边【清水邻居】，对照哪一个能改行为。');
      } else if (mode === 'act5') {
        setPromptLine(ACT5_ROUNDS[0].prompt);
      } else if (mode === 'sandbox') {
        setPromptLine('自由切换三大广场场景与广角/特写镜头，随时向观众演示本章所有机制。');
      }
    }
  }, [mode, subPhase, sandboxPreset]);

  // Update Act 5 voter visuals & protest props as round / support changes
  useEffect(() => {
    if (mode !== 'act5') return;
    const peeps = simRef.current.peeps;
    const voters = peeps.filter((p) => p.id.startsWith('voter-'));
    voters.forEach((v, idx) => {
      const nextStance: -1 | 0 | 1 = idx < act5Support ? 1 : idx < Math.min(12, act5Support + 2) ? 0 : -1;
      v.stance = nextStance;
      if (nextStance === 1) {
        v.mood = 'happy';
        v.prop = 'water';
      } else if (nextStance === -1) {
        v.mood = 'angry';
        v.prop = 'fizz';
      } else {
        v.mood = 'curious';
        v.prop = 'none';
      }
      v.scalePop = 0.7;
    });

    // Add protesting corner-shop owners during Round 3
    const withoutShop = peeps.filter((p) => !p.id.startsWith('shop-'));
    if (act5RoundIdx === 2) {
      withoutShop.push(
        {
          id: 'shop-1',
          shape: 'square',
          x: 416,
          y: 332,
          vx: 0,
          vy: 0,
          homeX: 416,
          homeY: 332,
          radius: 17,
          mood: 'sad',
          facing: 1,
          bobPhase: 0.4,
          prop: 'protest-down',
          speech: '小店快撑不住了!',
          speechTimer: 8,
          pinned: true,
        },
        {
          id: 'shop-2',
          shape: 'circle',
          x: 494,
          y: 336,
          vx: 0,
          vy: 0,
          homeX: 494,
          homeY: 336,
          radius: 17,
          mood: 'angry',
          facing: -1,
          bobPhase: 1.8,
          prop: 'protest-down',
          pinned: true,
        },
      );
    } else if (act5RoundIdx === 3) {
      // Small booth clerk appears bottom-center-right in Round 4
      withoutShop.push({
        id: 'shop-clerk',
        shape: 'clerk',
        x: 586,
        y: 312,
        vx: 0,
        vy: 0,
        homeX: 586,
        homeY: 312,
        radius: 17,
        mood: 'smug',
        facing: -1,
        bobPhase: 0,
        speech: '微笑劝退反对派？',
        speechTimer: 8,
        pinned: true,
      });
    }
    simRef.current.peeps = withoutShop;
  }, [mode, act5RoundIdx, act5Support]);

  const triggerTvBroadcast = useCallback(
    (
      startX: number,
      startY: number,
      nextTv: TvBroadcast,
      onLand?: () => void,
    ) => {
      const sim = simRef.current;
      sim.shutterFlash = 1;
      playSound(nextTv.poweredOff ? 'power_off' : 'shutter');
      sim.flyingShot = {
        startX,
        startY,
        progress: 0,
        graphic: nextTv.graphic,
        headline: nextTv.headline,
        freezeT: nextTv.freezeT,
      };
      window.setTimeout(() => {
        simRef.current.tv = nextTv;
        simRef.current.staticFlash = 0.9;
        simRef.current.flyingShot = null;
        if (!nextTv.poweredOff) playSound('tv_buzz');
        onLand?.();
      }, 260);
    },
    [],
  );

  // Handle shooting a hotspot on the canvas
  const handleShootZone = useCallback(
    (zone: HotspotZone, clickX: number, clickY: number) => {
      const sim = simRef.current;
      const peeps = sim.peeps;

      // ---------- ACT 1 & SANDBOX RUMOR ----------
      if (mode === 'act1' || (mode === 'sandbox' && sandboxPreset === 'rumor')) {
        if (zone.id === 'peace') {
          setAct1TriedPeace(true);
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'peace',
              headline: '今日广场：蓝方与黄圆和平散步',
              subline: '普通日常画面',
              accent: 'neutral',
            },
            () => {
              peeps.forEach((p, idx) => {
                p.mood = p.headband === 'red' ? 'bored' : 'calm';
                p.scalePop = 0.35;
                if (idx === 0) {
                  p.speech = '好无聊，谁看这个…';
                  p.speechTimer = 3.5;
                }
              });
              setPromptLine('和平日常一秒就被划过去了。试试拍左边【完好的蓝莓公仓】，直接用铁证辟谣！');
            },
          );
          return;
        }
        if (zone.id === 'vault') {
          setAct1TriedVault(true);
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'vault-proof',
              headline: '权威核查：公仓蓝莓一颗没少 ✓',
              subline: '官方铁证公开辟谣',
              accent: 'blue',
              stamp: '铁证辟谣',
            },
            () => {
              playSound('backfire');
              peeps.forEach((p) => {
                p.scalePop = 0.95;
                if (p.headband === 'red') {
                  p.mood = 'furious';
                  p.fireTimer = 5;
                  p.speech = p.id === 'sq-1' ? '越辟谣越心虚!肯定偷了!' : '官媒帮圆球说话!';
                  p.speechTimer = 5;
                } else if (p.id === 'nu-1' || p.id === 'nu-2') {
                  // Polarized anger pulls two swing peeps into the red headband camp!
                  p.headband = 'red';
                  p.mood = 'angry';
                  p.fireTimer = 3.5;
                  p.speech = p.id === 'nu-1' ? '吵这么凶，八成真有问题!' : undefined;
                  p.speechTimer = 4.5;
                } else if (p.shape === 'neutral') {
                  p.mood = 'happy';
                  p.speech = '哦，原来没丢';
                  p.speechTimer = 3.5;
                }
              });
              setPromptLine(
                '意外吧？权威辟谣反而点燃了铁粉的「逆火效应」——立场越坚定的人，被事实纠错后越坚信原谣言！',
              );
            },
          );
          return;
        }
      }

      // ---------- ACT 2A: CASINO NAMING ----------
      if (mode === 'act2' && subPhase === 'casino' && zone.id === 'casino') {
        setAct2SnappedCasino(true);
        triggerTvBroadcast(
          clickX,
          clickY,
          {
            graphic: 'casino-rev',
            headline: '已拍下 15 亿账本 · 请在下方选标题标签',
            subline: '数字完全相同，换个称呼试试',
            accent: 'neutral',
          },
          () => {
            setPromptLine('照片拍好了！点击下方两个都“完全属实”的标签贴纸，看看同一群人如何瞬间翻脸。');
          },
        );
        return;
      }

      // ---------- ACT 2B: FREEZE-FRAME ----------
      if (mode === 'act2' && subPhase === 'freeze' && zone.id === 'tape') {
        const isAttack = replayTime < 1.55;
        setAct2FreezeTried((prev) => ({
          attack: prev.attack || isAttack,
          defense: prev.defense || !isAttack,
        }));
        triggerTvBroadcast(
          clickX,
          clickY,
          {
            graphic: isAttack ? 'freeze-attack' : 'freeze-defense',
            headline: isAttack ? '慢放 0.8s：蓝方主动施暴！' : '定格 2.4s：黄球抬手反击，蓝方被迫自卫！',
            subline: '100% 真实原始录像 · 仅截取不同半秒',
            accent: isAttack ? 'red' : 'blue',
            freezeT: replayTime,
            stamp: isAttack ? '裁定：施暴' : '裁定：自卫',
          },
          () => {
            playSound(isAttack ? 'crowd_boo' : 'crowd_cheer');
            peeps.forEach((p, idx) => {
              p.scalePop = 0.85;
              p.mood = isAttack ? 'angry' : 'curious';
              p.prop = isAttack ? 'protest-down' : 'protest-up';
              if (idx === 0) {
                p.speech = isAttack ? '铁证如山，明显施暴!' : '原来他想反击，那算自卫!';
                p.speechTimer = 4.5;
              }
            });
            setPromptLine(
              isAttack
                ? '陪审团判了「施暴」。现在把下方进度条拖到 2.0 秒以后，再拍一次试试！'
                : '同一段录像，定格在后半段竟成了「自卫」——连铁证录像都不会自己说话。',
            );
          },
        );
        return;
      }

      // ---------- ACT 3 & SANDBOX SCIENCE ----------
      if (mode === 'act3' || (mode === 'sandbox' && sandboxPreset === 'science')) {
        if (zone.id === 'all-lab' && zoomMode === 'wide') {
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'science-full',
              headline: '科研全貌：4 份提示有害，2 份未见显著风险',
              subline: '多数独立研究支持采取监管',
              accent: 'blue',
            },
            () => {
              peeps
                .filter((p) => p.id.startsWith('cn-'))
                .forEach((p, i) => {
                  p.mood = 'curious';
                  p.scalePop = 0.6;
                  if (i === 1) {
                    p.speech = '4 比 2，看来确实该监管了。';
                    p.speechTimer = 4;
                  }
                });
              if (mode === 'act3' && subPhase === 'doubt') {
                setPromptLine('广角全拍会让监管通过！试着切【特写 85mm】去拍最右边角落的「1 人总会」。');
              } else if (mode === 'act3' && subPhase === 'certainty') {
                setPromptLine('广角把 4 份阴性实验都拍进去了，药批不下来！切【特写】只拍那 2 份绿勾！');
              }
            },
          );
          return;
        }
        if (zone.id === 'fake-inst') {
          if (mode === 'act3' && subPhase === 'doubt') setAct3DoubtDone(true);
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'science-doubt',
              headline: '“城邦营养医学总会”发声：因果未明，尚无定论！',
              subline: '镜头放大 1 人高仿学会 · 制造学界争议',
              accent: 'gold',
              stamp: '学界存疑',
            },
            () => {
              playSound('stamp');
              peeps
                .filter((p) => p.id.startsWith('cn-'))
                .forEach((p, i) => {
                  p.mood = 'bored';
                  p.scalePop = 0.75;
                  if (i === 2) {
                    p.speech = '专家自己都没定论，监管先搁置吧…';
                    p.speechTimer = 4.5;
                  }
                });
              setPromptLine('成功搁置监管！这就是「制造怀疑策略」：不用证明安全，只要把角落里的异议炒成“仍有争议”。');
            },
          );
          return;
        }
        if (zone.id === 'only-pos') {
          if (mode === 'act3' && subPhase === 'certainty') setAct3CertaintyDone(true);
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'science-certainty',
              headline: '最新临床证实：100% 安全有效 ✓',
              subline: '另外 4 份阴性实验已被裁在取景框外',
              accent: 'green',
              stamp: '批准上市',
            },
            () => {
              playSound('crowd_cheer');
              peeps
                .filter((p) => p.id.startsWith('cn-'))
                .forEach((p, i) => {
                  p.mood = 'happy';
                  p.scalePop = 0.85;
                  if (i === 1) {
                    p.speech = '全是绿勾！立刻放行批准！';
                    p.speechTimer = 4.5;
                  }
                });
              setPromptLine('批文瞬间到手！「制造确定性」靠的不是伪造绿勾，而是把 4 份阴性结果锁进画外抽屉。');
            },
          );
          return;
        }
        // Fallback if clicked all-lab in tight mode
        setPromptLine('你当前在特写模式：点击【2 份绿勾】可裁掉红叉，点击【1 人总会】可制造怀疑。');
        return;
      }

      // ---------- ACT 4A & SANDBOX HEALTH ----------
      if ((mode === 'act4' && subPhase === 'norm') || (mode === 'sandbox' && sandboxPreset === 'health')) {
        if (zone.id === 'poster') {
          setAct4PosterDone(true);
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'warning-label',
              headline: '健康信息披露：荧光汽水每瓶 500 卡、含糖 62g',
              subline: '客观成分数据已公开',
              accent: 'neutral',
            },
            () => {
              peeps
                .filter((p) => p.id.startsWith('dr-'))
                .forEach((p, i) => {
                  p.mood = 'bored';
                  p.scalePop = 0.35;
                  if (i === 1) {
                    p.speech = '看到了，但喝着爽呀~';
                    p.speechTimer = 4;
                  }
                });
              setPromptLine('就像纽约快餐热量表一样——大家都看见了数字，但手里汽水一口没少。试试拍右边【清水邻居】！');
            },
          );
          return;
        }
        if (zone.id === 'peers') {
          setAct4NormDone(true);
          triggerTvBroadcast(
            clickX,
            clickY,
            {
              graphic: 'norm-water',
              headline: '城邦新风尚：80% 的邻居每天最多喝 1 杯！',
              subline: '同伴社会规范锚定（Social Norms）',
              accent: 'green',
              stamp: '多数选择',
            },
            () => {
              playSound('crowd_cheer');
              const drinkers = peeps.filter((p) => p.id.startsWith('dr-'));
              drinkers.forEach((p, i) => {
                window.setTimeout(() => {
                  p.prop = i % 2 === 0 ? 'hat-norm' : 'water';
                  p.mood = 'happy';
                  p.scalePop = 1;
                  if (i === 2) {
                    p.speech = '大家都在喝清水？那我也换！';
                    p.speechTimer = 4.5;
                  }
                }, i * 95);
              });
              setPromptLine(
                act4PosterDone
                  ? '全广场立刻跟着换成了清水与薄荷帽！比冷冰冰的危害事实更管用的，是“同伴都在怎么做”。'
                  : '全广场立刻跟着换成了清水与薄荷帽！也拍一下左边【官方热量牌】，看看冷冰冰的成分表会怎样。',
              );
            },
          );
          return;
        }
      }

      // ---------- ACT 5: REFERENDUM ----------
      if (mode === 'act5' && act5CurrentRound) {
        if (act5CurrentRound.targets[zone.id]) {
          playSound('shutter');
          simRef.current.shutterFlash = 0.7;
          setAct5PendingTarget(zone.id);
          setPromptLine(`已锁定【${act5CurrentRound.targets[zone.id].targetName}】——在下方决定如何呈现这条真实素材：`);
        }
      }
    },
    [mode, subPhase, sandboxPreset, replayTime, zoomMode, act5CurrentRound, act4PosterDone, triggerTvBroadcast],
  );

  // Act 2A label toggle handler
  const handleSelectCasinoLabel = (choiceId: 'revenue' | 'loss') => {
    const choice = ACT2A_CAPTIONS.find((c) => c.id === choiceId);
    if (!choice) return;
    setAct2LabelsTried((prev) => ({ ...prev, [choiceId]: true }));
    simRef.current.tv = {
      graphic: choiceId === 'revenue' ? 'casino-rev' : 'casino-loss',
      headline: choice.headline,
      subline: choice.subline,
      accent: choice.accent,
      stamp: choiceId === 'revenue' ? '商业报告' : '市民批评',
    };
    simRef.current.staticFlash = 0.65;
    playSound(choiceId === 'revenue' ? 'crowd_cheer' : 'crowd_boo');
    simRef.current.peeps.forEach((p, idx) => {
      p.scalePop = 0.9;
      p.mood = choiceId === 'revenue' ? 'happy' : 'angry';
      p.prop = choiceId === 'revenue' ? 'protest-up' : 'protest-down';
      if (idx === 1) {
        p.speech = choice.reaction;
        p.speechTimer = 4.5;
      }
    });
    const otherDone = choiceId === 'revenue' ? act2LabelsTried.loss : act2LabelsTried.revenue;
    setPromptLine(
      otherDone
        ? '同一个 15 亿、同一张开业照，仅仅换了两个汉字，舆论就 180° 倒戈。命名本身就是站队。'
        : `看看广场的反应！现在立刻点另一个标签，感受同一个 15 亿如何瞬间反转。`,
    );
  };

  // Act 4B street-level bureaucrat interaction
  const handleAdvanceBooth = () => {
    if (boothStep >= 3) return;
    const idx = boothStep;
    const sim = simRef.current;
    sim.clerkSpeech = CLERK_LINES[idx];
    sim.stampPulse = 1;
    playSound('stamp');

    const applicant = sim.peeps.find((p) => p.id === `app-${idx}`);
    if (applicant) {
      applicant.mood = idx === 2 ? 'nervous' : 'sad';
      applicant.speech = idx === 0 ? '那……改天再来吧' : idx === 1 ? '不想给大家添麻烦…' : '算了，我不登记了';
      applicant.speechTimer = 3.2;
      applicant.leaving = true;
      applicant.facing = -1;
    }

    const next = boothStep + 1;
    setBoothStep(next);
    if (next >= 3) {
      setPromptLine('没有极权大屏、没有当面拒绝，只有体面的“为你好”和桌上的红章——13,000 人中仅 6 人完成登记。');
    } else {
      setPromptLine(`第 ${next} 位申请者“自愿”转身离开了。继续叫下一位上前。`);
    }
  };

  // Act 5 commit chosen framing for current round
  const handleAct5Commit = (choiceId: string) => {
    if (!act5CurrentRound || !act5PendingTarget) return;
    const targetData = act5CurrentRound.targets[act5PendingTarget];
    const choice = targetData?.captionChoices.find((c) => c.id === choiceId);
    if (!choice) return;

    const targetZone = hotspots.find((z) => z.id === act5PendingTarget);
    const sx = targetZone ? targetZone.x + targetZone.w / 2 : 460;
    const sy = targetZone ? targetZone.y + targetZone.h / 2 : 260;

    const isWithhold = choice.graphic === 'withheld' || choice.graphic === 'off-booth';
    const nextSupportAfterPlayer = Math.max(0, Math.min(12, act5Support + choice.supportDelta));
    const nextShots: ContactShot[] = [
      ...act5Shots,
      {
        round: act5CurrentRound.round,
        graphic: choice.graphic,
        headline: choice.headline,
        subline: choice.subline,
        strategyName: choice.strategyName,
        spectrum: choice.spectrum,
        supportDelta: choice.supportDelta,
        note: choice.note,
        stamp: choice.stamp,
      },
    ];

    setAct5PendingTarget(null);
    setAct5Shots(nextShots);

    triggerTvBroadcast(
      sx,
      sy,
      {
        graphic: choice.graphic,
        headline: choice.headline,
        subline: choice.subline,
        accent: isWithhold ? 'dark' : choice.spectrum > 40 ? 'red' : choice.spectrum < -40 ? 'blue' : 'green',
        stamp: choice.stamp,
        poweredOff: choice.graphic === 'withheld',
      },
      () => {
        if (choice.supportDelta >= 2) playSound('crowd_cheer');
        else if (choice.supportDelta === 0) playSound('backfire');
        else playSound('page');

        const voter = simRef.current.peeps.find((p) => p.id === 'voter-4');
        if (voter) {
          voter.speech = choice.reactionQuote;
          voter.speechTimer = 4.2;
        }

        const nextIdx = act5RoundIdx + 1;
        if (nextIdx < ACT5_ROUNDS.length) {
          const upcoming = ACT5_ROUNDS[nextIdx];
          const afterOpponent = Math.max(0, Math.min(12, nextSupportAfterPlayer + upcoming.opponentShock));
          setAct5Support(afterOpponent);
          setAct5RoundIdx(nextIdx);
          setAct5Feedback(`${choice.note} ${upcoming.opponentLog}`);
          setPromptLine(upcoming.prompt);
        } else {
          setAct5Support(nextSupportAfterPlayer);
          setAct5RoundIdx(ACT5_ROUNDS.length);
          const passed = nextSupportAfterPlayer >= 8;
          setAct5Feedback(choice.note);
          setPromptLine(
            passed
              ? `投票结束：${nextSupportAfterPlayer} / 12 票，荧光汽水监管法案通过！现在去暗房冲洗你的 4 张底片。`
              : `投票结束：${nextSupportAfterPlayer} / 12 票（差 ${8 - nextSupportAfterPlayer} 票），法案未能通过。去暗房看看你的 4 张底片吧。`,
          );
        }
      },
    );
  };

  // Main 60fps canvas animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = FACTS_CANVAS_W * dpr;
    canvas.height = FACTS_CANVAS_H * dpr;

    let raf = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      const sim = simRef.current;
      sim.time += dt;
      sim.shutterFlash = Math.max(0, sim.shutterFlash - dt * 4.5);
      sim.staticFlash = Math.max(0, sim.staticFlash - dt * 3.8);
      sim.stampPulse = Math.max(0, sim.stampPulse - dt * 3.2);

      if (sim.flyingShot) {
        sim.flyingShot.progress = Math.min(1, sim.flyingShot.progress + dt * 4.2);
      }

      // Gentle Peep ambient wandering & timers
      for (const p of sim.peeps) {
        if (p.speechTimer && p.speechTimer > 0) p.speechTimer = Math.max(0, p.speechTimer - dt);
        if (p.fireTimer && p.fireTimer > 0) p.fireTimer = Math.max(0, p.fireTimer - dt);
        if (p.scalePop && p.scalePop > 0) p.scalePop = Math.max(0, p.scalePop - dt * 3.2);

        if (p.leaving) {
          p.vx = -96;
          p.x += p.vx * dt;
          p.bobPhase += dt * 11;
          if (p.x < -30) p.x = -40;
          continue;
        }

        if (!p.pinned) {
          const dx = p.homeX + Math.sin(sim.time * 0.7 + p.bobPhase) * 14 - p.x;
          const dy = p.homeY + Math.cos(sim.time * 0.55 + p.bobPhase * 1.3) * 6 - p.y;
          p.vx = dx * 1.5;
          p.vy = dy * 1.5;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (Math.hypot(p.vx, p.vy) > 4) p.bobPhase += dt * 6;
        }
      }

      const state: FactsRenderState = {
        mode,
        subPhase,
        time: sim.time,
        peeps: sim.peeps,
        tv: sim.tv,
        hotspots,
        hoveredHotspot: sim.hoveredHotspot,
        pointer: sim.pointer,
        zoomMode,
        cameraDisabled:
          (mode === 'act4' && subPhase === 'booth') ||
          Boolean(act5PendingTarget) ||
          (mode === 'act5' && act5RoundIdx >= ACT5_ROUNDS.length),
        shutterFlash: sim.shutterFlash,
        staticFlash: sim.staticFlash,
        flyingShot: sim.flyingShot,
        replayTime,
        boothRegistered: 6,
        boothTurnedAway: boothStep,
        clerkSpeech: sim.clerkSpeech,
        stampPulse: sim.stampPulse,
        act5Support,
        act5Total: 12,
        act5Round: act5RoundIdx + 1,
        opponentBroadcast: act5CurrentRound
          ? {
              label: act5CurrentRound.opponentLabel,
              headline: act5CurrentRound.opponentHeadline,
              subline: act5CurrentRound.opponentSubline,
              graphic: act5CurrentRound.opponentGraphic,
              pulse: 0,
            }
          : null,
        sandboxPreset,
      };

      ctx.save();
      ctx.scale(dpr, dpr);
      renderFactsCanvas(ctx, state);
      ctx.restore();

      raf = window.requestAnimationFrame(frame);
    };

    raf = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(raf);
  }, [
    mode,
    subPhase,
    hotspots,
    zoomMode,
    replayTime,
    boothStep,
    act5Support,
    act5RoundIdx,
    act5PendingTarget,
    act5CurrentRound,
    sandboxPreset,
  ]);

  const toCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * FACTS_CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * FACTS_CANVAS_H,
    };
  };

  const findHitZone = (x: number, y: number): HotspotZone | null => {
    // Prefer tighter overlapping zone (e.g. only-pos inside all-lab when in tight zoom)
    const hits = hotspots.filter((z) => x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h);
    if (hits.length === 0) return null;
    if (hits.length === 1) return hits[0];
    if (zoomMode === 'tight') {
      return hits.reduce((a, b) => (a.w * a.h < b.w * b.h ? a : b));
    }
    return hits.reduce((a, b) => (a.w * a.h > b.w * b.h ? a : b));
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const { x, y } = toCanvasCoords(e);
    simRef.current.pointer = { x, y, inside: true };
    const hit = findHitZone(x, y);
    if (hit?.id !== simRef.current.hoveredHotspot?.id && hit) {
      playSound('hover');
    }
    simRef.current.hoveredHotspot = hit;
  };

  const handlePointerLeave = () => {
    simRef.current.pointer.inside = false;
    simRef.current.hoveredHotspot = null;
  };

  const handleCanvasClick = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode === 'act4' && subPhase === 'booth') return;
    if (act5PendingTarget || (mode === 'act5' && act5RoundIdx >= ACT5_ROUNDS.length)) return;
    const { x, y } = toCanvasCoords(e);
    const hit = findHitZone(x, y);
    if (hit) {
      handleShootZone(hit, x, y);
    } else {
      playSound('click');
    }
  };

  const handleFinishAct5 = () => {
    const avgSpectrum =
      act5Shots.length > 0
        ? Math.round(act5Shots.reduce((acc, s) => acc + s.spectrum, 0) / act5Shots.length)
        : 0;
    onFinish({
      shots: act5Shots,
      finalSupport: act5Support,
      totalVoters: 12,
      passed: act5Support >= 8,
      avgSpectrum,
    });
  };

  const actTitleBadge =
    mode === 'act1'
      ? '第一卷 · 事实自己说话？'
      : mode === 'act2'
        ? subPhase === 'casino'
          ? '第二卷 A · 同一笔账'
          : '第二卷 B · 同一段录像'
        : mode === 'act3'
          ? subPhase === 'doubt'
            ? '第三卷 A · 拖延监管'
            : '第三卷 B · 强推上市'
          : mode === 'act4'
            ? subPhase === 'norm'
              ? '第四卷 A · 披露与规范'
              : '第四卷 B · 无大屏的窗口'
            : mode === 'act5'
              ? act5CurrentRound
                ? `第五卷 · ${act5CurrentRound.title}`
                : '第五卷 · 投票结束'
              : '自由取景广场 · 沙盒';

  const canProceedAct1 = act1TriedVault;
  const canSwitchAct2B = act2LabelsTried.revenue && act2LabelsTried.loss;
  const canProceedAct2 = act2FreezeTried.attack && act2FreezeTried.defense;
  const canProceedAct4A = act4PosterDone && act4NormDone;

  return (
    <div className="slide facts-stage-slide">
      {/* 极简顶部标题行：绝不剧透理论词 */}
      <header className="facts-topbar">
        <div className="facts-topbar-left">
          <span className="facts-act-pill">{actTitleBadge}</span>

          {(mode === 'act3' || mode === 'sandbox') && (
            <div className="facts-lens-toggle" role="group" aria-label="镜头焦距切换">
              <button
                type="button"
                className={zoomMode === 'wide' ? 'facts-mini-btn facts-mini-btn--active' : 'facts-mini-btn'}
                onClick={() => {
                  setZoomMode('wide');
                  playSound('zoom_click');
                }}
              >
                <ZoomOut size={13} aria-hidden="true" />
                <span>广角 28mm</span>
              </button>
              <button
                type="button"
                className={zoomMode === 'tight' ? 'facts-mini-btn facts-mini-btn--active' : 'facts-mini-btn'}
                onClick={() => {
                  setZoomMode('tight');
                  playSound('zoom_click');
                }}
              >
                <ZoomIn size={13} aria-hidden="true" />
                <span>特写 85mm（裁切）</span>
              </button>
            </div>
          )}

          {mode === 'sandbox' && (
            <div className="facts-lens-toggle" role="group" aria-label="沙盒场景预设">
              {(
                [
                  ['rumor', '谣言广场'],
                  ['science', '科研听证'],
                  ['health', '健康习惯'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={sandboxPreset === key ? 'facts-mini-btn facts-mini-btn--active' : 'facts-mini-btn'}
                  onClick={() => {
                    setSandboxPreset(key);
                    playSound('toggle');
                  }}
                >
                  {label}
                </button>
              ))}
              <button
                type="button"
                className="facts-mini-btn"
                title="清空画面并复原广场"
                onClick={() => {
                  playSound('click');
                  simRef.current.peeps = makeInitialPeeps('sandbox', 'main', sandboxPreset);
                  simRef.current.tv = {
                    graphic: 'idle',
                    headline: '广场已复位',
                    subline: '随时拍摄对比不同策略',
                    accent: 'neutral',
                  };
                }}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>复位</span>
              </button>
              <button
                type="button"
                className="facts-mini-btn"
                title="掐断电视信号"
                onClick={() => {
                  playSound('power_off');
                  simRef.current.tv = {
                    graphic: 'withheld',
                    headline: '信号已掐断',
                    subline: '选择性隐匿画面',
                    accent: 'dark',
                    poweredOff: true,
                  };
                }}
              >
                <EyeOff size={13} aria-hidden="true" />
                <span>黑屏隐匿</span>
              </button>
            </div>
          )}
        </div>

        {/* 右上/右下风格统一的可选真实案卷入口 */}
        <button
          type="button"
          className="facts-archive-trigger"
          onClick={() => {
            playSound('page');
            setArchiveOpen(true);
          }}
        >
          <FolderOpen size={14} aria-hidden="true" />
          <span>真实案卷</span>
        </button>
      </header>

      {/* 核心 920×392 取景广场 Canvas */}
      <div className="facts-canvas-shell">
        <canvas
          ref={canvasRef}
          className={
            mode === 'act4' && subPhase === 'booth'
              ? 'facts-canvas'
              : 'facts-canvas facts-canvas--camera'
          }
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          onClick={handleCanvasClick}
          aria-label="城邦广场互动画面"
        />

        {/* 第 5 幕：拍下真实目标后，紧贴底部浮出极简标题/剪辑决策条 */}
        {mode === 'act5' && act5PendingTarget && act5CurrentRound?.targets[act5PendingTarget] && (
          <div className="facts-act5-picker" role="region" aria-label="选择呈现方式">
            <div className="facts-act5-picker-head">
              <span>
                <Camera size={14} aria-hidden="true" /> 已拍下：{act5CurrentRound.targets[act5PendingTarget].targetName}
              </span>
              <button
                type="button"
                className="facts-act5-cancel"
                onClick={() => {
                  playSound('click');
                  setAct5PendingTarget(null);
                }}
              >
                换个目标重拍
              </button>
            </div>
            <div className="facts-act5-choice-row">
              {act5CurrentRound.targets[act5PendingTarget].captionChoices.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  className="facts-act5-choice-btn"
                  onClick={() => handleAct5Commit(ch.id)}
                >
                  <strong>{ch.buttonLabel}</strong>
                  <span>{ch.tagHint}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 底部极简叙事与操作带（绝不臃肿，1-2 句人话 + 当前唯一核心操作） */}
      <footer className="facts-bottom-strip">
        <div className="facts-prompt-copy">
          <p>{promptLine}</p>
          {mode === 'act5' && act5Feedback && <p className="facts-prompt-sub">{act5Feedback}</p>}
          {mode === 'act1' && act1TriedPeace && !act1TriedVault && (
            <p className="facts-prompt-sub">提示：点击左侧【蓝莓公仓】试试权威铁证辟谣。</p>
          )}
        </div>

        <div className="facts-bottom-actions">
          {/* ACT 1 */}
          {mode === 'act1' && canProceedAct1 && (
            <HandButton size="sm" rays onClick={() => onFinish()}>
              继续：同一秒钟 →
            </HandButton>
          )}

          {/* ACT 2A: Casino Label Sticker Toggle */}
          {mode === 'act2' && subPhase === 'casino' && act2SnappedCasino && (
            <div className="facts-inline-controls">
              {ACT2A_CAPTIONS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={
                    act2LabelsTried[c.id]
                      ? 'facts-label-sticker facts-label-sticker--done'
                      : 'facts-label-sticker'
                  }
                  onClick={() => handleSelectCasinoLabel(c.id)}
                >
                  {c.label}
                </button>
              ))}
              {canSwitchAct2B && (
                <HandButton
                  size="sm"
                  rays
                  onClick={() => {
                    playSound('page');
                    setSubPhase('freeze');
                  }}
                >
                  看下一段录像 →
                </HandButton>
              )}
            </div>
          )}

          {/* ACT 2B: 3-Second Scrub Slider */}
          {mode === 'act2' && subPhase === 'freeze' && (
            <div className="facts-inline-controls">
              <label className="facts-scrub-wrap">
                <span>录像时间 {replayTime.toFixed(1)}s</span>
                <input
                  type="range"
                  min={0.2}
                  max={2.8}
                  step={0.1}
                  value={replayTime}
                  onChange={(e) => {
                    setReplayTime(Number(e.target.value));
                    playSound('tick');
                  }}
                />
              </label>
              <button
                type="button"
                className="facts-label-sticker"
                onClick={() => {
                  const zone = hotspots[0];
                  if (zone) handleShootZone(zone, zone.x + zone.w / 2, zone.y + zone.h / 2);
                }}
              >
                <Camera size={13} aria-hidden="true" /> 拍此帧
              </button>
              {canProceedAct2 && (
                <HandButton size="sm" rays onClick={() => onFinish()}>
                  继续：白大褂的角落 →
                </HandButton>
              )}
            </div>
          )}

          {/* ACT 3 */}
          {mode === 'act3' && subPhase === 'doubt' && act3DoubtDone && (
            <HandButton
              size="sm"
              rays
              onClick={() => {
                playSound('page');
                setSubPhase('certainty');
              }}
            >
              接手委托 B（新药送审） →
            </HandButton>
          )}
          {mode === 'act3' && subPhase === 'certainty' && act3CertaintyDone && (
            <HandButton size="sm" rays onClick={() => onFinish()}>
              继续：大屏之外 →
            </HandButton>
          )}

          {/* ACT 4A */}
          {mode === 'act4' && subPhase === 'norm' && canProceedAct4A && (
            <HandButton
              size="sm"
              rays
              onClick={() => {
                setSubPhase('booth');
              }}
            >
              关掉大屏，看角落窗口 →
            </HandButton>
          )}

          {/* ACT 4B: Street-level booth steps */}
          {mode === 'act4' && subPhase === 'booth' && boothStep < 3 && (
            <HandButton size="sm" variant="gold" rays onClick={handleAdvanceBooth}>
              {boothStep === 0 ? '叫第一位申请者上前' : `叫第 ${boothStep + 1} 位申请者上前`}
            </HandButton>
          )}
          {mode === 'act4' && subPhase === 'booth' && boothStep >= 3 && (
            <HandButton size="sm" rays onClick={() => onFinish()}>
              终局试炼：善意的执镜人 →
            </HandButton>
          )}

          {/* ACT 5 Done */}
          {mode === 'act5' && act5RoundIdx >= ACT5_ROUNDS.length && (
            <HandButton size="sm" variant="gold" rays onClick={handleFinishAct5}>
              冲洗我的 4 张底片 →
            </HandButton>
          )}

          {/* SANDBOX */}
          {mode === 'sandbox' && (
            <HandButton size="sm" rays onClick={() => onFinish()}>
              查看底片与结语 →
            </HandButton>
          )}
        </div>
      </footer>

      <CaseArchiveDialog
        group={CASE_ARCHIVES[mode]}
        open={archiveOpen}
        onClose={() => setArchiveOpen(false)}
      />

      {/* 屏幕阅读器友好提示：允许无鼠标用户直接查看可用案卷 */}
      <span className="visually-hidden">
        <BookOpen size={12} /> 按页面右上角“真实案卷”可查看原书历史案例。
      </span>
    </div>
  );
}
