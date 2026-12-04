import efficiencyFavicon from '../assets/favicons/efficiency-gears.svg';
import fairnessFavicon from '../assets/favicons/equity-cake.png';
import numbersFavicon from '../assets/favicons/numbers-a.svg';
import schoolFavicon from '../assets/favicons/numbers-b.svg';
import hubFavicon from '../assets/favicons/paradox-rosette.png';

export type EpisodeId = 'fairness' | 'numbers' | 'school' | 'efficiency';
export type PlayableEpisodeId = Exclude<EpisodeId, 'efficiency'>;

export const FAVICONS: Record<'hub' | EpisodeId, { href: string; type: string }> = {
  hub: { href: hubFavicon, type: 'image/png' },
  fairness: { href: fairnessFavicon, type: 'image/png' },
  numbers: { href: numbersFavicon, type: 'image/svg+xml' },
  school: { href: schoolFavicon, type: 'image/svg+xml' },
  efficiency: { href: efficiencyFavicon, type: 'image/svg+xml' },
};

export interface EpisodeMeta {
  id: EpisodeId;
  fullTitle: string;
  subtitleTag?: string;
  englishTitle: string;
  chapterTag: string;
  hook: string;
  duration?: string;
  accent: string;
  isNew?: boolean;
}

export const EPISODES: EpisodeMeta[] = [
  {
    id: 'fairness',
    fullTitle: '公平的进化',
    englishTitle: 'The Evolution of Fairness',
    chapterTag: 'Equity · 分配悖论',
    hook: '为什么人人都喊要公平，最后却越分越不服气？',
    duration: '约 6 分钟',
    accent: '#D9820B',
  },
  {
    id: 'numbers',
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
    fullTitle: '数字怎么说话',
    subtitleTag: '小镇学堂篇',
    englishTitle: 'How Numbers Speak',
    chapterTag: 'Numbers · 学堂全貌',
    hook: '从红榜排名、消失的体育课到评教同盟——看数字如何重塑一座学堂。',
    duration: '约 7 分钟',
    accent: '#E04658',
  },
  {
    id: 'efficiency',
    fullTitle: '纸海',
    subtitleTag: '当一篇论文只要十分钟',
    englishTitle: 'The Paper Sea',
    chapterTag: 'Efficiency · 水墨叙事',
    hook: '当 AI 把写论文从 180 天压缩到 7 天，另一张深夜审稿桌正被纸雪淹没——一部关于重新定义效率的互动绘本。',
    accent: '#A82C28',
  },
];

export const UPCOMING_THEMES = [
  { order: '04', label: '声音 · Interests' },
  { order: '05', label: '边界 · Liberty & Security' },
  { order: '06', label: '奖惩 · Inducements' },
] as const;

export function readEpisodeFromHash(): PlayableEpisodeId | 'hub' {
  if (typeof window === 'undefined') return 'hub';
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'fairness' || raw === 'numbers') return raw;
  if (raw === 'school' || raw === 'numbers-school') return 'school';
  return 'hub';
}

export function writeEpisodeToHash(target: PlayableEpisodeId | 'hub') {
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
