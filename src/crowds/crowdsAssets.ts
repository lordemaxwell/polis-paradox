import buttonLargeUrl from '../assets/crowds/sprites/button_large.png';
import confettiUrl from '../assets/crowds/sprites/confetti.png';
import lineUrl from '../assets/crowds/sprites/line.png';
import nasaUrl from '../assets/crowds/sprites/nasa.png';
import peepsUrl from '../assets/crowds/sprites/peeps.png';
import pencilUrl from '../assets/crowds/sprites/pencil.png';
import redButtonUrl from '../assets/crowds/sprites/red_button.png';
import sandboxToolsUrl from '../assets/crowds/sprites/sandbox_tools.png';
import smallWorldUrl from '../assets/crowds/sprites/small_world.png';
import tutorialConnectUrl from '../assets/crowds/sprites/tutorial_connect.png';
import tutorialDisconnectUrl from '../assets/crowds/sprites/tutorial_disconnect.png';

import iconBlueUrl from '../assets/crowds/sprites/icons/blue.png';
import iconGrayUrl from '../assets/crowds/sprites/icons/gray.png';
import iconRedUrl from '../assets/crowds/sprites/icons/red.png';
import iconYellowUrl from '../assets/crowds/sprites/icons/yellow.png';

import arrowUrl from '../assets/crowds/sprites/ui/arrow.png';
import bonusIconUrl from '../assets/crowds/sprites/ui/bonus.png';

import bonusConn1Url from '../assets/crowds/sprites/bonus/connection1.png';
import bonusConn2Url from '../assets/crowds/sprites/bonus/connection2.png';
import bonusCont1Url from '../assets/crowds/sprites/bonus/contagion1.png';
import bonusCont2Url from '../assets/crowds/sprites/bonus/contagion2.png';
import bonusCont3Url from '../assets/crowds/sprites/bonus/contagion3.png';
import bonusCont4Url from '../assets/crowds/sprites/bonus/contagion4.png';

export const CROWDS_SPRITE_URLS = {
  peeps: peepsUrl,
  line: lineUrl,
  pencil: pencilUrl,
  sandboxTools: sandboxToolsUrl,
  buttonLarge: buttonLargeUrl,
  redButton: redButtonUrl,
  confetti: confettiUrl,
  tutorialConnect: tutorialConnectUrl,
  tutorialDisconnect: tutorialDisconnectUrl,
  smallWorld: smallWorldUrl,
  nasa: nasaUrl,
  iconRed: iconRedUrl,
  iconYellow: iconYellowUrl,
  iconBlue: iconBlueUrl,
  iconGray: iconGrayUrl,
  arrow: arrowUrl,
  bonusIcon: bonusIconUrl,
  bonusConn1: bonusConn1Url,
  bonusConn2: bonusConn2Url,
  bonusCont1: bonusCont1Url,
  bonusCont2: bonusCont2Url,
  bonusCont3: bonusCont3Url,
  bonusCont4: bonusCont4Url,
} as const;

export type CrowdsCanvasSpriteKey = 'peeps' | 'line' | 'pencil' | 'sandboxTools' | 'confetti';

export interface CrowdsImageBank {
  peeps: HTMLImageElement;
  line: HTMLImageElement;
  pencil: HTMLImageElement;
  sandboxTools: HTMLImageElement;
  confetti: HTMLImageElement;
  ready: boolean;
}

let cachedBank: CrowdsImageBank | null = null;
const readyListeners = new Set<() => void>();

export function getCrowdsImageBank(onReady?: () => void): CrowdsImageBank {
  if (!cachedBank) {
    const keys: CrowdsCanvasSpriteKey[] = ['peeps', 'line', 'pencil', 'sandboxTools', 'confetti'];
    const bank = {
      peeps: new Image(),
      line: new Image(),
      pencil: new Image(),
      sandboxTools: new Image(),
      confetti: new Image(),
      ready: false,
    };
    let remaining = keys.length;
    const markDone = () => {
      remaining -= 1;
      if (remaining <= 0) {
        bank.ready = true;
        readyListeners.forEach((fn) => fn());
        readyListeners.clear();
      }
    };
    for (const key of keys) {
      const img = bank[key];
      img.onload = markDone;
      img.onerror = markDone;
      img.src = CROWDS_SPRITE_URLS[key];
      if (img.complete && img.naturalWidth > 0) {
        markDone();
      }
    }
    cachedBank = bank;
  }
  if (onReady) {
    if (cachedBank.ready) {
      onReady();
    } else {
      readyListeners.add(onReady);
    }
  }
  return cachedBank;
}
