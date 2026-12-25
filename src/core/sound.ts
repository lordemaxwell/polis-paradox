/**
 * 音频引擎：CC0 开源原声音乐 / Foley 音效 + 纯 Web Audio 手绘纸本语义音效
 * - Music: "Bleu" by Komiku (CC0 / Public Domain)
 * - SFX: bassmosphere, plasterbrain, aglinder, Brokenphono, survivalzombie, JohnsonBrandEditing (all CC0)
 */

import bgMusicUrl from '../assets/sounds/bg_music.mp3';
import coinGetUrl from '../assets/sounds/coin_get.mp3';
import evilLaughUrl from '../assets/sounds/evil_laugh.mp3';
import squeakUrl from '../assets/sounds/squeak.mp3';
import thumpUrl from '../assets/sounds/thump.mp3';
import whooshUrl from '../assets/sounds/whoosh.mp3';

export type SampleSoundEffect = 'coin_get' | 'whoosh' | 'thump' | 'squeak' | 'evil_laugh';

export type SynthSoundEffect =
  | 'click'
  | 'page'
  | 'scratch_in'
  | 'scratch_out'
  | 'hover'
  | 'tick'
  | 'toggle'
  | 'stamp'
  | 'light_step'
  | 'light_chord'
  | 'tape_rip'
  | 'score_tick'
  | 'resolve'
  | 'poly_pop'
  | 'rope_draw'
  | 'rope_snap'
  | 'scissor_snip'
  | 'water_drop'
  | 'hollow_clunk'
  | 'sprout_grow'
  | 'shutter'
  | 'tv_buzz'
  | 'backfire'
  | 'crowd_cheer'
  | 'crowd_boo'
  | 'zoom_click'
  | 'power_off';

export type SoundEffect = SampleSoundEffect | SynthSoundEffect;

export interface PlaySoundOptions {
  /** 用于逐级递进类音效（如 light_step 五声音阶、score_tick 记分跳动） */
  step?: number;
}

const sfxUrls: Record<SampleSoundEffect, string> = {
  coin_get: coinGetUrl,
  whoosh: whooshUrl,
  thump: thumpUrl,
  squeak: squeakUrl,
  evil_laugh: evilLaughUrl,
};

const sfxVolumes: Record<SampleSoundEffect, number> = {
  coin_get: 0.52,
  whoosh: 0.36,
  thump: 0.5,
  squeak: 0.42,
  evil_laugh: 0.38,
};

const PENTATONIC_SCALE = [
  261.63, // C4
  293.66, // D4
  329.63, // E4
  392.0, // G4
  440.0, // A4
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
];

const SCORE_MARIMBA_NOTES = [523.25, 587.33, 659.25, 783.99, 659.25, 880.0];

const BGM_NORMAL_VOL = 0.32;
const BGM_DUCKED_VOL = 0.21;

let muted = false;
let bgmAudio: HTMLAudioElement | null = null;
let bgmStarted = false;
let bgmTargetVol = BGM_NORMAL_VOL;
let bgmFadeRaf = 0;
let webCtx: AudioContext | null = null;
let lastHoverAt = 0;
let lastTickAt = 0;
let lastRopeDrawAt = 0;
let lastPolyPopAt = 0;

function animateMusicVolume(target: number, durationMs = 420) {
  bgmTargetVol = target;
  if (!bgmAudio || muted || typeof window === 'undefined') return;
  if (bgmFadeRaf) {
    window.cancelAnimationFrame(bgmFadeRaf);
    bgmFadeRaf = 0;
  }
  const audio = bgmAudio;
  const startVol = audio.volume;
  if (Math.abs(startVol - target) < 0.005 || durationMs <= 0) {
    audio.volume = target;
    return;
  }
  const startAt = performance.now();
  const step = (now: number) => {
    if (!bgmAudio || muted) {
      bgmFadeRaf = 0;
      return;
    }
    const t = Math.min(1, (now - startAt) / durationMs);
    const eased = 1 - (1 - t) * (1 - t);
    audio.volume = Math.max(0, Math.min(1, startVol + (target - startVol) * eased));
    if (t < 1) {
      bgmFadeRaf = window.requestAnimationFrame(step);
    } else {
      bgmFadeRaf = 0;
    }
  };
  bgmFadeRaf = window.requestAnimationFrame(step);
}

