import { getCrowdsImageBank, type CrowdsImageBank } from './crowdsAssets';
import { playCrowdsPluck, playCrowdsSfx, playCrowdsSnip } from './crowdsAudio';

const TAU = Math.PI * 2;

export const PEEP_COLORS = [
  '#B4B4B4', // 0 gray
  '#F73C50', // 1 red
  '#FEE576', // 2 yellow
  '#86F5FB', // 3 blue
  '#7DE74E', // 4 green
  '#FBCBDC', // 5 pink
] as const;

export type SandboxToolIndex = 0 | 1 | 2 | 3 | 4 | 5; // 0:pencil, 1:add, 2:add_infected, 3:move, 4:delete, 5:clear

export interface NetworkData {
  contagion: number;
  peeps: [number, number, number][]; // [x, y, infected(0|1)]
  connections: [number, number, number?][]; // [fromIdx, toIdx, uncuttable(0|1)?]
}

export interface CrowdsSimOptions {
  infectedFrame?: number; // 1..5 (default 1)
  scale?: number; // default 1
  splash?: boolean;
  randomStart?: number;
  startUncuttable?: boolean;
  _bottle?: boolean;
  _dunce?: boolean;
  _wisdom?: boolean;
  NO_BONK?: boolean;
  sandboxMode?: boolean;
  conclusion?: boolean;
  conclusionGlowRadius?: number;
  winLabel?: string;
}

export interface CrowdsSimSnapshot {
  isRunning: boolean;
  step: number;
  peepCount: number;
  infectedCount: number;
  pastThresholdCount: number;
  connectionCount: number;
  peeps: ReadonlyArray<{ infected: boolean; isPastThreshold: boolean; numFriends: number }>;
}

interface PeepNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  infected: boolean;
  numFriends: number;
  numInfectedFriends: number;
  isPastThreshold: boolean;
  faceX: number;
  faceY: number;
  faceBlink: boolean;
  faceFollow: number;
  bodyRotation: number;
  bottleAnim: number;
  bottleSpeed: number;
  glowAnim: number;
  shakeAnim: number;
  conclusionFrame: number;
}

interface ConnectionEdge {
  from: PeepNode;
  to: PeepNode;
  uncuttable: boolean;
  shaking: number; // <0 idle, 0..1 shaking
  dotFrom: { x: number; y: number } | null;
  dotTo: { x: number; y: number } | null;
  dotT: number; // 0..1 while traveling
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  frame: number;
  spin: number;
  spinSpeed: number;
  g: number;
  flip: boolean;
}

interface PendingStepTimer {
  ticksLeft: number;
  onFire: () => void;
}

function easeInOutSine(t: number): number {
  return -0.5 * (Math.cos(Math.PI * t) - 1);
}

function sigmoid(x: number): number {
  return x / (1 + Math.abs(x));
}

function cloneNetwork(net: NetworkData): NetworkData {
  return {
    contagion: net.contagion,
    peeps: net.peeps.map((p) => [p[0], p[1], p[2]]),
    connections: net.connections.map((c) => [c[0], c[1], c[2] ?? 0]),
  };
}

function segmentsIntersect(
  p0x: number,
  p0y: number,
  p1x: number,
  p1y: number,
  p2x: number,
  p2y: number,
  p3x: number,
  p3y: number,
): boolean {
  const s1x = p1x - p0x;
  const s1y = p1y - p0y;
  const s2x = p3x - p2x;
  const s2y = p3y - p2y;
  const denom = -s2x * s1y + s1x * s2y;
  if (Math.abs(denom) < 1e-6) return false;
  const s = (-s1y * (p0x - p2x) + s1x * (p0y - p2y)) / denom;
  const t = (s2x * (p0y - p2y) - s2y * (p0x - p2x)) / denom;
  return s >= 0 && s <= 1 && t >= 0 && t <= 1;
}

function drawSpriteFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  frame: number,
  sw: number,
  sh: number,
  x: number,
  y: number,
  pivotX: number,
  pivotY: number,
  scaleX: number,
  scaleY: number,
  rotation = 0,
) {
  if (!img.complete || img.naturalWidth === 0) return;
  ctx.save();
  ctx.translate(x, y);
  if (rotation !== 0) ctx.rotate(rotation);
  ctx.scale(scaleX, scaleY);
  ctx.translate(-pivotX, -pivotY);
  ctx.drawImage(img, frame * sw, 0, sw, sh, 0, 0, sw, sh);
  ctx.restore();
}

export interface WinBounds {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  small?: boolean;
}

/**
 * 100% 忠实移植 Nicky Case《群体的智慧与疯狂》（ncase/crowds）核心仿真引擎：
 * - 含手绘水彩小人、眼神追踪、眨眼、酒瓶/笨蛋帽/微笑表情、临界值刻度条与摇晃反馈
 * - 含弹性连线拖拽、划痕剪线、不可剪粗线吉他拨弦反弹
 * - 含 68 人力导向环绕封面与彩虹光波终章动画
 * - 含礼花彩带庆祝、平滑镜头平移与沙盒全套工具
 */
