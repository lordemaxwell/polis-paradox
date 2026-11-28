import type { MainSpecies } from './gameData';
import type { PeepMood } from '../components/Peep';

/* ================= 原班 5 位彩帽小人在清溪镇的身份 ================= */

export interface EffRoleMeta {
  kind: MainSpecies;
  name: string;
  title: string;
  color: string;
  stance: string;
}

export const EFF_ROLES: Record<MainSpecies, EffRoleMeta> = {
  workhorse: {
    kind: 'workhorse',
    name: '阿实',
    title: '山脚小校老师',
    color: '#D9820B',
    stance: '薪水在财政表上是分母（投入），在小镇里却是家庭收入与本地消费（产出）。',
  },
  fragile: {
    kind: 'fragile',
    name: '小玻',
    title: '山脚慢热学生',
    color: '#4089DD',
    stance: '依赖步行可达的小校与额外辅导；并校和市场掐尖中，最先被当成“高投入包袱”。',
  },
  sloth: {
    kind: 'sloth',
    name: '小绿',
    title: '隔壁校竞争对手',
    color: '#549E32',
    stance: '擅长压低表面分母：换壳叫「火箭班」、拒交公共质检经费搭便车。',
  },
  optimizer: {
    kind: 'optimizer',
    name: '阿算',
    title: '效率顾问 / 招生主任',
    color: '#6C5CE7',
    stance: '只盯着最漂亮的账面 Output ÷ Input，总能递出短期最省钱的方案。',
  },
  gambler: {
    kind: 'gambler',
    name: '小红',
    title: '双职工家长',
    color: '#E04658',
    stance: '既想省税和学费、又怕孩子落后容易焦虑，同时承受接送与托管消失的代价。',
  },
};

/* ================= 阶段一：撤点并校的 Output ÷ Input 翻面账本 ================= */

export interface TownSchoolNode {
  id: 'center' | 'hill' | 'river' | 'street';
  name: string;
  students: number;
  x: number; // SVG 0..380
  y: number; // SVG 0..240
  isCenter?: boolean;
  walkMinsAfter: number;
}

export const TOWN_SCHOOLS: TownSchoolNode[] = [
  { id: 'center', name: '清溪中心校', students: 240, x: 204, y: 112, isCenter: true, walkMinsAfter: 8 },
  { id: 'hill', name: '山脚小校', students: 36, x: 64, y: 58, walkMinsAfter: 62 },
  { id: 'river', name: '河边小校', students: 42, x: 76, y: 186, walkMinsAfter: 48 },
  { id: 'street', name: '老街小校', students: 52, x: 326, y: 176, walkMinsAfter: 35 },
];

export type LedgerKnockId = 'teacher' | 'student' | 'parent';

export interface LedgerKnockCard {
  id: LedgerKnockId;
  kind: MainSpecies;
  speaker: string;
  conceptTag: string;
  frontLabel: string;
  frontSide: 'input' | 'output';
  backLabel: string;
  backSide: 'input' | 'output';
  quote: string;
  ledgerShiftNote: string;
}

