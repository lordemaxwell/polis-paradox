import efficiencyFavicon from '../assets/favicons/efficiency-gears.svg';
import factsFavicon from '../assets/favicons/facts-lens.svg';
import fairnessFavicon from '../assets/favicons/equity-cake.png';
import interestsFavicon from '../assets/favicons/interests-crowds.svg';
import libertyFavicon from '../assets/favicons/liberty-cards.svg';
import securityFavicon from '../assets/favicons/security-lamb.svg';
import numbersFavicon from '../assets/favicons/numbers-a.svg';
import schoolFavicon from '../assets/favicons/numbers-b.svg';
import hubFavicon from '../assets/favicons/paradox-rosette.png';

export type EpisodeId = 'fairness' | 'numbers' | 'school' | 'efficiency' | 'interests' | 'liberty' | 'facts' | 'security';
export type PlayableEpisodeId = EpisodeId;

export const FAVICONS: Record<'hub' | EpisodeId, { href: string; type: string }> = {
  hub: { href: hubFavicon, type: 'image/png' },
  fairness: { href: fairnessFavicon, type: 'image/png' },
  numbers: { href: numbersFavicon, type: 'image/svg+xml' },
  school: { href: schoolFavicon, type: 'image/svg+xml' },
  efficiency: { href: efficiencyFavicon, type: 'image/svg+xml' },
  interests: { href: interestsFavicon, type: 'image/svg+xml' },
  liberty: { href: libertyFavicon, type: 'image/svg+xml' },
  facts: { href: factsFavicon, type: 'image/svg+xml' },
  security: { href: securityFavicon, type: 'image/svg+xml' },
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
    hook: '十把公平尺，谁得利、谁吃亏？亲手切蛋糕，看清不同标准背后的分配收益。',
    duration: '约 8 分钟',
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
    fullTitle: '象牙塔 1/1000',
    subtitleTag: '四十载效率人生副本',
    englishTitle: 'Ivory Tower 1/1000',
    chapterTag: 'Efficiency · 高校人生副本',
    hook: '从 18～38 岁一路走到退休的 40 年象牙塔人生：大卡片选出身与特质，经历五轮效率浪潮、32 大结局与三把尺子终局重算。',
    duration: '30～42 年生涯 · 32 结局',
    accent: '#D63A49',
  },
  {
    id: 'interests',
    fullTitle: '谁的声音更响',
    subtitleTag: '群体与声浪篇',
    englishTitle: 'Whose Voice Carries',
    chapterTag: 'Interests · 群体网络',
    hook: '用画线与剪线解开多数错觉、复杂传播与小世界网络——看见群体为何时而疯狂、时而智慧。',
    duration: '约 10 分钟',
    accent: '#E23D54',
  },
  {
    id: 'liberty',
    fullTitle: '全凭自愿',
    subtitleTag: '自由牌桌篇',
    englishTitle: 'Everyone Is Free to Choose',
    chapterTag: 'Liberty · 自由悖论',
    hook: '你出一张牌，就给下家留了一个条件。轮到你时，还能随心所欲吗？',
    duration: '2～6 人 · 支持课堂模式',
    accent: '#2A8C82',
  },
  {
    id: 'facts',
    fullTitle: '眼见为实',
    subtitleTag: '事实与说服篇',
    englishTitle: 'Seeing Is Believing',
    chapterTag: 'Facts · 事实与说服',
    hook: '不编一句假话，只靠取景、命名、裁切与规范，看同一件事如何变成相反的真相。',
    duration: '约 8 分钟',
    accent: '#E04F3E',
  },
  {
    id: 'security',
    fullTitle: '圈里安全吗？',
    subtitleTag: '平安无事',
    englishTitle: 'Safe Inside the Fence?',
    chapterTag: 'Security · 安全悖论',
    hook: '八只羊都带着铃回来了。是你的围栏管用，还是狼根本没来？擦掉一笔，重过这一天。',
    duration: '约 5 分钟',
    accent: '#257757',
    isNew: true,
  },
];

export const UPCOMING_THEMES = [
  { order: '08', label: '奖惩 · Inducements' },
] as const;

export function readEpisodeFromHash(): PlayableEpisodeId | 'hub' {
  if (typeof window === 'undefined') return 'hub';
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (raw === 'fairness' || raw === 'numbers' || raw === 'efficiency' || raw === 'liberty' || raw === 'facts') return raw;
  if (raw === 'school' || raw === 'numbers-school') return 'school';
  if (raw === 'interests' || raw === 'crowds') return 'interests';
  if (raw === 'security') return 'security';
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