export class CrowdsSimulation {
  originX: number;
  originY: number;
  private tweenFrom: { x: number; y: number } | null = null;
  private tweenTo: { x: number; y: number } | null = null;
  private tweenT = 1;

  options: CrowdsSimOptions;
  contagion = 0;
  peeps: PeepNode[] = [];
  connections: ConnectionEdge[] = [];

  private savedNetwork: NetworkData;
  private initialNetwork: NetworkData;

  isRunning = false;
  step = 0;
  private clock = 0;
  private canPlayBonk = true;
  private pendingTimers: PendingStepTimer[] = [];

  // Connector / Cutter state
  connectorState: 0 | 1 | 2 = 0; // 0 idle, 1 connecting, 2 cutting
  sandboxTool: SandboxToolIndex = 0;
  connectFrom: PeepNode | null = null;
  connectToPoint: { x: number; y: number } = { x: 0, y: 0 };
  cutTrail: [number, number][] = [];
  pencilFrame: 0 | 1 | 2 = 0;

  // Move peep state (Spacebar or Move tool)
  private draggingPeep: PeepNode | null = null;
  private draggingOffset = { x: 0, y: 0 };

  // Pointer in logical sim space (relative to originX, originY)
  mouse = {
    x: -9999,
    y: -9999,
    lastX: -9999,
    lastY: -9999,
    pressed: false,
    justPressed: false,
    justReleased: false,
  };

  // Win confetti & label
  wonBefore = false;
  private confetti: ConfettiPiece[] = [];
  private winWord = { x: 0, y: 0, ticker: -1 };

  private bank: CrowdsImageBank;
  onRunStateChange?: (running: boolean) => void;

  constructor(
    network: NetworkData,
    originX: number,
    originY: number,
    options: CrowdsSimOptions = {},
  ) {
    this.originX = originX;
    this.originY = originY;
    this.options = { ...options };
    this.bank = getCrowdsImageBank();

    const prepared = cloneNetwork(network);
    if (this.options.startUncuttable) {
      for (const c of prepared.connections) {
        c[2] = 1;
      }
    }
    this.initialNetwork = cloneNetwork(prepared);
    this.savedNetwork = cloneNetwork(prepared);
    this.loadFromNetwork(prepared);

    if (this.options.randomStart) {
      const r = this.options.randomStart;
      for (const p of this.peeps) {
        const angle = Math.random() * TAU;
        p.x += Math.cos(angle) * r;
        p.y += Math.sin(angle) * r;
      }
    }
  }

  private loadFromNetwork(net: NetworkData) {
    this.peeps = [];
    this.connections = [];
    this.contagion = net.contagion;
    this.pendingTimers = [];

    for (const [x, y, inf] of net.peeps) {
      this.addPeep(x, y, Boolean(inf));
    }
    for (const [fromIdx, toIdx, uncut] of net.connections) {
      const from = this.peeps[fromIdx];
      const to = this.peeps[toIdx];
      if (from && to) {
        this.addConnection(from, to, Boolean(uncut));
      }
    }
  }

  loadPreset(network: NetworkData, resetOptions?: Partial<CrowdsSimOptions>) {
    this.stop(false);
    if (resetOptions) {
      this.options = { ...this.options, ...resetOptions };
    }
    const prepared = cloneNetwork(network);
    this.initialNetwork = cloneNetwork(prepared);
    this.savedNetwork = cloneNetwork(prepared);
    this.loadFromNetwork(prepared);
    this.wonBefore = false;
    this.confetti = [];
    this.winWord.ticker = -1;
  }

  clearAll() {
    this.stop(false);
    this.peeps = [];
    this.connections = [];
    this.pendingTimers = [];
  }

  getCurrentNetwork(): NetworkData {
    return {
      contagion: this.contagion,
      peeps: this.peeps.map((p) => [Math.round(p.x), Math.round(p.y), p.infected ? 1 : 0]),
      connections: this.connections.map((c) => [
        this.peeps.indexOf(c.from),
        this.peeps.indexOf(c.to),
        c.uncuttable ? 1 : 0,
      ]),
    };
  }

  resetToInitial() {
    this.stop(false);
    this.savedNetwork = cloneNetwork(this.initialNetwork);
    this.loadFromNetwork(this.initialNetwork);
  }

  start() {
    if (this.isRunning) return;
    this.isRunning = true;
    this.step = 0;
    this.clock = 0;
    this.canPlayBonk = true;
    this.pendingTimers = [];
    this.connectorState = 0;
    this.draggingPeep = null;
    this.savedNetwork = this.getCurrentNetwork();
    this.onRunStateChange?.(true);
  }

