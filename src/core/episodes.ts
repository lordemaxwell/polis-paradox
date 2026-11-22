export type EpisodeId = 'fairness' | 'numbers';

export interface EpisodeMeta {
  id: EpisodeId;
  order: string;
  titleTop: string;
  titleBottom: string;
  fullTitle: string;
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
    order: '02',
    titleTop: '数字',
    titleBottom: '的进化',
    fullTitle: '数字的进化',
    englishTitle: 'The Evolution of Numbers',
    chapterTag: 'Numbers · 指标悖论',
    hook: '同一批人，为什么换把尺子既能算出喜报、又能算出危机？',
    duration: '约 6 分钟',
    accent: '#6C5CE7',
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
  return 'hub';
}

export function writeEpisodeToHash(target: EpisodeId | 'hub') {
  if (typeof window === 'undefined') return;
  const nextHash = target === 'hub' ? '' : `#${target}`;
  if (window.location.hash === nextHash) return;
  try {
    const base = `${window.location.pathname}${window.location.search}`;
    window.history.replaceState(null, '', `${base}${nextHash}`);
  } catch {
    // 离线 file:// 环境下某些浏览器可能限制 replaceState，静默降级即可
  }
}
