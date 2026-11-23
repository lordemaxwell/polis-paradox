export type EpisodeId = 'fairness' | 'numbers' | 'school';

export interface EpisodeMeta {
  id: EpisodeId;
  order: string;
  titleTop: string;
  titleBottom: string;
  fullTitle: string;
  subtitleTag?: string;
  englishTitle: string;
  chapterTag: string;
  hook: string;
  duration: string;
  accent: string;
  isNew?: boolean;
}

export const EPISODES: EpisodeMeta[] = [
  {
    id: 'fairness',
    order: '01',
    titleTop: '公平',
    titleBottom: '的进化',
    fullTitle: '公平的进化',
    englishTitle: 'The Evolution of Fairness',
    chapterTag: 'Equity · 分配悖论',
    hook: '为什么人人都喊要公平，最后却越分越不服气？',
    duration: '约 6 分钟',
    accent: '#D9820B',
  },
  {
    id: 'numbers',
    order: '02-A',
    titleTop: '数字',
    titleBottom: '的进化',
    fullTitle: '数字的进化',
    subtitleTag: '蛋糕镇版',
    englishTitle: 'The Evolution of Numbers',
    chapterTag: 'Numbers · 指标演化',
    hook: '同一批人，为什么换把尺子既能算出喜报、又能算出危机？',
    duration: '约 6 分钟',
    accent: '#6C5CE7',
  },
  {
    id: 'school',
    order: '02-B',
    titleTop: '数字',
    titleBottom: '怎么说话',
    fullTitle: '数字怎么说话',
    subtitleTag: '小镇学堂篇',
    englishTitle: 'How Numbers Speak',
    chapterTag: 'Numbers · 学堂全貌',
    hook: '从红榜排名、消失的体育课到评教同盟——看数字如何重塑一座学堂。',
    duration: '约 7 分钟',
    accent: '#E04658',
    isNew: true,
  },
];

export const UPCOMING_THEMES = [
  { order: '03', label: '效率 · Efficiency' },
  { order: '04', label: '声音 · Interests' },
  { order: '05', label: '边界 · Liberty & Security' },
  { order: '06', label: '奖惩 · Inducements' },
] as const;

export function readEpisodeFromHash(): EpisodeId | 'hub' {
  if (typeof window === 'undefined') return 'hub';
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'fairness' || raw === 'numbers') return raw;
  if (raw === 'school' || raw === 'numbers-school') return 'school';
  return 'hub';
}

export function writeEpisodeToHash(target: EpisodeId | 'hub') {
  if (typeof window === 'undefined') return;
  const nextHash =
    target === 'hub' ? '' : target === 'school' ? '#numbers-school' : `#${target}`;
  if (window.location.hash === nextHash) return;
  try {
    const base = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', `${base}${nextHash}`);
  } catch {
    // 离线 file:// 环境下静默降级
  }
}
