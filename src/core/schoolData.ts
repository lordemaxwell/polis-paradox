import type { MainSpecies } from './gameData';

/* ================= 原班 5 个彩帽小人的学堂身份 ================= */

export interface SchoolRoleMeta {
  kind: MainSpecies;
  name: string;
  color: string;
  trait: string;
}

export const SCHOOL_ROLES: Record<MainSpecies, SchoolRoleMeta> = {
  workhorse: {
    kind: 'workhorse',
    name: '实干生',
    color: '#D9820B',
    trait: '踏实学真本事、爱上体育美术；被迫天天刷模拟卷会失去笑容。',
  },
  fragile: {
    kind: 'fragile',
    name: '小玻璃',
    color: '#4089DD',
    trait: '认真慢热、常卡在 59 分线外；最容易被剔出分母，但被看见时会发光。',
  },
  sloth: {
    kind: 'sloth',
    name: '压线王',
    color: '#549E32',
    trait: '精准卡 60 分线躺平，绝不多学 0.1 分；最爱给放水老师打五星。',
  },
  optimizer: {
    kind: 'optimizer',
    name: '刷分王',
    color: '#6C5CE7',
    trait: '精通考纲漏洞：挪体育课刷题、靠社团凑积分、擅长评教套利。',
  },
  gambler: {
    kind: 'gambler',
    name: '押题党',
    color: '#E04658',
    trait: '平时随缘，专门赌期末原题和迎检抽查日通宵突击。',
  },
};

/* ================= 第 1 节热身：三把尺子量学堂 ================= */

export interface WarmupVisitor {
  id: 'finance' | 'rank' | 'parent';
  title: string;
  kind: MainSpecies;
  ask: string;
  rulerLabel: string;
  measureName: string;
  resultText: string;
  takeaway: string;
}

export const WARMUP_VISITORS: WarmupVisitor[] = [
  {
    id: 'finance',
    title: '镇财政官',
    kind: 'optimizer',
    ask: '“预算紧得很！别扯虚的，直接告诉我这学堂花钱省不省！”',
    rulerLabel: '递上「成本尺」',
    measureName: '生均年度开销',
    resultText: '¥4,280 / 生',
    takeaway: '在财政官眼里，好学堂 = 成本越低越好。',
  },
  {
    id: 'rank',
    title: '升学榜主编',
    kind: 'gambler',
    ask: '“明天发全市排名！我就问一句：全校考上 90 分的有几个？”',
    rulerLabel: '递上「尖子尺」',
    measureName: '90 分以上尖子',
    resultText: '3 / 20 人',
    takeaway: '在榜单眼里，剩下 17 个孩子的成长瞬间透明。',
  },
  {
    id: 'parent',
    title: '家长代表',
    kind: 'fragile',
    ask: '“我就关心一件事：我家孩子每天去学堂开不开心、有没有被照顾？”',
    rulerLabel: '递上「温度尺」',
    measureName: '课间笑容与归属感',
    resultText: '85% 感到安心',
    takeaway: '同样一座学堂，选哪把尺子，早就写进了你的目的。',
  },
];

/* ================= 第 2 节：画一条线，贴一张榜（20 位学生固定真实分数） ================= */

export type StudentStatus = 'normal' | 'borderline59' | 'absent' | 'transfer' | 'gaveup';

export interface SchoolStudent {
  id: number;
  kind: MainSpecies;
  score: number;
  status: StudentStatus;
  tag: string;
  protest: string;
}

/**
 * 20 位固定学生真实成绩（总分 = 1234）：
 * - 全员 20 人：平均分 61.7，中位数 62.5；60 分线达标 12/20 (60%)，70 分线不达标 12/20 (60%)
 * - 剔除缺考/交白卷（2人，剩 18人）：平均分 68.6
 * - 再剔除刚转学生（2人，剩 16人）：平均分 72.1；门槛拉到 58 分 -> 达标 14/16 (88%)！
 */
