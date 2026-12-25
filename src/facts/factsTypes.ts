import type { ReactNode } from 'react';

export type FactsActMode = 'act1' | 'act2' | 'act3' | 'act4' | 'act5' | 'sandbox';

export type FactsSlideDef =
  | { id: string; dot: number; label: string; kind: 'facts-splash'; dark?: boolean }
  | {
      id: string;
      dot: number;
      label: string;
      kind: 'text';
      dark?: boolean;
      data: {
        lines: ReactNode[];
        cta: string;
        dark?: boolean;
        prose?: boolean;
      };
    }
  | { id: string; dot: number; label: string; kind: 'facts-stage'; mode: FactsActMode }
  | { id: string; dot: number; label: string; kind: 'facts-ending'; dark?: boolean };

export type PeepShape = 'square' | 'circle' | 'neutral' | 'researcher' | 'clerk';

export type PeepMood =
  | 'calm'
  | 'happy'
  | 'curious'
  | 'bored'
  | 'angry'
  | 'furious'
  | 'nervous'
  | 'smug'
  | 'sad';

export type PeepProp =
  | 'none'
  | 'fizz'
  | 'water'
  | 'sign-pro'
  | 'sign-con'
  | 'sign-x'
  | 'sign-check'
  | 'sign-fake'
  | 'hat-norm'
  | 'protest-up'
  | 'protest-down';

export interface PolisPeep {
  id: string;
  shape: PeepShape;
  x: number;
  y: number;
  vx: number;
  vy: number;
  homeX: number;
  homeY: number;
  radius: number;
  mood: PeepMood;
  facing: 1 | -1;
  bobPhase: number;
  /** 先验偏见头带：红=顽固反圆/激进派，蓝=温和/监管派 */
  headband?: 'red' | 'blue' | 'none';
  prop?: PeepProp;
  badge?: string;
  /** 仅用于第 5 幕统计公投立场：-1 反对监管，0 摇摆，1 支持监管 */
  stance?: -1 | 0 | 1;
  speech?: string;
  speechTimer?: number;
  fireTimer?: number;
  flashTimer?: number;
  scalePop?: number;
  leaving?: boolean;
  /** 科研人员或固定演出站位 */
  pinned?: boolean;
  /** 角色所属可拍摄目标 ID */
  targetTag?: string;
}

export type TvGraphicKind =
  | 'idle'
  | 'peace'
  | 'vault-proof'
  | 'casino-rev'
  | 'casino-loss'
  | 'freeze-attack'
  | 'freeze-defense'
  | 'science-doubt'
  | 'science-certainty'
  | 'science-full'
  | 'warning-label'
  | 'norm-water'
  | 'off-booth'
  | 'withheld'
  | 'pr-doubt'
  | 'pr-analyst'
  | 'pr-jobs'
  | 'act5-wide'
  | 'act5-scare'
  | 'act5-crop-risk'
  | 'act5-norm';

export interface TvBroadcast {
  graphic: TvGraphicKind;
  headline: string;
  subline: string;
  accent: 'neutral' | 'gold' | 'red' | 'blue' | 'green' | 'dark';
  stamp?: string;
  /** 用于第 2B 幕定格画面时间（0 ~ 3 秒） */
  freezeT?: number;
  /** 电视是否断电黑屏 */
  poweredOff?: boolean;
}

/** 玩家在第 5 幕（荧光汽水监管公投）的每次快门底片 */
export interface ContactShot {
  round: number;
  graphic: TvGraphicKind;
  headline: string;
  subline: string;
  strategyName: string;
  /** -100 = 纯理性启蒙，0 = 城邦策略说服，+100 = 操纵/灌输 */
  spectrum: number;
  supportDelta: number;
  note: string;
  stamp?: string;
}

export interface Act5Result {
  shots: ContactShot[];
  finalSupport: number;
  totalVoters: number;
  passed: boolean;
  avgSpectrum: number;
}

export interface CaseArchiveItem {
  id: string;
  title: string;
  pageRef: string;
  concept: string;
  summary: string;
  quote?: string;
}

export interface CaseArchiveGroup {
  actTitle: string;
  subtitle: string;
  items: CaseArchiveItem[];
}