export const LEDGER_KNOCKS: LedgerKnockCard[] = [
  {
    id: 'teacher',
    kind: 'workhorse',
    speaker: '被裁撤的小校老师阿实',
    conceptTag: '投入同时是产出',
    frontLabel: '分母（投入）：3 名教师薪资 -25 万',
    frontSide: 'input',
    backLabel: '分子（产出）：本地家庭收入与消费 +25 万',
    backSide: 'output',
    quote: '在财政表上，我的工资是“该省掉的支出”；可对我家和街口菜摊来说，这笔钱正是小镇的收入。',
    ledgerShiftNote: '同一笔工资在财政表里是分母，翻到社区账本就变成了分子。',
  },
  {
    id: 'student',
    kind: 'fragile',
    speaker: '山脚学生小玻',
    conceptTag: '冗余 vs 易用',
    frontLabel: '分母（投入）：消除 3 所“重复”小校',
    frontSide: 'input',
    backLabel: '隐形分母：山脚孩子每天多走 1 小时、雨天缺课',
    backSide: 'input',
    quote: '财政表上少了三间重复的图书角；可对我来说，每天天没亮多走一小时，下雨天干脆来不了了。',
    ledgerShiftNote: '财政省掉的“冗余建设”，悄悄转嫁成了家庭的通勤与掉队代价。',
  },
  {
    id: 'parent',
    kind: 'gambler',
    speaker: '双职工家长小红',
    conceptTag: '涟漪产出 · 时间转移 · 机会成本',
    frontLabel: '分子（产出）：中心校大班利用率 100%',
    frontSide: 'output',
    backLabel: '漏算项：托管消失、提问排队半小时、心理室机会成本',
    backSide: 'output',
    quote: '村小原来放学顺手帮看一小时娃，我才赶得上下班；现在老师满课不闲着，孩子问一道题却要排队半小时。',
    ledgerShiftNote: '一个人的省时可能是另一个人的等待；没写进分子的社区托底，一裁才发现有多贵。',
  },
];

/* ================= 阶段二 A：择校券自愿匹配（30 秒感受市场魔力） ================= */

export interface VoucherChild {
  id: 'craft' | 'quiet' | 'story';
  kind: MainSpecies;
  name: string;
  wish: string;
  bestSchoolId: 'workshop' | 'reading' | 'art';
  assignedSchoolId: 'workshop' | 'reading' | 'art';
  happyQuote: string;
}

export interface VoucherSchool {
  id: 'workshop' | 'reading' | 'art';
  name: string;
  specialty: string;
  accent: string;
}

export const VOUCHER_SCHOOLS: VoucherSchool[] = [
  { id: 'workshop', name: '木工科学小校', specialty: '动手实验 · 模型制作', accent: '#D9820B' },
  { id: 'reading', name: '安静小班书院', specialty: '慢节奏阅读 · 一对一答疑', accent: '#4089DD' },
  { id: 'art', name: '绘本美术小校', specialty: '故事创作 · 户外写生', accent: '#1F8A70' },
];

export const VOUCHER_CHILDREN: VoucherChild[] = [
  {
    id: 'craft',
    kind: 'workhorse',
    name: '爱拆钟表的小橙',
    wish: '想天天在工坊里做实验、拼模型',
    bestSchoolId: 'workshop',
    assignedSchoolId: 'art',
    happyQuote: '终于不用硬画水彩了，这实验台我能待一整天！',
  },
  {
    id: 'quiet',
    kind: 'fragile',
    name: '怕吵闹的小玻',
    wish: '想在安静小班里慢慢读书、敢举手提问',
    bestSchoolId: 'reading',
    assignedSchoolId: 'workshop',
    happyQuote: '老师讲得很慢、教室很安静，我今天第一次主动举手了。',
  },
  {
    id: 'story',
    kind: 'gambler',
    name: '爱写故事的小红',
    wish: '想画绘本、把小镇见闻写进小报',
    bestSchoolId: 'art',
    assignedSchoolId: 'reading',
    happyQuote: '和喜欢画画的同学坐一起，作业都不像负担了！',
  },
];

/* ================= 阶段二 B：当一回清溪镇民办校长（4 轮真实博弈） ================= */

export interface PrincipalChoiceOutcome {
  label: string;
  hint: string;
  paperDelta: number;
  trustDelta: number;
  formulaTag: string;
  mood: PeepMood;
  quote: string;
  sound: 'coin_get' | 'thump' | 'squeak' | 'stamp' | 'resolve';
}

export interface PrincipalRound {
  id: 'cream' | 'rocket' | 'anxiety' | 'commons';
  tag: string;
  speakerKind: MainSpecies;
  speakerName: string;
  disguised?: boolean;
  prompt: string;
  contextNote: string;
  principled: PrincipalChoiceOutcome;
  ruthless: PrincipalChoiceOutcome;
}

