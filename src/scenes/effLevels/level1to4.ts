import {
  bounceBuddy,
  createBuddy,
  drawElasticRope,
  drawMiniStar,
  drawParticles,
  drawPolygonBuddy,
  pointToSegmentDist,
  sayBubble,
  spawnFloatText,
  spawnParticles,
  updateBuddyPhysics,
  updateParticles,
  type Particle,
  type PolygonBuddy,
} from '../../core/polygonArt';
import { playSound } from '../../core/sound';
import { TOWN_W, type LevelController, type LevelHUDState } from './types';

function drawWorkshop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  pulse: number,
  reducedMotion: boolean,
  label = '★ 工坊',
) {
  ctx.save();
  ctx.translate(x, y);
  const sc = 1 + pulse * 0.1;
  ctx.scale(sc, sc);

  // Soft warm aura behind workshop
  ctx.fillStyle = 'rgba(255, 224, 102, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, 52 + (reducedMotion ? 0 : Math.sin(t * 2.5) * 3), 0, Math.PI * 2);
  ctx.fill();

  // Rotating subtle dotted sun ring
  ctx.save();
  if (!reducedMotion) ctx.rotate(t * 0.25);
  ctx.strokeStyle = '#DFC47B';
  ctx.lineWidth = 1.8;
  ctx.setLineDash([5, 7]);
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();

  // Main cozy circular station
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = '#C08A10';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  drawMiniStar(ctx, 0, -4, 15, '#FFD84D', '#B67D0B');

  ctx.fillStyle = '#855A06';
  ctx.font = '800 11px "PingFang SC", "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, 23);
  ctx.restore();
}