  stop(reloadSaved = true) {
    const wasRunning = this.isRunning;
    this.isRunning = false;
    this.step = 0;
    this.clock = 0;
    this.canPlayBonk = true;
    this.pendingTimers = [];
    if (reloadSaved) {
      const keepContagion = this.contagion;
      this.loadFromNetwork(this.savedNetwork);
      this.contagion = keepContagion;
    }
    if (wasRunning) {
      this.onRunStateChange?.(false);
    }
  }

  toggleRun() {
    if (this.isRunning) {
      this.stop(true);
    } else {
      this.start();
    }
  }

  tweenOrigin(nextX?: number, nextY?: number) {
    this.tweenFrom = { x: this.originX, y: this.originY };
    this.tweenTo = {
      x: nextX === undefined ? this.originX : nextX,
      y: nextY === undefined ? this.originY : nextY,
    };
    this.tweenT = 0;
  }

  setPointerStage(stageX: number, stageY: number) {
    this.mouse.x = stageX - this.originX;
    this.mouse.y = stageY - this.originY;
  }

  pointerDown(stageX: number, stageY: number) {
    this.mouse.x = stageX - this.originX;
    this.mouse.y = stageY - this.originY;
    this.mouse.lastX = this.mouse.x;
    this.mouse.lastY = this.mouse.y;
    this.mouse.pressed = true;
    this.mouse.justPressed = true;
  }

  pointerMove(stageX: number, stageY: number) {
    this.mouse.x = stageX - this.originX;
    this.mouse.y = stageY - this.originY;
  }

  pointerUp() {
    if (this.mouse.pressed) {
      this.mouse.pressed = false;
      this.mouse.justReleased = true;
    }
  }

  // Keyboard shortcuts (exact ncase/crowds easter egg & sandbox keys)
  handleKeyDown(key: string) {
    if (this.isRunning) return;
    if (key === ' ') {
      this.sandboxTool = 0;
      this.startMovePeep();
    } else if (key === '1') {
      this.sandboxTool = 0;
      this.addPeepAtMouse(false);
    } else if (key === '2') {
      this.sandboxTool = 0;
      this.addPeepAtMouse(true);
    } else if (key === 'Backspace' || key === 'Delete') {
      this.sandboxTool = 0;
      this.deletePeepAtMouse();
    }
  }

  handleKeyUp(key: string) {
    if (key === ' ') {
      this.stopMovePeep();
    }
  }

  addPeep(x: number, y: number, infected: boolean): PeepNode {
    const peep: PeepNode = {
      x,
      y,
      vx: 0,
      vy: 0,
      infected,
      numFriends: 0,
      numInfectedFriends: 0,
      isPastThreshold: false,
      faceX: 0,
      faceY: 0,
      faceBlink: false,
      faceFollow: 0.75 + Math.random() * 0.1,
      bodyRotation: Math.random() * TAU,
      bottleAnim: Math.random() * TAU,
      bottleSpeed: 0.01 + Math.random() * 0.01,
      glowAnim: 0,
      shakeAnim: -1,
      conclusionFrame: Math.floor(1 + Math.random() * 5),
    };
    this.peeps.push(peep);
    return peep;
  }

  addConnection(from: PeepNode, to: PeepNode, uncuttable = false): ConnectionEdge | null {
    if (from === to) return null;
    for (const c of this.connections) {
      if ((c.from === from && c.to === to) || (c.from === to && c.to === from)) {
        return null;
      }
    }
    const edge: ConnectionEdge = {
      from,
      to,
      uncuttable,
      shaking: -1,
      dotFrom: null,
      dotTo: null,
      dotT: 1,
    };
    this.connections.push(edge);
    return edge;
  }

  getFriendsOf(peep: PeepNode): PeepNode[] {
    const friends: PeepNode[] = [];
    for (const c of this.connections) {
      if (c.from === peep) friends.push(c.to);
      else if (c.to === peep) friends.push(c.from);
    }
    return friends;
  }

  private hitTestPeep(peep: PeepNode, x: number, y: number, buffer: boolean): boolean {
    const dx = peep.x - x;
    const dy = peep.y - y;
    const scale = this.options.scale || 1;
    let r = 25 * scale;
    if (buffer) r = Math.max(r + 10, 40);
    return dx * dx + dy * dy < r * r;
  }

  private getHoveredPeep(buffer: boolean): PeepNode | undefined {
    return this.peeps.find((p) => this.hitTestPeep(p, this.mouse.x, this.mouse.y, buffer));
  }

  private tryCuttingConnections(x0: number, y0: number, x1: number, y1: number): -1 | 0 | 1 {
    let result: -1 | 0 | 1 = 0;
    for (let i = this.connections.length - 1; i >= 0; i -= 1) {
      const c = this.connections[i];
      if (segmentsIntersect(x0, y0, x1, y1, c.from.x, c.from.y, c.to.x, c.to.y)) {
        if (c.uncuttable) {
          result = -1;
          c.shaking = 0;
        } else {
          result = 1;
          this.connections.splice(i, 1);
        }
      }
    }
    return result;
  }