export const PRINCIPAL_ROUNDS: PrincipalRound[] = [
  {
    id: 'cream',
    tag: '竞争暗面 · 挑低投入生源',
    speakerKind: 'fragile',
    speakerName: '门外等待的小玻与招生主任',
    prompt:
      '最后一个学位。门外一个是自带高分、几乎不花额外辅导成本的尖子生；另一个是山脚的小玻，收他要多配辅导老师、还会拉低全校均分。隔壁学校已经全招尖子生了。',
    contextNote: '自由竞争里，最省投入的做法往往不是“把差生教好”，而是只招本来就会考高分的学生。',
    principled: {
      label: '收下小玻，多配辅导老师',
      hint: '投入变大，短期均分承压',
      paperDelta: -8,
      trustDelta: 10,
      formulaTag: '分母（辅导投入）↑ · 账面均分 ↓',
      mood: 'happy',
      quote: '谢谢校长肯收我……可隔壁全挑走了尖子生，咱家账面效率立刻掉队了。',
      sound: 'squeak',
    },
    ruthless: {
      label: '掐尖只收高分生，婉拒小玻',
      hint: '分母最小，升学产出最亮眼',
      paperDelta: 16,
      trustDelta: -18,
      formulaTag: '分母（投入）↓ · 账面产出 ↑',
      mood: 'sad',
      quote: '原来“自由择校”，到最后还是好学校挑学生、把我们挡在门外……',
      sound: 'stamp',
    },
  },
  {
    id: 'rocket',
    tag: '信息不对称 · 换壳「火箭班」',
    speakerKind: 'optimizer',
    speakerName: '招生主任阿算',
    prompt:
      '教委刚发文禁止宣传“重点班”和“保过率”。隔壁学校连夜换了个名头——改叫「火箭班」，把高额课后费和退费免责缩进合同背面小字，门口立刻排起长队。',
    contextNote: '就像原著里被禁止写“柔和低害”的香烟立刻换上金/银包装——信息遮蔽是市场竞争的常见策略。',
    principled: {
      label: '如实写清教学情况与全部费用',
      hint: '信息透明，但短期报名冷清',
      paperDelta: -6,
      trustDelta: 8,
      formulaTag: '账面招生转化 ↓ · 透明信任 ↑',
      mood: 'neutral',
      quote: '简章老实得像白开水……好几位家长看了一眼就转身去隔壁「火箭班」交定金了。',
      sound: 'squeak',
    },
    ruthless: {
      label: '改叫「火箭班」，把限制藏进小字',
      hint: '合规擦边，名额立刻报满',
      paperDelta: 15,
      trustDelta: -18,
      formulaTag: '账面生源收入 ↑ · 信息透明 ↓',
      mood: 'smug',
      quote: '全篇没出现“重点班”三个字！家长冲着「火箭班」就签字了，谁会细看背面小字？',
      sound: 'stamp',
    },
  },
  {
    id: 'anxiety',
    tag: '理性破灭 · 焦虑替代真产出',
    speakerKind: 'gambler',
    speakerName: '焦虑的家长小红',
    prompt:
      '家长很难看清“慢工出细活”的课程三年后能带来什么真成长，但极度害怕孩子掉队。手里还剩最后一笔预算，你投向哪里？',
    contextNote: '卖方往往既卖服务，又卖“你需要什么服务”的建议——消费者的偏好并非完全独立。',
    principled: {
      label: '投入打磨慢热的阅读与实验课',
      hint: '真育人，但期中考试看不出立竿见影',
      paperDelta: -6,
      trustDelta: 10,
      formulaTag: '长期真产出 ↑ · 短期账面 ↓',
      mood: 'neutral',
      quote: '课程听起来很踏实，可月底模考能立刻涨 20 分吗？我还是有点不踏实……',
      sound: 'squeak',
    },
    ruthless: {
      label: '投入「免费焦虑测评 + 排名广告」',
      hint: '精准戳中恐慌，报名转化暴涨',
      paperDelta: 15,
      trustDelta: -16,
      formulaTag: '短期招生 ↑ · 家长焦虑 ↑',
      mood: 'angry',
      quote: '测评单说孩子已经落后全镇 40% 了！不管多贵，今天必须把课报上！',
      sound: 'thump',
    },
  },
  {
    id: 'commons',
    tag: '搭便车 · 省掉公共信任投入',
    speakerKind: 'sloth',
    speakerName: '隔壁民办校小绿',
    disguised: true,
    prompt:
      '镇上希望各民办校分摊公共经费，共同维护办学资质核查、学籍认证、特教兜底与师资培养。隔壁学校已明确拒交——你交了，成本立刻比别人高，学费就拼不过它。',
    contextNote: '公共品人人受益却难逐个收费；若没人强制分摊，个体“最有效率”的选择就是搭便车。',
    principled: {
      label: '主动分摊公共经费，守住镇里底线',
      hint: '成本高出对手一截，价格战吃亏',
      paperDelta: -10,
      trustDelta: 12,
      formulaTag: '本校分母 ↑ · 全镇公共底座 ↑',
      mood: 'smug',
      quote: '多谢你掏钱维护秩序和师资！我一分不掏、学费比你低三成，生源全来我这儿啦～',
      sound: 'thump',
    },
    ruthless: {
      label: '跟着拒交，把本校成本压到最低',
      hint: '账面最省，但全镇质检与兜底停摆',
      paperDelta: 14,
      trustDelta: -22,
      formulaTag: '本校分母 ↓ · 全镇信任崩塌 ↓',
      mood: 'smug',
      quote: '聪明！谁掏公共钱谁吃亏——不过听说最近家长都不太敢信民办校的学籍和承诺了。',
      sound: 'thump',
    },
  },
];