// ============================================================================
// 第 1 关 · 什么是「效率」？（教学小谜题：亲手拉线领星星）
// ============================================================================
export function createLevel1(): LevelController {
  const WORKSHOP = { x: 710, y: 178 };
  interface Runner {
    buddy: PolygonBuddy;
    homeX: number;
    homeY: number;
    connected: boolean;
    tripPhase: number; // 0 -> 1 -> 0
    twang: number;
  }

  let runners: Runner[] = [];
  let particles: Particle[] = [];
  let draggingIdx = -1;
  let dragPos = { x: 0, y: 0 };
  let hoverBuddy = -1;
  let hoverRope = -1;
  let workshopPulse = 0;
  let deliveredTotal = 0;
  let emitHUD: (hud: LevelHUDState) => void = () => {};
  let lastKey = '';

  function pushHUD(force = false) {
    const conn = runners.filter((r) => r.connected).length;
    const output = conn * 2;
    const ratio = conn > 0 ? (output / conn).toFixed(1) : '0.0';
    const key = `${conn}-${deliveredTotal > 0 ? 1 : 0}`;
    if (!force && key === lastKey) return;
    lastKey = key;

    if (conn === 0) {
      emitHUD({
        badgeText: '产出 0★  ÷  投入 0○',
        badgeTone: 'neutral',
        headline: '把蓝方块连到星光工坊，看看效率怎么算',
        body: '每个小短腿连上线要花 1 枚投入币 ○，每次跑去工坊能背回 2 颗产出星 ★。直接从蓝方块拖到右边工坊——或点一下它就行。',
        inlineButtons: [{ id: 'connect-all', label: '✨ 全部连上试试', variant: 'teal' }],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else if (conn === 1) {
      emitHUD({
        badgeText: `产出 ${output}★  ÷  投入 ${conn}○  =  ${ratio}`,
        badgeTone: 'gold',
        headline: '真快！1 枚投入换出 2 颗星，效率 = 2.0',
        body: '听起来是不是像一道小学生除法？再多连一位小蓝方块试试，看看产出怎么跟着放大。',
        inlineButtons: [{ id: 'connect-all', label: '✨ 其余也连上', variant: 'teal' }],
        canAdvance: false,
        advanceLabel: '下一关 →',
      });
    } else {
      emitHUD({
        badgeText: `产出 ${output}★  ÷  投入 ${conn}○  =  ${ratio}`,
        badgeTone: 'teal',
        headline: '够简单吧：同样的投入，换出更多的产出',
        body: '每个人心里最初的「效率」都长这样——干净、透明、毫无争议。好，热身结束，现在麻烦要进场了。',
        caseNote: '政治学者 Aaron Wildavsky 说过：效率就像一把算盘，只管“怎么最省力地到达”，不管“该去哪儿”。',
        canAdvance: true,
        advanceLabel: '下一关：最快的提效捷径 →',
      });
    }
  }

  function connect(idx: number) {
    const r = runners[idx];
    if (!r || r.connected) return;
    r.connected = true;
    r.twang = 1;
    r.tripPhase = 0.05;
    r.buddy.mood = 'excited';
    bounceBuddy(r.buddy, 1.0);
    sayBubble(r.buddy, '出发拿 ★！', 1.6);
    playSound('rope_snap');
    spawnParticles(particles, r.homeX, r.homeY, '#52C5A7', 6);
    pushHUD(true);
  }

  function disconnect(idx: number) {
    const r = runners[idx];
    if (!r || !r.connected) return;
    r.connected = false;
    r.buddy.mood = 'neutral';
    r.buddy.held = 'none';
    playSound('scissor_snip');
    const mx = (r.homeX + WORKSHOP.x) * 0.5;
    const my = (r.homeY + WORKSHOP.y) * 0.5;
    spawnParticles(particles, mx, my, '#DC5361', 7);
    pushHUD(true);
  }

  return {
    chapter: 1,
    tag: '01 · 什么是效率',
    init(onHUD) {
      emitHUD = onHUD;
      particles = [];
      draggingIdx = -1;
      workshopPulse = 0;
      deliveredTotal = 0;
      lastKey = '';
      const spots = [
        { x: 205, y: 88 },
        { x: 162, y: 178 },
        { x: 205, y: 268 },
      ];
      runners = spots.map((s, i) => ({
        buddy: createBuddy(`l1-${i}`, 'square', s.x, s.y, { size: 1.24, mood: 'happy' }),
        homeX: s.x,
        homeY: s.y,
        connected: false,
        tripPhase: 0,
        twang: 0,
      }));
      pushHUD(true);
    },
    update(dt, _t, pointer, reducedMotion) {
      if (workshopPulse > 0) workshopPulse = Math.max(0, workshopPulse - dt * 3);
      updateParticles(particles, dt);

      hoverBuddy = -1;
      hoverRope = -1;

      runners.forEach((r, idx) => {
        const b = r.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);
        if (r.twang > 0) r.twang = Math.max(0, r.twang - dt * 2.2);

        if (Math.hypot(pointer.x - b.x, pointer.y - b.y) < 32) {
          hoverBuddy = idx;
        }
        if (
          r.connected &&
          draggingIdx < 0 &&
          pointToSegmentDist(pointer.x, pointer.y, r.homeX, r.homeY, WORKSHOP.x, WORKSHOP.y) < 16 &&
          Math.hypot(pointer.x - b.x, pointer.y - b.y) > 28
        ) {
          hoverRope = idx;
        }

        if (r.connected) {
          const prev = r.tripPhase;
          r.tripPhase = (r.tripPhase + dt * 0.44) % 1;
          const going = r.tripPhase < 0.5;
          const u = going ? r.tripPhase * 2 : (1 - r.tripPhase) * 2;
          // Follow gentle curved arc along the rope
          const mx = (r.homeX + WORKSHOP.x) * 0.5;
          const my = (r.homeY + WORKSHOP.y) * 0.5 + 14;
          const inv = 1 - u;
          const targetX = inv * inv * r.homeX + 2 * inv * u * mx + u * u * (WORKSHOP.x - 42);
          const targetY = inv * inv * r.homeY + 2 * inv * u * my + u * u * WORKSHOP.y;
          const dy = targetY - b.y;
          b.x = targetX;
          b.y = targetY;
          b.speed = 110;
          b.walkPhase += dt * 13;
          b.gazeX = going ? 1.8 : -1.8;
          b.gazeY = Math.max(-1, Math.min(1, dy * 0.08));
          b.tilt = going ? 0.09 : -0.09;

          // Picked up stars at workshop!
          if (prev < 0.5 && r.tripPhase >= 0.5) {
            b.held = 'goldStar';
            b.mood = 'excited';
            workshopPulse = 1;
            bounceBuddy(b, 0.7);
            playSound('poly_pop', { step: idx + 1 });
            spawnParticles(particles, WORKSHOP.x - 24, WORKSHOP.y, '#FFD84D', 5, 'star', reducedMotion);
          }
          // Returned home with stars!
          if (prev > r.tripPhase) {
            b.held = 'none';
            b.mood = 'happy';
            deliveredTotal += 2;
            bounceBuddy(b, 0.65);
            spawnFloatText(particles, r.homeX, r.homeY - 26, '+2★', '#D08F0E');
            playSound('poly_pop', { step: idx + 3 });
          }
        } else {
          // Gentle return to home spot and gaze at pointer or workshop
          b.x += (r.homeX - b.x) * Math.min(1, dt * 8);
          b.y += (r.homeY - b.y) * Math.min(1, dt * 8);
          b.speed = 0;
          b.tilt *= 0.88;
          const gx = pointer.x > 0 ? pointer.x - b.x : WORKSHOP.x - b.x;
          const gy = pointer.y > 0 ? pointer.y - b.y : WORKSHOP.y - b.y;
          const d = Math.hypot(gx, gy) || 1;
          b.gazeX = (gx / d) * 1.8;
          b.gazeY = (gy / d) * 1.4;
          b.mood = hoverBuddy === idx ? 'excited' : 'happy';
        }
      });
    },
    draw(ctx, t, reducedMotion) {
      // Soft sketchbook meadow backdrop
      ctx.save();
      ctx.fillStyle = '#FAF8F4';
      ctx.beginPath();
      ctx.ellipse(455, 184, 375, 134, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Draw invitation dotted guide on first unconnected square
      const firstUnconn = runners.find((r) => !r.connected);
      if (firstUnconn && draggingIdx < 0) {
        drawElasticRope(ctx, firstUnconn.homeX + 24, firstUnconn.homeY, WORKSHOP.x - 38, WORKSHOP.y, t, {
          color: '#D5CEC2',
          width: 2.2,
          dashed: true,
          sag: 14,
        });
        ctx.save();
        ctx.fillStyle = '#8F877B';
        ctx.font = '700 12px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(
          '拖一拖（或点一下蓝方块）连到工坊',
          (firstUnconn.homeX + WORKSHOP.x) * 0.5,
          (firstUnconn.homeY + WORKSHOP.y) * 0.5 - 4,
        );
        ctx.restore();
      }

      // Draw connected elastic ropes
      runners.forEach((r, idx) => {
        if (!r.connected) return;
        drawElasticRope(ctx, r.homeX, r.homeY, WORKSHOP.x - 32, WORKSHOP.y, t, {
          color: '#52C5A7',
          width: 4,
          sag: 14,
          twang: r.twang,
          hoverCut: hoverRope === idx,
          flowOffset: reducedMotion ? undefined : t * 44,
        });
        // Tiny cost coin chip on rope start
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#3255BC';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(r.homeX + 42, r.homeY + (WORKSHOP.y - r.homeY) * 0.08 + 4, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#3255BC';
        ctx.font = '800 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('1○', r.homeX + 42, r.homeY + (WORKSHOP.y - r.homeY) * 0.08 + 7.5);
        ctx.restore();
      });

      // Live pencil rope while dragging
      if (draggingIdx >= 0) {
        const orig = runners[draggingIdx];
        drawElasticRope(ctx, orig.homeX, orig.homeY, dragPos.x, dragPos.y, t, {
          color: '#EAB22C',
          width: 4.5,
          sag: 8,
        });
      }

      drawWorkshop(ctx, WORKSHOP.x, WORKSHOP.y, t, workshopPulse, reducedMotion);

      // Draw buddies sorted by y
      [...runners]
        .sort((a, b) => a.buddy.y - b.buddy.y)
        .forEach((r) => drawPolygonBuddy(ctx, r.buddy, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown(x, y) {
      for (let i = 0; i < runners.length; i += 1) {
        const r = runners[i];
        if (Math.hypot(x - r.buddy.x, y - r.buddy.y) < 34) {
          if (!r.connected) {
            draggingIdx = i;
            dragPos = { x, y };
            bounceBuddy(r.buddy, 0.7);
            playSound('click');
          } else {
            bounceBuddy(r.buddy, 0.8);
            playSound('poly_pop', { step: i });
          }
          return;
        }
      }
      if (hoverRope >= 0) {
        disconnect(hoverRope);
      }
    },
    onPointerMove(x, y) {
      if (draggingIdx >= 0) {
        dragPos = { x, y };
        playSound('rope_draw');
        if (Math.hypot(x - WORKSHOP.x, y - WORKSHOP.y) < 52) {
          const idx = draggingIdx;
          draggingIdx = -1;
          connect(idx);
        }
      }
    },
    onPointerUp(x, y) {
      if (draggingIdx >= 0) {
        const idx = draggingIdx;
        draggingIdx = -1;
        const r = runners[idx];
        // Either dragged near workshop OR simply clicked the buddy!
        if (Math.hypot(x - WORKSHOP.x, y - WORKSHOP.y) < 95 || Math.hypot(x - r.homeX, y - r.homeY) < 42) {
          connect(idx);
        }
      }
    },
    onAction(actionId) {
      if (actionId === 'connect-all') {
        runners.forEach((r, idx) => {
          if (!r.connected) connect(idx);
        });
      }
    },
    getCursor() {
      if (draggingIdx >= 0) return 'crosshair';
      if (hoverBuddy >= 0 || hoverRope >= 0) return 'pointer';
      return 'default';
    },
  };
}

// ============================================================================
// 第 2 关 · 最快的「提效」捷径（剪掉慢吞吞小三角 → 报表飘绿，角落里它还在哭）
// ============================================================================
export function createLevel2(): LevelController {
  const WORKSHOP = { x: 742, y: 174 };
  interface Worker {
    buddy: PolygonBuddy;
    homeX: number;
    homeY: number;
    fast: boolean; // true = blue square (2★), false = slow yellow triangle (1★)
    connected: boolean;
    tripPhase: number;
    twang: number;
    lonelyWander: number;
  }

  let workers: Worker[] = [];
  let particles: Particle[] = [];
  let hoverRope = -1;
  let hoverWorker = -1;
  let workshopPulse = 0;
  let reachedGoal = false;
  let emitHUD: (hud: LevelHUDState) => void = () => {};
  let lastKey = '';

  function stats() {
    const conn = workers.filter((w) => w.connected);
    const input = conn.length;
    const output = conn.reduce((s, w) => s + (w.fast ? 2 : 1), 0);
    const ratio = input > 0 ? output / input : 0;
    const cutTriangles = workers.filter((w) => !w.fast && !w.connected).length;
    const cutSquares = workers.filter((w) => w.fast && !w.connected).length;
    return { input, output, ratio, cutTriangles, cutSquares };
  }

  function pushHUD(force = false) {
    const { input, output, ratio, cutTriangles, cutSquares } = stats();
    const hitGoal = ratio >= 1.99 && input >= 2;
    if (hitGoal && !reachedGoal) {
      reachedGoal = true;
      playSound('light_chord');
    }
    const key = `${input}-${output}-${cutTriangles}-${cutSquares}-${reachedGoal ? 1 : 0}`;
    if (!force && key === lastKey) return;
    lastKey = key;

    if (hitGoal) {
      emitHUD({
        badgeText: `效率 ${ratio.toFixed(2)}  ✓ 达标！（${output}★ ÷ ${input}○）`,
        badgeTone: 'teal',
        headline: '恭喜，效率真的翻到了 2.0——代价是把谁剪出了账本？',
        body: '报表飘绿了，投入省了一截，数字无可挑剔。可看看画布左下角：那两只走得慢的小三角并没有消失，它们只是被你划出了分母。',
        caseNote: '现实同款：1970 年代奥克兰图书馆被建议砍掉偏远冷门时段与专业馆员——单位借阅成本立刻暴降，账面效率“大胜”。',
        inlineButtons: [{ id: 'restore-all', label: '↺ 重新接回小三角看看', variant: 'default' }],
        canAdvance: true,
        advanceLabel: '下一关：不踢人，只裁闲置呢？ →',
      });
    } else if (cutSquares > 0) {
      emitHUD({
        badgeText: `当前效率 ${ratio.toFixed(2)} · 目标 ≥ 2.00`,
        badgeTone: 'coral',
        headline: '剪掉跑得快的蓝方块，效率反而更低了！',
        body: `蓝方块每次产 2★，小三角步子短每次只产 1★。点一下剪断的蓝方块可以接回去——试试剪哪两条线才能冲到 2.00？`,
        inlineButtons: [{ id: 'restore-all', label: '↺ 全部接回', variant: 'default' }],
        canAdvance: reachedGoal,
        advanceLabel: '下一关：不踢人，只裁闲置呢？ →',
      });
    } else if (cutTriangles === 1) {
      emitHUD({
        badgeText: `当前效率 ${ratio.toFixed(2)} · 目标 ≥ 2.00`,
        badgeTone: 'gold',
        headline: '效率升到 1.80 了！只差最后一步……',
        body: '那只被剪断线的小三角有点委屈地缩在了下面。如果狠心把另一只也剪掉，效率就能立刻冲到 2.00 达标。',
        canAdvance: reachedGoal,
        advanceLabel: '下一关：不踢人，只裁闲置呢？ →',
      });
    } else {
      emitHUD({
        badgeText: `当前效率 ${ratio.toFixed(2)} · 挑战：提到 2.00`,
        badgeTone: 'gold',
        headline: '挑战：怎么把效率从 1.67 提升到 2.00？',
        body: '4 个蓝方块每次背 2★，下面 2 只腿短的黄三角每次只能背 1★，每条线都花 1○。直接点击画布上的任意连线即可剪断（点小人可接回）。',
        canAdvance: reachedGoal,
        advanceLabel: '下一关：不踢人，只裁闲置呢？ →',
      });
    }
  }

  function toggleWorker(idx: number) {
    const w = workers[idx];
    if (!w) return;
    w.connected = !w.connected;
    if (!w.connected) {
      w.buddy.mood = 'sad';
      w.buddy.held = 'none';
      playSound('scissor_snip');
      const mx = (w.homeX + WORKSHOP.x) * 0.5;
      const my = (w.homeY + WORKSHOP.y) * 0.5;
      spawnParticles(particles, mx, my, '#DC5361', 8);
      if (!w.fast) {
        sayBubble(w.buddy, workers.filter((x) => !x.fast && !x.connected).length === 1 ? '……我的路呢？' : '我只是步子小呀', 4.5);
      } else {
        sayBubble(w.buddy, '咦，我跑很快呀！', 2.0);
      }
    } else {
      w.twang = 1;
      w.tripPhase = 0.04;
      w.buddy.mood = 'happy';
      bounceBuddy(w.buddy, 0.9);
      sayBubble(w.buddy, '谢谢接回我！', 1.6);
      playSound('rope_snap');
    }
    pushHUD(true);
  }

  return {
    chapter: 2,
    tag: '02 · 最快的提效捷径',
    init(onHUD) {
      emitHUD = onHUD;
      particles = [];
      workshopPulse = 0;
      reachedGoal = false;
      lastKey = '';

      const defs: Array<{ x: number; y: number; fast: boolean }> = [
        { x: 184, y: 64, fast: true },
        { x: 142, y: 124, fast: true },
        { x: 184, y: 184, fast: true },
        { x: 146, y: 242, fast: true },
        { x: 234, y: 292, fast: false },
        { x: 344, y: 310, fast: false },
      ];
      workers = defs.map((d, i) => ({
        buddy: createBuddy(`l2-${i}`, d.fast ? 'square' : 'triangle', d.x, d.y, {
          size: d.fast ? 1.08 : 1.04,
          mood: 'happy',
        }),
        homeX: d.x,
        homeY: d.y,
        fast: d.fast,
        connected: true,
        tripPhase: (i * 0.17) % 1,
        twang: 0,
        lonelyWander: i * 1.4,
      }));
      pushHUD(true);
    },
    update(dt, t, pointer, reducedMotion) {
      if (workshopPulse > 0) workshopPulse = Math.max(0, workshopPulse - dt * 3);
      updateParticles(particles, dt);

      hoverRope = -1;
      hoverWorker = -1;

      workers.forEach((w, idx) => {
        const b = w.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);
        if (w.twang > 0) w.twang = Math.max(0, w.twang - dt * 2.4);

        if (Math.hypot(pointer.x - b.x, pointer.y - b.y) < 30) {
          hoverWorker = idx;
        }
        if (
          w.connected &&
          pointToSegmentDist(pointer.x, pointer.y, w.homeX, w.homeY, WORKSHOP.x - 30, WORKSHOP.y) < 14 &&
          Math.hypot(pointer.x - b.x, pointer.y - b.y) > 22
        ) {
          hoverRope = idx;
        }

        if (w.connected) {
          const prev = w.tripPhase;
          const spd = w.fast ? 0.42 : 0.21;
          w.tripPhase = (w.tripPhase + dt * spd) % 1;
          const going = w.tripPhase < 0.5;
          const u = going ? w.tripPhase * 2 : (1 - w.tripPhase) * 2;
          const mx = (w.homeX + WORKSHOP.x) * 0.5;
          const my = (w.homeY + WORKSHOP.y) * 0.5 + (w.fast ? 10 : 18);
          const inv = 1 - u;
          b.x = inv * inv * w.homeX + 2 * inv * u * mx + u * u * (WORKSHOP.x - 42);
          b.y = inv * inv * w.homeY + 2 * inv * u * my + u * u * WORKSHOP.y;
          b.speed = w.fast ? 115 : 58;
          b.walkPhase += dt * (w.fast ? 13 : 9);
          b.gazeX = going ? 1.8 : -1.8;
          b.gazeY = 0;
          b.tilt = going ? 0.08 : -0.08;

          if (prev < 0.5 && w.tripPhase >= 0.5) {
            b.held = 'goldStar';
            b.mood = 'excited';
            workshopPulse = 0.8;
            playSound('poly_pop', { step: w.fast ? 3 : 1 });
          }
          if (prev > w.tripPhase) {
            b.held = 'none';
            b.mood = 'happy';
            spawnFloatText(particles, w.homeX, w.homeY - 24, w.fast ? '+2★' : '+1★', w.fast ? '#3255BC' : '#C08A10');
          }
        } else {
          // Cut off! Shuffle slowly and sadly around home spot
          w.lonelyWander += dt * 1.1;
          const tx = w.homeX + (reducedMotion ? 0 : Math.cos(w.lonelyWander) * 18);
          const ty = w.homeY + (reducedMotion ? 0 : Math.sin(w.lonelyWander * 0.7) * 6);
          b.x += (tx - b.x) * Math.min(1, dt * 4);
          b.y += (ty - b.y) * Math.min(1, dt * 4);
          b.mood = 'sad';
          b.speed = reducedMotion ? 0 : 16;
          b.walkPhase += dt * 5;
          b.gazeX = 1.4;
          b.gazeY = -0.6;
          b.tilt = Math.sin(t * 2 + w.lonelyWander) * 0.04;
        }
      });
    },
    draw(ctx, t, reducedMotion) {
      // Subtle paper ground
      ctx.save();
      ctx.fillStyle = '#FAF8F4';
      ctx.beginPath();
      ctx.ellipse(455, 182, 390, 146, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Quiet label for the two slow triangles if cut off
      const cutTri = workers.filter((w) => !w.fast && !w.connected);
      if (cutTri.length > 0) {
        ctx.save();
        ctx.fillStyle = 'rgba(220, 83, 97, 0.08)';
        ctx.beginPath();
        ctx.ellipse(288, 304, 108, 34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#B84A56';
        ctx.font = '700 11.5px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('已被移出账本的慢步小三角', 288, 344);
        ctx.restore();
      }

      // Draw connected ropes (hover shows scissors!)
      workers.forEach((w, idx) => {
        if (!w.connected) return;
        drawElasticRope(ctx, w.homeX, w.homeY, WORKSHOP.x - 32, WORKSHOP.y, t, {
          color: w.fast ? '#84A4F8' : '#EBC65E',
          width: 3.4,
          sag: w.fast ? 10 : 18,
          twang: w.twang,
          hoverCut: hoverRope === idx,
          flowOffset: reducedMotion ? undefined : t * (w.fast ? 44 : 22),
        });
      });

      drawWorkshop(ctx, WORKSHOP.x, WORKSHOP.y, t, workshopPulse, reducedMotion);

      // Tiny yield tags beside home spots
      workers.forEach((w) => {
        ctx.save();
        ctx.font = '700 10.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'right';
        ctx.fillStyle = w.connected ? (w.fast ? '#3A5CC0' : '#A9780B') : '#B3ABA0';
        ctx.fillText(w.fast ? '2★/1○' : '1★/1○', w.homeX - 24, w.homeY + 4);
        ctx.restore();
      });

      [...workers]
        .sort((a, b) => a.buddy.y - b.buddy.y)
        .forEach((w) => drawPolygonBuddy(ctx, w.buddy, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown() {
      if (hoverRope >= 0) {
        toggleWorker(hoverRope);
        return;
      }
      if (hoverWorker >= 0) {
        toggleWorker(hoverWorker);
      }
    },
    onPointerMove() {},
    onPointerUp() {},
    onAction(actionId) {
      if (actionId === 'restore-all') {
        workers.forEach((w, idx) => {
          if (!w.connected) toggleWorker(idx);
        });
      }
    },
    getCursor() {
      return hoverRope >= 0 || hoverWorker >= 0 ? 'pointer' : 'default';
    },
  };
}

// ============================================================================
// 第 3 关 · 剪掉「摸鱼」的空位（零报表纯画布版 · 动态拥堵悬崖）
// ============================================================================
export function createLevel3(): LevelController {
  interface Arch {
    id: number;
    x: number;
    y: number;
    open: boolean;
    occupant: Walker | null;
    progress: number;
    dur: number;
    pulse: number;
    idleTime: number;
  }

  interface Walker {
    buddy: PolygonBuddy;
    state: 'queued' | 'serving' | 'exiting';
    waitTime: number;
    targetX: number;
    targetY: number;
    arch: Arch | null;
  }

  let arches: Arch[] = [];
  let walkers: Walker[] = [];
  let queue: Walker[] = [];
  let particles: Particle[] = [];
  let arrivalTimer = 0.25;
  let hoverArch = -1;
  let hitCliff = false;
  let recovered = false;
  let emitHUD: (hud: LevelHUDState) => void = () => {};
  let lastKey = '';

  const LAMBDA = 2.78;
  const SERVICE_MEAN = 1.08;
  // 5 open -> rho=60% breezy; 4 open -> rho=75% sweet; 3 open -> rho=100% CLIFF!

  function openCount() {
    return arches.filter((a) => a.open).length;
  }

  function rhoPct() {
    const oc = openCount();
    if (oc <= 0) return 99;
    return Math.min(99, Math.round((LAMBDA / (oc / SERVICE_MEAN)) * 100));
  }

  function pushHUD(force = false) {
    const oc = openCount();
    const pct = rhoPct();
    const mode = oc <= 3 ? 'cliff' : recovered ? 'recovered' : oc === 4 ? 'sweet' : 'idle';
    const key = `${mode}-${oc}-${hitCliff ? 1 : 0}`;
    if (!force && key === lastKey) return;
    lastKey = key;

    const btns = [
      { id: 'cut-arch', label: '✂ 拆掉 1 座拱门', disabled: oc <= 2 },
      { id: 'add-arch', label: '+ 恢复 1 座拱门', variant: 'teal' as const, disabled: oc >= 5 },
    ];

    if (mode === 'idle') {
      emitHUD({
        badgeText: `开启拱门 ${oc} / 5 · 利用率 ${pct}%`,
        badgeTone: 'teal',
        headline: '好吧，不踢人了——那把总在打瞌睡的空拱门拆掉？',
        body: '你看中间这 5 座星光拱门，总有一两座闲着冒 “zZ”。点一下任意拱门把它拆掉，省下浪费的预算吧！',
        inlineButtons: btns,
        canAdvance: hitCliff,
        advanceLabel: '下一关：那免费加一条捷径呢？ →',
      });
    } else if (mode === 'sweet') {
      emitHUD({
        badgeText: `开启拱门 ${oc} / 5 · 利用率 ${pct}%`,
        badgeTone: 'gold',
        headline: '拆掉 1 座，省了 20% 成本，大家依然微笑通过！',
        body: '看起来真的养了闲置资源对不对？趁热打铁，再拆 1 座，把利用率一口气冲到接近 100% 试试！',
        inlineButtons: btns,
        canAdvance: hitCliff,
        advanceLabel: '下一关：那免费加一条捷径呢？ →',
      });
    } else if (mode === 'cliff') {
      emitHUD({
        badgeText: `开启拱门 ${oc} / 5 · 利用率 ${pct}%（撞上悬崖！）`,
        badgeTone: 'coral',
        headline: '最后 20% 的「打瞌睡」，其实是防止崩盘的缓冲垫',
        body: '小短腿们抵达的节奏总有随机波动。利用率一跨过 85%，等待就会沿着 ρ/(1−ρ) 陡然爆炸——再点回 1 座拱门，看看人群怎么瞬间化解！',
        caseNote: '现实同款：医院刻意保持约 15% 空床率给急诊留缓冲；高速路车流逼近 95% 时不需要车祸也会出现幽灵堵车。',
        inlineButtons: btns,
        canAdvance: true,
        advanceLabel: '下一关：那免费加一条捷径呢？ →',
      });
    } else {
      emitHUD({
        badgeText: `开启拱门 ${oc} / 5 · 拥堵瞬间消化 ✓`,
        badgeTone: 'teal',
        headline: '只加回 1 座“常闲着”的拱门，整条怒气长队就散了',
        body: '把每个局部都压榨到 100% 满载，反而会让整体崩盘。好吧——既然做减法会撞悬崖，那反过来「免费多修一条捷径」呢？',
        caseNote: '排队论铁律：系统越接近 100% 满负荷，任何微小波动都会被无限放大。',
        inlineButtons: btns,
        canAdvance: true,
        advanceLabel: '下一关：免费加一条捷径！ →',
      });
    }
  }

  function toggleArch(idx: number) {
    const a = arches[idx];
    if (!a) return;
    if (a.open && openCount() <= 2) {
      playSound('click');
      return;
    }
    a.open = !a.open;
    a.pulse = 1;
    if (!a.open) {
      playSound('scissor_snip');
      spawnParticles(particles, a.x, a.y, '#DC5361', 7);
      if (a.occupant) {
        const w = a.occupant;
        a.occupant = null;
        w.arch = null;
        w.state = 'queued';
        queue.unshift(w);
      }
      if (openCount() <= 3) hitCliff = true;
    } else {
      playSound('rope_snap');
      spawnParticles(particles, a.x, a.y, '#52C5A7', 8);
      if (hitCliff && openCount() >= 4) {
        recovered = true;
        playSound('light_chord');
      }
    }
    pushHUD(true);
  }

  function queuePos(i: number) {
    const cols = 10;
    const row = Math.floor(i / cols);
    const colIn = i % cols;
    const col = row % 2 === 0 ? colIn : cols - 1 - colIn;
    return {
      x: Math.max(54, 466 - col * 41 + Math.sin(i * 1.9) * 5),
      y: Math.min(312, 102 + row * 56 + (col % 2 === 0 ? -5 : 5)),
    };
  }

  function spawnWalker() {
    if (queue.length >= 28) return;
    const sp = Math.random() < 0.55 ? 'square' : Math.random() < 0.55 ? 'triangle' : 'circle';
    const w: Walker = {
      buddy: createBuddy(`w-${Math.random()}`, sp, 18, 178 + (Math.random() - 0.5) * 90, {
        size: 0.94,
        mood: 'happy',
      }),
      state: 'queued',
      waitTime: 0,
      targetX: 460,
      targetY: 178,
      arch: null,
    };
    walkers.push(w);
    queue.push(w);
  }

  return {
    chapter: 3,
    tag: '03 · 剪掉摸鱼的空位',
    init(onHUD) {
      emitHUD = onHUD;
      walkers = [];
      queue = [];
      particles = [];
      arrivalTimer = 0.2;
      hitCliff = false;
      recovered = false;
      lastKey = '';
      arches = [58, 118, 178, 238, 298].map((y, id) => ({
        id,
        x: 576,
        y,
        open: true,
        occupant: null,
        progress: 0,
        dur: SERVICE_MEAN,
        pulse: 0,
        idleTime: 1.5,
      }));
      pushHUD(true);
    },
    update(dt, _t, pointer, reducedMotion) {
      updateParticles(particles, dt);

      arrivalTimer -= dt;
      if (arrivalTimer <= 0) {
        spawnWalker();
        const u = Math.max(0.1, Math.random());
        arrivalTimer = Math.min(0.85, -Math.log(u) / LAMBDA);
      }

      hoverArch = -1;
      for (const a of arches) {
        if (a.pulse > 0) a.pulse = Math.max(0, a.pulse - dt * 2.8);
        if (Math.abs(pointer.x - a.x) < 38 && Math.abs(pointer.y - a.y) < 23) {
          hoverArch = a.id;
        }
        if (a.open && !a.occupant) {
          if (queue.length > 0) {
            const next = queue.shift()!;
            a.occupant = next;
            a.progress = 0;
            a.dur = SERVICE_MEAN * (0.76 + Math.random() * 0.48);
            a.idleTime = 0;
            next.state = 'serving';
            next.arch = a;
          } else {
            a.idleTime += dt;
          }
        }
        if (a.open && a.occupant) {
          const w = a.occupant;
          if (Math.hypot(a.x - w.buddy.x, a.y - w.buddy.y) < 15) {
            a.progress += dt / a.dur;
            w.buddy.mood = 'happy';
            if (a.progress >= 1) {
              a.occupant = null;
              a.pulse = 0.9;
              w.arch = null;
              w.state = 'exiting';
              w.buddy.mood = 'excited';
              bounceBuddy(w.buddy, 0.75);
              playSound('poly_pop', { step: a.id });
              spawnParticles(particles, a.x + 28, a.y - 6, '#FFD84D', 2, 'star', reducedMotion);
            }
          }
        }
      }

      // Queue updates & expressive bubbles when jammed!
      queue.forEach((w, idx) => {
        const pos = queuePos(idx);
        w.targetX = pos.x;
        w.targetY = pos.y;
        w.waitTime += dt;
        if (w.waitTime > 1.8 || queue.length >= 8) {
          w.buddy.mood = 'stuck';
          if (!w.buddy.bubble && Math.random() < dt * 0.42 && idx < 8) {
            const shouts = ['好挤呀！', '前面动一动…', '等好久了', '汗都出来了'];
            sayBubble(w.buddy, shouts[Math.floor(Math.random() * shouts.length)], 1.5);
          }
        } else if (w.waitTime > 0.8) {
          w.buddy.mood = 'neutral';
        } else {
          w.buddy.mood = 'happy';
        }
      });

      for (let i = walkers.length - 1; i >= 0; i -= 1) {
        const w = walkers[i];
        const b = w.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);

        let tx = w.targetX;
        let ty = w.targetY;
        let maxSpd = 165;
        if (w.state === 'serving' && w.arch) {
          tx = w.arch.x;
          ty = w.arch.y;
          maxSpd = 215;
        } else if (w.state === 'exiting') {
          tx = TOWN_W + 45;
          ty = b.y;
          maxSpd = 205;
        }

        const dx = tx - b.x;
        const dy = ty - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 1.6) {
          const spd = Math.min(maxSpd, dist * 5.2);
          b.x += (dx / dist) * spd * dt;
          b.y += (dy / dist) * spd * dt;
          b.speed = spd;
          b.walkPhase += dt * (spd * 0.14);
          b.gazeX = (dx / dist) * 1.8;
          b.gazeY = (dy / dist) * 1.1;
          b.tilt = Math.max(-0.14, Math.min(0.14, (dx / dist) * 0.08));
        } else {
          b.speed = b.mood === 'stuck' ? 22 : 0;
          if (b.mood === 'stuck') b.walkPhase += dt * 11;
          b.tilt *= 0.85;
          b.gazeX = 1.6;
          b.gazeY = 0;
        }

        if (w.state === 'exiting' && b.x > TOWN_W + 30) {
          walkers.splice(i, 1);
        }
      }
    },
    draw(ctx, t, reducedMotion) {
      // Pure storybook footpath — ZERO ugly dashboard boxes!
      ctx.save();
      ctx.fillStyle = queue.length >= 9 ? 'rgba(242, 118, 131, 0.065)' : '#FAF7F1';
      ctx.beginPath();
      ctx.roundRect(18, 44, TOWN_W - 36, 268, 134);
      ctx.fill();
      ctx.restore();

      // Whisper-light hand-drawn cliff doodle in bottom-right corner ONLY when interesting (no box!)
      if (openCount() <= 4 || hitCliff) {
        const ax = 720;
        const ay = 312;
        const aw = 148;
        const ah = 74;
        ctx.save();
        ctx.strokeStyle = '#CFC8BC';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(ax, ay - ah);
        ctx.lineTo(ax, ay);
        ctx.lineTo(ax + aw, ay);
        ctx.stroke();

        // Curve
        ctx.beginPath();
        for (let i = 0; i <= 32; i += 1) {
          const rVal = 0.5 + (i / 32) * 0.465;
          const wVal = Math.min(1, (rVal / (1 - rVal) - 1) / 24);
          const px = ax + ((rVal - 0.5) / 0.5) * aw;
          const py = ay - wVal * ah;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = '#6E675E';
        ctx.lineWidth = 2;
        ctx.stroke();

        const rNow = Math.max(0.55, Math.min(0.965, rhoPct() / 100));
        const wNow = Math.min(1, (rNow / (1 - rNow) - 1) / 24);
        const dx = ax + ((rNow - 0.5) / 0.5) * aw;
        const dy = ay - wNow * ah;
        ctx.fillStyle = openCount() <= 3 ? '#DC5361' : '#1F8A70';
        ctx.beginPath();
        ctx.arc(dx, dy, 5, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#9C9488';
        ctx.font = '700 10.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('排队悬崖 ρ/(1−ρ)', ax + aw * 0.5, ay + 16);
        ctx.restore();
      }

      // Draw 5 cozy Star Arches directly on the path
      for (const a of arches) {
        const isHover = hoverArch === a.id;
        ctx.save();
        ctx.translate(a.x, a.y);
        const sc = 1 + a.pulse * 0.1;
        ctx.scale(sc, sc);

        if (a.open) {
          // Cozy rounded wooden/teal archway
          ctx.beginPath();
          ctx.roundRect(-34, -22, 68, 44, 22);
          ctx.fillStyle = a.occupant ? '#E8F7F2' : '#FFFFFF';
          ctx.fill();
          ctx.strokeStyle = isHover ? '#DC5361' : a.occupant ? '#1F8A70' : '#BFB7A9';
          ctx.lineWidth = isHover ? 2.6 : 2.1;
          ctx.stroke();

          if (a.occupant && a.progress > 0) {
            ctx.fillStyle = '#1F8A70';
            ctx.beginPath();
            ctx.roundRect(-22, 15, 44 * Math.min(1, a.progress), 3.4, 2);
            ctx.fill();
          } else if (!a.occupant && a.idleTime > 1.2) {
            const zBob = reducedMotion ? 0 : Math.sin(t * 2.6 + a.id) * 2.5;
            ctx.fillStyle = '#ADA598';
            ctx.font = '700 11.5px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(isHover ? '✂ 拆掉' : 'zZ', 0, 4 + zBob);
          }
        } else {
          ctx.beginPath();
          ctx.roundRect(-34, -22, 68, 44, 22);
          ctx.fillStyle = isHover ? '#EBF8F4' : '#F4F1EC';
          ctx.fill();
          ctx.strokeStyle = isHover ? '#1F8A70' : '#D4CEC3';
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = isHover ? '#1F8A70' : '#ACA499';
          ctx.font = '700 11.5px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(isHover ? '+ 恢复' : '已拆', 0, 4);
        }
        ctx.restore();
      }

      // Whisper guide above arches
      ctx.save();
      ctx.fillStyle = '#8C8479';
      ctx.font = '700 11.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('点一下拱门即可拆 / 装', 576, 22);
      ctx.restore();

      [...walkers]
        .sort((a, b) => a.buddy.y - b.buddy.y)
        .forEach((w) => drawPolygonBuddy(ctx, w.buddy, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown() {
      if (hoverArch >= 0) toggleArch(hoverArch);
    },
    onPointerMove() {},
    onPointerUp() {},
    onAction(actionId) {
      if (actionId === 'cut-arch') {
        for (let i = arches.length - 1; i >= 0; i -= 1) {
          if (arches[i].open) {
            toggleArch(i);
            return;
          }
        }
      } else if (actionId === 'add-arch') {
        for (let i = 0; i < arches.length; i += 1) {
          if (!arches[i].open) {
            toggleArch(i);
            return;
          }
        }
      }
    },
    getCursor() {
      return hoverArch >= 0 ? 'pointer' : 'default';
    },
  };
}

// ============================================================================
// 第 4 关 · 加一条「0 成本捷径」（布雷斯悖论：亲手画线，亲手拆线提速！）
// ============================================================================
export function createLevel4(): LevelController {
  type NodeKey = 'S' | 'A' | 'B' | 'T';
  const NODES: Record<NodeKey, { x: number; y: number; label: string }> = {
    S: { x: 118, y: 178, label: '起点' },
    A: { x: 460, y: 64, label: 'A' },
    B: { x: 460, y: 292, label: 'B' },
    T: { x: 802, y: 178, label: '终点' },
  };

  interface Commuter {
    buddy: PolygonBuddy;
    route: NodeKey[];
    seg: number;
    prog: number;
    laneOff: number;
  }

  let commuters: Commuter[] = [];
  let particles: Particle[] = [];
  let bridgeActive = false;
  let hasBuilt = false;
  let hasErased = false;
  let bridgeFlash = 0;
  let flowSA = 0.5;
  let flowBT = 0.5;
  let displayTrip = 65;
  let drawingFrom: 'A' | 'B' | null = null;
  let dragEnd = { x: 0, y: 0 };
  let hoverBridge = false;
  let hoverNode: 'A' | 'B' | null = null;
  let lastSlash: { x: number; y: number } | null = null;
  let spawnAccum = 0;
  let parity = 0;
  let emitHUD: (hud: LevelHUDState) => void = () => {};
  let lastKey = '';

  function makeCommuter(route: NodeKey[], seg = 0, prog = 0): Commuter {
    const p0 = NODES[route[seg]];
    const p1 = NODES[route[seg + 1]];
    const sp = Math.random() < 0.5 ? 'square' : Math.random() < 0.5 ? 'triangle' : 'circle';
    return {
      buddy: createBuddy(`c-${Math.random()}`, sp, p0.x + (p1.x - p0.x) * prog, p0.y + (p1.y - p0.y) * prog, {
        size: 0.9,
        mood: 'happy',
      }),
      route,
      seg,
      prog,
      laneOff: (Math.random() - 0.5) * 14,
    };
  }

  function pushHUD(force = false) {
    const phase = bridgeActive ? (displayTrip > 74 ? 'jammed' : 'building') : hasErased ? 'erased' : 'initial';
    if (!force && phase === lastKey) return;
    lastKey = phase;

    const btn = {
      id: 'toggle-bridge',
      label: bridgeActive ? '✂ 拆掉 0 步捷径' : '⚡ 一键画上 0 步捷径',
      variant: (bridgeActive ? 'coral' : 'gold') as 'coral' | 'gold',
    };

    if (phase === 'initial') {
      emitHUD({
        badgeText: '平均用时 65 步 · 上下对称畅通',
        badgeTone: 'teal',
        headline: '既然拆路会堵死，那免费修一条 0 步超级捷径呢？',
        body: '现在一半小短腿走上面、一半走下面，每人稳稳花 65 步到达。按住节点 A 拖到 B（或点虚线），免费送大家一条 0 步捷径吧！',
        inlineButtons: [btn],
        canAdvance: hasErased,
        advanceLabel: '下一关：干脆让大家自由交换？ →',
      });
    } else if (phase === 'building') {
      emitHUD({
        badgeText: `捷径通车！平均用时 ${Math.round(displayTrip)} 步…`,
        badgeTone: 'gold',
        headline: '太棒了，大家都发现这条 0 步近道了……等等？',
        body: '每个聪明小短腿都算出：窄路(20) + 捷径(0) + 窄路(20) = 40 步！盯着上面那串数字再看两秒……',
        inlineButtons: [btn],
        canAdvance: hasErased,
        advanceLabel: '下一关：干脆让大家自由交换？ →',
      });
    } else if (phase === 'jammed') {
      emitHUD({
        badgeText: `平均用时 80 步（反而慢了 15 步！）`,
        badgeTone: 'coral',
        headline: '多修一条 0 步快路，全员却从 65 步慢成了 80 步',
        body: '两条宽道空无一人，全员挤爆两条窄桥。最绝的是谁也不敢独自改道（改走宽道要 40+45=85 步）！点击或划断金色捷径拆掉它试试！',
        inlineButtons: [btn],
        canAdvance: hasBuilt && hasErased,
        advanceLabel: '下一关：干脆让大家自由交换？ →',
      });
    } else {
      emitHUD({
        badgeText: '拆掉最快的路 → 回到 65 步 ✓',
        badgeTone: 'teal',
        headline: '拆掉最快的捷径，反而让所有人都快了 15 步',
        body: '当每个理性个体只选对自己最快的局部最优，多给一个选项反而锁死全局——这就是著名的布雷斯悖论。',
        caseNote: '1990 年纽约封闭最堵的第 42 街、2003 年首尔拆除清溪川高架桥，全城车流速度反而双双提升。',
        inlineButtons: [btn],
        canAdvance: true,
        advanceLabel: '下一关：干脆放手自由交换？ →',
      });
    }
  }

  function setBridge(next: boolean) {
    if (next === bridgeActive) return;
    bridgeActive = next;
    bridgeFlash = 1;
    if (next) {
      hasBuilt = true;
      playSound('light_chord');
      spawnParticles(particles, 460, 178, '#FFD84D', 12, 'star');
    } else {
      hasErased = true;
      playSound('scissor_snip');
      spawnParticles(particles, 460, 150, '#FFD84D', 7);
      spawnParticles(particles, 460, 206, '#52C5A7', 7);
    }
    pushHUD(true);
  }

  function distToBridge(x: number, y: number) {
    return pointToSegmentDist(x, y, NODES.A.x, NODES.A.y + 18, NODES.B.x, NODES.B.y - 18);
  }

  function drawRoad(
    ctx: CanvasRenderingContext2D,
    p0: { x: number; y: number },
    p1: { x: number; y: number },
    opts: {
      width: number;
      color: string;
      label: string;
      congested: boolean;
      active: boolean;
      dx: number;
      dy: number;
    },
    t: number,
    reducedMotion: boolean,
  ) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.strokeStyle = opts.color;
    ctx.lineWidth = opts.width;
    ctx.globalAlpha = opts.active ? 1 : 0.42;
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.stroke();

    if (opts.active) {
      ctx.strokeStyle = 'rgba(255,255,255,0.72)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 13]);
      ctx.lineDashOffset = reducedMotion ? 0 : -t * (opts.congested ? 18 : 38);
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(p1.x, p1.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();

    const mx = (p0.x + p1.x) * 0.5 + opts.dx;
    const my = (p0.y + p1.y) * 0.5 + opts.dy;
    ctx.save();
    ctx.font = '700 12px "PingFang SC", "Microsoft YaHei", sans-serif';
    const tw = ctx.measureText(opts.label).width;
    ctx.beginPath();
    ctx.roundRect(mx - tw / 2 - 9, my - 12, tw + 18, 24, 999);
    ctx.fillStyle = opts.congested ? '#FDEBED' : '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = opts.congested ? '#E48D96' : '#E2DCD2';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = opts.congested ? '#B02A38' : '#534D46';
    ctx.textAlign = 'center';
    ctx.fillText(opts.label, mx, my + 4.2);
    ctx.restore();
  }

  return {
    chapter: 4,
    tag: '04 · 0 成本超级捷径',
    init(onHUD) {
      emitHUD = onHUD;
      commuters = [];
      particles = [];
      bridgeActive = false;
      hasBuilt = false;
      hasErased = false;
      bridgeFlash = 0;
      flowSA = 0.5;
      flowBT = 0.5;
      displayTrip = 65;
      drawingFrom = null;
      lastSlash = null;
      lastKey = '';

      for (let i = 0; i < 14; i += 1) {
        const route: NodeKey[] = i % 2 === 0 ? ['S', 'A', 'T'] : ['S', 'B', 'T'];
        commuters.push(makeCommuter(route, i < 7 ? 0 : 1, (i % 7) / 7));
      }
      pushHUD(true);
    },
    update(dt, _t, pointer, reducedMotion) {
      if (bridgeFlash > 0) bridgeFlash = Math.max(0, bridgeFlash - dt * 2);
      updateParticles(particles, dt);

      const targetFlow = bridgeActive ? 1.0 : 0.5;
      flowSA += (targetFlow - flowSA) * Math.min(1, dt * 1.2);
      flowBT += (targetFlow - flowBT) * Math.min(1, dt * 1.2);
      const targetTrip = bridgeActive ? flowSA * 40 + flowBT * 40 : flowSA * 40 + 45;
      displayTrip += (targetTrip - displayTrip) * Math.min(1, dt * 2.5);

      if (bridgeActive && displayTrip > 74 && lastKey !== 'jammed') {
        pushHUD(true);
      }

      spawnAccum += dt;
      if (spawnAccum >= 0.44 && commuters.length < 24) {
        spawnAccum = 0;
        let route: NodeKey[];
        if (bridgeActive) {
          route = ['S', 'A', 'B', 'T'];
        } else {
          parity = 1 - parity;
          route = parity === 0 ? ['S', 'A', 'T'] : ['S', 'B', 'T'];
        }
        const c = makeCommuter(route, 0, 0);
        if (bridgeActive && Math.random() < 0.25) {
          sayBubble(c.buddy, displayTrip < 72 ? '冲呀，有近道！' : '怎么反更堵了…', 1.4);
        }
        commuters.push(c);
      }

      for (let i = commuters.length - 1; i >= 0; i -= 1) {
        const c = commuters[i];
        const b = c.buddy;
        updateBuddyPhysics(b, dt, reducedMotion);

        const fKey = c.route[c.seg];
        const tKey = c.route[c.seg + 1];
        const isNarrow = (fKey === 'S' && tKey === 'A') || (fKey === 'B' && tKey === 'T');
        const isBridge = fKey === 'A' && tKey === 'B';
        const rate = isBridge
          ? 2.0
          : isNarrow
            ? 0.62 - ((fKey === 'S' ? flowSA : flowBT) - 0.5) * 0.64
            : 0.46;

        c.prog += rate * dt;
        if (c.prog >= 1) {
          c.prog -= 1;
          c.seg += 1;
          if (c.seg < c.route.length - 1 && c.route[c.seg] === 'A' && c.route[c.seg + 1] === 'B' && !bridgeActive) {
            c.route = ['S', 'A', 'T'];
          }
          if (c.seg >= c.route.length - 1) {
            const tripR = Math.round(displayTrip);
            spawnFloatText(particles, NODES.T.x + 28, NODES.T.y - 12, `${tripR}步`, tripR >= 74 ? '#DC5361' : '#1F8A70');
            playSound('poly_pop', { step: tripR >= 74 ? 0 : 3 });
            commuters.splice(i, 1);
            continue;
          }
        }

        const p0 = NODES[c.route[c.seg]];
        const p1 = NODES[c.route[c.seg + 1]];
        const dx = p1.x - p0.x;
        const dy = p1.y - p0.y;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        const off = c.laneOff * Math.sin(c.prog * Math.PI);
        b.x = p0.x + dx * c.prog + nx * off;
        b.y = p0.y + dy * c.prog + ny * off;
        b.gazeX = (dx / len) * 1.9;
        b.gazeY = (dy / len) * 1.6;
        b.tilt = Math.max(-0.12, Math.min(0.12, (dx / len) * 0.08));
        b.speed = rate * 140;
        b.walkPhase += dt * (isBridge ? 17 : Math.max(5.5, rate * 18));

        if (isBridge) b.mood = 'excited';
        else if (isNarrow && (fKey === 'S' ? flowSA : flowBT) > 0.78) b.mood = 'stuck';
        else if (flowSA <= 0.6) b.mood = 'happy';
        else b.mood = 'neutral';
      }

      hoverBridge = distToBridge(pointer.x, pointer.y) < 22;
      hoverNode = null;
      if (!bridgeActive) {
        if (Math.hypot(pointer.x - NODES.A.x, pointer.y - NODES.A.y) < 32) hoverNode = 'A';
        else if (Math.hypot(pointer.x - NODES.B.x, pointer.y - NODES.B.y) < 32) hoverNode = 'B';
      }
    },
    draw(ctx, t, reducedMotion) {
      const cSA = Math.round(flowSA * 40);
      const cBT = Math.round(flowBT * 40);
      const jamSA = flowSA > 0.72;
      const jamBT = flowBT > 0.72;

      drawRoad(
        ctx,
        NODES.S,
        NODES.A,
        {
          width: jamSA ? 19 + (reducedMotion ? 0 : Math.sin(t * 7) * 1.4) : 15,
          color: jamSA ? '#F49EA7' : '#D4E1F9',
          label: `窄桥 · ${cSA} 步`,
          congested: jamSA,
          active: true,
          dx: -36,
          dy: -24,
        },
        t,
        reducedMotion,
      );
      drawRoad(
        ctx,
        NODES.A,
        NODES.T,
        {
          width: 23,
          color: '#DCF0EA',
          label: '宽道 · 恒定 45 步',
          congested: false,
          active: !bridgeActive,
          dx: 40,
          dy: -24,
        },
        t,
        reducedMotion,
      );
      drawRoad(
        ctx,
        NODES.S,
        NODES.B,
        {
          width: 23,
          color: '#DCF0EA',
          label: '宽道 · 恒定 45 步',
          congested: false,
          active: !bridgeActive,
          dx: -40,
          dy: 26,
        },
        t,
        reducedMotion,
      );
      drawRoad(
        ctx,
        NODES.B,
        NODES.T,
        {
          width: jamBT ? 19 + (reducedMotion ? 0 : Math.sin(t * 7) * 1.4) : 15,
          color: jamBT ? '#F49EA7' : '#D4E1F9',
          label: `窄桥 · ${cBT} 步`,
          congested: jamBT,
          active: true,
          dx: 36,
          dy: 26,
        },
        t,
        reducedMotion,
      );

      // Middle shortcut A -> B
      if (!bridgeActive) {
        ctx.save();
        ctx.strokeStyle = hoverBridge ? '#D99B1E' : '#CFC7B9';
        ctx.lineWidth = hoverBridge ? 3.2 : 2.2;
        ctx.setLineDash([6, 7]);
        ctx.beginPath();
        ctx.moveTo(NODES.A.x, NODES.A.y + 22);
        ctx.lineTo(NODES.B.x, NODES.B.y - 22);
        ctx.stroke();
        ctx.setLineDash([]);

        const pulse = reducedMotion ? 0 : Math.sin(t * 3.4) * 2;
        ctx.beginPath();
        ctx.roundRect(380, 163 + pulse, 160, 30, 999);
        ctx.fillStyle = hoverBridge ? '#FFF4CE' : '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = hoverBridge ? '#D99B1E' : '#DDD6C9';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = '#8F630A';
        ctx.font = '700 12px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('从 A 拖到 B · 画 0 步捷径', 460, 182.5 + pulse);
        ctx.restore();

        if (drawingFrom) {
          const orig = NODES[drawingFrom];
          ctx.save();
          ctx.strokeStyle = '#EAB22C';
          ctx.lineWidth = 6.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(orig.x, orig.y);
          ctx.lineTo(dragEnd.x, dragEnd.y);
          ctx.stroke();
          ctx.restore();
        }
      } else {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.strokeStyle = hoverBridge ? '#EF8993' : '#F4C244';
        ctx.lineWidth = 13 + bridgeFlash * 7;
        ctx.beginPath();
        ctx.moveTo(NODES.A.x, NODES.A.y);
        ctx.lineTo(NODES.B.x, NODES.B.y);
        ctx.stroke();

        ctx.strokeStyle = '#FFFDF5';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 10]);
        ctx.lineDashOffset = reducedMotion ? 0 : -t * 68;
        ctx.beginPath();
        ctx.moveTo(NODES.A.x, NODES.A.y + 18);
        ctx.lineTo(NODES.B.x, NODES.B.y - 18);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.beginPath();
        ctx.roundRect(390, 164, 140, 28, 999);
        ctx.fillStyle = hoverBridge ? '#FDEBED' : '#FFF7DA';
        ctx.fill();
        ctx.strokeStyle = hoverBridge ? '#DC5361' : '#DFAA28';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.fillStyle = hoverBridge ? '#A82634' : '#855804';
        ctx.font = '700 12px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(hoverBridge ? '✂ 点此拆掉捷径' : '⚡ 0 步捷径 (A→B)', 460, 182);
        ctx.restore();
      }

      // Draw Nodes
      (Object.entries(NODES) as Array<[NodeKey, { x: number; y: number; label: string }]>).forEach(([k, n]) => {
        const isInv = !bridgeActive && (k === 'A' || k === 'B');
        const isHot = hoverNode === k || drawingFrom === k;
        ctx.save();
        if (isInv && !reducedMotion) {
          ctx.fillStyle = 'rgba(234, 178, 44, 0.18)';
          ctx.beginPath();
          ctx.arc(n.x, n.y, 23 + Math.sin(t * 3.8) * 3, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = isHot ? '#FFF5D1' : '#FFFFFF';
        ctx.strokeStyle = isHot ? '#D99B1E' : k === 'S' || k === 'T' ? '#2B2927' : '#6A645C';
        ctx.lineWidth = k === 'S' || k === 'T' || isHot ? 2.5 : 2;
        ctx.beginPath();
        ctx.arc(n.x, n.y, k === 'S' || k === 'T' ? 21 : 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#2B2927';
        ctx.font = '800 12.5px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(n.label, n.x, n.y + 4.5);
        ctx.restore();
      });

      [...commuters]
        .sort((a, b) => a.buddy.y - b.buddy.y)
        .forEach((c) => drawPolygonBuddy(ctx, c.buddy, t, reducedMotion));

      drawParticles(ctx, particles);
    },
    onPointerDown(x, y) {
      if (!bridgeActive) {
        if (Math.hypot(x - NODES.A.x, y - NODES.A.y) < 32) {
          drawingFrom = 'A';
          dragEnd = { x, y };
          playSound('click');
          return;
        }
        if (Math.hypot(x - NODES.B.x, y - NODES.B.y) < 32) {
          drawingFrom = 'B';
          dragEnd = { x, y };
          playSound('click');
          return;
        }
        if (distToBridge(x, y) < 24) setBridge(true);
      } else {
        if (distToBridge(x, y) < 24) {
          setBridge(false);
          return;
        }
        lastSlash = { x, y };
      }
    },
    onPointerMove(x, y) {
      if (drawingFrom) {
        dragEnd = { x, y };
        playSound('rope_draw');
        const target = NODES[drawingFrom === 'A' ? 'B' : 'A'];
        if (Math.hypot(x - target.x, y - target.y) < 34) {
          drawingFrom = null;
          setBridge(true);
        }
        return;
      }
      if (bridgeActive && lastSlash) {
        const crossed = (lastSlash.x - 460) * (x - 460) <= 0;
        const midY = (lastSlash.y + y) * 0.5;
        if (crossed && midY > NODES.A.y + 12 && midY < NODES.B.y - 12 && Math.abs(x - lastSlash.x) > 6) {
          lastSlash = null;
          setBridge(false);
          return;
        }
        lastSlash = { x, y };
      }
    },
    onPointerUp() {
      if (drawingFrom) {
        const target = NODES[drawingFrom === 'A' ? 'B' : 'A'];
        if (Math.hypot(dragEnd.x - target.x, dragEnd.y - target.y) < 58) {
          setBridge(true);
        }
        drawingFrom = null;
      }
      lastSlash = null;
    },
    onAction(actionId) {
      if (actionId === 'toggle-bridge') setBridge(!bridgeActive);
    },
    getCursor() {
      if (drawingFrom) return 'crosshair';
      if (hoverNode || hoverBridge) return 'pointer';
      return 'default';
    },
  };
}
