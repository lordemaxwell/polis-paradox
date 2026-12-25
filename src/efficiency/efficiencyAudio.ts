/**
 * 街机感 Web Audio 游戏音效引擎（零外部音频依赖，离线单文件完美运行）
 * 涵盖：滑牌、盖红章、弹簧弹射、撕便利贴、过热警报、牵手星星、结局与铃声。
 */

export type GameSfx =
  | 'approve'
  | 'reject'
  | 'hover'
  | 'peel'
  | 'catapult'
  | 'sparkle'
  | 'overheat'
  | 'rush'
  | 'endingGood'
  | 'endingChaos'
  | 'toggle';

class EfficiencyGameAudio {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(next: boolean) {
    this.muted = next;
  }

  isMuted() {
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  play(sfx: GameSfx) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (sfx) {
      case 'approve': {
        // 爽快盖红章 + 清脆上扬叮咚
        const thump = ctx.createOscillator();
        const tg = ctx.createGain();
        thump.type = 'sine';
        thump.frequency.setValueAtTime(190, now);
        thump.frequency.exponentialRampToValueAtTime(58, now + 0.09);
        tg.gain.setValueAtTime(0.16, now);
        tg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
        thump.connect(tg).connect(ctx.destination);
        thump.start(now);
        thump.stop(now + 0.11);

        const ding = ctx.createOscillator();
        const dg = ctx.createGain();
        ding.type = 'triangle';
        ding.frequency.setValueAtTime(660, now + 0.03);
        ding.frequency.exponentialRampToValueAtTime(990, now + 0.11);
        dg.gain.setValueAtTime(0.08, now + 0.03);
        dg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        ding.connect(dg).connect(ctx.destination);
        ding.start(now + 0.03);
        ding.stop(now + 0.23);
        break;
      }

      case 'reject': {
        // 干脆左滑驳回双降音
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(165, now + 0.12);
        g.gain.setValueAtTime(0.11, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.15);
        break;
      }

      case 'hover':
      case 'toggle': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(sfx === 'toggle' ? 580 : 480, now);
        osc.frequency.exponentialRampToValueAtTime(sfx === 'toggle' ? 760 : 380, now + 0.035);
        g.gain.setValueAtTime(0.045, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
        break;
      }

      case 'peel': {
        // 撕开黄色便利贴的爽脆“嘶啦！”声
        const dur = 0.24;
        const len = Math.floor(ctx.sampleRate * dur);
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          const env = Math.sin((Math.PI * i) / len);
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buf;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1200, now);
        bp.frequency.exponentialRampToValueAtTime(3800, now + dur);
        bp.Q.value = 1.6;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        noise.connect(bp).connect(g).connect(ctx.destination);
        noise.start(now);
        break;
      }

      case 'catapult': {
        // 弹簧板“嘣咻！”弹飞慢小人
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(210, now);
        osc.frequency.exponentialRampToValueAtTime(920, now + 0.14);
        g.gain.setValueAtTime(0.085, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.18);
        break;
      }

      case 'sparkle': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1046.5, now);
        osc.frequency.exponentialRampToValueAtTime(1568, now + 0.08);
        g.gain.setValueAtTime(0.035, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.14);
        break;
      }

      case 'overheat': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.linearRampToValueAtTime(185, now + 0.14);
        g.gain.setValueAtTime(0.04, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
        break;
      }

      case 'rush': {
        // 期中大考洪峰警报双音
        [520, 680].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now + idx * 0.12);
          g.gain.setValueAtTime(0.09, now + idx * 0.12);
          g.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.12 + 0.11);
          osc.connect(g).connect(ctx.destination);
          osc.start(now + idx * 0.12);
          osc.stop(now + idx * 0.12 + 0.12);
        });
        break;
      }

      case 'endingGood': {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          const t = now + idx * 0.085;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.001, t);
          g.gain.linearRampToValueAtTime(0.075, t + 0.02);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.52);
          osc.connect(g).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.55);
        });
        break;
      }

      case 'endingChaos': {
        [392.0, 349.23, 311.13, 233.08].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          const t = now + idx * 0.11;
          osc.frequency.setValueAtTime(f, t);
          g.gain.setValueAtTime(0.055, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
          osc.connect(g).connect(ctx.destination);
          osc.start(t);
          osc.stop(t + 0.3);
        });
        break;
      }
    }
  }
}

export const gameAudio = new EfficiencyGameAudio();