/* ================= 阶段三：双身份账单 + 10 年漏水桶 + 原著实证 ================= */

export interface BucketLevelConfig {
  rate: 0 | 20 | 35;
  label: string;
  shortDesc: string;
  leakRatio: number; // 第 1 年行政/校车损耗 %
  outputsByYear: Record<1 | 5 | 10, number>; // 全镇累计真实产出指数（基准 = 100）
  fragileGradRate: Record<1 | 5 | 10, number>; // 山脚/弱势生稳步升学与就业率 %
  yearNotes: Record<1 | 5 | 10, string>;
}

export const BUCKET_LEVELS: BucketLevelConfig[] = [
  {
    rate: 0,
    label: '0% · 各片区自理',
    shortDesc: '不收均衡税，零“漏水”',
    leakRatio: 0,
    outputsByYear: { 1: 100, 5: 104, 10: 108 },
    fragileGradRate: { 1: 38, 5: 34, 10: 30 },
    yearNotes: {
      1: '第 1 年账面最漂亮：没有审核与调配损耗，投入产出比看着最高。',
      5: '第 5 年隐患浮现：山脚薄弱校师资流失，一批孩子初中没读完便离开课堂。',
      10: '第 10 年：早早掉队的年轻人缺乏技能与收入，小镇整体消费与创造力长期停滞。',
    },
  },
  {
    rate: 20,
    label: '20% · 适度均衡补贴',
    shortDesc: '校车 + 师资轮岗 + 助学',
    leakRatio: 16,
    outputsByYear: { 1: 95, 5: 118, 10: 148 },
    fragileGradRate: { 1: 68, 5: 76, 10: 82 },
    yearNotes: {
      1: '第 1 年确实看到“漏水”：校车调度、助学核查占去 16% 成本，短期账面略低于 0%。',
      5: '第 5 年开始翻盘：被托住的山脚孩子稳稳跟上进度，行政与校车岗本身也在本地发着工资。',
      10: '第 10 年远超预期：当年受助的蓝帽小玻毕业成了技术员与医生，回灌出远超补贴的总产出！',
    },
  },
  {
    rate: 35,
    label: '35% · 充分托底投入',
    shortDesc: '全员营养餐 + 小班辅导 + 助学',
    leakRatio: 22,
    outputsByYear: { 1: 91, 5: 126, 10: 172 },
    fragileGradRate: { 1: 84, 5: 90, 10: 94 },
    yearNotes: {
      1: '第 1 年短期质疑声最大：统筹与核查耗时耗钱，顾问指着水桶说“漏掉了 22%”。',
      5: '第 5 年：没有一个孩子因家贫或路远掉队，安全感让家长和年轻人更敢尝试新职业。',
      10: '第 10 年：全镇人才池几乎翻倍，当年看似“漏掉”的投入，化成了最厚实的长期产出。',
    },
  },
];