  private addPeepAtMouse(infected: boolean) {
    playCrowdsSfx('pop');
    this.addPeep(this.mouse.x, this.mouse.y, infected);
  }

  private deletePeepAtMouse() {
    const target = this.getHoveredPeep(false);
    if (!target) return;
    playCrowdsSfx('trash');
    for (let i = this.connections.length - 1; i >= 0; i -= 1) {
      const c = this.connections[i];
      if (c.from === target || c.to === target) {
        this.connections.splice(i, 1);
      }
    }
    const idx = this.peeps.indexOf(target);
    if (idx >= 0) this.peeps.splice(idx, 1);
  }

  private startMovePeep() {
    if (this.draggingPeep) return;
    const hovered = this.getHoveredPeep(false);
    if (hovered) {
      this.draggingPeep = hovered;
      this.draggingOffset = { x: hovered.x - this.mouse.x, y: hovered.y - this.mouse.y };
      playCrowdsSfx('squeak_down', 0.6);
    }
  }

  private stopMovePeep() {
    if (!this.draggingPeep) return;
    playCrowdsSfx('squeak_up', 0.6);
    this.draggingPeep = null;
  }

  win(bounds?: WinBounds) {
    if (this.wonBefore) return;
    this.wonBefore = true;

    const small = Boolean(bounds?.small);
    playCrowdsSfx(small ? 'party_short' : 'party');

    const count = small ? 50 : 100;
    let bx = bounds?.x;
    let by = bounds?.y;
    let bw = bounds?.width;
    let bh = bounds?.height;

    if (bx === undefined || by === undefined || bw === undefined || bh === undefined) {
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (const p of this.peeps) {
        if (p.x < minX) minX = p.x;
        if (p.y < minY) minY = p.y;
        if (p.x > maxX) maxX = p.x;
        if (p.y > maxY) maxY = p.y;
      }
      if (!Number.isFinite(minX)) {
        minX = 280;
        minY = 170;
        maxX = 680;
        maxY = 370;
      }
      bx = minX;
      by = minY;
      bw = Math.max(120, maxX - minX);
      bh = Math.max(120, maxY - minY);
    }

    const cx = bx + bw / 2 + this.originX;
    const cy = by + bh / 2 + this.originY;

    this.winWord = { x: cx, y: cy, ticker: 0 };

    for (let i = 0; i < count; i += 1) {
      const angle = Math.random() * TAU;
      const burst = bw / 28;
      this.confetti.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * Math.random() * burst,
        vy: Math.sin(angle) * Math.random() * burst - burst * 0.25,
        frame: Math.floor(Math.random() * 5),
        spin: Math.random() * TAU,
        spinSpeed: 0.03 + Math.random() * 0.03,
        g: 0.05 + Math.random() * 0.05,
        flip: Math.random() < 0.5,
      });
    }
  }

  private runNextStep() {
    const toInfect: PeepNode[] = [];
    let allInfected = true;
    for (const p of this.peeps) {
      if (!p.infected) {
        allInfected = false;
        if (p.isPastThreshold) toInfect.push(p);
      }
    }

    if (toInfect.length > 0) {
      playCrowdsSfx('contagion', 0.72);
    } else if (this.canPlayBonk && !allInfected) {
      this.canPlayBonk = false;
      if (!this.options.NO_BONK) {
        playCrowdsSfx('bonk');
      }
    }

    // Increment step after ~400ms (24 frames)
    this.pendingTimers.push({
      ticksLeft: 24,
      onFire: () => {
        this.step += 1;
      },
    });

    // Animate dots along edges where one end is infected & other end is past threshold
    for (const c of this.connections) {
      let cFrom: PeepNode | null = null;
      let cTo: PeepNode | null = null;
      if (c.from.infected && !c.to.infected && c.to.isPastThreshold) {
        cFrom = c.from;
        cTo = c.to;
      } else if (c.to.infected && !c.from.infected && c.from.isPastThreshold) {
        cFrom = c.to;
        cTo = c.from;
      }
      if (cFrom && cTo) {
        c.dotFrom = { x: cFrom.x, y: cFrom.y };
        c.dotTo = { x: cTo.x, y: cTo.y };
        c.dotT = 0;
      }
    }

    // Infect past-threshold peeps after ~333ms (20 frames)
    if (toInfect.length > 0) {
      this.pendingTimers.push({
        ticksLeft: 20,
        onFire: () => {
          for (const p of toInfect) {
            p.infected = true;
          }
        },
      });
    }

    // Shake peeps who have an infected neighbor but did NOT clear threshold
    for (const p of this.peeps) {
      if (!p.infected && !p.isPastThreshold && p.numInfectedFriends > 0) {
        p.shakeAnim = 1;
      }
    }
  }

  /** Advance one fixed 60Hz tick */
  tick() {
    // 1. Camera origin tween
    if (this.tweenT < 1 && this.tweenFrom && this.tweenTo) {
      this.tweenT = Math.min(1, this.tweenT + 3 / 60);
      const e = easeInOutSine(this.tweenT);
      this.originX = this.tweenFrom.x + (this.tweenTo.x - this.tweenFrom.x) * e;
      this.originY = this.tweenFrom.y + (this.tweenTo.y - this.tweenFrom.y) * e;
    }

    // 2. Pending contagion timers
    for (let i = this.pendingTimers.length - 1; i >= 0; i -= 1) {
      const t = this.pendingTimers[i];
      t.ticksLeft -= 1;
      if (t.ticksLeft <= 0) {
        this.pendingTimers.splice(i, 1);
        t.onFire();
      }
    }

    // 3. Simulation step clock (30 frames = 0.5s)
    if (this.isRunning) {
      if (this.clock === 0) {
        this.runNextStep();
        this.clock = 30;
      }
      this.clock -= 1;
    }

    // 4. ConnectorCutter / Sandbox tool interaction
    this.updateInteraction();

    // 5. Update connections (dot animation & shake)
    for (const c of this.connections) {
      if (c.shaking >= 0 && c.shaking < 1) {
        c.shaking += 0.05;
        if (c.shaking >= 1) c.shaking = -1;
      }
      if (c.dotFrom && c.dotTo) {
        c.dotT += 1 / 20;
        if (c.dotT >= 1) {
          c.dotFrom = null;
          c.dotTo = null;
          c.dotT = 1;
        }
      }
    }

    // 6. Update peeps (gaze, blink, threshold, splash physics)
    this.updatePeeps();

    // 7. Dragged peep
    if (this.draggingPeep) {
      this.draggingPeep.x = this.mouse.x + this.draggingOffset.x;
      this.draggingPeep.y = this.mouse.y + this.draggingOffset.y;
      this.draggingPeep.vx = 0;
      this.draggingPeep.vy = 0;
    }

    // 8. Conclusion rainbow wave expansion
    if (this.options.conclusion) {
      this.options.conclusionGlowRadius = (this.options.conclusionGlowRadius ?? 0) + 3;
    }

    // 9. Update confetti & win banner
    for (const cf of this.confetti) {
      cf.x += cf.vx;
      cf.y += cf.vy;
      cf.spin += cf.spinSpeed;
      cf.vy += cf.g;
      cf.vx *= 0.95;
      cf.vy *= 0.95;
    }
    if (this.winWord.ticker >= 0) {
      this.winWord.ticker += 1 / 60;
      if (this.winWord.ticker > 3) {
        this.winWord.ticker = -1;
      }
    }

    // Reset per-tick edge triggers
    this.mouse.lastX = this.mouse.x;
    this.mouse.lastY = this.mouse.y;
    this.mouse.justPressed = false;
    this.mouse.justReleased = false;
  }

  private updateInteraction() {
    const m = this.mouse;

    // Ignore clicks inside left Sandbox toolbar
    if (this.options.sandboxMode && m.x + this.originX < 280 && m.justPressed) {
      return;
    }

    if (this.sandboxTool === 0) {
      if (this.isRunning && m.justPressed) {
        this.stop(true);
      }

      if (!this.isRunning) {
        if (m.justPressed && this.connectorState === 0) {
          const clicked = this.getHoveredPeep(true);
          if (clicked) {
            this.connectorState = 1;
            this.connectFrom = clicked;
            this.connectToPoint = { x: m.x, y: m.y };
            playCrowdsSfx('pencil_short', 0.37);
          } else {
            this.connectorState = 2;
          }
        }

        if (m.justReleased && this.connectorState !== 0) {
          if (this.connectorState === 1 && this.connectFrom) {
            const released = this.getHoveredPeep(true);
            if (released) {
              const added = this.addConnection(this.connectFrom, released, false);
              if (added) {
                playCrowdsSfx('pencil', 0.37);
              }
            }
          }
          this.connectorState = 0;
          this.connectFrom = null;
        }
      } else {
        this.connectorState = 0;
        this.connectFrom = null;
      }

      if (this.connectorState === 0) {
        if (!this.isRunning) {
          const hovered = this.getHoveredPeep(true);
          this.pencilFrame = hovered ? 1 : 0;
        } else {
          this.pencilFrame = 0;
        }
      } else if (this.connectorState === 1) {
        const hovered = this.getHoveredPeep(true);
        if (hovered && hovered !== this.connectFrom) {
          this.connectToPoint = { x: hovered.x, y: hovered.y };
        } else {
          this.connectToPoint = { x: m.x, y: m.y };
        }
        this.pencilFrame = 1;
      } else if (this.connectorState === 2) {
        const cutRes = this.tryCuttingConnections(m.lastX, m.lastY, m.x, m.y);
        if (cutRes === 1) playCrowdsSnip();
        else if (cutRes === -1) playCrowdsPluck();
        this.cutTrail.unshift([m.x, m.y]);
        this.pencilFrame = 2;
      }
    } else {
      this.connectorState = 0;
      this.pencilFrame = 0;

      if (this.isRunning && m.justPressed) {
        this.stop(true);
      }

      if (m.justPressed) {
        if (this.sandboxTool === 1) {
          this.addPeepAtMouse(false);
        } else if (this.sandboxTool === 2) {
          this.addPeepAtMouse(true);
        } else if (this.sandboxTool === 3) {
          this.startMovePeep();
        } else if (this.sandboxTool === 4) {
          this.deletePeepAtMouse();
        } else if (this.sandboxTool === 5) {
          const keepContagion = this.contagion;
          this.clearAll();
          this.contagion = keepContagion;
          playCrowdsSfx('boom');
        }
      }
      if (this.sandboxTool === 3 && m.justReleased) {
        this.stopMovePeep();
      }
    }

    if (this.cutTrail.length > 10 || this.connectorState !== 2 || this.sandboxTool !== 0) {
      this.cutTrail.pop();
    }
  }

  private updatePeeps() {
    for (const p of this.peeps) {
      // Face tracks mouse
      let fx = (this.mouse.x - p.x) / 5;
      let fy = (this.mouse.y - p.y) / 5;
      const mag = Math.hypot(fx, fy);
      if (mag > 5) {
        fx = (fx * 5) / mag;
        fy = (fy * 5) / mag;
      }
      p.faceX = p.faceX * p.faceFollow + fx * (1 - p.faceFollow);
      p.faceY = p.faceY * p.faceFollow + fy * (1 - p.faceFollow);

      // Blink
      if (!p.faceBlink) {
        if (Math.random() < 0.002) p.faceBlink = true;
      } else if (Math.random() < 0.07) {
        p.faceBlink = false;
      }

      // Friends & threshold
      const friends = this.getFriendsOf(p);
      p.numFriends = friends.length;
      let infCount = 0;
      for (const f of friends) {
        if (f.infected) infCount += 1;
      }
      p.numInfectedFriends = infCount;

      p.isPastThreshold = false;
      if (this.contagion <= 0) {
        if (infCount > 0) p.isPastThreshold = true;
      } else if (p.numFriends > 0) {
        if (infCount / p.numFriends >= this.contagion - 0.0001) {
          p.isPastThreshold = true;
        }
      }

      // Animations
      if (p.isPastThreshold) p.glowAnim += 0.03;
      if (this.options._bottle && p.infected) p.bottleAnim += p.bottleSpeed;
      if (p.shakeAnim >= 0) {
        p.shakeAnim -= 0.05;
        if (p.shakeAnim < 0) p.shakeAnim = -1;
      }

      // Force-directed Splash / Conclusion physics
      if (this.options.splash) {
        const dist = Math.hypot(p.x, p.y) || 0.001;
        // Central gravity
        let gScale = dist * 0.00012;
        if (this.options.conclusion) gScale *= 2;
        p.vx += (-p.x / dist) * gScale;
        p.vy += (-p.y / dist) * gScale;

        // Inner ring repulsion (keeps center open for text)
        if (!this.options.conclusion) {
          const radius = 325;
          if (dist < radius) {
            const push = Math.min((radius - dist) * 0.05, 2);
            p.vx += (p.x / dist) * push;
            p.vy += (p.y / dist) * push;
          }
        }

        // Hooke springs to friends
        const k = 0.002;
        const rest = 140;
        for (const f of friends) {
          const dx = f.x - p.x;
          const dy = f.y - p.y;
          const d = Math.hypot(dx, dy) || 0.001;
          const force = k * (d - rest);
          p.vx += (dx / d) * force;
          p.vy += (dy / d) * force;
        }

        // Coulomb repulsion from non-friends
        const cForce = this.options.conclusion ? -400 : -300;
        for (const other of this.peeps) {
          if (other === p || friends.includes(other)) continue;
          const dx = other.x - p.x;
          const dy = other.y - p.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 1) continue;
          const d = Math.sqrt(d2);
          const magF = cForce / d2;
          p.vx += (dx / d) * magF;
          p.vy += (dy / d) * magF;
        }

        // Gentle clockwise orbit
        const ux = p.x / dist;
        const uy = p.y / dist;
        p.vx += -uy * 0.005;
        p.vy += ux * 0.005;

        // Air friction
        p.vx *= 0.95;
        p.vy *= 0.95;
        p.x += p.vx;
        p.y += p.vy;
      }
    }
  }

  getSnapshot(): CrowdsSimSnapshot {
    let infectedCount = 0;
    let pastThresholdCount = 0;
    for (const p of this.peeps) {
      if (p.infected) infectedCount += 1;
      if (p.isPastThreshold) pastThresholdCount += 1;
    }
    return {
      isRunning: this.isRunning,
      step: this.step,
      peepCount: this.peeps.length,
      infectedCount,
      pastThresholdCount,
      connectionCount: this.connections.length,
      peeps: this.peeps,
    };
  }

  /**
   * Draw into a canvas whose transform is already mapped to the 960x540 stage coordinate system.
   */
  draw(ctx: CanvasRenderingContext2D) {
    const { peeps: peepsImg, line: lineImg, confetti: confettiImg } = this.bank;
    const infectedFrameDefault = this.options.infectedFrame || 1;
    const scale = this.options.scale || 1;

    ctx.save();
    ctx.translate(this.originX, this.originY);

    // 1. Temp connecting preview line
    if (this.connectorState === 1 && this.connectFrom) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      this.drawLineBetween(
        ctx,
        lineImg,
        this.connectFrom.x,
        this.connectFrom.y,
        this.connectToPoint.x,
        this.connectToPoint.y,
        false,
        -1,
      );
      ctx.restore();
    }

    // 2. Cutting red trail
    if (this.cutTrail.length > 1) {
      ctx.save();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#dd4040';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(this.cutTrail[0][0], this.cutTrail[0][1]);
      for (let i = 1; i < this.cutTrail.length; i += 1) {
        ctx.lineTo(this.cutTrail[i][0], this.cutTrail[i][1]);
      }
      ctx.stroke();
      ctx.restore();
    }

    // 3. Connections & traveling contagion dots
    for (const c of this.connections) {
      this.drawLineBetween(
        ctx,
        lineImg,
        c.from.x,
        c.from.y,
        c.to.x,
        c.to.y,
        c.uncuttable,
        c.shaking,
      );
      if (c.dotFrom && c.dotTo) {
        const dx = c.dotFrom.x + (c.dotTo.x - c.dotFrom.x) * c.dotT;
        const dy = c.dotFrom.y + (c.dotTo.y - c.dotFrom.y) * c.dotT;
        drawSpriteFrame(ctx, peepsImg, infectedFrameDefault, 200, 200, dx, dy, 100, 100, 0.1, 0.1, 0);
      }
    }

    // 4. Peeps
    for (const p of this.peeps) {
      ctx.save();
      ctx.translate(p.x, p.y);
      if (scale !== 1) ctx.scale(scale, scale);

      let infFrame = infectedFrameDefault;
      let myFrame = p.infected ? infFrame : 0;

      if (this.options.conclusion) {
        const dist = Math.hypot(p.x, p.y);
        if (dist < (this.options.conclusionGlowRadius ?? 0)) {
          myFrame = p.conclusionFrame;
          infFrame = p.conclusionFrame;
        }
      }

      const initSpriteScale = 0.3;

      // Threshold highlight glow
      if (p.isPastThreshold) {
        const glowScale = 1 + Math.sin(p.glowAnim) * 0.04;
        ctx.save();
        ctx.globalAlpha = 0.35;
        drawSpriteFrame(
          ctx,
          peepsImg,
          infFrame,
          200,
          200,
          0,
          0,
          100,
          100,
          initSpriteScale * 1.25 * glowScale,
          initSpriteScale * 1.25 * glowScale,
          p.bodyRotation,
        );
        ctx.restore();
      }

      // Clay circle body
      drawSpriteFrame(
        ctx,
        peepsImg,
        myFrame,
        200,
        200,
        0,
        0,
        100,
        100,
        initSpriteScale,
        initSpriteScale,
        p.bodyRotation,
      );

      // Expressive face
      let faceFrame = p.faceBlink ? 7 : 6;
      if (this.options._wisdom && p.infected) faceFrame = 10;
      const faceRot = this.options._bottle && p.infected ? Math.sin(p.bottleAnim * 1.5) * 0.15 : 0;
      drawSpriteFrame(
        ctx,
        peepsImg,
        faceFrame,
        200,
        200,
        p.faceX,
        p.faceY,
        100,
        100,
        initSpriteScale,
        initSpriteScale,
        faceRot,
      );

      // Props: Bottle or Dunce cap
      if (this.options._bottle && p.infected) {
        drawSpriteFrame(
          ctx,
          peepsImg,
          9,
          200,
          200,
          25,
          15,
          100,
          100,
          0.25,
          0.25,
          0.2 + Math.sin(p.bottleAnim) * 0.2,
        );
      }
      if (this.options._dunce && p.infected) {
        drawSpriteFrame(ctx, peepsImg, 8, 200, 200, -14, -22, 100, 100, 0.25, 0.25, 0);
      }

      // Threshold bar (only for complex contagion > 0)
      if (this.contagion > 0) {
        ctx.save();
        if (p.shakeAnim >= 0) {
          ctx.translate(Math.sin(p.shakeAnim * 10) * 3, 0);
        }
        const barWidth = 50;
        const barHeight = 10;
        const infectedColor = PEEP_COLORS[infFrame] ?? PEEP_COLORS[1];

        ctx.translate(0, -46);
        ctx.font = '700 12px "PingFang SC", "Microsoft YaHei", sans-serif';
        ctx.fillStyle = '#333';
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        if (p.numFriends > 0) {
          ctx.fillText(`${Math.round(100 * (p.numInfectedFriends / p.numFriends))}%`, 0, 0);
        } else {
          ctx.fillText('∅', 0, -1);
        }

        ctx.translate(0, 13);
        ctx.fillStyle = '#ddd';
        ctx.fillRect(-barWidth / 2, -barHeight / 2, barWidth, barHeight);

        if (p.numFriends > 0) {
          ctx.fillStyle = infectedColor;
          ctx.fillRect(
            -barWidth / 2,
            -barHeight / 2,
            barWidth * (p.numInfectedFriends / p.numFriends),
            barHeight,
          );
        }

        // Threshold tick pointer
        ctx.save();
        ctx.translate(barWidth * this.contagion - barWidth / 2, -barHeight / 2);
        ctx.lineCap = 'butt';
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -2);
        ctx.lineTo(0, barHeight + 2);
        ctx.stroke();
        ctx.restore();

        ctx.restore();
      }

      ctx.restore();
    }

    ctx.restore();

    // 5. Confetti (in stage space)
    for (const cf of this.confetti) {
      ctx.save();
      const offsetX = -Math.sin(cf.spin) * 5;
      ctx.translate(cf.x + offsetX, cf.y);
      ctx.rotate(Math.sin(cf.spin) * 0.2);
      ctx.scale(cf.flip ? -0.32 : 0.32, 0.32);
      drawSpriteFrame(ctx, confettiImg, cf.frame, 100, 50, 0, 0, 50, 25, 1, 1, 0);
      ctx.restore();
    }

    // 6. Popping WIN word
    if (this.winWord.ticker >= 0) {
      ctx.save();
      ctx.translate(this.winWord.x, this.winWord.y);
      if (this.winWord.ticker < 0.2) {
        const s = this.winWord.ticker / 0.2;
        ctx.scale(s, s);
      }
      if (this.winWord.ticker > 2) {
        ctx.globalAlpha = Math.max(0, 3 - this.winWord.ticker);
      }
      ctx.font = '900 76px "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.lineWidth = 8;
      ctx.strokeStyle = '#FFFFFF';
      ctx.strokeText(this.options.winLabel ?? '成功！', 0, 0);
      ctx.fillStyle = '#1E1E1E';
      ctx.fillText(this.options.winLabel ?? '成功！', 0, 0);
      ctx.restore();
    }
  }

  private drawLineBetween(
    ctx: CanvasRenderingContext2D,
    lineImg: HTMLImageElement,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    uncuttable: boolean,
    shaking: number,
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist < 1) return;
    const angle = Math.atan2(dy, dx);

    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(angle);
    if (shaking >= 0 && shaking < 1) {
      const amp = (1 - shaking) * 3;
      ctx.translate(0, Math.sin(shaking * TAU * 3) * amp);
    }
    if (lineImg.complete && lineImg.naturalWidth > 0) {
      drawSpriteFrame(
        ctx,
        lineImg,
        0,
        300,
        20,
        0,
        0,
        2.8,
        10,
        dist / 300,
        uncuttable ? 1 : 0.5,
        0,
      );
    } else {
      ctx.strokeStyle = uncuttable ? '#333' : '#666';
      ctx.lineWidth = uncuttable ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dist, 0);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/**
 * 原版动态手绘铅笔光标：随鼠标速度自然倾斜、按下时下压，悬停小人变黑、剪线变红、沙盒切换对应手绘工具。
 */
