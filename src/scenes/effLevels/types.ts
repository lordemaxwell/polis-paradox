export const TOWN_W = 920;
export const TOWN_H = 356;

export interface LevelActionButton {
  id: string;
  label: string;
  variant?: 'default' | 'gold' | 'coral' | 'teal';
  active?: boolean;
  disabled?: boolean;
}

export interface LevelHUDState {
  badgeText: string;
  badgeTone: 'neutral' | 'teal' | 'gold' | 'coral';
  headline: string;
  body: string;
  caseNote?: string;
  inlineButtons?: LevelActionButton[];
  canAdvance: boolean;
  advanceLabel: string;
}

export interface PointerState {
  x: number;
  y: number;
  down: boolean;
}

export interface LevelController {
  readonly chapter: number;
  readonly tag: string;
  init(onHUD: (hud: LevelHUDState) => void): void;
  update(dt: number, t: number, pointer: PointerState, reducedMotion: boolean): void;
  draw(ctx: CanvasRenderingContext2D, t: number, reducedMotion: boolean): void;
  onPointerDown(x: number, y: number): void;
  onPointerMove(x: number, y: number): void;
  onPointerUp(x: number, y: number): void;
  onAction(actionId: string): void;
  getCursor(): string;
}
