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
  | 'resolve';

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

let muted = false;
let bgmAudio: HTMLAudioElement | null = null;
let bgmStarted = false;
let webCtx: AudioContext | null = null;
let lastHoverAt = 0;
let lastTickAt = 0;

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
    bgmAudio.volume = muted ? 0 : 0.32;
  }
  bgmStarted = true;
  if (!muted) {
    bgmAudio.volume = 0.32;
    void bgmAudio.play().catch(() => {});
  }
}

export function setMuted(next: boolean) {
  muted = next;
  if (bgmAudio) {
    if (muted) {
      bgmAudio.pause();
    } else if (bgmStarted) {
      bgmAudio.volume = 0.32;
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
  }
  try {
    const audio = new Audio(sfxUrls[sound]);
    audio.volume = sfxVolumes[sound];
    void audio.play().catch(() => {});
  } catch {
    // 忽略浏览器音频权限异常
  }
}