export const SCHOOL_STUDENTS: SchoolStudent[] = [
  { id: 1, kind: 'fragile', score: 0, status: 'absent', tag: '发烧缺考', protest: '我发烧请假了，怎么算 0 分？' },
  { id: 2, kind: 'sloth', score: 0, status: 'gaveup', tag: '交白卷放弃', protest: '放弃考试就不算学生啦？' },
  { id: 3, kind: 'fragile', score: 34, status: 'transfer', tag: '刚转学来', protest: '上周刚转来，我也坐教室里啊！' },
  { id: 4, kind: 'fragile', score: 46, status: 'transfer', tag: '转学适应期', protest: '踢出分母我就隐身了吗？' },
  { id: 5, kind: 'sloth', score: 52, status: 'normal', tag: '普通生', protest: '差一点就过了…' },
  { id: 6, kind: 'fragile', score: 56, status: 'normal', tag: '慢热生', protest: '我比上月进步了 10 分呢！' },
  { id: 7, kind: 'fragile', score: 59, status: 'borderline59', tag: '差 1 分！', protest: '我 59 他 60，凭啥算失败者？' },
  { id: 8, kind: 'fragile', score: 59, status: 'borderline59', tag: '差 1 分！', protest: '就差 1 分，人生就被划到线外！' },
  { id: 9, kind: 'sloth', score: 60, status: 'normal', tag: '精准压线', protest: '嘿嘿刚好 60，多一分都亏！' },
  { id: 10, kind: 'sloth', score: 61, status: 'normal', tag: '压线过关', protest: '稳稳线上躺平～' },
  { id: 11, kind: 'gambler', score: 64, status: 'normal', tag: '押中一题', protest: '勉强安全！' },
  { id: 12, kind: 'gambler', score: 67, status: 'normal', tag: '发挥一般', protest: '还可以啦' },
  { id: 13, kind: 'gambler', score: 70, status: 'normal', tag: '突击成功', protest: '押题真香！' },
  { id: 14, kind: 'workhorse', score: 74, status: 'normal', tag: '稳扎稳打', protest: '踏实学就对了' },
  { id: 15, kind: 'workhorse', score: 78, status: 'normal', tag: '认真作业', protest: '其实我还爱画画！' },
  { id: 16, kind: 'optimizer', score: 82, status: 'normal', tag: '刷题熟手', protest: '这题型我背过' },
  { id: 17, kind: 'workhorse', score: 86, status: 'normal', tag: '全面发展', protest: '体育课也拿了满分' },
  { id: 18, kind: 'optimizer', score: 91, status: 'normal', tag: '高分选手', protest: '冲进前三！' },
  { id: 19, kind: 'workhorse', score: 96, status: 'normal', tag: '实干尖子', protest: '搞懂原理真爽' },
  { id: 20, kind: 'optimizer', score: 99, status: 'normal', tag: '全班第一', protest: '考纲细则全拿捏！' },
];

export interface SchoolReportConfig {
  cutoff: number; // 50..75
  excludeZero: boolean; // 剔除缺考/交白卷
  excludeTransfer: boolean; // 剔除转学生
  statMode: 'median' | 'mean';
  excludedIds?: readonly number[];
}

export interface SchoolReportStats {
  includedCount: number;
  excludedCount: number;
  passedCount: number;
  failedCount: number;
  passRate: number;
  failRate: number;
  mean: number;
  median: number;
  headlineValue: number;
  borderlineCount: number;
  items: {
    student: SchoolStudent;
    included: boolean;
    passed: boolean;
    rank: number; // 1..20 (1 = highest)
  }[];
}