function ensureWebAudio(): AudioContext | null {
  if (typeof window === 'undefined' || typeof window.AudioContext !== 'function') return null;
  try {
    if (!webCtx || webCtx.state === 'closed') {
      webCtx = new AudioContext();
    }
    if (webCtx.state === 'suspended') {
      void webCtx.resume().catch(() => {});
    }
    return webCtx;
  } catch {
    return null;
  }
}

function runWithWebAudio(fn: (ctx: AudioContext) => void) {
  const ctx = ensureWebAudio();
  if (!ctx || muted) return;
  const invoke = () => {
    if (muted || ctx.state !== 'running') return;
    fn(ctx);
  };
  if (ctx.state === 'running') invoke();
  else void ctx.resume().then(invoke).catch(() => {});
}

function createNoiseBuffer(ctx: AudioContext, dur: number, amp = 0.7): AudioBuffer {
  const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    data[i] = (Math.random() * 2 - 1) * amp;
  }
  return buffer;
}

function playSoftTick(
  freq: number,
  endFreq: number,
  dur: number,
  vol: number,
  type: OscillatorType = 'triangle',
) {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    env.gain.setValueAtTime(0.0008, now);
    env.gain.linearRampToValueAtTime(vol, now + Math.min(0.007, dur * 0.25));
    env.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    osc.connect(env).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  });
}

export function startMusic() {
  if (typeof window === 'undefined') return;
  if (!bgmAudio) {
    bgmAudio = new Audio(bgMusicUrl);
    bgmAudio.loop = true;
    bgmAudio.volume = muted ? 0 : bgmTargetVol;
  }
  bgmStarted = true;
  if (!muted) {
    if (bgmAudio.paused) {
      bgmAudio.volume = Math.min(bgmAudio.volume, bgmTargetVol);
      void bgmAudio.play().catch(() => {});
    }
    animateMusicVolume(bgmTargetVol, 280);
  }
}

export function setMusicDuck(ducked: boolean) {
  animateMusicVolume(ducked ? BGM_DUCKED_VOL : BGM_NORMAL_VOL, 480);
}

export function pauseMusic() {
  if (bgmFadeRaf && typeof window !== 'undefined') {
    window.cancelAnimationFrame(bgmFadeRaf);
    bgmFadeRaf = 0;
  }
  if (bgmAudio) {
    bgmAudio.pause();
  }
}

export function getMuted(): boolean {
  return muted;
}

export function setMuted(next: boolean) {
  muted = next;
  if (bgmFadeRaf && typeof window !== 'undefined') {
    window.cancelAnimationFrame(bgmFadeRaf);
    bgmFadeRaf = 0;
  }
  if (bgmAudio) {
    if (muted) {
      bgmAudio.pause();
    } else if (bgmStarted) {
      bgmAudio.volume = bgmTargetVol;
      void bgmAudio.play().catch(() => {});
    }
  }
}

/** 模拟手绘铅笔/黑板擦斜向快速刮擦的清爽沙沙声（纯 Web Audio 合成，零外部版权负担） */
function playScratchBrush(isIn: boolean) {
  runWithWebAudio((ctx) => {
    const dur = 0.28;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, dur, 0.7);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    const now = ctx.currentTime + 0.005;
    filter.frequency.setValueAtTime(isIn ? 1150 : 2100, now);
    filter.frequency.exponentialRampToValueAtTime(isIn ? 2400 : 980, now + dur);

    // 模拟 3 下快速来回擦拭的振幅起伏
    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.11, now + 0.045);
    env.gain.linearRampToValueAtTime(0.045, now + 0.11);
    env.gain.linearRampToValueAtTime(0.12, now + 0.17);
    env.gain.linearRampToValueAtTime(0.05, now + 0.22);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter).connect(env).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  });
}

/** 极轻的纸面/木头悬停触碰音（带 45ms 节流，快速扫过多个角色也不吵） */
function playHoverTap() {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastHoverAt < 45) return;
  lastHoverAt = nowMs;
  playSoftTick(640, 470, 0.028, 0.032, 'sine');
}