export interface EmpiricalEvidenceItem {
  id: string;
  title: string;
  headlineMetric: string;
  summary: string;
  sourceNote: string;
}

export const EMPIRICAL_EVIDENCE: EmpiricalEvidenceItem[] = [
  {
    id: 'oecd',
    title: 'OECD 国家长期对比（1970–1990）',
    headlineMetric: '高税率高福利国家，生产率增速反而追平或超过美国',
    summary:
      '法国、德国、挪威、比利时、意大利、爱尔兰和芬兰在 1970–1990 年间税负都高于美国，同时保有更平等的收入与公共教育福利——但它们的生产率增速全部高于美国。',
    sourceNote: 'Deborah Stone《政策悖论》Efficiency 章 · The Equality-Efficiency Trade-Off',
  },
  {
    id: 'us-golden',
    title: '美国生产率黄金期（1951–1963）',
    headlineMetric: '生产率年均增长 3.1%，最高边际税率高达 91%',
    summary:
      '美国历史上生产率增长最快的时期（1951–1963 年，年均 3.1%），恰恰出现在高收入累进税率达到峰值的年代（例如 1957 年对 40 万美元以上收入的边际税率为 91%）。',
    sourceNote: 'Deborah Stone《政策悖论》Efficiency 章实证数据',
  },
  {
    id: 'kenya',
    title: '肯尼亚减贫速度测算（增长 × 分配）',
    headlineMetric: '同样 1% 低增速，贫困减半从 2050 年提前到 2015 年',
    summary:
      '在肯尼亚，最贫困 20% 人口原本只分得 6% 的收入；按此格局和 1% 增速，贫困率减半要等到 2050 年。如果把流向底层 20% 的增长份额翻倍，即使仍是 1% 增速，2015 年就能减半——提前整整 35 年。',
    sourceNote: 'Deborah Stone《政策悖论》Efficiency 章实证数据',
  },
];

/* ================= 阶段四：重回清溪镇预算桌（3 项拍板 + 双视角账本） ================= */

export interface BudgetDeskPlan {
  schools: 'merge' | 'bus' | 'keep';
  market: 'free' | 'rules';
  equity: 'none' | 'balanced';
}

export interface BudgetDeskEvaluation {
  shortTermScore: number; // 今年账面效率指数 0..100
  tenYearScore: number; // 十年社区产出指数 0..100
  shortTermNote: string;
  tenYearNote: string;
  reactions: {
    kind: MainSpecies;
    mood: PeepMood;
    line: string;
  }[];
}