export function computeSchoolReport(cfg: SchoolReportConfig): SchoolReportStats {
  const sortedByRank = [...SCHOOL_STUDENTS].sort((a, b) => b.score - a.score || a.id - b.id);
  const rankMap = new Map<number, number>();
  let rank = 0;
  sortedByRank.forEach((student, index) => {
    if (student.score !== sortedByRank[index - 1]?.score) rank = index + 1;
    rankMap.set(student.id, rank);
  });
  const excludedIds = new Set(cfg.excludedIds);

  const items = SCHOOL_STUDENTS.map((student) => {
    const excluded = excludedIds.has(student.id) ||
      (cfg.excludeZero && (student.status === 'absent' || student.status === 'gaveup')) ||
      (cfg.excludeTransfer && student.status === 'transfer');
    const included = !excluded;
    const passed = included && student.score >= cfg.cutoff;
    return {
      student,
      included,
      passed,
      rank: rankMap.get(student.id) ?? 20,
    };
  });

  const vals = items
    .filter((i) => i.included)
    .map((i) => i.student.score)
    .sort((a, b) => a - b);

  const includedCount = vals.length;
  const excludedCount = SCHOOL_STUDENTS.length - includedCount;
  const passedCount = items.filter((i) => i.passed).length;
  const failedCount = includedCount - passedCount;
  const passRate = includedCount > 0 ? Math.round((passedCount / includedCount) * 100) : 0;
  const failRate = 100 - passRate;

  const sum = vals.reduce((a, b) => a + b, 0);
  const mean = includedCount > 0 ? Math.round((sum / includedCount) * 10) / 10 : 0;
  let median = 0;
  if (includedCount > 0) {
    const mid = Math.floor(includedCount / 2);
    median =
      includedCount % 2 === 1
        ? vals[mid]
        : Math.round(((vals[mid - 1] + vals[mid]) / 2) * 10) / 10;
  }

  const borderlineCount = items.filter(
    (i) => i.included && !i.passed && cfg.cutoff - i.student.score <= 2,
  ).length;

  return {
    includedCount,
    excludedCount,
    passedCount,
    failedCount,
    passRate,
    failRate,
    mean,
    median,
    headlineValue: cfg.statMode === 'mean' ? mean : median,
    borderlineCount,
    items,
  };
}

/* ================= 第 3 节：掀开同一个“1”（不当纳入） ================= */

export interface XrayPair {
  id: string;
  unitLabel: string;
  officialCount: string;
  centerSchool: {
    badge: string;
    detail: string;
    peepKind: MainSpecies;
  };
  villageSchool: {
    badge: string;
    detail: string;
    peepKind: MainSpecies;
    disguised?: boolean;
  };
  insight: string;
}

export const XRAY_PAIRS: XrayPair[] = [
  {
    id: 'teacher-1',
    unitLabel: '「1 位合格教师」',
    officialCount: '两校官方统计均为：6 位合格教师',
    centerSchool: {
      badge: '10 年语文骨干',
      detail: '师范科班 + 十年带班经验 + 专职教研时间',
      peepKind: 'workhorse',
    },
    villageSchool: {
      badge: '靠社团凑满积分',
      detail: '跨科代课新手，靠“带 3 个社团 + 签满 8 次会”按细则凑够“高素质”',
      peepKind: 'optimizer',
    },
    insight: '对应原著 NCLB 法案：同样记作“1 位合格教师”，教学底子可能完全不是一回事。',
  },
  {
    id: 'room-1',
    unitLabel: '「1 间标准教室」',
    officialCount: '两校官方统计均为：4 间标准教室',
    centerSchool: {
      badge: '全配明亮教室',
      detail: '护眼灯 + 图书角 + 实验台 + 助教随时陪护',
      peepKind: 'workhorse',
    },
    villageSchool: {
      badge: '漏风旧铁皮屋',
      detail: '四面墙加桌椅就算“1 间”——缺腿木桌、冬天漏风、无实验器材',
      peepKind: 'fragile',
    },
    insight: '对应原著“医院病床数”：破铁床和带监护仪的 ICU 在表上都是“1”，掩盖了真实差距。',
  },
  {
    id: 'course-1',
    unitLabel: '「1 节阅读拓展课」',
    officialCount: '两校课表统计均为：每周 2 节阅读课',
    centerSchool: {
      badge: '深度共读讨论',
      detail: '围坐自由借书、讨论故事、写自己的观察笔记',
      peepKind: 'workhorse',
    },
    villageSchool: {
      badge: '打卡拍照走过场',
      detail: '发 5 分钟样书合张影留档，剩下 35 分钟继续默写标准答案',
      peepKind: 'sloth',
      disguised: true,
    },
    insight: '数字擅长点“有没有”，却极难分辨“里面装的是真货还是空壳”。',
  },
];