/** 木尺刻度“哒”声（带 30ms 节流，用于滑块/标尺逐格移动） */
function playRulerTick() {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastTickAt < 30) return;
  lastTickAt = nowMs;
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;

    const osc = ctx.createOscillator();
    const oscEnv = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.022);
    oscEnv.gain.setValueAtTime(0.001, now);
    oscEnv.gain.linearRampToValueAtTime(0.055, now + 0.003);
    oscEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.024);
    osc.connect(oscEnv).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);

    const noise = ctx.createBufferSource();
    noise.buffer = createNoiseBuffer(ctx, 0.014, 0.55);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2200, now);
    bp.Q.value = 2.4;
    const nEnv = ctx.createGain();
    nEnv.gain.setValueAtTime(0.001, now);
    nEnv.gain.linearRampToValueAtTime(0.05, now + 0.002);
    nEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.014);
    noise.connect(bp).connect(nEnv).connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.018);
  });
}

/** 干脆的拨片开关声（用于切换中位数/平均数、切换统计口径与规范步骤） */
function playSwitchToggle() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;

    const body = ctx.createOscillator();
    const bodyEnv = ctx.createGain();
    body.type = 'triangle';
    body.frequency.setValueAtTime(340, now);
    body.frequency.exponentialRampToValueAtTime(510, now + 0.036);
    bodyEnv.gain.setValueAtTime(0.001, now);
    bodyEnv.gain.linearRampToValueAtTime(0.072, now + 0.006);
    bodyEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
    body.connect(bodyEnv).connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.048);

    const snap = ctx.createOscillator();
    const snapEnv = ctx.createGain();
    snap.type = 'sine';
    snap.frequency.setValueAtTime(1180, now + 0.012);
    snap.frequency.exponentialRampToValueAtTime(880, now + 0.03);
    snapEnv.gain.setValueAtTime(0.0008, now + 0.012);
    snapEnv.gain.linearRampToValueAtTime(0.032, now + 0.016);
    snapEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.034);
    snap.connect(snapEnv).connect(ctx.destination);
    snap.start(now + 0.012);
    snap.stop(now + 0.04);
  });
}

/** 橡皮图章“啪”落纸的闷脆触感（用于测量落定、公告牌盖章、督学报告） */
function playRubberStamp() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;

    // 木柄敲击纸面的低频闷响
    const thud = ctx.createOscillator();
    const thudEnv = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(190, now);
    thud.frequency.exponentialRampToValueAtTime(64, now + 0.09);
    thudEnv.gain.setValueAtTime(0.001, now);
    thudEnv.gain.linearRampToValueAtTime(0.18, now + 0.006);
    thudEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    thud.connect(thudEnv).connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.11);

    // 胶面贴合纸张的短促干脆拍纸声
    const slap = ctx.createBufferSource();
    slap.buffer = createNoiseBuffer(ctx, 0.045, 0.8);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1350, now);
    filter.frequency.exponentialRampToValueAtTime(680, now + 0.042);
    filter.Q.value = 1.1;
    const slapEnv = ctx.createGain();
    slapEnv.gain.setValueAtTime(0.001, now);
    slapEnv.gain.linearRampToValueAtTime(0.11, now + 0.004);
    slapEnv.gain.exponentialRampToValueAtTime(0.001, now + 0.044);
    slap.connect(filter).connect(slapEnv).connect(ctx.destination);
    slap.start(now);
    slap.stop(now + 0.05);
  });
}

/** 「暗处的光」沿五声音阶逐级升高的暖光铃音 */
function playWarmLightNote(step = 0) {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.005;
    const idx = Math.max(0, Math.min(PENTATONIC_SCALE.length - 1, step));
    const baseFreq = PENTATONIC_SCALE[idx];

    const fundamental = ctx.createOscillator();
    const fEnv = ctx.createGain();
    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(baseFreq, now);
    fEnv.gain.setValueAtTime(0.0008, now);
    fEnv.gain.linearRampToValueAtTime(0.095, now + 0.014);
    fEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.5);
    fundamental.connect(fEnv).connect(ctx.destination);
    fundamental.start(now);
    fundamental.stop(now + 0.52);

    const overtone2 = ctx.createOscillator();
    const o2Env = ctx.createGain();
    overtone2.type = 'sine';
    overtone2.frequency.setValueAtTime(baseFreq * 2, now);
    o2Env.gain.setValueAtTime(0.0005, now);
    o2Env.gain.linearRampToValueAtTime(0.024, now + 0.01);
    o2Env.gain.exponentialRampToValueAtTime(0.0005, now + 0.24);
    overtone2.connect(o2Env).connect(ctx.destination);
    overtone2.start(now);
    overtone2.stop(now + 0.26);

    const shimmer = ctx.createOscillator();
    const sEnv = ctx.createGain();
    shimmer.type = 'sine';
    shimmer.frequency.setValueAtTime(baseFreq * 3, now);
    sEnv.gain.setValueAtTime(0.0004, now);
    sEnv.gain.linearRampToValueAtTime(0.01, now + 0.008);
    sEnv.gain.exponentialRampToValueAtTime(0.0004, now + 0.12);
    shimmer.connect(sEnv).connect(ctx.destination);
    shimmer.start(now);
    shimmer.stop(now + 0.14);
  });
}