export function evaluateBudgetDesk(plan: BudgetDeskPlan): BudgetDeskEvaluation {
  let shortTerm = 55;
  let tenYear = 52;

  if (plan.schools === 'merge') {
    shortTerm += 24;
    tenYear -= 14;
  } else if (plan.schools === 'bus') {
    shortTerm += 4;
    tenYear += 12;
  } else {
    shortTerm -= 12;
    tenYear += 14;
  }

  if (plan.market === 'free') {
    shortTerm += 14;
    tenYear -= 16;
  } else {
    shortTerm -= 6;
    tenYear += 18;
  }

  if (plan.equity === 'none') {
    shortTerm += 10;
    tenYear -= 12;
  } else {
    shortTerm -= 8;
    tenYear += 20;
  }

  const shortTermScore = Math.max(20, Math.min(98, shortTerm));
  const tenYearScore = Math.max(20, Math.min(98, tenYear));

  const shortTermNote =
    shortTermScore >= 75
      ? '今年财政表很省钱，分母压到了最低'
      : shortTermScore >= 48
        ? '今年预算紧平衡，有明显统筹与规则投入'
        : '今年财政支出偏高，短期审核与小校开支大';

  const tenYearNote =
    tenYearScore >= 78
      ? '山脚孩子稳步成才、规则护住信任，十年总产出最厚实'
      : tenYearScore >= 52
        ? '守住了部分底线，但仍有群体在默默承担隐形代价'
        : '短期省下的钱，正变成十年后的人才流失与信任赤字';

  const reactions: BudgetDeskEvaluation['reactions'] = [
    {
      kind: 'workhorse',
      mood: plan.schools === 'keep' ? 'happy' : plan.schools === 'bus' ? 'neutral' : 'sad',
      line:
        plan.schools === 'keep'
          ? '山脚小校留住了，我的工作和街坊的日常都没散。'
          : plan.schools === 'bus'
            ? '小校虽并了，但转去中心校做托管与辅导，算稳住了饭碗。'
            : '合并省了财政工资，可镇里少了几个稳定家庭的收入。',
    },
    {
      kind: 'fragile',
      mood:
        plan.equity === 'balanced' && plan.market === 'rules' && plan.schools !== 'merge'
          ? 'happy'
          : plan.schools === 'merge' && plan.equity === 'none'
            ? 'sad'
            : 'neutral',
      line:
        plan.schools === 'merge' && plan.equity === 'none'
          ? '天不亮走远路，又被民办校挡在门外，我可能真要掉队了…'
          : plan.market === 'free'
            ? '虽然有路可去，但民办校专挑尖子生，还是轮不到我。'
            : plan.equity === 'balanced'
              ? '上学方便、也有辅导托底，十年后我也能回报小镇！'
              : '规则公平了不少，就是家里的学杂和通勤负担还是有点重。',
    },
    {
      kind: 'optimizer',
      mood: shortTermScore >= 72 ? 'happy' : shortTermScore >= 48 ? 'neutral' : 'angry',
      line:
        shortTermScore >= 72
          ? '漂亮！今年生均成本压到全县最低，报表汇报一定过关。'
          : shortTermScore >= 48
            ? '今年多花了一截在监管和校车上，希望十年后真能值回票价。'
            : '光今年分母就涨了这么多，财政会上肯定有人拍桌子！',
    },
    {
      kind: 'sloth',
      mood: plan.market === 'free' ? 'smug' : 'sad',
      line:
        plan.market === 'free'
          ? '没人管「火箭班」小字、也不用交公共核查费，太好赚啦！'
          : '不准掐尖、还要公开透明并分摊质检费，钻不了空子了…',
    },
    {
      kind: 'gambler',
      mood: plan.schools !== 'merge' && plan.market === 'rules' ? 'happy' : plan.market === 'free' ? 'angry' : 'neutral',
      line:
        plan.schools === 'merge'
          ? '财政是省了，可每天请假接送娃的时间，全落到我们家长头上了。'
          : plan.market === 'free'
            ? '天天看「火箭班」广告焦虑得睡不着，生怕不报就落后。'
            : '接送放心、简章透明，哪怕多缴一点公共教育税我也认！',
    },
  ];

  return {
    shortTermScore,
    tenYearScore,
    shortTermNote,
    tenYearNote,
    reactions,
  };
}