/* ================= 第 4 节：公告栏（双刃剑 + 常态漂移 + 锤子定律） ================= */

export interface DoubleEdgedCase {
  id: string;
  rawNumber: string;
  factLabel: string;
  positive: {
    speaker: string;
    costume: string;
    headline: string;
    reaction: string;
  };
  negative: {
    speaker: string;
    costume: string;
    headline: string;
    reaction: string;
  };
}

export const DOUBLE_EDGED_CASES: DoubleEdgedCase[] = [
  {
    id: 'surplus',
    rawNumber: '结余 20%',
    factLabel: '本学年学堂预算剩余 20 万元',
    positive: {
      speaker: '校长致辞',
      costume: '「精打细算省下」',
      headline: '厉行节俭！本年高效省下 20% 公款，堪称理财典范！',
      reaction: '台下鼓掌：哇，会过日子！',
    },
    negative: {
      speaker: '财政审计',
      costume: '「预算注水 / 投入不足」',
      headline: '竟剩 20% 花不掉！要么年初虚报注水，要么克扣孩子经费！',
      reaction: '台下嘘声：退钱！下年砍预算！',
    },
  },
  {
    id: 'spending',
    rawNumber: '+15%',
    factLabel: '本学年学堂生均支出较去年增加 15%',
    positive: {
      speaker: '家长与老师',
      costume: '「温和回升 · 投资未来」',
      headline: '生均投入稳步提升 15%，让好老师留下来、孩子吃上热饭！',
      reaction: '台下鼓掌：这钱花得值！',
    },
    negative: {
      speaker: '纳税人代表',
      costume: '「失控飙升 · 摊子臃肿」',
      headline: '警报！学堂开销失控飙升 15%，纳税人荷包正在失血！',
      reaction: '台下嘘声：太浪费了！',
    },
  },
];

export interface HammerExpert {
  id: string;
  title: string;
  kind: MainSpecies;
  metricName: string;
  preciseNum: string;
  spotlightNote: string;
  hammerPitch: string;
}

export const HAMMER_EXPERTS: HammerExpert[] = [
  {
    id: 'workbook',
    title: '题库出版商',
    kind: 'optimizer',
    metricName: '高频题失分率',
    preciseNum: '42.37%',
    spotlightNote: '聚光灯只照向试卷错题格，小数点精确到百分位显得无比权威！',
    hammerPitch: '结论很科学：快给全校订购我的《提分必刷题》！',
  },
  {
    id: 'builder',
    title: '校舍工程队',
    kind: 'workhorse',
    metricName: '课桌与采光缺口',
    preciseNum: '58.14%',
    spotlightNote: '聚光灯打向教室灯泡与旧课桌，算出铁证如山的硬件达标差。',
    hammerPitch: '数据不会骗人：马上批预算找我们翻修教学楼！',
  },
  {
    id: 'counsel',
    title: '心理培训机构',
    kind: 'fragile',
    metricName: '课堂焦虑指数',
    preciseNum: '73.60 分',
    spotlightNote: '聚光灯对准孩子紧皱的眉头，把情绪换算成醒目的量表分值。',
    hammerPitch: '危机刻不容缓：请立刻采购我们的全套心理疏导课！',
  },
  {
    id: 'catering',
    title: '营养餐供应商',
    kind: 'gambler',
    metricName: '早餐蛋白缺口率',
    preciseNum: '35.80%',
    spotlightNote: '聚光灯照向清晨的空饭盒，精准换算出精力不足比例。',
    hammerPitch: '根源找到了：全校立刻加订我们的高能营养早餐！',
  },
];

