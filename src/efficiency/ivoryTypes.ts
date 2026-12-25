import type { EfficiencyCastId } from './efficiencyAssets';

export type UniversityId =
  | 'c9'
  | 'double-first'
  | 'local-college'
  | 'intl-new'
  | 'remote-normal'
  | 'national-lab';

export type RoleId =
  | 'young-faculty'
  | 'phd-student'
  | 'gpa-undergrad'
  | 'postdoc'
  | 'kpi-director'
  | 'research-assistant'
  | 'niche-professor'
  | 'journal-editor';

export type TraitCategory = 'ability' | 'style' | 'survival';

export type TraitId =
  | 'academic-star'
  | 'interdisciplinary'
  | 'pragmatist'
  | 'pure-theorist'
  | 'overseas-talent'
  | 'gentle-mentor'
  | 'kpi-hardliner'
  | 'hands-off'
  | 'ai-optimizer'
  | 'career-coach'
  | 'well-connected'
  | 'zen-mindset'
  | 'social-butterfly'
  | 'dual-admin'
  | 'lone-wolf';

export interface Stats {
  kpi: number;        // 📘 绩效产出 (0..100)
  scholar: number;    // 🟣 学术造诣 (0..100)
  warmth: number;     // 🩷 人心爱戴 (0..100)
  funds: number;      // 💚 经费资源 (0..100)
  health: number;     // 身心健康 (0..100)
  hiddenCost: number; // 隐性外部转嫁代价 (0..100)，不直接展示，终局三尺审计揭晓
}

export interface Companion {
  id: string;
  name: string;
  talent: number;    // 天赋 4..9
  stress: number;    // 压力 0..10
  yearsLeft: number; // 距离毕业/周期结束年限
  roleTag: string;
}

export interface GraduateRecord {
  id: string;
  name: string;
  year: number;
  outcome: string;
  tone: 'great' | 'normal' | 'left';
}

export interface ProjectDef {
  id: string;
  name: string;
  tag: string;
  duration: number;
  costFunds: number;
  minScholar?: number;
  desc: string;
  rewardText: string;
  reward: Partial<Stats>;
  isSlowGem?: boolean;
  isShortcut?: boolean;
}

export interface ActiveProject {
  def: ProjectDef;
  yearsDone: number;
}

export interface UpgradeDef {
  id: string;
  name: string;
  kind: 'foundation' | 'shortcut';
  costFunds: number;
  desc: string;
  effectHint: string;
  yearlyDelta: Partial<Stats>;
  stressDelta?: number;
}

export interface UniversityDef {
  id: UniversityId;
  name: string;
  badge: string;
  desc: string;
  pressure: number;
  statMod: Partial<Stats>;
}

export interface RoleDef {
  id: RoleId;
  name: string;
  shortName: string;
  cast: EfficiencyCastId;
  startAge: number;
  totalYears: number;
  tagline: string;
  desc: string;
  companionLabel: string;
  graduateLabel: string;
  ranks: string[];
  baseStats: Stats;
}

export interface TraitDef {
  id: TraitId;
  category: TraitCategory;
  name: string;
  desc: string;
  statMod?: Partial<Stats>;
  yearlyDelta?: Partial<Stats>;
  stressEvery2Years?: number;
  projectBonus?: Partial<Stats>;
}

export interface EraDef {
  id: string;
  startYear: number;
  shortName: string;
  headline: string;
  ruleHint: string;
  yearlyDelta: Partial<Stats>;
}

export interface LifeProfile {
  code: string;
  role: RoleDef;
  university: UniversityDef;
  traits: Record<TraitCategory, TraitDef>;
  startYear: number;
}

export interface CheckpointDef {
  year: number;
  title: string;
  reqKpi: number;
  reqScholar: number;
  desc: string;
}

export interface LogDeltaChip {
  text: string;
  tone: 'up' | 'down';
}

export interface LogItem {
  id: string;
  year: number;
  kind: 'event' | 'result' | 'milestone' | 'system' | 'warn';
  text: string;
  chips?: LogDeltaChip[];
}

export interface EventRuntimeCtx {
  profile: LifeProfile;
  year: number;
  age: number;
  rankIndex: number;
  stats: Stats;
  companions: Companion[];
  upgrades: string[];
  flags: Record<string, boolean>;
  shortcutCount: number;
}

export interface EventChoiceResult {
  resultLine: string;
  delta: Partial<Stats>;
  stressAll?: number;
  addCompanion?: boolean;
  removeSlowest?: boolean;
  setFlags?: Record<string, boolean | undefined>;
  shortcutAdd?: number;
  rankBoost?: number;
  achievementId?: string;
  milestoneText?: string;
  triggerEnding?: EndingId;
  sfx?: 'approve' | 'reject' | 'sparkle' | 'catapult' | 'overheat' | 'rush';
}

export interface RandomEventOption {
  id: string;
  label: string;
  resolve: (ctx: EventRuntimeCtx) => EventChoiceResult;
}

export interface RandomEventDef {
  id: string;
  category: string;
  icon: string;
  speaker: EfficiencyCastId;
  title: string;
  prompt: string;
  priority?: number;
  minYear?: number;
  maxYear?: number;
  repeatable?: boolean;
  condition?: (ctx: EventRuntimeCtx) => boolean;
  options: RandomEventOption[];
}

export interface AchievementDef {
  id: string;
  name: string;
  desc: string;
}

export type EndingId =
  | 'academic-lighthouse'
  | 'rule-rewriter'
  | 'living-water-emeritus'
  | 'beloved-educator'
  | 'late-blooming-classic'
  | 'cross-field-pioneer'
  | 'last-lamp-keeper'
  | 'quiet-craftsman'
  | 'kpi-emperor-hollow'
  | 'dean-of-metrics'
  | 'efficiency-guru'
  | 'infinity-empty-hall'
  | 'sausage-factory'
  | 'ghost-pillar'
  | 'gpa-lost-prodigy'
  | 'ai-review-loop'
  | 'shadow-avalanche'
  | 'delayed-retraction'
  | 'blacklisted-tyrant'
  | 'up-or-out-early'
  | 'midlife-demoted'
  | 'burnout-collapse'
  | 'funds-bankrupt'
  | 'merged-vanished'
  | 'industry-tycoon'
  | 'graceful-departure'
  | 'seaside-bookstore'
  | 'independent-writer'
  | 'policy-whistleblower'
  | 'delayed-wilderness-phd'
  | 'zen-survivor'
  | 'ordinary-majority';

export interface EndingDef {
  id: EndingId;
  title: string;
  category: '理想与破局' | '效率异化' | '成本反噬' | '体制外新生' | '沧桑众生';
  cast: EfficiencyCastId;
  summary: string;
  stoneConcept: string;
  stoneNote: string;
}

export type EvalLens = 'official' | 'full-cost' | 'human-life';

export interface LensResult {
  lens: EvalLens;
  label: string;
  grade: string;
  accent: string;
  verdict: string;
  detail: string;
  bullets: string[];
}

export interface LifeEcho {
  cast: EfficiencyCastId;
  who: string;
  when: string;
  text: string;
}

export interface ArchiveEntry {
  id: string;
  savedAt: number;
  code: string;
  roleName: string;
  cast: EfficiencyCastId;
  universityName: string;
  traitNames: string[];
  startAge: number;
  endAge: number;
  yearsLived: number;
  finalRank: string;
  endingId: EndingId;
  endingTitle: string;
  endingCategory: EndingDef['category'];
  officialGrade: string;
  fullCostGrade: string;
  humanLifeGrade: string;
  achievementsCount: number;
}