export class CrowdsPencilCursor {
  x = -200;
  y = -200;
  targetX = -200;
  targetY = -200;
  visible = false;
  pressed = false;
  rotation = 0;
  offset = 10;

  private bank: CrowdsImageBank;
  private readonly colors = ['#888888', '#111111', '#ff5555'] as const;

  constructor() {
    this.bank = getCrowdsImageBank();
  }

  tick() {
    const vel = (this.targetX - this.x + (this.targetY - this.y)) / 10;
    const gotoRot = -sigmoid(vel) * (TAU / 8);
    this.rotation = this.rotation * 0.8 + gotoRot * 0.2;

    const gotoOffset = this.pressed ? -4 : 5;
    this.offset = this.offset * 0.5 + gotoOffset * 0.5;

    this.x = this.targetX;
    this.y = this.targetY;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    pencilFrame: 0 | 1 | 2,
    sandboxTool: SandboxToolIndex,
  ) {
    if (!this.visible) return;
    const img = sandboxTool === 0 ? this.bank.pencil : this.bank.sandboxTools;
    const frame = sandboxTool === 0 ? pencilFrame : sandboxTool;
    if (!img.complete || img.naturalWidth === 0) return;

    ctx.save();
    ctx.translate(this.x, this.y);

    if (!this.pressed) {
      ctx.save();
      ctx.fillStyle = this.colors[pencilFrame];
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, 3, 0, TAU);
      ctx.fill();
      ctx.restore();
    }

    drawSpriteFrame(
      ctx,
      img,
      frame,
      200,
      200,
      this.offset,
      -this.offset,
      0,
      200,
      0.38,
      0.38,
      this.rotation,
    );
    ctx.restore();
  }
}