/* ================= 第 5 节：暗黑反转《暗处的光》（计数创造共同体） ================= */

export interface CommunityNode {
  id: number;
  x: number; // 0..100 %
  y: number; // 0..100 %
  isHiddenFragile: boolean;
  kind: MainSpecies;
  whisperBefore: string;
  voiceAfter: string;
}

export const COMMUNITY_NODES: CommunityNode[] = [
  { id: 1, x: 14, y: 24, isHiddenFragile: true, kind: 'fragile', whisperBefore: '字老是跳行，一定是我太笨了…', voiceAfter: '原来我们都一样！' },
  { id: 2, x: 28, y: 66, isHiddenFragile: true, kind: 'fragile', whisperBefore: '坐后排听不清，不敢举手…', voiceAfter: '终于有人看见我了！' },
  { id: 3, x: 46, y: 22, isHiddenFragile: true, kind: 'fragile', whisperBefore: '被起外号，忍忍就过去了吧…', voiceAfter: '我不再是一个人！' },
  { id: 4, x: 64, y: 74, isHiddenFragile: true, kind: 'fragile', whisperBefore: '只有我考前会紧张到发抖吗？', voiceAfter: '原来有这么多人！' },
  { id: 5, x: 82, y: 30, isHiddenFragile: true, kind: 'fragile', whisperBefore: '怕拖全班后腿，干脆不说话…', voiceAfter: '一起申请阅读助教！' },
  { id: 6, x: 35, y: 42, isHiddenFragile: true, kind: 'fragile', whisperBefore: '大概全世界只有我学这么慢…', voiceAfter: '我们不再沉默！' },
  { id: 7, x: 58, y: 45, isHiddenFragile: true, kind: 'fragile', whisperBefore: '没人问过我们需不需要帮忙…', voiceAfter: '数字替我们说话了！' },
  { id: 8, x: 75, y: 58, isHiddenFragile: true, kind: 'fragile', whisperBefore: '我以为是我自己太玻璃心…', voiceAfter: '抱团才敢发声！' },
  { id: 9, x: 20, y: 80, isHiddenFragile: true, kind: 'fragile', whisperBefore: '如果统计表上没我，我就隐身吧…', voiceAfter: '我们也是学堂一员！' },
  // 其余 11 位背景同学
  { id: 10, x: 10, y: 50, isHiddenFragile: false, kind: 'workhorse', whisperBefore: '', voiceAfter: '' },
  { id: 11, x: 24, y: 18, isHiddenFragile: false, kind: 'optimizer', whisperBefore: '', voiceAfter: '' },
  { id: 12, x: 40, y: 78, isHiddenFragile: false, kind: 'sloth', whisperBefore: '', voiceAfter: '' },
  { id: 13, x: 52, y: 62, isHiddenFragile: false, kind: 'gambler', whisperBefore: '', voiceAfter: '' },
  { id: 14, x: 68, y: 20, isHiddenFragile: false, kind: 'workhorse', whisperBefore: '', voiceAfter: '' },
  { id: 15, x: 88, y: 50, isHiddenFragile: false, kind: 'optimizer', whisperBefore: '', voiceAfter: '' },
  { id: 16, x: 86, y: 78, isHiddenFragile: false, kind: 'sloth', whisperBefore: '', voiceAfter: '' },
  { id: 17, x: 32, y: 26, isHiddenFragile: false, kind: 'gambler', whisperBefore: '', voiceAfter: '' },
  { id: 18, x: 50, y: 84, isHiddenFragile: false, kind: 'workhorse', whisperBefore: '', voiceAfter: '' },
  { id: 19, x: 74, y: 38, isHiddenFragile: false, kind: 'sloth', whisperBefore: '', voiceAfter: '' },
  { id: 20, x: 16, y: 64, isHiddenFragile: false, kind: 'gambler', whisperBefore: '', voiceAfter: '' },
];

