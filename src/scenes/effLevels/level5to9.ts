import {
  bounceBuddy,
  createBuddy,
  drawElasticRope,
  drawHeldItem,
  drawParticles,
  drawPolygonBuddy,
  pointToSegmentDist,
  sayBubble,
  spawnFloatText,
  spawnParticles,
  updateBuddyPhysics,
  updateParticles,
  type HeldItem,
  type Particle,
  type PolygonBuddy,
} from '../../core/polygonArt';
import { playSound } from '../../core/sound';
import { TOWN_H, TOWN_W, type LevelActionButton, type LevelController, type LevelHUDState } from './types';

// ============================================================================
// 第 5 关 · 自由交换的魔法（帕累托改进：0 新增投入，总产出翻三倍！）
// ============================================================================
export function createLevel5(): LevelController {
  interface Trader {
    buddy: PolygonBuddy;
    wants: 'blueGem' | 'yellowGem';
    traded: boolean;
    partnerId?: string;
  }

  interface FlyingGem {
    item: HeldItem;
    x0: number;
    y0: number;
    x1: number;
    y1: number;
    prog: number;
    arcH: number;
  }

  let traders: Trader[] = [];
  let links: Array<{ a: number; b: number; twang: number }> = [];
  let flying: FlyingGem[] = [];
  let particles: Particle[] = [];
  let dragIdx = -1;
  let selectedIdx = -1;
  let dragPos = { x: 0, y: 0 };
  let hoverIdx = -1;
  let emitHUD: (hud: LevelHUDState) => void = () => {};
  let lastKey = '';

  function tradedPairs() {
    return links.length;
  }

  function pushHUD(force = false) {
    const pairs = tradedPairs();
    const score = 6 + pairs * 4; // 6 -> 10 -> 14 -> 18
    const key = `${pairs}`;
    if (!force && key === lastKey) return;
    lastKey = key;

    const btn: LevelActionButton = {
      id: 'auto-pair',
      label: pairs < 3 ? '✨ 帮一对牵线交换' : '↺ 再玩一次交换',
      variant: pairs < 3 ? 'gold' : 'default',
    };

    if (pairs === 0) {
      emitHUD({
        badgeText: '新增投入 0○ · 小镇幸福总产出 6★',
        badgeTone: 'neutral',
        headline: '路线规划总翻车？那干脆放手，让大家自由交换吧！',
        body: '蓝方块手里拿着黄三角糖，黄三角手里拿着蓝方糖——各自都只值 1★。把任意一对不同颜色的小短腿连起来（拖动或依次点两只）试试！',
        inlineButtons: [btn],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else if (pairs < 3) {
      emitHUD({
        badgeText: `新增投入 0○ · 总产出 6★ → ${score}★！`,
        badgeTone: 'gold',
        headline: `太神奇了！一分钱没多花，幸福总产出跳到了 ${score}★`,
        body: '两个小短腿换完各自心仪的宝贝，立刻双双开心蹦跳。把剩下的小家伙也两两牵上线吧！',
        inlineButtons: [btn],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else {
      emitHUD({
        badgeText: '新增投入 0○ · 总产出 6★ → 18★（翻了 3 倍！）',
        badgeTone: 'teal',
        headline: '零新增资源，总产出凭空翻了三倍——这就是市场的魔法',
        body: '不需要多造一块蛋糕，只要允许自由交换，把东西送到更珍惜它的人手里，所有人就能同时变好。难怪经济学家如此迷恋市场模型！',
        caseNote: '在经济学里，这叫“自愿交换带来帕累托改进”——但别急着庆祝，市场里藏着一个致命前提……',
        inlineButtons: [btn],
        canAdvance: true,
        advanceLabel: '下一关：混进两个空壳骗子 →',
      });
    }
  }

  function tryConnect(i: number, j: number) {
    if (i === j || i < 0 || j < 0) return;
    const a = traders[i];
    const b = traders[j];
    if (!a || !b || a.traded || b.traded) return;
    if (a.buddy.species === b.buddy.species) {
      bounceBuddy(a.buddy, 0.5);
      bounceBuddy(b.buddy, 0.5);
      sayBubble(a.buddy, '咱俩手里一样呀', 1.6);
      playSound('click');
      return;
    }

    // Perform magical crisscrossing gem exchange!
    a.traded = true;
    b.traded = true;
    links.push({ a: i, b: j, twang: 1 });
    const itemA = a.buddy.held ?? 'none';
    const itemB = b.buddy.held ?? 'none';
    a.buddy.held = 'none';
    b.buddy.held = 'none';

    flying.push(
      { item: itemA, x0: a.buddy.x, y0: a.buddy.y, x1: b.buddy.x, y1: b.buddy.y, prog: 0, arcH: -48 },
      { item: itemB, x0: b.buddy.x, y0: b.buddy.y, x1: a.buddy.x, y1: a.buddy.y, prog: 0, arcH: 48 },
    );

    playSound('rope_snap');
    setTimeout(() => {
      a.buddy.held = a.wants;
      b.buddy.held = b.wants;
      a.buddy.mood = 'excited';
      b.buddy.mood = 'excited';
      bounceBuddy(a.buddy, 1.15);
      bounceBuddy(b.buddy, 1.15);
      sayBubble(a.buddy, '正合我意！', 2.0);
      sayBubble(b.buddy, '太棒啦！', 2.0);
      spawnParticles(particles, a.buddy.x, a.buddy.y - 10, '#FFD84D', 6, 'star');
      spawnParticles(particles, b.buddy.x, b.buddy.y - 10, '#FFD84D', 6, 'star');
      spawnFloatText(particles, a.buddy.x, a.buddy.y - 30, '1★→3★', '#1F8A70');
      spawnFloatText(particles, b.buddy.x, b.buddy.y - 30, '1★→3★', '#1F8A70');
      playSound('poly_pop', { step: links.length * 2 });
      if (links.length === 3) {
        playSound('light_chord');
      }
      pushHUD(true);
    }, 360);
  }

  function setup() {
    traders = [];
    links = [];
    flying = [];
    particles = [];
    dragIdx = -1;
    selectedIdx = -1;
    lastKey = '';

    const cx = 460;
    const cy = 182;
    const rx = 205;
    const ry = 112;
    const specs: Array<{ sp: 'square' | 'triangle'; ang: number }> = [
      { sp: 'square', ang: Math.PI * 0.85 },
      { sp: 'triangle', ang: Math.PI * 0.15 },
      { sp: 'square', ang: Math.PI * 1.15 },
      { sp: 'triangle', ang: Math.PI * 1.85 },
      { sp: 'square', ang: Math.PI * 1.5 },
      { sp: 'triangle', ang: Math.PI * 0.5 },
    ];
    specs.forEach((s, i) => {
      const x = cx + Math.cos(s.ang) * rx;
      const y = cy + Math.sin(s.ang) * ry;
      const isSq = s.sp === 'square';
      const b = createBuddy(`t5-${i}`, s.sp, x, y, {
        size: 1.18,
        mood: 'neutral',
        held: isSq ? 'yellowGem' : 'blueGem',
      });
      if (i === 0) sayBubble(b, '想要蓝色方糖…', 2.8);
      if (i === 1) sayBubble(b, '想要黄色三角糖…', 2.8);
      traders.push({
        buddy: b,
        wants: isSq ? 'blueGem' : 'yellowGem',
        traded: false,
      });
    });
    pushHUD(true);
  }

  return {
    chapter: 5,
    tag: '05 · 自由交换的魔法',
    init(onHUD) {
      emitHUD = onHUD;
      setup();
    },
    update(dt, _t, pointer, reducedMotion) {
      updateParticles(particles, dt);

      hoverIdx = -1;
      traders.forEach((tr, idx) => {
        const b = tr.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);
        if (Math.hypot(pointer.x - b.x, pointer.y - b.y) < 34) {
          hoverIdx = idx;
        }
        const gx = pointer.x > 0 ? pointer.x - b.x : 460 - b.x;
        const gy = pointer.y > 0 ? pointer.y - b.y : 180 - b.y;
        const d = Math.hypot(gx, gy) || 1;
        b.gazeX = (gx / d) * 1.8;
        b.gazeY = (gy / d) * 1.4;
      });

      links.forEach((lk) => {
        if (lk.twang > 0) lk.twang = Math.max(0, lk.twang - dt * 2.2);
      });

      for (let i = flying.length - 1; i >= 0; i -= 1) {
        flying[i].prog += dt * 2.8;
        if (flying[i].prog >= 1) flying.splice(i, 1);
      }
    },
    draw(ctx, t, reducedMotion) {
      // Soft meadow ring
      ctx.save();
      ctx.fillStyle = '#FAF8F4';
      ctx.beginPath();
      ctx.ellipse(460, 182, 315, 146, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Whisper guide on first trade
      if (links.length === 0 && dragIdx < 0) {
        const a = traders[0].buddy;
        const b = traders[1].buddy;
        drawElasticRope(ctx, a.x, a.y, b.x, b.y, t, { color: '#D7D0C4', width: 2.2, dashed: true, sag: 8 });
        ctx.save();
        ctx.fillStyle = '#8F877B';
        ctx.font = '700 12px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('在蓝方块和黄三角之间拉一条线交换', 460, (a.y + b.y) * 0.5 - 8);
        ctx.restore();
      }

      // Draw completed trade threads
      links.forEach((lk) => {
        const a = traders[lk.a].buddy;
        const b = traders[lk.b].buddy;
        drawElasticRope(ctx, a.x, a.y, b.x, b.y, t, {
          color: '#EAB22C',
          width: 3.6,
          sag: 10,
          twang: lk.twang,
          flowOffset: reducedMotion ? undefined : t * 40,
        });
      });

      // Live drawing rope
      if (dragIdx >= 0) {
        const orig = traders[dragIdx].buddy;
        drawElasticRope(ctx, orig.x, orig.y, dragPos.x, dragPos.y, t, {
          color: '#EAB22C',
          width: 4.5,
          sag: 6,
        });
      }

      // Selection ring
      if (selectedIdx >= 0 && traders[selectedIdx] && !traders[selectedIdx].traded) {
        const sb = traders[selectedIdx].buddy;
        ctx.save();
        ctx.strokeStyle = '#EAB22C';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.arc(sb.x, sb.y, 28, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Draw buddies
      [...traders]
        .sort((a, b) => a.buddy.y - b.buddy.y)
        .forEach((tr) => drawPolygonBuddy(ctx, tr.buddy, t, reducedMotion));

      // Draw mid-air crisscrossing gems!
      flying.forEach((fg) => {
        const u = Math.min(1, fg.prog);
        const mx = (fg.x0 + fg.x1) * 0.5;
        const my = (fg.y0 + fg.y1) * 0.5 + fg.arcH;
        const inv = 1 - u;
        const gx = inv * inv * fg.x0 + 2 * inv * u * mx + u * u * fg.x1;
        const gy = inv * inv * fg.y0 + 2 * inv * u * my + u * u * fg.y1;
        drawHeldItem(ctx, fg.item, gx, gy, 1.15);
      });

      drawParticles(ctx, particles);
    },
    onPointerDown(x, y) {
      if (hoverIdx >= 0 && !traders[hoverIdx].traded) {
        if (selectedIdx >= 0 && selectedIdx !== hoverIdx) {
          const prev = selectedIdx;
          selectedIdx = -1;
          tryConnect(prev, hoverIdx);
          return;
        }
        dragIdx = hoverIdx;
        dragPos = { x, y };
        bounceBuddy(traders[hoverIdx].buddy, 0.55);
        playSound('click');
      } else {
        selectedIdx = -1;
      }
    },
    onPointerMove(x, y) {
      if (dragIdx >= 0) {
        dragPos = { x, y };
        playSound('rope_draw');
      }
    },
    onPointerUp(x, y) {
      if (dragIdx >= 0) {
        const src = dragIdx;
        dragIdx = -1;
        let hit = -1;
        traders.forEach((tr, idx) => {
          if (idx !== src && !tr.traded && Math.hypot(x - tr.buddy.x, y - tr.buddy.y) < 42) {
            hit = idx;
          }
        });
        if (hit >= 0) {
          selectedIdx = -1;
          tryConnect(src, hit);
        } else {
          // Treat short click as select-first-buddy
          selectedIdx = src;
        }
      }
    },
    onAction(actionId) {
      if (actionId === 'auto-pair') {
        if (links.length >= 3) {
          setup();
          playSound('toggle');
          return;
        }
        const sq = traders.findIndex((t) => !t.traded && t.buddy.species === 'square');
        const tri = traders.findIndex((t) => !t.traded && t.buddy.species === 'triangle');
        if (sq >= 0 && tri >= 0) tryConnect(sq, tri);
      }
    },
    getCursor() {
      if (dragIdx >= 0) return 'crosshair';
      if (hoverIdx >= 0 && !traders[hoverIdx].traded) return 'pointer';
      return 'default';
    },
  };
}

// ============================================================================
// 第 6 关 · 混进两个「空壳骗子」（先猜，再亲眼看阿克洛夫柠檬市场雪崩！）
// ============================================================================
export function createLevel6(): LevelController {
  interface MarketActor {
    buddy: PolygonBuddy;
    role: 'buyer' | 'honest' | 'lemon';
    homeX: number;
    homeY: number;
    targetX: number;
    targetY: number;
    exited: boolean;
    burned: boolean;
  }

  let actors: MarketActor[] = [];
  let activePairs: Array<{ bIdx: number; sIdx: number; fake: boolean; flash: number }> = [];
  let particles: Particle[] = [];
  let prediction: '20' | '50' | '0' | null = null;
  let round = 0; // 0 = waiting prediction, 1..4 = unraveling rounds
  let autoTimer = 0;
  let emitHUD: (hud: LevelHUDState) => void = () => {};

  function pushHUD() {
    if (round === 0) {
      emitHUD({
        badgeText: '10 位交易者 · 其中混入 2 只空壳红五边',
        badgeTone: 'gold',
        headline: '先猜一猜：只混进 20% 假货，4 轮之后市场会怎样？',
        body: '右边 6 位卖手里，4 只黄三角拿着真星 ★，只有 2 只红五边偷偷拿着外观一模一样的「空壳假星」。选一个你的直觉预测，看看自由市场怎么演化！',
        inlineButtons: [
          { id: 'pred-20', label: '大概只少 20% 成交', variant: 'default' },
          { id: 'pred-50', label: '会少掉一半左右', variant: 'default' },
          { id: 'pred-0', label: '直接雪崩冻死归零', variant: 'coral' },
        ],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
      return;
    }

    if (round === 1) {
      emitHUD({
        badgeText: '第 1 / 4 轮 · 2 位买家踩雷空壳！',
        badgeTone: 'gold',
        headline: '第 1 轮：两位蓝方块敲开星星——咚咔，里面是空的！',
        body: '“怎么买到假货了？”吃亏的买家立刻学乖了：既然可能买到空壳，下一轮我只肯出半价！',
        inlineButtons: [{ id: 'next-round', label: '看第 2 轮反应 →', variant: 'gold' }],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else if (round === 2) {
      emitHUD({
        badgeText: '第 2 / 4 轮 · 诚实黄三角开始退场！',
        badgeTone: 'coral',
        headline: '第 2 轮：买家压价，手里拿真星的黄三角觉得太亏——走了！',
        body: '造一颗真星要花真功夫，半价根本卖不起！两位诚实的黄三角委屈地退到场外，留在场上的假货比例反而从 33% 飙到了 50%！',
        inlineButtons: [{ id: 'next-round', label: '看第 3 轮 →', variant: 'coral' }],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else if (round === 3) {
      emitHUD({
        badgeText: '第 3 / 4 轮 · 假货占比超过一半！',
        badgeTone: 'coral',
        headline: '第 3 轮：场上假货越来越多，剩下的诚实卖家也撤了',
        body: '蓝方块再次敲开空壳，彻底失去耐心；最后两只诚实的黄三角见势不妙，也抱着真星远远躲开。',
        inlineButtons: [{ id: 'next-round', label: '看第 4 轮结局 →', variant: 'coral' }],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else {
      const hitTxt =
        prediction === '0'
          ? '你猜中了！20% 的假货没有只带来 20% 损失，而是冻死了 100% 的市场。'
          : '出乎意料吧？你原本以为只少一部分，结果 20% 的假货冻死了 100% 的交易。';
      emitHUD({
        badgeText: '第 4 / 4 轮 · 成交 0★（市场彻底冻死）',
        badgeTone: 'coral',
        headline: hitTxt,
        body: '场上明明还站着想买的蓝方块和有真货的黄三角，却再也没人敢连出一根线——没有信息与信任托底，自由市场会自己把自己冻死。',
        caseNote: '1970 年诺奖得主乔治·阿克洛夫提出「柠檬市场（次品市场）」：信息不对称会触发逆向选择，逐轮驱逐诚实交易者。',
        inlineButtons: [{ id: 'replay', label: '↺ 重看四轮雪崩', variant: 'default' }],
        canAdvance: true,
        advanceLabel: '下一关：怎么把死掉的市场救活？ →',
      });
    }
  }

  function advanceRound() {
    if (round >= 4) return;
    round += 1;
    autoTimer = 2.4;
    activePairs = [];

    const buyers = actors.filter((a) => a.role === 'buyer');
    const honests = actors.filter((a) => a.role === 'honest');
    const lemons = actors.filter((a) => a.role === 'lemon');

    if (round === 1) {
      // 4 pairs trade: 2 hit honest, 2 hit lemons!
      activePairs = [
        { bIdx: 0, sIdx: 4, fake: false, flash: 1 },
        { bIdx: 1, sIdx: 5, fake: false, flash: 1 },
        { bIdx: 2, sIdx: 8, fake: true, flash: 1 },
        { bIdx: 3, sIdx: 9, fake: true, flash: 1 },
      ];
      playSound('rope_snap');
      setTimeout(() => {
        if (round !== 1) return;
        playSound('hollow_clunk');
        buyers[0].buddy.mood = 'happy';
        buyers[1].buddy.mood = 'happy';
        sayBubble(buyers[0].buddy, '真星 +3★', 1.8);
        buyers[2].burned = true;
        buyers[3].burned = true;
        buyers[2].buddy.mood = 'surprised';
        buyers[3].buddy.mood = 'stuck';
        sayBubble(buyers[2].buddy, '空的？！', 2.2);
        sayBubble(buyers[3].buddy, '被骗了！', 2.2);
        lemons.forEach((l) => {
          l.buddy.revealHollow = true;
          l.buddy.mood = 'smug';
        });
        spawnParticles(particles, buyers[2].buddy.x + 18, buyers[2].buddy.y, '#BA3C4A', 7);
        spawnParticles(particles, buyers[3].buddy.x + 18, buyers[3].buddy.y, '#BA3C4A', 7);
      }, 420);
    } else if (round === 2) {
      // Buyers slash price -> 2 honest yellow triangles exit!
      honests[0].exited = true;
      honests[1].exited = true;
      honests[0].targetX = 845;
      honests[1].targetX = 845;
      honests[0].buddy.mood = 'sad';
      honests[1].buddy.mood = 'sad';
      sayBubble(honests[0].buddy, '半价太亏，不卖了…', 2.4);
      sayBubble(buyers[2].buddy, '只肯出半价！', 2.0);
      activePairs = [
        { bIdx: 0, sIdx: 6, fake: false, flash: 1 },
        { bIdx: 1, sIdx: 8, fake: true, flash: 1 },
      ];
      playSound('hollow_clunk');
      buyers[1].burned = true;
      buyers[1].buddy.mood = 'stuck';
      sayBubble(buyers[1].buddy, '又买到空壳！', 2.2);
    } else if (round === 3) {
      // Remaining 2 honest yellow triangles exit too!
      honests[2].exited = true;
      honests[3].exited = true;
      honests[2].targetX = 845;
      honests[3].targetX = 845;
      honests[2].buddy.mood = 'sad';
      honests[3].buddy.mood = 'sad';
      sayBubble(honests[2].buddy, '真货卖不动了…', 2.4);
      activePairs = [{ bIdx: 0, sIdx: 9, fake: true, flash: 1 }];
      playSound('hollow_clunk');
      buyers[0].burned = true;
      buyers[0].buddy.mood = 'stuck';
      sayBubble(buyers[0].buddy, '怎么全是假的？！', 2.2);
    } else if (round === 4) {
      // Total freeze!
      activePairs = [];
      buyers.forEach((b, idx) => {
        b.targetX = 95;
        b.buddy.mood = 'sad';
        if (idx === 1) sayBubble(b.buddy, '算了，谁也不信了', 4.0);
      });
      lemons.forEach((l, idx) => {
        l.buddy.mood = 'neutral';
        if (idx === 0) sayBubble(l.buddy, '咦，怎么没人来了？', 3.5);
      });
      playSound('thump');
    }

    pushHUD();
  }

  function setup() {
    actors = [];
    activePairs = [];
    particles = [];
    prediction = null;
    round = 0;
    autoTimer = 0;

    // 4 Blue buyers on left arc (indices 0..3)
    [76, 144, 212, 280].forEach((y, i) => {
      actors.push({
        buddy: createBuddy(`b6-${i}`, 'square', 220 + (i % 2 === 0 ? 18 : -10), y, { size: 1.06, mood: 'happy' }),
        role: 'buyer',
        homeX: 220 + (i % 2 === 0 ? 18 : -10),
        homeY: y,
        targetX: 220 + (i % 2 === 0 ? 18 : -10),
        targetY: y,
        exited: false,
        burned: false,
      });
    });

    // 4 Honest Yellow sellers (indices 4..7)
    [66, 128, 224, 286].forEach((y, i) => {
      const x = 670 + (i % 2 === 0 ? -16 : 14);
      actors.push({
        buddy: createBuddy(`h6-${i}`, 'triangle', x, y, { size: 1.06, mood: 'happy', held: 'goldStar' }),
        role: 'honest',
        homeX: x,
        homeY: y,
        targetX: x,
        targetY: y,
        exited: false,
        burned: false,
      });
    });

    // 2 Sneaky Red Pentagon lemon sellers mixed right among them (indices 8..9)
    [164, 196].forEach((y, i) => {
      const x = 642 + i * 32;
      actors.push({
        buddy: createBuddy(`l6-${i}`, 'pentagon', x, y, {
          size: 1.06,
          mood: 'smug',
          held: 'hollowStar',
          revealHollow: false,
        }),
        role: 'lemon',
        homeX: x,
        homeY: y,
        targetX: x,
        targetY: y,
        exited: false,
        burned: false,
      });
    });

    pushHUD();
  }

  return {
    chapter: 6,
    tag: '06 · 空壳骗子与雪崩',
    init(onHUD) {
      emitHUD = onHUD;
      setup();
    },
    update(dt, _t, _pointer, reducedMotion) {
      updateParticles(particles, dt);

      if (round >= 1 && round < 4) {
        autoTimer -= dt;
        if (autoTimer <= 0) {
          advanceRound();
        }
      }

      activePairs.forEach((p) => {
        if (p.flash > 0) p.flash = Math.max(0, p.flash - dt * 2.1);
      });

      actors.forEach((a) => {
        const b = a.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);
        const dx = a.targetX - b.x;
        const dy = a.targetY - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 1.5) {
          const spd = Math.min(130, d * 4.2);
          b.x += (dx / d) * spd * dt;
          b.y += (dy / d) * spd * dt;
          b.speed = spd;
          b.walkPhase += dt * 11;
        } else {
          b.speed = 0;
        }
        b.alpha = a.exited ? 0.34 : 1;
        b.gazeX = a.role === 'buyer' ? 1.8 : -1.8;
        b.gazeY = 0;
      });
    },
    draw(ctx, t, reducedMotion) {
      // Soft central market ring (turns icy pale blue when frozen in round 4!)
      ctx.save();
      ctx.fillStyle = round === 4 ? '#F3F6FA' : '#FAF8F4';
      ctx.beginPath();
      ctx.ellipse(460, 178, 350, 144, 0, 0, Math.PI * 2);
      ctx.fill();
      if (round === 4) {
        ctx.strokeStyle = '#C9D6E8';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([6, 6]);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#7E8FA8';
        ctx.font = '800 14px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('❄ 市场彻底冻结 · 0 笔成交', 460, 184);
      }
      ctx.restore();

      // Subtle column captions
      ctx.save();
      ctx.fillStyle = '#9A9389';
      ctx.font = '700 11.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('买家（蓝方块）', 216, 30);
      ctx.fillText('卖家（4 真星 + 2 空壳）', 668, 30);
      ctx.restore();

      // Active round trade lines
      activePairs.forEach((p) => {
        const a = actors[p.bIdx].buddy;
        const b = actors[p.sIdx].buddy;
        drawElasticRope(ctx, a.x, a.y, b.x, b.y, t, {
          color: p.fake ? '#DC5361' : '#52C5A7',
          width: 3.4,
          sag: 12,
          twang: p.flash,
          dashed: p.fake,
          flowOffset: p.fake || reducedMotion ? undefined : t * 44,
        });
      });

      [...actors]
        .sort((a, b) => a.buddy.y - b.buddy.y)
        .forEach((a) => drawPolygonBuddy(ctx, a.buddy, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown() {},
    onPointerMove() {},
    onPointerUp() {},
    onAction(actionId) {
      if (actionId === 'pred-20' || actionId === 'pred-50' || actionId === 'pred-0') {
        prediction = actionId === 'pred-20' ? '20' : actionId === 'pred-50' ? '50' : '0';
        playSound('stamp');
        advanceRound();
      } else if (actionId === 'next-round') {
        advanceRound();
      } else if (actionId === 'replay') {
        setup();
        playSound('toggle');
      }
    },
    getCursor() {
      return 'default';
    },
  };
}

// ============================================================================
// 第 7 关 · 不产出一颗星的「累赘」（把紫色质检小人拖进死寂市场 → 瞬间复活！）
// ============================================================================
export function createLevel7(): LevelController {
  interface Actor {
    buddy: PolygonBuddy;
    role: 'buyer' | 'honest' | 'lemon';
    coldX: number;
    coldY: number;
    warmX: number;
    warmY: number;
  }

  let actors: Actor[] = [];
  let inspector: PolygonBuddy = createBuddy('insp', 'hexagon', 460, 298, { size: 1.24, mood: 'happy' });
  let deployed = false;
  let hasDeployedOnce = false;
  let draggingInsp = false;
  let hoverInsp = false;
  let haloRadius = 0;
  let tradePulse = 0;
  let particles: Particle[] = [];
  let emitHUD: (hud: LevelHUDState) => void = () => {};
  let lastKey = '';

  function pushHUD(force = false) {
    const key = `${deployed ? 1 : 0}-${hasDeployedOnce ? 1 : 0}`;
    if (!force && key === lastKey) return;
    lastKey = key;

    const btn: LevelActionButton = {
      id: 'toggle-insp',
      label: deployed ? '把质检员请出场外试试' : '🟣 把质检小人请进中央（花费 2○）',
      variant: deployed ? 'default' : 'teal',
    };

    if (!deployed) {
      emitHUD({
        badgeText: '成交 0★ · 质检员在场外（自产 0★ · 需花 2○）',
        badgeTone: 'coral',
        headline: hasDeployedOnce
          ? '把质检员一撤走，信任光环消失，市场立刻重新结冰'
          : '这个紫六边形一颗星都不产，还白花 2○——值得请它吗？',
        body: '按第 1 关的朴素账本看，它是彻头彻尾的“冗余成本”。直接把底下的紫色质检小人拖进画布中央（或点按钮），看看会发生什么！',
        inlineButtons: [btn],
        canAdvance: hasDeployedOnce,
        advanceLabel: '下一关：漏水的桶 × 十年赛跑 →',
      });
    } else {
      emitHUD({
        badgeText: '产出 24★ ÷ 投入 2○ = 效率 12.0！（从 0 复活 ✓）',
        badgeTone: 'teal',
        headline: '自己一颗星不产的「公共底座」，让整座市场复活了！',
        body: '核验光环一撑开，空壳骗子立刻现形退场，蓝方块和黄三角重新安心连线！质检、契约、学术规范看似“只花钱不产出”，却是高效交换得以运转的地基。',
        caseNote: '正如 Peter Barnes 所说：信任本身就是市场最底层、也最昂贵的公共品——失去它，你连远距离托付都不敢做。',
        inlineButtons: [btn],
        canAdvance: true,
        advanceLabel: '下一关：漏水的桶 × 十年赛跑 →',
      });
    }
  }

  function setDeployed(next: boolean) {
    if (next === deployed) return;
    deployed = next;
    if (next) {
      hasDeployedOnce = true;
      inspector.x = 460;
      inspector.y = 172;
      inspector.mood = 'excited';
      bounceBuddy(inspector, 1.1);
      sayBubble(inspector, '核验开启！', 1.8);
      playSound('light_chord');
      spawnParticles(particles, 460, 172, '#9B7BF4', 12, 'dot');
      actors.forEach((a, idx) => {
        if (a.role === 'lemon') {
          a.buddy.revealHollow = true;
          a.buddy.mood = 'surprised';
          sayBubble(a.buddy, '哎呀露馅了！', 2.2);
        } else {
          a.buddy.mood = 'excited';
          bounceBuddy(a.buddy, 0.8);
          if (idx === 0) sayBubble(a.buddy, '安全了，开换！', 2.0);
          if (idx === 4) sayBubble(a.buddy, '真星回来了！', 2.0);
        }
      });
    } else {
      inspector.x = 460;
      inspector.y = 304;
      inspector.mood = 'neutral';
      playSound('toggle');
      actors.forEach((a) => {
        if (a.role === 'lemon') {
          a.buddy.revealHollow = false;
          a.buddy.mood = 'smug';
        } else {
          a.buddy.mood = 'sad';
        }
      });
    }
    pushHUD(true);
  }

  return {
    chapter: 7,
    tag: '07 · 隐形信任底座',
    init(onHUD) {
      emitHUD = onHUD;
      deployed = false;
      hasDeployedOnce = false;
      draggingInsp = false;
      haloRadius = 0;
      tradePulse = 0;
      particles = [];
      lastKey = '';

      inspector = createBuddy('insp', 'hexagon', 460, 304, { size: 1.24, mood: 'happy' });
      sayBubble(inspector, '拖我进场试试？', 3.0);

      actors = [];
      // 4 Blue buyers (indices 0..3)
      [74, 140, 206, 272].forEach((y, i) => {
        actors.push({
          buddy: createBuddy(`b7-${i}`, 'square', 96, y, { size: 1.04, mood: 'sad' }),
          role: 'buyer',
          coldX: 96,
          coldY: y,
          warmX: 258 + (i % 2 === 0 ? 14 : -14),
          warmY: y,
        });
      });
      // 4 Honest yellow sellers (indices 4..7)
      [74, 140, 206, 272].forEach((y, i) => {
        actors.push({
          buddy: createBuddy(`h7-${i}`, 'triangle', 824, y, {
            size: 1.04,
            mood: 'sad',
            held: 'goldStar',
            alpha: 0.42,
          }),
          role: 'honest',
          coldX: 824,
          coldY: y,
          warmX: 662 + (i % 2 === 0 ? -14 : 14),
          warmY: y,
        });
      });
      // 2 Red pentagon lemons (indices 8..9)
      [146, 208].forEach((y, i) => {
        actors.push({
          buddy: createBuddy(`l7-${i}`, 'pentagon', 460 + (i === 0 ? -42 : 42), y, {
            size: 1.02,
            mood: 'smug',
            held: 'hollowStar',
            revealHollow: false,
          }),
          role: 'lemon',
          coldX: 460 + (i === 0 ? -42 : 42),
          coldY: y,
          warmX: i === 0 ? 842 : 78,
          warmY: 312,
        });
      });

      pushHUD(true);
    },
    update(dt, _t, pointer, reducedMotion) {
      updateParticles(particles, dt);
      updateBuddyPhysics(inspector, dt, reducedMotion);

      const targetHalo = deployed ? 255 : 0;
      haloRadius += (targetHalo - haloRadius) * Math.min(1, dt * 4.5);

      hoverInsp = Math.hypot(pointer.x - inspector.x, pointer.y - inspector.y) < 38;

      if (!draggingInsp) {
        const tx = 460;
        const ty = deployed ? 172 : 304;
        inspector.x += (tx - inspector.x) * Math.min(1, dt * 8);
        inspector.y += (ty - inspector.y) * Math.min(1, dt * 8);
        inspector.speed = 0;
        inspector.tilt *= 0.85;
      } else {
        inspector.walkPhase += dt * 16;
        inspector.speed = 70;
      }

      // Periodic happy star sparks while market is alive
      if (deployed) {
        tradePulse += dt;
        if (tradePulse > 1.25) {
          tradePulse = 0;
          const idx = Math.floor(Math.random() * 4);
          const b = actors[idx].buddy;
          spawnParticles(particles, 460 + (Math.random() - 0.5) * 140, b.y, '#FFD84D', 3, 'star', reducedMotion);
          playSound('poly_pop', { step: idx + 1 });
        }
      }

      actors.forEach((a) => {
        const b = a.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);
        const tx = deployed ? a.warmX : a.coldX;
        const ty = deployed ? a.warmY : a.coldY;
        const dx = tx - b.x;
        const dy = ty - b.y;
        const d = Math.hypot(dx, dy);
        if (d > 1.5) {
          const spd = Math.min(190, d * 5.2);
          b.x += (dx / d) * spd * dt;
          b.y += (dy / d) * spd * dt;
          b.speed = spd;
          b.walkPhase += dt * 13;
        } else {
          b.speed = 0;
        }
        if (a.role === 'honest') b.alpha = deployed ? 1 : 0.42;
        if (a.role === 'lemon') b.alpha = deployed ? 0.48 : 1;
        b.gazeX = a.role === 'buyer' ? 1.8 : -1.8;
      });
    },
    draw(ctx, t, reducedMotion) {
      // Frozen or warm meadow backdrop
      ctx.save();
      ctx.fillStyle = deployed ? '#F6FBF9' : '#F3F6FA';
      ctx.beginPath();
      ctx.ellipse(460, 174, 345, 138, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Luminous Purple Verification Halo!
      if (haloRadius > 4) {
        ctx.save();
        const pulse = reducedMotion ? 0 : Math.sin(t * 2.6) * 5;
        const grad = ctx.createRadialGradient(460, 172, 12, 460, 172, haloRadius + pulse);
        grad.addColorStop(0, 'rgba(155, 123, 244, 0.17)');
        grad.addColorStop(0.65, 'rgba(82, 197, 167, 0.11)');
        grad.addColorStop(1, 'rgba(82, 197, 167, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(460, 172, haloRadius + pulse, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = 'rgba(155, 123, 244, 0.42)';
        ctx.lineWidth = 1.8;
        ctx.setLineDash([7, 7]);
        ctx.beginPath();
        ctx.arc(460, 172, haloRadius * 0.92 + pulse * 0.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
      } else {
        // Inviting target circle at center when undeployed
        ctx.save();
        ctx.strokeStyle = '#C7B8F5';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 6]);
        ctx.beginPath();
        ctx.arc(460, 172, 42 + (reducedMotion ? 0 : Math.sin(t * 3.2) * 3), 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#7E67C8';
        ctx.font = '700 11.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('把质检员拖到这里', 460, 176);
        ctx.restore();
      }

      // Cushion below when undeployed
      if (!deployed) {
        ctx.save();
        ctx.fillStyle = '#F3EEFF';
        ctx.strokeStyle = '#C9B8F7';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.roundRect(354, 276, 212, 54, 27);
        ctx.fill();
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#6D52BE';
        ctx.font = '700 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('自产 0★ · 花费 2○', 506, 308);
        ctx.restore();
      }

      // Golden trade threads roaring back when deployed!
      if (deployed) {
        for (let i = 0; i < 4; i += 1) {
          const buyer = actors[i].buddy;
          const seller = actors[i + 4].buddy;
          drawElasticRope(ctx, buyer.x, buyer.y, seller.x, seller.y, t, {
            color: '#EAB22C',
            width: 3.2,
            sag: i < 2 ? -10 : 10,
            flowOffset: reducedMotion ? undefined : t * 52,
          });
        }
      }

      // Draw all actors + Inspector
      const all = [...actors.map((a) => a.buddy), inspector].sort((a, b) => (a.dragged ? 9999 : a.y) - (b.dragged ? 9999 : b.y));
      all.forEach((b) => drawPolygonBuddy(ctx, b, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown(x, y) {
      if (Math.hypot(x - inspector.x, y - inspector.y) < 38) {
        draggingInsp = true;
        inspector.dragged = true;
        inspector.mood = 'surprised';
        inspector.lift = 16;
        playSound('click');
      }
    },
    onPointerMove(x, y) {
      if (draggingInsp) {
        inspector.x = Math.max(60, Math.min(TOWN_W - 60, x));
        inspector.y = Math.max(50, Math.min(TOWN_H - 42, y));
      }
    },
    onPointerUp(x, y) {
      if (!draggingInsp) return;
      draggingInsp = false;
      inspector.dragged = false;
      inspector.lift = 0;
      const nearCenter = Math.hypot(x - 460, y - 172) < 110;
      const wasClick = Math.hypot(x - 460, y - (deployed ? 172 : 304)) < 42;
      if (wasClick) {
        setDeployed(!deployed);
      } else {
        setDeployed(nearCenter);
      }
    },
    onAction(actionId) {
      if (actionId === 'toggle-insp') setDeployed(!deployed);
    },
    getCursor() {
      if (draggingInsp) return 'grabbing';
      if (hoverInsp) return 'grab';
      return 'default';
    },
  };
}

// ============================================================================
// 第 8 关 · 「漏水的桶」与十年赛跑（短期滴漏 vs 长期小圆芽长大复利！）
// ============================================================================
export function createLevel8(): LevelController {
  type Plan = 'leaky' | 'noleak';

  let plan: Plan = 'leaky';
  let running = false;
  let round = 0; // 0..10
  let roundTimer = 0;
  let completedPlans = new Set<Plan>();
  let squares: PolygonBuddy[] = [];
  let sprouts: PolygonBuddy[] = [];
  let grown = false;
  let particles: Particle[] = [];
  let dripTimer = 0;
  let emitHUD: (hud: LevelHUDState) => void = () => {};

  // Deterministic, super legible 10-round cumulative trajectories:
  // No-leak: constant 8★/round -> [0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80]
  // Leaky (20% drip loss): R1-3 = 6★/round (lags: 6, 12, 18!); R4 sprouts POP! -> R4=11, R5=15, R6=18, R7=20, R8=20, R9=20, R10=20 -> total 142★!
  const CUM_NOLEAK = [0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 80];
  const CUM_LEAKY = [0, 6, 12, 18, 29, 44, 62, 82, 102, 122, 142];

  function pushHUD() {
    const scoreNow = plan === 'leaky' ? CUM_LEAKY[round] : CUM_NOLEAK[round];
    const otherNow = plan === 'leaky' ? CUM_NOLEAK[round] : CUM_LEAKY[round];
    const btns: LevelActionButton[] = [
      {
        id: 'plan-noleak',
        label: '方案 A · 零损耗（不漏水）',
        active: plan === 'noleak',
        disabled: running,
      },
      {
        id: 'plan-leaky',
        label: '方案 B · 漏水管道（滴漏 20%）',
        variant: 'teal',
        active: plan === 'leaky',
        disabled: running,
      },
      {
        id: 'run-race',
        label: running ? `第 ${round} / 10 轮演进中…` : round === 10 ? '↺ 再跑 10 轮' : '▶ 开始 10 轮赛跑',
        variant: 'gold',
        disabled: running,
      },
    ];

    if (round === 0) {
      emitHUD({
        badgeText: plan === 'leaky' ? '已选：漏水管道（每送 5 滴漏 1 滴）' : '已选：零损耗（100% 留给大方块）',
        badgeTone: plan === 'leaky' ? 'teal' : 'neutral',
        headline: '右边蹲着 3 只没长腿的小圆芽——你敢用“漏水管道”浇灌它们吗？',
        body: '把资源分给角落的小圆芽，管道明显会滴答漏掉 20%；全留给左边的大方块则一滴不漏。选一套方案，点击「开始 10 轮赛跑」亲眼看结果！',
        inlineButtons: btns,
        canAdvance: completedPlans.size > 0,
        advanceLabel: '进入第 9 关：自由沙盒 →',
      });
    } else if (round <= 3) {
      emitHUD({
        badgeText: `第 ${round} / 10 轮 · 当前累计 ${scoreNow}★（对照 ${otherNow}★）`,
        badgeTone: plan === 'leaky' ? 'gold' : 'teal',
        headline:
          plan === 'leaky'
            ? '前 3 轮：漏水桶真的落后了！（18★ vs 24★）'
            : '前 3 轮：一滴不漏，零损耗方案稳稳领先！',
        body:
          plan === 'leaky'
            ? '水珠滴答漏掉，短期产出确实吃亏——大多数短视账本算到这里就宣布放弃了。继续盯着右边那 3 只小圆芽……'
            : '左边 4 个蓝方块稳产 8★/轮，完全没有损耗——但右边那 3 只干渴的小圆芽一直没能长大……',
        inlineButtons: btns,
        canAdvance: completedPlans.size > 0,
        advanceLabel: '进入第 9 关：自由沙盒 →',
      });
    } else if (round < 10) {
      emitHUD({
        badgeText: `第 ${round} / 10 轮 · 累计 ${scoreNow}★ vs ${otherNow}★`,
        badgeTone: plan === 'leaky' ? 'teal' : 'gold',
        headline:
          plan === 'leaky'
            ? '砰！！小圆芽长出小短腿，冲进广场一起交易了！'
            : '第 6 轮过去了，右边还是空荡荡，产出一直卡在原地……',
        body:
          plan === 'leaky'
            ? '第 4 轮喝饱水的小圆芽变成 3 只会走路的绿圆团，连上整座小镇网络后，产出曲线轰然反超！'
            : '零损耗方案每轮都是平平的 8★，没有新伙伴加入，增长天花板一眼望到头。',
        inlineButtons: btns,
        canAdvance: completedPlans.size > 0,
        advanceLabel: '进入第 9 关：自由沙盒 →',
      });
    } else {
      emitHUD({
        badgeText: `10 轮终点 · 漏水桶 142★ vs 零损耗 80★`,
        badgeTone: 'teal',
        headline:
          plan === 'leaky'
            ? '10 轮总账：当年“漏水 20%”的公平投入，最终反超近一倍！'
            : '10 轮结束：零损耗只拿了 80★——快切到方案 B 看看漏水桶的逆袭！',
        body: '奥肯把再分配比作“漏水的水桶”，却只算了第 1 轮的静态损耗。把账本拉长到十年，教育、健康与托底长出的新能力，会成为效率最肥沃的源泉。',
        caseNote: 'OECD 跨国 30 年追踪研究发现：更低的教育与收入鸿沟并未拖垮增长，反而显著提升了长期社会总产出。',
        inlineButtons: btns,
        canAdvance: true,
        advanceLabel: '最后一关：多边形小镇自由沙盒 →',
      });
    }
  }

  function resetEntities() {
    round = 0;
    running = false;
    grown = false;
    particles = [];
    squares = [
      createBuddy('sq8-0', 'square', 175, 96, { size: 1.06, mood: 'happy' }),
      createBuddy('sq8-1', 'square', 330, 88, { size: 1.06, mood: 'happy' }),
      createBuddy('sq8-2', 'square', 175, 206, { size: 1.06, mood: 'happy' }),
      createBuddy('sq8-3', 'square', 330, 212, { size: 1.06, mood: 'happy' }),
    ];
    sprouts = [
      createBuddy('sp8-0', 'sprout', 704, 108, { size: 1.15, mood: 'neutral', growth: 0 }),
      createBuddy('sp8-1', 'sprout', 782, 162, { size: 1.15, mood: 'neutral', growth: 0 }),
      createBuddy('sp8-2', 'sprout', 704, 216, { size: 1.15, mood: 'neutral', growth: 0 }),
    ];
    sayBubble(sprouts[1], '给我一点水…', 2.6);
  }

  function stepRound(reducedMotion: boolean) {
    round += 1;
    if (plan === 'leaky') {
      if (round <= 3) {
        sprouts.forEach((sp) => {
          sp.growth = Math.min(0.95, round * 0.31);
          sp.mood = 'happy';
          bounceBuddy(sp, 0.55);
        });
        playSound('water_drop');
        spawnParticles(particles, 518, 178, '#53B4F5', 4, 'drop', reducedMotion);
      } else if (round === 4 && !grown) {
        grown = true;
        playSound('sprout_grow');
        sprouts.forEach((sp, idx) => {
          sp.species = 'circle';
          sp.size = 1.06;
          sp.mood = 'excited';
          bounceBuddy(sp, 1.3);
          if (idx === 1) sayBubble(sp, '我长出腿啦！', 2.4);
          spawnParticles(particles, sp.x, sp.y, '#52C5A7', 9, 'leaf', reducedMotion);
          spawnParticles(particles, sp.x, sp.y - 10, '#FFD84D', 5, 'star', reducedMotion);
        });
      } else {
        playSound('poly_pop', { step: round });
        squares.forEach((sq) => bounceBuddy(sq, 0.45));
        sprouts.forEach((sp) => bounceBuddy(sp, 0.55));
        spawnFloatText(particles, 445, 92, `+${CUM_LEAKY[round] - CUM_LEAKY[round - 1]}★`, '#1F8A70');
      }
    } else {
      playSound('poly_pop', { step: 1 });
      squares.forEach((sq) => bounceBuddy(sq, 0.45));
      spawnFloatText(particles, 255, 76, '+8★', '#5B564E');
      if (round === 5) {
        sprouts.forEach((sp) => {
          sp.mood = 'sad';
        });
        sayBubble(sprouts[1], '还是长不大…', 2.4);
      }
    }

    if (round >= 10) {
      running = false;
      completedPlans.add(plan);
      if (plan === 'leaky') playSound('light_chord');
    }
    pushHUD();
  }

  return {
    chapter: 8,
    tag: '08 · 漏水桶与十年复利',
    init(onHUD) {
      emitHUD = onHUD;
      plan = 'leaky';
      completedPlans = new Set();
      resetEntities();
      pushHUD();
    },
    update(dt, _t, _pointer, reducedMotion) {
      updateParticles(particles, dt);

      if (running) {
        roundTimer -= dt;
        if (roundTimer <= 0) {
          roundTimer = 0.62;
          stepRound(reducedMotion);
        }
      }

      // Live dripping drops from leaky pipe crack!
      if (plan === 'leaky' && !grown && (running || round === 0)) {
        dripTimer -= dt;
        if (dripTimer <= 0) {
          dripTimer = 0.48;
          spawnParticles(particles, 515, 162, '#5EB9F5', 2, 'drop', reducedMotion);
        }
      }

      squares.forEach((sq) => updateBuddyPhysics(sq, dt, reducedMotion));

      // Grown green circles trot enthusiastically closer to the town center to join the trade mesh!
      const grownSpots = [
        { x: 472, y: 92 },
        { x: 540, y: 158 },
        { x: 472, y: 218 },
      ];
      sprouts.forEach((sp, idx) => {
        updateBuddyPhysics(sp, dt, reducedMotion);
        if (grown) {
          const tPos = grownSpots[idx];
          const dx = tPos.x - sp.x;
          const dy = tPos.y - sp.y;
          const d = Math.hypot(dx, dy);
          if (d > 2) {
            const spd = Math.min(185, d * 4.5);
            sp.x += (dx / d) * spd * dt;
            sp.y += (dy / d) * spd * dt;
            sp.speed = spd;
            sp.walkPhase += dt * 14;
            sp.gazeX = -1.6;
          } else {
            sp.speed = 0;
            sp.gazeX = -1.2;
          }
        }
      });
    },
    draw(ctx, t, reducedMotion) {
      // Two clean meadows
      ctx.save();
      ctx.fillStyle = '#F7F9FC';
      ctx.beginPath();
      ctx.ellipse(255, 152, 165, 108, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = grown ? '#ECF9F4' : '#FAF6EE';
      ctx.beginPath();
      ctx.ellipse(735, 160, 128, 98, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Trade mesh among blue squares
      const sqPairs = [
        [0, 1],
        [1, 3],
        [3, 2],
        [2, 0],
      ];
      sqPairs.forEach(([i, j]) => {
        drawElasticRope(ctx, squares[i].x, squares[i].y, squares[j].x, squares[j].y, t, {
          color: '#A5C0FC',
          width: 2.8,
          sag: 6,
          flowOffset: reducedMotion ? undefined : t * 34,
        });
      });

      // Pipe between left town and right sprouts (before growth!)
      if (!grown) {
        const isLeaky = plan === 'leaky';
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = isLeaky ? '#6EC3F7' : '#DCD7CE';
        ctx.lineWidth = 11;
        ctx.beginPath();
        ctx.moveTo(412, 156);
        ctx.lineTo(626, 156);
        ctx.stroke();

        if (isLeaky) {
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.6;
          ctx.setLineDash([7, 11]);
          ctx.lineDashOffset = reducedMotion ? 0 : -t * 50;
          ctx.beginPath();
          ctx.moveTo(416, 156);
          ctx.lineTo(622, 156);
          ctx.stroke();
          ctx.setLineDash([]);

          // Cute visible crack in middle of pipe
          ctx.strokeStyle = '#2B79B2';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(510, 151);
          ctx.lineTo(516, 161);
          ctx.lineTo(522, 153);
          ctx.stroke();
        }

        ctx.fillStyle = isLeaky ? '#2A76AD' : '#9B9388';
        ctx.font = '700 11.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(isLeaky ? '漏水管道（可见 −20% 滴漏）' : '管道关闭（0% 滴漏）', 518, 138);
        ctx.restore();
      } else {
        // Grown green circles linked directly into the Blue Square trade network!!
        const crossLinks: Array<[PolygonBuddy, PolygonBuddy]> = [
          [squares[1], sprouts[0]],
          [squares[1], sprouts[1]],
          [squares[3], sprouts[2]],
          [squares[3], sprouts[1]],
          [sprouts[0], sprouts[1]],
          [sprouts[1], sprouts[2]],
        ];
        crossLinks.forEach(([a, b]) => {
          drawElasticRope(ctx, a.x, a.y, b.x, b.y, t, {
            color: '#52C5A7',
            width: 3.4,
            sag: 6,
            flowOffset: reducedMotion ? undefined : t * 48,
          });
        });
      }

      // Draw all characters
      [...squares, ...sprouts]
        .sort((a, b) => a.y - b.y)
        .forEach((b) => drawPolygonBuddy(ctx, b, t, reducedMotion));

      // Ultra-clean minimal dual-curve race ribbon at bottom strip (NO heavy chart box!)
      const gx = 96;
      const gy = 336;
      const gw = 728;
      const gh = 62;
      ctx.save();
      ctx.strokeStyle = '#E5E0D7';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(gx, gy);
      ctx.lineTo(gx + gw, gy);
      ctx.stroke();

      const drawCurve = (vals: number[], upTo: number, color: string, dashed: boolean) => {
        if (upTo <= 0) return;
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = dashed ? 2.1 : 3.2;
        if (dashed) ctx.setLineDash([5, 5]);
        ctx.beginPath();
        for (let i = 0; i <= upTo; i += 1) {
          const px = gx + (i / 10) * gw;
          const py = gy - (vals[i] / 145) * gh;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.setLineDash([]);
        const ex = gx + (upTo / 10) * gw;
        const ey = gy - (vals[upTo] / 145) * gh;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(ex, ey, dashed ? 3.8 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };

      // Always draw ghost reference of the other curve gently so crossover is unmistakable!
      drawCurve(CUM_NOLEAK, round, '#8C857C', plan === 'leaky');
      drawCurve(CUM_LEAKY, round, '#1F8A70', plan === 'noleak');

      ctx.font = '700 11px "PingFang SC", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillStyle = '#1F8A70';
      ctx.fillText(`● 漏水桶累计：${CUM_LEAKY[round]}★`, gx, gy + 15);
      ctx.fillStyle = '#7E776E';
      ctx.fillText(`○ 零损耗累计：${CUM_NOLEAK[round]}★`, gx + 158, gy + 15);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#9C9488';
      ctx.fillText(`第 ${round} / 10 轮`, gx + gw, gy + 15);
      ctx.restore();

      drawParticles(ctx, particles);
    },
    onPointerDown() {},
    onPointerMove() {},
    onPointerUp() {},
    onAction(actionId) {
      if (actionId === 'plan-noleak' && !running) {
        plan = 'noleak';
        resetEntities();
        playSound('toggle');
        pushHUD();
      } else if (actionId === 'plan-leaky' && !running) {
        plan = 'leaky';
        resetEntities();
        playSound('toggle');
        pushHUD();
      } else if (actionId === 'run-race' && !running) {
        resetEntities();
        running = true;
        roundTimer = 0.25;
        playSound('click');
        pushHUD();
      }
    },
    getCursor() {
      return 'default';
    },
  };
}

// ============================================================================
// 第 9 关 · 多边形小镇自由沙盒（自己造陷阱、自己救小镇！）
// ============================================================================
export function createLevel9(): LevelController {
  interface SandLink {
    aId: string;
    bId: string;
    twang: number;
  }

  let buddies: PolygonBuddy[] = [];
  let links: SandLink[] = [];
  let particles: Particle[] = [];
  let dragged: PolygonBuddy | null = null;
  let dragStart = { x: 0, y: 0 };
  let selectedId: string | null = null;
  let hoverBuddy: PolygonBuddy | null = null;
  let hoverLinkIdx = -1;
  let simTick = 0;
  let emitHUD: (hud: LevelHUDState) => void = () => {};

  function hasInspector() {
    return buddies.some((b) => b.species === 'hexagon');
  }

  function hasUncheckedLemon() {
    return buddies.some((b) => b.species === 'pentagon') && !hasInspector();
  }

  function computeBadge(): { text: string; tone: LevelHUDState['badgeTone'] } {
    const lemons = buddies.filter((b) => b.species === 'pentagon').length;
    const insp = buddies.filter((b) => b.species === 'hexagon').length;
    const sprouts = buddies.filter((b) => b.species === 'sprout').length;
    if (lemons > 0 && insp === 0) {
      return { text: `⚠ 市场有 ${lemons} 只空壳骗子未核验 · 试试放一位质检员！`, tone: 'coral' };
    }
    const cost = Math.max(1, links.length + insp * 2);
    const out = links.length * 3 + (insp > 0 ? 6 : 0) - (lemons > 0 && insp === 0 ? links.length * 3 : 0);
    return {
      text: `居民 ${buddies.length} 位 · 连线 ${links.length} 条${sprouts > 0 ? ` · ${sprouts} 颗小芽成长中` : ''} · 产出 ${Math.max(0, out)}★ ÷ ${cost}○`,
      tone: insp > 0 ? 'teal' : 'gold',
    };
  }

  function pushHUD() {
    const { text, tone } = computeBadge();
    emitHUD({
      badgeText: text,
      badgeTone: tone,
      headline: '多边形小镇自由沙盒：按你的规则搭一座高效小镇',
      body: '直接拖动小短腿、依次点两只连线、点连线剪断——或者用下面按钮随时投放角色、一键切换 3 个经典名场面！',
      inlineButtons: [
        { id: 'add-square', label: '+ 🟦 蓝方块' },
        { id: 'add-lemon', label: '+ 🟥 骗子', variant: 'coral' },
        { id: 'add-insp', label: '+ 🟣 质检员', variant: 'teal' },
        { id: 'add-sprout', label: '+ 🌱 小圆芽', variant: 'teal' },
        { id: 'preset-lemon', label: '🍋 柠檬危机', variant: 'gold' },
        { id: 'preset-trust', label: '🛡 信任复兴', variant: 'gold' },
        { id: 'preset-growth', label: '🌱 十年复利', variant: 'gold' },
      ],
      canAdvance: true,
      advanceLabel: '收尾：效率篇结语 →',
    });
  }

  function loadPreset(preset: 'trust' | 'lemon' | 'growth') {
    buddies = [];
    links = [];
    particles = [];
    selectedId = null;

    if (preset === 'lemon') {
      const s1 = createBuddy('s1', 'square', 220, 120, { size: 1.06, mood: 'stuck' });
      const s2 = createBuddy('s2', 'square', 220, 236, { size: 1.06, mood: 'sad' });
      const t1 = createBuddy('t1', 'triangle', 680, 118, { size: 1.06, mood: 'sad', held: 'goldStar' });
      const t2 = createBuddy('t2', 'triangle', 680, 238, { size: 1.06, mood: 'sad', held: 'goldStar' });
      const p1 = createBuddy('p1', 'pentagon', 456, 178, { size: 1.1, mood: 'smug', held: 'hollowStar', revealHollow: true });
      sayBubble(p1, '没人管我嘿嘿', 2.4);
      sayBubble(s1, '不敢乱换了…', 2.4);
      buddies = [s1, s2, t1, t2, p1];
    } else if (preset === 'growth') {
      const s1 = createBuddy('gs1', 'square', 235, 118, { size: 1.08, mood: 'happy' });
      const s2 = createBuddy('gs2', 'square', 235, 238, { size: 1.08, mood: 'happy' });
      const sp1 = createBuddy('gsp1', 'sprout', 625, 118, { size: 1.18, mood: 'happy', growth: 0.15 });
      const sp2 = createBuddy('gsp2', 'sprout', 690, 182, { size: 1.18, mood: 'happy', growth: 0.15 });
      const sp3 = createBuddy('gsp3', 'sprout', 625, 246, { size: 1.18, mood: 'happy', growth: 0.15 });
      sayBubble(sp2, '过几秒就长腿！', 2.6);
      buddies = [s1, s2, sp1, sp2, sp3];
      links = [{ aId: 'gs1', bId: 'gs2', twang: 0.8 }];
    } else {
      const s1 = createBuddy('ts1', 'square', 230, 110, { size: 1.08, mood: 'happy' });
      const s2 = createBuddy('ts2', 'square', 230, 244, { size: 1.08, mood: 'happy' });
      const t1 = createBuddy('tt1', 'triangle', 680, 110, { size: 1.08, mood: 'happy', held: 'goldStar' });
      const t2 = createBuddy('tt2', 'triangle', 680, 244, { size: 1.08, mood: 'happy', held: 'goldStar' });
      const hx = createBuddy('thx', 'hexagon', 456, 176, { size: 1.2, mood: 'excited' });
      sayBubble(hx, '小镇运转良好！', 2.2);
      buddies = [s1, s2, t1, t2, hx];
      links = [
        { aId: 'ts1', bId: 'tt1', twang: 0.9 },
        { aId: 'ts2', bId: 'tt2', twang: 0.9 },
      ];
    }
    playSound('light_chord');
    pushHUD();
  }

  return {
    chapter: 9,
    tag: '09 · 自由沙盒',
    init(onHUD) {
      emitHUD = onHUD;
      loadPreset('trust');
    },
    update(dt, _t, pointer, reducedMotion) {
      updateParticles(particles, dt);
      const frozen = hasUncheckedLemon();
      const inspOn = hasInspector();

      hoverBuddy = null;
      hoverLinkIdx = -1;

      // Grow any sprouts gently over ~3.5 seconds and auto-connect them!
      buddies.forEach((b) => {
        updateBuddyPhysics(b, dt, reducedMotion);
        if (Math.hypot(pointer.x - b.x, pointer.y - b.y) < 32) hoverBuddy = b;

        if (b.species === 'pentagon') {
          b.revealHollow = inspOn;
          b.mood = inspOn ? 'surprised' : 'smug';
        } else if (b.species === 'sprout') {
          b.growth = (b.growth ?? 0) + dt * 0.28;
          if (b.growth >= 1) {
            b.species = 'circle';
            b.size = 1.06;
            b.mood = 'excited';
            bounceBuddy(b, 1.25);
            sayBubble(b, '我长大啦！', 2.0);
            playSound('sprout_grow');
            spawnParticles(particles, b.x, b.y, '#52C5A7', 8, 'leaf', reducedMotion);
            const partner = buddies.find((o) => o.id !== b.id && o.species === 'square');
            if (partner) {
              links.push({ aId: b.id, bId: partner.id, twang: 1 });
              pushHUD();
            }
          }
        } else if (b.species !== 'hexagon') {
          b.mood = frozen ? 'sad' : links.some((l) => l.aId === b.id || l.bId === b.id) ? 'excited' : 'happy';
        }

        if (b.dragged) {
          b.walkPhase += dt * 16;
          b.speed = 65;
        } else {
          b.speed = 0;
        }
      });

      links.forEach((l, idx) => {
        if (l.twang > 0) l.twang = Math.max(0, l.twang - dt * 2.2);
        const a = buddies.find((b) => b.id === l.aId);
        const b = buddies.find((b) => b.id === l.bId);
        if (a && b && !hoverBuddy && pointToSegmentDist(pointer.x, pointer.y, a.x, a.y, b.x, b.y) < 14) {
          hoverLinkIdx = idx;
        }
      });

      // Gentle ambient star pops when healthy
      if (!frozen && links.length > 0) {
        simTick += dt;
        if (simTick > 1.45) {
          simTick = 0;
          const lk = links[Math.floor(Math.random() * links.length)];
          const a = buddies.find((b) => b.id === lk.aId);
          const b = buddies.find((x) => x.id === lk.bId);
          if (a && b) {
            spawnParticles(particles, (a.x + b.x) * 0.5, (a.y + b.y) * 0.5, '#FFD84D', 3, 'star', reducedMotion);
            playSound('poly_pop', { step: links.length });
          }
        }
      }
    },
    draw(ctx, t, reducedMotion) {
      const frozen = hasUncheckedLemon();
      ctx.save();
      ctx.fillStyle = frozen ? '#F4F6FA' : '#FAF8F4';
      ctx.beginPath();
      ctx.ellipse(460, 178, 395, 148, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Inspector halo if present
      buddies
        .filter((b) => b.species === 'hexagon')
        .forEach((hx) => {
          ctx.save();
          const rad = 215 + (reducedMotion ? 0 : Math.sin(t * 2.6) * 5);
          const grad = ctx.createRadialGradient(hx.x, hx.y, 12, hx.x, hx.y, rad);
          grad.addColorStop(0, 'rgba(155, 123, 244, 0.16)');
          grad.addColorStop(1, 'rgba(82, 197, 167, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(hx.x, hx.y, rad, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

      // Draw links
      links.forEach((l, idx) => {
        const a = buddies.find((b) => b.id === l.aId);
        const b = buddies.find((x) => x.id === l.bId);
        if (!a || !b) return;
        drawElasticRope(ctx, a.x, a.y, b.x, b.y, t, {
          color: frozen ? '#C7CDD8' : '#EAB22C',
          width: 3.4,
          sag: 10,
          twang: l.twang,
          dashed: frozen,
          hoverCut: hoverLinkIdx === idx,
          flowOffset: frozen || reducedMotion ? undefined : t * 44,
        });
      });

      // Selected ring
      if (selectedId) {
        const sb = buddies.find((b) => b.id === selectedId);
        if (sb) {
          ctx.save();
          ctx.strokeStyle = '#1F8A70';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          ctx.arc(sb.x, sb.y, 29, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
      }

      [...buddies]
        .sort((a, b) => (a.dragged ? 9999 : a.y) - (b.dragged ? 9999 : b.y))
        .forEach((b) => drawPolygonBuddy(ctx, b, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown(x, y) {
      if (hoverBuddy) {
        dragged = hoverBuddy;
        dragStart = { x, y };
        hoverBuddy.dragged = true;
        hoverBuddy.lift = 14;
        playSound('click');
        return;
      }
      if (hoverLinkIdx >= 0) {
        links.splice(hoverLinkIdx, 1);
        playSound('scissor_snip');
        spawnParticles(particles, x, y, '#DC5361', 7);
        pushHUD();
        return;
      }
      selectedId = null;
    },
    onPointerMove(x, y) {
      if (dragged) {
        dragged.x = Math.max(54, Math.min(TOWN_W - 54, x));
        dragged.y = Math.max(46, Math.min(TOWN_H - 42, y));
      }
    },
    onPointerUp(x, y) {
      if (!dragged) return;
      const b = dragged;
      dragged = null;
      b.dragged = false;
      b.lift = 0;
      bounceBuddy(b, 0.7);
      const wasClick = Math.hypot(x - dragStart.x, y - dragStart.y) < 10;
      if (wasClick) {
        if (selectedId && selectedId !== b.id) {
          const exists = links.some(
            (l) => (l.aId === selectedId && l.bId === b.id) || (l.aId === b.id && l.bId === selectedId),
          );
          if (!exists) {
            links.push({ aId: selectedId, bId: b.id, twang: 1 });
            playSound('rope_snap');
            pushHUD();
          }
          selectedId = null;
        } else {
          selectedId = b.id;
        }
      }
    },
    onAction(actionId) {
      if (actionId === 'preset-lemon') {
        loadPreset('lemon');
        return;
      }
      if (actionId === 'preset-trust') {
        loadPreset('trust');
        return;
      }
      if (actionId === 'preset-growth') {
        loadPreset('growth');
        return;
      }
      if (buddies.length >= 16) return;
      const rx = 200 + Math.random() * 520;
      const ry = 88 + Math.random() * 180;
      const id = `sb-${Date.now()}-${Math.random()}`;
      if (actionId === 'add-square') {
        const b = createBuddy(id, 'square', rx, ry, { size: 1.06, mood: 'happy' });
        bounceBuddy(b, 1);
        buddies.push(b);
        playSound('poly_pop', { step: 2 });
      } else if (actionId === 'add-lemon') {
        const b = createBuddy(id, 'pentagon', rx, ry, { size: 1.06, mood: 'smug', held: 'hollowStar' });
        bounceBuddy(b, 1);
        buddies.push(b);
        playSound('hollow_clunk');
      } else if (actionId === 'add-insp') {
        const b = createBuddy(id, 'hexagon', 460 + (Math.random() - 0.5) * 90, 178 + (Math.random() - 0.5) * 60, {
          size: 1.2,
          mood: 'excited',
        });
        bounceBuddy(b, 1.15);
        sayBubble(b, '核验光环开启！', 2.0);
        buddies.push(b);
        playSound('light_chord');
      } else if (actionId === 'add-sprout') {
        const b = createBuddy(id, 'sprout', rx, ry, { size: 1.16, mood: 'happy', growth: 0.1 });
        bounceBuddy(b, 0.9);
        buddies.push(b);
        playSound('water_drop');
      }
      pushHUD();
    },
    getCursor() {
      if (dragged) return 'grabbing';
      if (hoverBuddy) return 'grab';
      if (hoverLinkIdx >= 0) return 'pointer';
      return 'default';
    },
  };
}
