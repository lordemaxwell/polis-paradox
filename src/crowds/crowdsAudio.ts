import bonkUrl from '../assets/crowds/audio/bonk.mp3';
import boomUrl from '../assets/crowds/audio/boom.mp3';
import button0Url from '../assets/crowds/audio/button0.mp3';
import button1Url from '../assets/crowds/audio/button1.mp3';
import button2Url from '../assets/crowds/audio/button2.mp3';
import chimesUrl from '../assets/crowds/audio/chimes.mp3';
import contagionUrl from '../assets/crowds/audio/contagion.mp3';
import partyUrl from '../assets/crowds/audio/party.mp3';
import partyShortUrl from '../assets/crowds/audio/party_short.mp3';
import pencilUrl from '../assets/crowds/audio/pencil.mp3';
import pencilShortUrl from '../assets/crowds/audio/pencil_short.mp3';
import pluck0Url from '../assets/crowds/audio/pluck0.mp3';
import pluck1Url from '../assets/crowds/audio/pluck1.mp3';
import pluck2Url from '../assets/crowds/audio/pluck2.mp3';
import pluck3Url from '../assets/crowds/audio/pluck3.mp3';
import popUrl from '../assets/crowds/audio/pop.mp3';
import snip0Url from '../assets/crowds/audio/snip0.mp3';
import snip1Url from '../assets/crowds/audio/snip1.mp3';
import snip2Url from '../assets/crowds/audio/snip2.mp3';
import squeakDownUrl from '../assets/crowds/audio/squeak_down.mp3';
import squeakUpUrl from '../assets/crowds/audio/squeak_up.mp3';
import trashUrl from '../assets/crowds/audio/trash.mp3';
import { getMuted } from '../core/sound';

export type CrowdsSfxName =
  | 'bonk'
  | 'boom'
  | 'button0'
  | 'button1'
  | 'button2'
  | 'chimes'
  | 'contagion'
  | 'party'
  | 'party_short'
  | 'pencil'
  | 'pencil_short'
  | 'pluck0'
  | 'pluck1'
  | 'pluck2'
  | 'pluck3'
  | 'pop'
  | 'snip0'
  | 'snip1'
  | 'snip2'
  | 'squeak_down'
  | 'squeak_up'
  | 'trash';

const SFX_URLS: Record<CrowdsSfxName, string> = {
  bonk: bonkUrl,
  boom: boomUrl,
  button0: button0Url,
  button1: button1Url,
  button2: button2Url,
  chimes: chimesUrl,
  contagion: contagionUrl,
  party: partyUrl,
  party_short: partyShortUrl,
  pencil: pencilUrl,
  pencil_short: pencilShortUrl,
  pluck0: pluck0Url,
  pluck1: pluck1Url,
  pluck2: pluck2Url,
  pluck3: pluck3Url,
  pop: popUrl,
  snip0: snip0Url,
  snip1: snip1Url,
  snip2: snip2Url,
  squeak_down: squeakDownUrl,
  squeak_up: squeakUpUrl,
  trash: trashUrl,
};

const DEFAULT_VOLUMES: Partial<Record<CrowdsSfxName, number>> = {
  pencil: 0.37,
  pencil_short: 0.37,
  contagion: 0.72,
  squeak_down: 0.6,
  squeak_up: 0.6,
  party: 0.75,
  party_short: 0.75,
  chimes: 0.72,
  boom: 0.75,
};

const activeInstances = new Set<HTMLAudioElement>();
let buttonCycle = 0;
let snipCycle = 0;
const PLUCK_SEQUENCE = [0, 1, 2, 3, 2, 1] as const;
let pluckIdx = 0;

export function playCrowdsSfx(name: CrowdsSfxName, volumeOverride?: number) {
  if (typeof window === 'undefined' || getMuted()) return;
  try {
    const audio = new Audio(SFX_URLS[name]);
    audio.volume = volumeOverride ?? DEFAULT_VOLUMES[name] ?? 0.68;
    activeInstances.add(audio);
    const cleanup = () => activeInstances.delete(audio);
    audio.addEventListener('ended', cleanup, { once: true });
    audio.addEventListener('error', cleanup, { once: true });
    void audio.play().catch(cleanup);
  } catch {
    // 静音或浏览器限制时静默降级
  }
}

export function stopAllCrowdsSfx() {
  activeInstances.forEach((a) => {
    try {
      a.pause();
      a.currentTime = 0;
    } catch {
      // ignore
    }
  });
  activeInstances.clear();
}

export function playCrowdsButton() {
  const names: CrowdsSfxName[] = ['button0', 'button1', 'button2'];
  playCrowdsSfx(names[buttonCycle], 0.55);
  buttonCycle = (buttonCycle + 1) % 3;
}

export function playCrowdsSnip() {
  const names: CrowdsSfxName[] = ['snip0', 'snip1', 'snip2'];
  playCrowdsSfx(names[snipCycle], 0.65);
  snipCycle = (snipCycle + 1) % 3;
}

export function playCrowdsPluck() {
  const names: CrowdsSfxName[] = ['pluck0', 'pluck1', 'pluck2', 'pluck3'];
  playCrowdsSfx(names[PLUCK_SEQUENCE[pluckIdx]], 0.65);
  pluckIdx = (pluckIdx + 1) % PLUCK_SEQUENCE.length;
}