export const COMMUNITY_EDGES: [number, number][] = [
  [0, 5], [5, 2], [2, 6], [6, 4], [4, 7], [7, 3], [3, 6], [5, 1], [1, 8], [1, 3], [6, 5],
];

/* ================= 第 6 节：经费挂钩，消失的体育与美术课 ================= */

export interface TimetableSlot {
  id: string;
  day: string;
  subject: string;
  icon: string;
  kind: 'core' | 'joy'; // joy 课程会在高利害挂钩下被贴黑胶带改成刷题课
  color: string;
}

export const SCHOOL_TIMETABLE: TimetableSlot[] = [
  { id: 'm1', day: '周一', subject: '语文', icon: '📖', kind: 'core', color: '#E8EEF7' },
  { id: 't1', day: '周二', subject: '数学', icon: '📐', kind: 'core', color: '#E8EEF7' },
  { id: 'w1', day: '周三', subject: '语文', icon: '📖', kind: 'core', color: '#E8EEF7' },
  { id: 'h1', day: '周四', subject: '数学', icon: '📐', kind: 'core', color: '#E8EEF7' },
  { id: 'f1', day: '周五', subject: '语文', icon: '📖', kind: 'core', color: '#E8EEF7' },

  { id: 'm2', day: '周一', subject: '体育', icon: '⚽', kind: 'joy', color: '#E8F7E6' },
  { id: 't2', day: '周二', subject: '美术', icon: '🎨', kind: 'joy', color: '#FFF3DC' },
  { id: 'w2', day: '周三', subject: '数学', icon: '📐', kind: 'core', color: '#E8EEF7' },
  { id: 'h2', day: '周四', subject: '体育', icon: '⚽', kind: 'joy', color: '#E8F7E6' },
  { id: 'f2', day: '周五', subject: '音乐', icon: '🎵', kind: 'joy', color: '#FCE8F0' },

  { id: 'm3', day: '周一', subject: '自由阅读', icon: '🌿', kind: 'joy', color: '#E8F5F8' },
  { id: 't3', day: '周二', subject: '语文', icon: '📖', kind: 'core', color: '#E8EEF7' },
  { id: 'w3', day: '周三', subject: '美术', icon: '🎨', kind: 'joy', color: '#FFF3DC' },
  { id: 'h3', day: '周四', subject: '数学', icon: '📐', kind: 'core', color: '#E8EEF7' },
  { id: 'f3', day: '周五', subject: '社团实验', icon: '🔭', kind: 'joy', color: '#EFEAFD' },
];

/* ================= 第 8 节：三学期总督学实战（多结局政策两难） ================= */

export interface CampaignState {
  timetableTaped: number; // 0..7 (0 = 全部恢复, 7 = 全部被黑胶带改成刷题)
  fragileInClass: number; // 0..5
  paperPassRate: number; // 账面达标率 %
  realGrowth: number; // 真实成长与活力 %
  publicTrust: number; // 家长与社会信任 %
  allianceBroken: boolean;
  darkVisible: boolean; // 暗处小玻璃是否被看见
  tiptoeSeen: boolean;
}

export const INITIAL_HOLLOW_SCHOOL: CampaignState = {
  timetableTaped: 7,
  fragileInClass: 0,
  paperPassRate: 96,
  realGrowth: 32,
  publicTrust: 74,
  allianceBroken: false,
  darkVisible: false,
  tiptoeSeen: false,
};

