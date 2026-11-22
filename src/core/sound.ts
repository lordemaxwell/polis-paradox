/**
 * 音频引擎：直接加载 CC0 开源原声音乐与经典 Foley 音效
 * - Music: "Bleu" by Komiku (CC0 / Public Domain)
 * - SFX: bassmosphere, plasterbrain, aglinder, Brokenphono, survivalzombie, JohnsonBrandEditing (all CC0)
 */

import bgMusicUrl from '../assets/sounds/bg_music.mp3';
import coinGetUrl from '../assets/sounds/coin_get.mp3';
import coinInsertUrl from '../assets/sounds/coin_insert.mp3';
import evilLaughUrl from '../assets/sounds/evil_laugh.mp3';
import squeakUrl from '../assets/sounds/squeak.mp3';
import thumpUrl from '../assets/sounds/thump.mp3';
import whooshUrl from '../assets/sounds/whoosh.mp3';

export type SoundEffect =
  | 'coin_get'
  | 'coin_insert'
  | 'whoosh'
  | 'thump'
  | 'squeak'
  | 'evil_laugh'
  | 'click'
  | 'page'
  | 'scratch_in'
  | 'scratch_out';

const sfxUrls: Record<Exclude<SoundEffect, 'click' | 'page' | 'scratch_in' | 'scratch_out'>, string> = {
  coin_get: coinGetUrl,
  coin_insert: coinInsertUrl,
  whoosh: whooshUrl,
  thump: thumpUrl,
  squeak: squeakUrl,
  evil_laugh: evilLaughUrl,
};

const sfxVolumes: Record<Exclude<SoundEffect, 'click' | 'page' | 'scratch_in' | 'scratch_out'>, number> = {
  coin_get: 0.52,
  coin_insert: 0.45,
  whoosh: 0.36,
  thump: 0.5,
  squeak: 0.42,
  evil_laugh: 0.38,
};

let muted = false;
let bgmAudio: HTMLAudioElement | null = null;
let bgmStarted = false;
let webCtx: AudioContext | null = null;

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

function playSoftTick(freq: number, endFreq: number, dur: number, vol: number) {
  const ctx = ensureWebAudio();
  if (!ctx || muted) return;
  const run = () => {
    if (muted || ctx.state !== 'running') return;
    const now = ctx.currentTime + 0.005;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(vol, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(env).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + dur + 0.01);
  };
  if (ctx.state === 'running') run();
  else void ctx.resume().then(run).catch(() => {});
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
  const ctx = ensureWebAudio();
  if (!ctx || muted) return;
  const run = () => {
    if (muted || ctx.state !== 'running') return;
    const dur = 0.28;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.7;
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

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
  };
  if (ctx.state === 'running') run();
  else void ctx.resume().then(run).catch(() => {});
}

export function playSound(sound: SoundEffect) {
  if (muted || typeof window === 'undefined') return;
  if (sound === 'click') {
    playSoftTick(560, 320, 0.042, 0.09);
    return;
  }
  if (sound === 'page') {
    playSoftTick(420, 620, 0.065, 0.08);
    return;
  }
  if (sound === 'scratch_in') {
    playScratchBrush(true);
    return;
  }
  if (sound === 'scratch_out') {
    playScratchBrush(false);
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