/** 「暗处的光」全部连成金色共同体时的温暖大三和弦 */
function playWarmLightChord() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.006;
    const notes = [261.63, 329.63, 392.0, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.028;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = idx < 2 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const peak = idx < 2 ? 0.042 : 0.048;
      env.gain.setValueAtTime(0.0006, t);
      env.gain.linearRampToValueAtTime(peak, t + 0.022);
      env.gain.exponentialRampToValueAtTime(0.0006, t + 1.15);
      osc.connect(env).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.2);
    });
  });
}

/** 「消失的体育课」撕胶带 + 贴上课程表的干脆沙沙声 */
function playTapeRip() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;

    // 第 1 段：快速拉扯胶带的尖锐摩擦沙沙声
    const ripDur = 0.19;
    const ripSrc = ctx.createBufferSource();
    ripSrc.buffer = createNoiseBuffer(ctx, ripDur, 0.85);

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.Q.value = 2.1;
    hp.frequency.setValueAtTime(1650, now);
    hp.frequency.exponentialRampToValueAtTime(4100, now + ripDur * 0.85);
    hp.frequency.exponentialRampToValueAtTime(2800, now + ripDur);

    const ripEnv = ctx.createGain();
    ripEnv.gain.setValueAtTime(0.001, now);
    ripEnv.gain.linearRampToValueAtTime(0.13, now + 0.025);
    ripEnv.gain.linearRampToValueAtTime(0.085, now + 0.075);
    ripEnv.gain.linearRampToValueAtTime(0.145, now + 0.13);
    ripEnv.gain.exponentialRampToValueAtTime(0.001, now + ripDur);

    ripSrc.connect(hp).connect(ripEnv).connect(ctx.destination);
    ripSrc.start(now);
    ripSrc.stop(now + ripDur + 0.01);

    // 第 2 段：“啪”一下压贴到课程表上的落纸闷拍
    const slapAt = now + 0.195;
    const thud = ctx.createOscillator();
    const thudEnv = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(165, slapAt);
    thud.frequency.exponentialRampToValueAtTime(72, slapAt + 0.065);
    thudEnv.gain.setValueAtTime(0.001, slapAt);
    thudEnv.gain.linearRampToValueAtTime(0.13, slapAt + 0.006);
    thudEnv.gain.exponentialRampToValueAtTime(0.001, slapAt + 0.075);
    thud.connect(thudEnv).connect(ctx.destination);
    thud.start(slapAt);
    thud.stop(slapAt + 0.085);
  });
}

/** 轻巧的木琴/马林巴记分跳动音（用于锦标赛逐场计分与中性结算） */
function playScoreTick(step = 0) {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    const freq = SCORE_MARIMBA_NOTES[((step % SCORE_MARIMBA_NOTES.length) + SCORE_MARIMBA_NOTES.length) % SCORE_MARIMBA_NOTES.length];

    const body = ctx.createOscillator();
    const bEnv = ctx.createGain();
    body.type = 'sine';
    body.frequency.setValueAtTime(freq, now);
    bEnv.gain.setValueAtTime(0.0008, now);
    bEnv.gain.linearRampToValueAtTime(0.085, now + 0.005);
    bEnv.gain.exponentialRampToValueAtTime(0.0008, now + 0.12);
    body.connect(bEnv).connect(ctx.destination);
    body.start(now);
    body.stop(now + 0.135);

    const knock = ctx.createOscillator();
    const kEnv = ctx.createGain();
    knock.type = 'triangle';
    knock.frequency.setValueAtTime(freq * 4, now);
    kEnv.gain.setValueAtTime(0.0005, now);
    kEnv.gain.linearRampToValueAtTime(0.02, now + 0.003);
    kEnv.gain.exponentialRampToValueAtTime(0.0005, now + 0.024);
    knock.connect(kEnv).connect(ctx.destination);
    knock.start(now);
    knock.stop(now + 0.03);
  });
}