export interface CampaignOption {
  id: string;
  label: string;
  shortDesc: string;
  outcomeHeadline: string;
  outcomeBody: string;
  bubbleSpeaker: MainSpecies;
  bubbleText: string;
  sound: 'coin_get' | 'thump' | 'squeak' | 'evil_laugh';
  apply: (prev: CampaignState) => CampaignState;
}

export interface CampaignSemester {
  semester: number;
  badge: string;
  title: string;
  dilemma: string;
  options: CampaignOption[];
}

export const CAMPAIGN_SEMESTERS: CampaignSemester[] = [
  {
    semester: 1,
    badge: '第 1 学期 · 重定评估方案',
    title: '镇长来要“一句话交代”',
    dilemma:
      '你接手了这座「账面 96% 模范、但体育美术全消失、小玻璃全被劝转」的空心学堂。镇长拍桌子问你：“下学期怎么评估？”',
    options: [
      {
        id: 's1-score-only',
        label: 'A. 继续只考核主科达标率',
        shortDesc: '简单干脆，镇长最省心',
        outcomeHeadline: '账面继续辉煌，但空心化彻底锁死',
        outcomeBody: '镇长满意点头，可课表上的体育与美术依旧贴满黑胶带，教室里只剩背模板的沙沙声。',
        bubbleSpeaker: 'optimizer',
        bubbleText: '稳了！我又多背了三套押题卷，第一名还是我的！',
        sound: 'evil_laugh',
        apply: (s) => ({
          ...s,
          timetableTaped: 7,
          fragileInClass: 0,
          paperPassRate: 97,
          realGrowth: 28,
          publicTrust: 70,
          darkVisible: false,
        }),
      },
      {
        id: 's1-no-numbers',
        label: 'B. 彻底废除一切考试与统计',
        shortDesc: '零分数、零表格，彻底解放',
        outcomeHeadline: '意外反噬：自由回来了，暗处的人却再次隐身！',
        outcomeBody:
          '体育和美术课回来了，可没有了任何记录与帮扶台账，压线王彻底放飞，而需要阅读助教的小玻璃也失去了被看见的渠道！',
        bubbleSpeaker: 'fragile',
        bubbleText: '不考试是轻松了…可还是没人知道我一直看不清黑板。',
        sound: 'squeak',
        apply: (s) => ({
          ...s,
          timetableTaped: 0,
          fragileInClass: 4,
          paperPassRate: 52,
          realGrowth: 64,
          publicTrust: 46,
          darkVisible: false,
        }),
      },
      {
        id: 's1-multi-checkup',
        label: 'C. 多维体检表（主科进步 + 体美活力 + 困扰登记），与经费脱钩',
        shortDesc: '把数字当体检表而非生死棒',
        outcomeHeadline: '黑胶带撕掉了！但报表不再“一枝独秀”',
        outcomeBody:
          '体育、美术与阅读课重新长回课表，5 位小玻璃被请回课桌！代价是全校账面达标率瞬间从 96% 跌回诚实的 71%。',
        bubbleSpeaker: 'workhorse',
        bubbleText: '终于又能踢球画画、还能安心学真本事了！',
        sound: 'coin_get',
        apply: (s) => ({
          ...s,
          timetableTaped: 0,
          fragileInClass: 5,
          paperPassRate: 71,
          realGrowth: 82,
          publicTrust: 62,
          darkVisible: true,
        }),
      },
    ],
  },
  {
    semester: 2,
    badge: '第 2 学期 · 舆论大风暴',
    title: '头版炸锅：“怎么数据变难看了？！”',
    dilemma:
      '镇日报头版赫然写着：《惊！改革一学期，学堂“未达标率”与“困扰求助数”竟然飙升！》——家长群和镇议会瞬间炸锅，你怎么办？',
    options: [
      {
        id: 's2-hide-denom',
        label: 'A. 赶紧把慢热生移出分母、关掉困扰登记',
        shortDesc: '一秒压平舆论危机',
        outcomeHeadline: '报纸一秒夸你力挽狂澜，暗处的灯却啪一声灭了',
        outcomeBody:
          '剔除分母后达标率立刻反弹回 93%，舆论掌声雷动；可小玻璃们默不作声退回门口旁听角，再也不敢举手求助。',
        bubbleSpeaker: 'sloth',
        bubbleText: '哈哈，我就说嘛，报表好看比啥都管用！',
        sound: 'thump',
        apply: (s) => ({
          ...s,
          fragileInClass: Math.min(s.fragileInClass, 1),
          paperPassRate: 93,
          realGrowth: Math.max(30, s.realGrowth - 22),
          publicTrust: 78,
          darkVisible: false,
        }),
      },
      {
        id: 's2-transparent',
        label: 'B. 公开分母与口径对比，讲清“不是变差，是把藏起来的孩子请回了课桌”',
        shortDesc: '用透明口径对抗标题党',
        outcomeHeadline: '顶住质疑后，家长和老师看懂了真相！',
        outcomeBody:
          '你把“96% 是剔除了 5 位孩子并贴掉体育课算出来的”摊在阳光下。议论半个月后，越来越多家长站出来支持诚实的体检表！',
        bubbleSpeaker: 'fragile',
        bubbleText: '谢谢你没有为了报表好看，又把我们藏起来！',
        sound: 'coin_get',
        apply: (s) => ({
          ...s,
          fragileInClass: Math.max(s.fragileInClass, 4),
          realGrowth: Math.min(95, s.realGrowth + 10),
          publicTrust: Math.min(94, s.publicTrust + 24),
          darkVisible: true,
        }),
      },
    ],
  },
  {
    semester: 3,
    badge: '第 3 学期 · 谁来当评委？',
    title: '评教与评估的终极拷问',
    dilemma:
      '教务处抱怨多维观察太费事，提出两套评估机制：一套省钱省力，另一套需要组织跨校同行与家长抽样参与。你选哪套？',
    options: [
      {
        id: 's3-paid-rater',
        label: 'A. 校方自评 + 校方付费聘请外部评级机构，评教直挂奖金',
        shortDesc: '流程极快，年年拿 A+',
        outcomeHeadline: '“高分换五星”同盟卷土重来！',
        outcomeBody:
          '付费评级公司和放水老师迅速结成利益同盟，报表全绿满分，可真正认真教书的橙帽严师心灰意冷交出了辞呈。',
        bubbleSpeaker: 'optimizer',
        bubbleText: '花钱买 A+，再互刷五星好评，双赢啊！',
        sound: 'evil_laugh',
        apply: (s) => ({
          ...s,
          paperPassRate: 98,
          realGrowth: Math.max(25, s.realGrowth - 28),
          publicTrust: Math.max(40, s.publicTrust - 16),
          allianceBroken: false,
          tiptoeSeen: false,
        }),
      },
      {
        id: 's3-independent',
        label: 'B. 评教与奖金解绑 + 跨校同行与家长轻度随机抽样听课',
        shortDesc: '独立核验，减轻填表负担',
        outcomeHeadline: '学堂重回生机——但门缝里露出了一个小秘密！',
        outcomeBody:
          '五星同盟瓦解，严师站稳脚跟，体育美术与小玻璃全都在教室里。只是当你推门听课的那一秒，还是有 2 个小人条件反射地偷偷挺直腰板、藏起漫画书——因为被测的永远是活人！',
        bubbleSpeaker: 'gambler',
        bubbleText: '咳咳，督学来了快坐直！（就算不挂钩，被看着还是会踮脚嘛～）',
        sound: 'coin_get',
        apply: (s) => ({
          ...s,
          realGrowth: Math.min(94, s.realGrowth + 12),
          publicTrust: Math.min(96, s.publicTrust + 10),
          allianceBroken: true,
          tiptoeSeen: true,
        }),
      },
    ],
  },
];