/** 柔和舒展的收束和弦（用于解绑利害关系与进入结语致谢页） */
function playResolveChord() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.006;
    const notes = [392.0, 493.88, 587.33, 783.99]; // G4, B4, D5, G5
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.045;
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      env.gain.setValueAtTime(0.0006, t);
      env.gain.linearRampToValueAtTime(0.046, t + 0.02);
      env.gain.exponentialRampToValueAtTime(0.0006, t + 0.85);
      osc.connect(env).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  });
}

/** 多边形小镇 · 温润木琴五声音阶轻敲（带节流，连发也不吵） */
function playPolyPop(step = 0) {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastPolyPopAt < 42) return;
  lastPolyPopAt = nowMs;
  runWithWebAudio((ctx) => {
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
    const freq = notes[((step % notes.length) + notes.length) % notes.length];
    const now = ctx.currentTime + 0.004;

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(0.072, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.21);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.23);

    const over = ctx.createOscillator();
    const g2 = ctx.createGain();
    over.type = 'triangle';
    over.frequency.setValueAtTime(freq * 2, now);
    g2.gain.setValueAtTime(0.0005, now);
    g2.gain.linearRampToValueAtTime(0.016, now + 0.005);
    g2.gain.exponentialRampToValueAtTime(0.0005, now + 0.09);
    over.connect(g2).connect(ctx.destination);
    over.start(now);
    over.stop(now + 0.1);
  });
}

/** 柔软铅笔沙沙画线声 */
function playRopeDraw() {
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  if (nowMs - lastRopeDrawAt < 58) return;
  lastRopeDrawAt = nowMs;
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.003;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, 0.042, 0.5);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1750 + Math.random() * 520, now);
    bp.Q.value = 2.3;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.04, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.04);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.046);
  });
}

/** 弹性连线扣上时的清脆拨弦声 */
function playRopeSnap() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.055);
    osc.frequency.exponentialRampToValueAtTime(587.33, now + 0.18);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.095, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.2);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.22);
  });
}

/** 小剪刀“咔嚓”剪断绳子的干脆双响 */
function playScissorSnip() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.003;
    [0, 0.042].forEach((off, idx) => {
      const t = now + off;
      const src = ctx.createBufferSource();
      src.buffer = createNoiseBuffer(ctx, 0.036, 0.78);
      const hp = ctx.createBiquadFilter();
      hp.type = 'bandpass';
      hp.frequency.setValueAtTime(idx === 0 ? 3100 : 2400, t);
      hp.Q.value = 2.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.11, t + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.034);
      src.connect(hp).connect(g).connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.04);
    });
  });
}

/** 漏水桶水滴清脆的“滴答”声 */
function playWaterDrop() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(540 + Math.random() * 90, now);
    osc.frequency.exponentialRampToValueAtTime(1060, now + 0.075);
    g.gain.setValueAtTime(0.0008, now);
    g.gain.linearRampToValueAtTime(0.055, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.095);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  });
}

/** 敲开空壳假星的空洞木盒“咚咔”声 */
function playHollowClunk() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    [
      { f0: 270, f1: 145, off: 0 },
      { f0: 215, f1: 118, off: 0.075 },
    ].forEach(({ f0, f1, off }) => {
      const t = now + off;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + 0.065);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.08);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  });
}

/** 小圆芽破壳长出小短腿的欣喜上行琶音 */
function playSproutGrow() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, idx) => {
      const t = now + idx * 0.052;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(0.068, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.34);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  });
}

/** 机械单反相机快门“咔嚓”双段清脆声 */
function playCameraShutter() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.003;
    [
      { off: 0, freq: 2900, dur: 0.028, vol: 0.14 },
      { off: 0.046, freq: 1850, dur: 0.036, vol: 0.11 },
    ].forEach(({ off, freq, dur, vol }) => {
      const t = now + off;
      const noise = ctx.createBufferSource();
      noise.buffer = createNoiseBuffer(ctx, dur, 0.9);
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(freq, t);
      bp.Q.value = 1.9;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
      noise.connect(bp).connect(g).connect(ctx.destination);
      noise.start(t);
      noise.stop(t + dur + 0.01);
    });
    const click = ctx.createOscillator();
    const cg = ctx.createGain();
    click.type = 'triangle';
    click.frequency.setValueAtTime(420, now);
    click.frequency.exponentialRampToValueAtTime(140, now + 0.045);
    cg.gain.setValueAtTime(0.001, now);
    cg.gain.linearRampToValueAtTime(0.09, now + 0.004);
    cg.gain.exponentialRampToValueAtTime(0.0008, now + 0.05);
    click.connect(cg).connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.055);
  });
}

/** 复古广场大屏切台静电声 */
function playTvBuzz() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    const dur = 0.095;
    const src = ctx.createBufferSource();
    src.buffer = createNoiseBuffer(ctx, dur, 0.7);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1400, now);
    bp.frequency.exponentialRampToValueAtTime(3200, now + dur);
    bp.Q.value = 1.4;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.085, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, now + dur);
    src.connect(bp).connect(g).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  });
}

/** 逆火效应：火苗窜起+警报锯齿微鸣 */
function playBackfireFlare() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(195, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.3);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1100, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.075, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.32);
    osc.connect(lp).connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.34);

    const hiss = ctx.createBufferSource();
    hiss.buffer = createNoiseBuffer(ctx, 0.24, 0.75);
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, now);
    hp.Q.value = 1.1;
    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.001, now);
    hg.gain.linearRampToValueAtTime(0.07, now + 0.04);
    hg.gain.exponentialRampToValueAtTime(0.0008, now + 0.24);
    hiss.connect(hp).connect(hg).connect(ctx.destination);
    hiss.start(now);
    hiss.stop(now + 0.26);
  });
}

/** 广场小人欢呼短和弦 */
function playCrowdCheer() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const t = now + idx * 0.036;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0008, t);
      g.gain.linearRampToValueAtTime(0.065, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.26);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    });
  });
}

/** 广场嘘声/抗议低沉双音 */
function playCrowdBoo() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    [
      { f0: 260, f1: 185, off: 0 },
      { f0: 215, f1: 152, off: 0.07 },
    ].forEach(({ f0, f1, off }) => {
      const t = now + off;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f1, t + 0.22);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0008, t + 0.24);
      osc.connect(g).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  });
}

/** 镜头变焦环“咔哒”阻尼音 */
function playZoomClick() {
  playSoftTick(1280, 740, 0.032, 0.068, 'triangle');
}

/** CRT 电视关闭的经典下行电流消隐声 */
function playPowerOff() {
  runWithWebAudio((ctx) => {
    const now = ctx.currentTime + 0.004;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1450, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.28);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.07, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  });
}

export function playSound(sound: SoundEffect, opts?: PlaySoundOptions) {
  if (muted || typeof window === 'undefined') return;
  switch (sound) {
    case 'click':
      playSoftTick(560, 320, 0.042, 0.09);
      return;
    case 'page':
      playSoftTick(420, 620, 0.065, 0.08);
      return;
    case 'scratch_in':
      playScratchBrush(true);
      return;
    case 'scratch_out':
      playScratchBrush(false);
      return;
    case 'hover':
      playHoverTap();
      return;
    case 'tick':
      playRulerTick();
      return;
    case 'toggle':
      playSwitchToggle();
      return;
    case 'stamp':
      playRubberStamp();
      return;
    case 'light_step':
      playWarmLightNote(opts?.step ?? 0);
      return;
    case 'light_chord':
      playWarmLightChord();
      return;
    case 'tape_rip':
      playTapeRip();
      return;
    case 'score_tick':
      playScoreTick(opts?.step ?? 0);
      return;
    case 'resolve':
      playResolveChord();
      return;
    case 'poly_pop':
      playPolyPop(opts?.step ?? 0);
      return;
    case 'rope_draw':
      playRopeDraw();
      return;
    case 'rope_snap':
      playRopeSnap();
      return;
    case 'scissor_snip':
      playScissorSnip();
      return;
    case 'water_drop':
      playWaterDrop();
      return;
    case 'hollow_clunk':
      playHollowClunk();
      return;
    case 'sprout_grow':
      playSproutGrow();
      return;
    case 'shutter':
      playCameraShutter();
      return;
    case 'tv_buzz':
      playTvBuzz();
      return;
    case 'backfire':
      playBackfireFlare();
      return;
    case 'crowd_cheer':
      playCrowdCheer();
      return;
    case 'crowd_boo':
      playCrowdBoo();
      return;
    case 'zoom_click':
      playZoomClick();
      return;
    case 'power_off':
      playPowerOff();
      return;
  }
  try {
    const audio = new Audio(sfxUrls[sound]);
    audio.volume = sfxVolumes[sound];
    void audio.play().catch(() => {});
  } catch {
    // 忽略浏览器音频权限异常
  }
}
