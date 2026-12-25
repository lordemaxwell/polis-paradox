import type {
  AchievementDef,
  CheckpointDef,
  Companion,
  EndingDef,
  EndingId,
  EraDef,
  LifeProfile,
  ProjectDef,
  RoleDef,
  RoleId,
  Stats,
  TraitCategory,
  TraitDef,
  TraitId,
  UniversityDef,
  UniversityId,
  UpgradeDef,
} from './ivoryTypes';

export const ROLES: RoleDef[] = [
  {
    id: 'young-faculty',
    name: '非升即走青年教师',
    shortName: '青椒',
    cast: 'dog',
    startAge: 28,
    totalYears: 37,
    tagline: '28 岁入职 · 37 年高校长跑',
    desc: '手握非升即走合同起步，带学生、申基金、闯考核，从讲师一路走到荣休教授。',
    companionLabel: '在读学生',
    graduateLabel: '优秀毕业生与成果',
    ranks: ['讲师', '副教授', '长聘教授', '讲席教授 / 院长', '荣休资深教授'],
    baseStats: { kpi: 14, scholar: 20, warmth: 24, funds: 22, health: 84, hiddenCost: 4 },
  },
  {
    id: 'phd-student',
    name: '硕博连读研究生',
    shortName: '博士生',
    cast: 'green',
    startAge: 22,
    totalYears: 40,
    tagline: '22 岁入学 · 40 年学术一生',
    desc: '从研一工位出发，熬过盲审毕业、留校青椒与中年改革，亲历四十载风云。',
    companionLabel: '同门与后来学生',
    graduateLabel: '代表作与桃李',
    ranks: ['在读博士', '青年讲师', '副教授', '教授 · 博导', '资深学者'],
    baseStats: { kpi: 10, scholar: 22, warmth: 28, funds: 16, health: 88, hiddenCost: 2 },
  },
  {
    id: 'gpa-undergrad',
    name: '保研竞速本科生',
    shortName: '本科生',
    cast: 'egg',
    startAge: 18,
    totalYears: 42,
    tagline: '18 岁大一 · 42 年超长副本',
    desc: '从小数点后三位的绩点竞赛起步，走过读研、留校、效率改革与中年转向。',
    companionLabel: '同窗与课题伙伴',
    graduateLabel: '挚友与高光成果',
    ranks: ['绩点竞速本科生', '硕士 / 博士', '青年讲师', '骨干教授 / 专家', '一代前辈'],
    baseStats: { kpi: 12, scholar: 16, warmth: 28, funds: 18, health: 92, hiddenCost: 2 },
  },
  {
    id: 'postdoc',
    name: '跨学科流动站博士后',
    shortName: '博士后',
    cast: 'egg',
    startAge: 30,
    totalYears: 35,
    tagline: '30 岁进站 · 35 年跨界突围',
    desc: '夹在两个学院之间两头考核、两头不算工分，却握有最野的跨界视角。',
    companionLabel: '跨院合作者与学生',
    graduateLabel: '跨界成果与桃李',
    ranks: ['在站博士后', '特聘副研究员', '交叉学科教授', '研究院院长', '荣休教授'],
    baseStats: { kpi: 16, scholar: 24, warmth: 22, funds: 20, health: 80, hiddenCost: 6 },
  },
  {
    id: 'kpi-director',
    name: '学院绩效考核官',
    shortName: '考核官',
    cast: 'red',
    startAge: 34,
    totalYears: 31,
    tagline: '34 岁掌尺 · 31 年制度沉浮',
    desc: '手握全院预算与考核公式：你设计“高效制度”考核全院，也终将被历史重算。',
    companionLabel: '重点督导团队',
    graduateLabel: '制度改革里程碑',
    ranks: ['绩效办副主任', '行政副院长', '学科建设处长', '分管效能副校长', '荣休校务委员'],
    baseStats: { kpi: 24, scholar: 14, warmth: 20, funds: 32, health: 82, hiddenCost: 12 },
  },
  {
    id: 'research-assistant',
    name: '实验室科研助理',
    shortName: '科研助理',
    cast: 'yellow',
    startAge: 25,
    totalYears: 35,
    tagline: '25 岁编外 · 35 年逆袭长卷',
    desc: '报销、修仪器、兜底杂活的幕后管家：继续当电池，还是攒足本事改写命运？',
    companionLabel: '朝夕相处的组员',
    graduateLabel: '托举过的项目与人',
    ranks: ['编外科研助理', '主管实验师', '平台高级工程师', '科研运营总监', '行业前辈'],
    baseStats: { kpi: 12, scholar: 16, warmth: 32, funds: 16, health: 80, hiddenCost: 6 },
  },
  {
    id: 'niche-professor',
    name: '冷门基础学科副教授',
    shortName: '冷门学者',
    cast: 'duo',
    startAge: 36,
    totalYears: 32,
    tagline: '36 岁守火 · 32 年冷板凳',
    desc: '教研室里只有寥寥数名学生，年年面临“生均低效”撤并危机，却藏着文明火种。',
    companionLabel: '门下冷门弟子',
    graduateLabel: '薪火传人与专著',
    ranks: ['冷门副教授', '教研室守夜人', '绝学中心主任', '终身荣誉教授', '学界泰斗'],
    baseStats: { kpi: 12, scholar: 34, warmth: 32, funds: 18, health: 86, hiddenCost: 2 },
  },
  {
    id: 'journal-editor',
    name: '期刊编辑与审稿学者',
    shortName: '青年编辑',
    cast: 'dog',
    startAge: 29,
    totalYears: 35,
    tagline: '29 岁入刊 · 35 年学术守门',
    desc: '坐在学术发表闸门口：面对 AI 投稿海啸与影响因子竞赛，决定放水还是守门。',
    companionLabel: '青年作者与审稿人',
    graduateLabel: '发掘的经典好稿',
    ranks: ['责任编辑', '期刊副主编', '执行主编', '出版集团总编', '学界资深评委'],
    baseStats: { kpi: 18, scholar: 22, warmth: 24, funds: 24, health: 82, hiddenCost: 6 },
  },
];

export const UNIVERSITIES: UniversityDef[] = [
  {
    id: 'c9',
    name: '顶尖 C9 卷王大学',
    badge: '资源顶级 · 考核极严',
    desc: '经费与平台拉满，但非升即走淘汰率惊人，凌晨两点的实验楼永远亮如白昼。',
    pressure: 1.24,
    statMod: { funds: +10, health: -6 },
  },
  {
    id: 'double-first',
    name: '省属双一流冲刺校',
    badge: '改革最密 · 指标常变',
    desc: '全校押宝学科评估跃升，最热衷发明各类新效率榜单与工分折算公式。',
    pressure: 1.1,
    statMod: { funds: +4, hiddenCost: +4 },
  },
  {
    id: 'local-college',
    name: '双非应用型学院',
    badge: '经费拮据 · 课时繁重',
    desc: '启动资金很少，教学课时与行政表格铺天盖地，还得硬挤时间凑科研分。',
    pressure: 0.9,
    statMod: { funds: -6, warmth: +4 },
  },
  {
    id: 'intl-new',
    name: '新型研究型大学',
    badge: '高薪快节奏 · 市场化',
    desc: '全英文 KPI 与短聘合约，流程快如闪电，但掉队即刻体面清退。',
    pressure: 1.18,
    statMod: { funds: +8, warmth: -6 },
  },
  {
    id: 'remote-normal',
    name: '西部地方师范高校',
    badge: '人情味厚 · 易遇撤并',
    desc: '节奏温和、师生贴近，但生源萎缩和预算缩减让冷门方向如履薄冰。',
    pressure: 0.85,
    statMod: { funds: -4, health: +6, warmth: +8 },
  },
  {
    id: 'national-lab',
    name: '国家级重点大平台',
    badge: '设备豪华 · 层级森严',
    desc: '算力仪器全校最顶，但光环向上汇聚、隐形杂活向下精准传导。',
    pressure: 1.14,
    statMod: { funds: +8, hiddenCost: +6 },
  },
];

// 五轮历史时代浪潮：动态影响每年大环境规则！
export const ERA_WAVES: EraDef[] = [
  {
    id: 'era-quant',
    startYear: 0,
    shortName: '第一浪 · 量化元年',
    headline: '全校启动量化考核，显性论文与经费开始统领一切排名。',
    ruleHint: '起步阶段：基础折旧温和，尽快站稳首轮考核线',
    yearlyDelta: { funds: -1 },
  },
  {
    id: 'era-ai',
    startYear: 8,
    shortName: '第二浪 · AI 科研潮',
    headline: '生成式 AI 席卷学术圈，全行业预期产出通货膨胀！',
    ruleHint: '学术通胀：每年绩效自然折旧 -1，竞争陡然加剧',
    yearlyDelta: { kpi: -1, funds: -1 },
  },
  {
    id: 'era-merger',
    startYear: 16,
    shortName: '第三浪 · 高校撤并潮',
    headline: '生源低谷与财政收紧来袭，各院系被迫瘦身与抢经费。',
    ruleHint: '经费收紧：每年额外经费消耗 -2，保住基本盘最关键',
    yearlyDelta: { kpi: -1, funds: -2 },
  },
  {
    id: 'era-agent',
    startYear: 24,
    shortName: '第四浪 · 自动代理时代',
    headline: '机器代理包办常规发文，唯独真诚的深度与人心变得稀缺。',
    ruleHint: '水文贬值：绩效折旧 -2，但高造诣与人心口碑开始增值',
    yearlyDelta: { kpi: -2, funds: -1, health: -1 },
  },
  {
    id: 'era-slow',
    startYear: 32,
    shortName: '第五浪 · 慢学术回潮',
    headline: '走过三十年狂飙，学界开始重估慢研究与育人留白的价值！',
    ruleHint: '慢学术红利：每年造诣 +1、人心 +1，真积累迎来回响',
    yearlyDelta: { scholar: +1, warmth: +1, health: -1 },
  },
];

export function getEraForYear(year: number): EraDef {
  let cur = ERA_WAVES[0];
  for (const e of ERA_WAVES) {
    if (year >= e.startYear) cur = e;
  }
  return cur;
}

export const TRAIT_CATEGORIES: { id: TraitCategory; title: string }[] = [
  { id: 'ability', title: '专业能力' },
  { id: 'style', title: '育人与效率风格' },
  { id: 'survival', title: '职场生存' },
];

// 全部 15 个特质均真实接入每年机制、项目结项加成与同伴压力！
export const TRAITS: TraitDef[] = [
  {
    id: 'academic-star',
    category: 'ability',
    name: '学术大牛',
    desc: '发表论文如喝水（每年绩效+1，课题结项绩效额外+3），但太专注产出易忽略人际。',
    statMod: { kpi: +6, scholar: +4, warmth: -4 },
    yearlyDelta: { kpi: +1 },
    projectBonus: { kpi: +3, scholar: +2 },
  },
  {
    id: 'interdisciplinary',
    category: 'ability',
    name: '跨学科人才',
    desc: '擅长结合不同领域（慢课题结项造诣额外+6），容易撞见意料之外的资源与灵感。',
    statMod: { scholar: +5, warmth: +4 },
    yearlyDelta: { scholar: +1 },
    projectBonus: { scholar: +5, warmth: +2 },
  },
  {
    id: 'pragmatist',
    category: 'ability',
    name: '实干家',
    desc: '脚踏实地抗造均衡（初始全面扎实，每年稳健回血），很少在阴沟里翻船。',
    statMod: { kpi: +3, scholar: +3, funds: +4, health: +4 },
    yearlyDelta: { health: +1 },
    projectBonus: { kpi: +2, funds: +2 },
  },
  {
    id: 'pure-theorist',
    category: 'ability',
    name: '理论派',
    desc: '深耕收益极高（每年造诣+2、几乎不烧钱），但在唯速度的短期考核下起步偏慢。',
    statMod: { scholar: +10, kpi: -3, funds: +4 },
    yearlyDelta: { scholar: +2, funds: +1 },
  },
  {
    id: 'overseas-talent',
    category: 'ability',
    name: '海外优青',
    desc: '海归背景，初始经费与平台资源丰富（每年经费+1），但面对本土潜规则略水土不服。',
    statMod: { funds: +12, kpi: +4, warmth: -5 },
    yearlyDelta: { funds: +1 },
  },
  {
    id: 'gentle-mentor',
    category: 'style',
    name: '温柔耐心',
    desc: '把身边人当活人看（每年人心+2、每两年同伴压力-1），口碑极佳，但常被嫌不够狠。',
    statMod: { warmth: +10, hiddenCost: -4 },
    yearlyDelta: { warmth: +2, hiddenCost: -1 },
    stressEvery2Years: -1,
  },
  {
    id: 'kpi-hardliner',
    category: 'style',
    name: '严格犀利',
    desc: '高压推进出成果极快（每年绩效+2），但每两年推高同伴压力并悄悄累积外部代价。',
    statMod: { kpi: +6, warmth: -6, hiddenCost: +6 },
    yearlyDelta: { kpi: +2, warmth: -1, hiddenCost: +2 },
    stressEvery2Years: +1,
  },
  {
    id: 'hands-off',
    category: 'style',
    name: '放养自由派',
    desc: '无为而治给足留白（每年健康+2、同伴减压），省心抗造，可能平淡也可能长出天才。',
    statMod: { health: +8, scholar: +4, kpi: -2 },
    yearlyDelta: { health: +2, scholar: +1 },
    stressEvery2Years: -1,
  },
  {
    id: 'ai-optimizer',
    category: 'style',
    name: '极速工具狂',
    desc: '精通一切 AI 自动化与捷径（每年绩效+2），但长期悄悄侵蚀造诣并累积隐患。',
    statMod: { kpi: +8, scholar: -4, hiddenCost: +8 },
    yearlyDelta: { kpi: +2, scholar: -1, hiddenCost: +2 },
  },
  {
    id: 'career-coach',
    category: 'style',
    name: '就业与务实派',
    desc: '对接真实世界（每年经费+1、人心+1，学生更易收获顶级去向），进退皆宽。',
    statMod: { funds: +6, warmth: +6 },
    yearlyDelta: { funds: +1, warmth: +1 },
  },
  {
    id: 'well-connected',
    category: 'survival',
    name: '资源人脉广',
    desc: '圈内师门与业界都有路子（每年经费+2，课题资助额外+4），容错率极高。',
    statMod: { funds: +10, warmth: +4 },
    yearlyDelta: { funds: +2 },
    projectBonus: { funds: +4 },
  },
  {
    id: 'zen-mindset',
    category: 'survival',
    name: '佛系随缘',
    desc: '心态稳如磐石（每年健康+2、隐性成本-1），极难过劳熔断，笑看风波。',
    statMod: { health: +10, hiddenCost: -4 },
    yearlyDelta: { health: +2, hiddenCost: -1 },
  },
  {
    id: 'social-butterfly',
    category: 'survival',
    name: '社交达人',
    desc: '茶水间到年会混迹各种圈子（每年人心+2），总能在闲聊中撞出意想不到的破局点。',
    statMod: { warmth: +8, funds: +4 },
    yearlyDelta: { warmth: +2 },
  },
  {
    id: 'dual-admin',
    category: 'survival',
    name: '行政骨干',
    desc: '双肩挑既懂学术又懂规则（每年绩效+1、经费+1），但行政琐事每年耗健康 -1。',
    statMod: { kpi: +5, funds: +6, health: -5 },
    yearlyDelta: { kpi: +1, funds: +1, health: -1 },
  },
  {
    id: 'lone-wolf',
    category: 'survival',
    name: '独行侠',
    desc: '不站队、绝不甩锅（每年造诣+2、隐性成本-1），全靠硬实力说话，略显孤立。',
    statMod: { scholar: +8, warmth: -6, hiddenCost: -4 },
    yearlyDelta: { scholar: +2, hiddenCost: -1 },
  },
];

const ROLE_TRAIT_COPY: Record<
  'student' | 'staff' | 'postdoc' | 'niche',
  Partial<Record<TraitId, { name: string; desc: string }>>
> = {
  student: {
    'academic-star': {
      name: '刷分与发文天才',
      desc: '考高分、出快文如喝水（每年绩效+1，课题结项绩效+3），但太专注指标易显疏离。',
    },
    'overseas-talent': {
      name: '国际交换 · 优渥视野',
      desc: '自带海外交流经历与充裕家底（每年资金+1），眼界开阔，但对本土潜规则略水土不服。',
    },
    'gentle-mentor': {
      name: '温润互助派',
      desc: '乐于帮同学讲题、分享资料（每年人心+2、帮同伴减压），口碑极佳，常被卷王嫌慢。',
    },
    'kpi-hardliner': {
      name: '极致自律卷王',
      desc: '精确到分钟的高压自驱（每年绩效+2），短期出成绩极快，但也易带来周边压迫感。',
    },
    'hands-off': {
      name: '松弛探索派',
      desc: '拒绝盲从标准进度表（每年健康+2、造诣+1），留足发呆试错空间，常长出惊艳脑洞。',
    },
    'career-coach': {
      name: '务实出路派',
      desc: '早早看清学术之外的世界（每年资金+1、人心+1），进可科研、退可高薪就业。',
    },
    'well-connected': {
      name: '师门与学长人脉广',
      desc: '早早结识靠谱学长与前辈（每年资源+2、课题资助+4），关键信息不断。',
    },
    'dual-admin': {
      name: '学生工作骨干',
      desc: '既顾学业又懂评优规则（每年绩效+1、资源+1），但杂活消耗大、每年略耗健康。',
    },
  },
  staff: {
    'academic-star': {
      name: '核心业务大拿',
      desc: '写方案、审稿或攻克技术如喝水（每年绩效+1，项目结项+3），但太看指标易显冰冷。',
    },
    'overseas-talent': {
      name: '国际大平台履历',
      desc: '带着海外高校或大刊经验入局（每年经费+1），视野开阔，但推行新规易水土不服。',
    },
    'gentle-mentor': {
      name: '体恤一线派',
      desc: '把一线师生当活人而非表格数字（每年人心+2、团队减压），口碑极佳。',
    },
    'kpi-hardliner': {
      name: '铁腕流程派',
      desc: '严格卡死节点、赏罚分明（每年绩效+2），短期执行率亮眼，但暗增一线怨气。',
    },
    'hands-off': {
      name: '宽容留白派',
      desc: '崇尚“少折腾就是最大支持”（每年健康+2、团队减压），保身心但常被嫌不够严。',
    },
    'dual-admin': {
      name: '体制核心枢纽',
      desc: '精通学院行政运转与跨部门协调（每年绩效+1、经费+1），但杂活繁重耗心神。',
    },
  },
  postdoc: {
    'overseas-talent': {
      name: '海外名校博士背景',
      desc: '带着名校博士光环与资助进站（每年经费+1），国际视野极强，但对本土评审略水土不服。',
    },
    'gentle-mentor': {
      name: '耐心合作者',
      desc: '耐心沟通跨院细节并带新人（每年人心+2、同伴减压），口碑极佳。',
    },
    'dual-admin': {
      name: '双院协调达人',
      desc: '在两个挂靠学院规则间游刃有余（每年绩效+1、经费+1），但频繁跑流程耗精力。',
    },
  },
  niche: {
    'overseas-talent': {
      name: '国际访学名望',
      desc: '早年海外访学积累了深厚国际声誉（每年经费+1），但在本校短期绩效报表里常水土不服。',
    },
  },
};

export function getTraitCategoriesForRole(roleId: RoleId): { id: TraitCategory; title: string }[] {
  if (roleId === 'gpa-undergrad' || roleId === 'phd-student') {
    return [
      { id: 'ability', title: '学习与科研禀赋' },
      { id: 'style', title: '效率与成长风格' },
      { id: 'survival', title: '校园生存底色' },
    ];
  }
  if (roleId === 'kpi-director' || roleId === 'research-assistant' || roleId === 'journal-editor') {
    return [
      { id: 'ability', title: '专业与业务专长' },
      { id: 'style', title: '协作与效率风格' },
      { id: 'survival', title: '职场与体制生存' },
    ];
  }
  return TRAIT_CATEGORIES;
}

export function getTraitForRole(trait: TraitDef, roleId: RoleId): TraitDef {
  let bucket: keyof typeof ROLE_TRAIT_COPY | null = null;
  if (roleId === 'gpa-undergrad' || roleId === 'phd-student') bucket = 'student';
  else if (roleId === 'kpi-director' || roleId === 'research-assistant' || roleId === 'journal-editor') {
    bucket = 'staff';
  } else if (roleId === 'postdoc') bucket = 'postdoc';
  else if (roleId === 'niche-professor') bucket = 'niche';
  const ov = bucket ? ROLE_TRAIT_COPY[bucket][trait.id] : undefined;
  return ov ? { ...trait, name: ov.name, desc: ov.desc } : trait;
}

export function getTraitsForRole(roleId: RoleId): TraitDef[] {
  return TRAITS.map((t) => getTraitForRole(t, roleId));
}

// =========================================================================
// 「申报」课题/项目库（数值重新校准，适配 35~42 年长周期！）
// =========================================================================

export const PROJECTS: ProjectDef[] = [
  {
    id: 'fast-hot-topic',
    name: '热门风口短平快专题',
    tag: '1 年结项 · 极速拿分',
    duration: 1,
    costFunds: 4,
    desc: '紧跟当年最火关键词，用成熟模板一年内迅速产出两篇核心快文，专治考核倒计时焦虑。',
    rewardText: '绩效 +9 · 经费 +6 · 造诣 -1',
    reward: { kpi: +9, funds: +6, scholar: -1, hiddenCost: +5 },
    isShortcut: true,
  },
  {
    id: 'provincial-grant',
    name: '省部级面上常规项目',
    tag: '2 年周期 · 稳健均衡',
    duration: 2,
    costFunds: 5,
    desc: '扎扎实实做一个两年的实证/工程项目，绩效、经费与造诣稳步增长，不冒进不偷懒。',
    rewardText: '绩效 +11 · 造诣 +7 · 经费 +12',
    reward: { kpi: +11, scholar: +7, funds: +12 },
  },
  {
    id: 'national-key-slow',
    name: '重大基础慢课题（四年磨一剑）',
    tag: '4 年周期 · 前期零绩效',
    duration: 4,
    costFunds: 10,
    minScholar: 24,
    desc: '前三年考核表上几乎颗粒无收，甚至会被嘲笑“低效”；但一旦结项，将引爆震动学界的重磅突破！',
    rewardText: '绩效 +18 · 造诣 +20 · 人心 +10 · 经费 +16',
    reward: { kpi: +18, scholar: +20, warmth: +10, funds: +16, hiddenCost: -8 },
    isSlowGem: true,
  },
  {
    id: 'horizontal-enterprise',
    name: '企业横向应用委托',
    tag: '1 年结项 · 零成本创收',
    duration: 1,
    costFunds: 0,
    desc: '帮企业解决真实落地难题，经费立刻回血，还能帮学生积累业界出路，但论文工分偏少。',
    rewardText: '经费 +16 · 人心 +4 · 绩效 +3',
    reward: { funds: +16, warmth: +4, kpi: +3, scholar: +2 },
  },
  {
    id: 'teaching-reform-lab',
    name: '小班精读与育人教改',
    tag: '2 年周期 · 口碑之源',
    duration: 2,
    costFunds: 4,
    desc: '花两年重构一门真正让学生眼睛发亮的核心课，财务表上略显“低效”，却收获深厚爱戴。',
    rewardText: '人心 +14 · 造诣 +7 · 绩效 +5',
    reward: { warmth: +14, scholar: +7, kpi: +5, hiddenCost: -6 },
    isSlowGem: true,
  },
  {
    id: 'ai-mass-factory',
    name: 'AI 批量生成与数据拼接专刊',
    tag: '1 年结项 · 危险捷径',
    duration: 1,
    costFunds: 6,
    desc: '用全自动提示词流水线批量产出四篇“看起来很规范”的论文，考核分数爆表，但暗藏撤稿雷！',
    rewardText: '绩效 +17 · 经费 +10 · 造诣 -5（高隐性风险）',
    reward: { kpi: +17, funds: +10, scholar: -5, warmth: -5, hiddenCost: +16 },
    isShortcut: true,
  },
];

// =========================================================================
// 「建设」实验室与个人设施（平衡 40 年收益曲线，避免中期全满 100！）
// =========================================================================

export const UPGRADES: UpgradeDef[] = [
  {
    id: 'pantry-coffee',
    name: '茶水间手冲咖啡角',
    kind: 'foundation',
    costFunds: 12,
    desc: '保留一处“不考核任何产出”的聊天发呆角落，缓解压力，偶发跨界灵感。',
    effectHint: '每年 人心 +2 · 造诣 +1 · 健康 +2 · 同伴减压',
    yearlyDelta: { warmth: +2, scholar: +1, health: +2, hiddenCost: -2 },
    stressDelta: -1,
  },
  {
    id: 'generous-stipend',
    name: '高额助研与生活津贴',
    kind: 'foundation',
    costFunds: 16,
    desc: '把钱实打实花在活人身上，让身边学生和同伴不必为了生计焦虑奔波。',
    effectHint: '每年 人心 +3 · 造诣 +1 · 经费 -2 · 同伴减压',
    yearlyDelta: { warmth: +3, scholar: +1, funds: -2, hiddenCost: -2 },
    stressDelta: -1,
  },
  {
    id: 'quiet-library',
    name: '独立慢读资料与实验间',
    kind: 'foundation',
    costFunds: 18,
    desc: '隔绝浮躁噪音的深潜空间，让长周期真研究与扎实的学术积累稳步复利。',
    effectHint: '每年 造诣 +3 · 绩效 +1 · 健康 +1',
    yearlyDelta: { scholar: +3, kpi: +1, health: +1, hiddenCost: -1 },
  },
  {
    id: 'shared-workstation',
    name: '正版高性能计算/检索平台',
    kind: 'foundation',
    costFunds: 15,
    desc: '真正省去重复机械折腾的好工具——提效而不伤人，减少蓝屏和无效返工。',
    effectHint: '每年 绩效 +2 · 造诣 +1 · 健康 +1',
    yearlyDelta: { kpi: +2, scholar: +1, health: +1 },
  },
  {
    id: 'ai-paper-pipe',
    name: 'AI 批量润色与洗稿流水线',
    kind: 'shortcut',
    costFunds: 10,
    desc: '别人写半年的文章你两周出稿，绩效狂飙，但悄悄侵蚀造诣并埋下十年后溯源雷。',
    effectHint: '每年 绩效 +4 · 造诣 -1（暗增撤稿隐患）',
    yearlyDelta: { kpi: +4, scholar: -1, hiddenCost: +5 },
  },
  {
    id: 'punch-card-wall',
    name: '工位人脸打卡与倒数红黑榜',
    kind: 'shortcut',
    costFunds: 8,
    desc: '消灭一切摸鱼和闲聊，把每分钟榨出最大账面产出，代价是同伴压力暴涨。',
    effectHint: '每年 绩效 +4 · 人心 -2 · 同伴压力 +1',
    yearlyDelta: { kpi: +4, warmth: -2, hiddenCost: +4 },
    stressDelta: +1,
  },
  {
    id: 'outsource-chores',
    name: '杂活外包与低薪临时工队',
    kind: 'shortcut',
    costFunds: 9,
    desc: '把报销、清洗数据、做 PPT 全甩给最底层的编外人，自己轻松写意、省钱省力。',
    effectHint: '每年 经费 +4 · 健康 +2 · 人心 -2（成本转嫁++）',
    yearlyDelta: { funds: +4, health: +2, warmth: -2, hiddenCost: +6 },
    stressDelta: +1,
  },
  {
    id: 'denominator-script',
    name: '分母优化术（自动剔除慢项）',
    kind: 'shortcut',
    costFunds: 12,
    desc: '通过巧妙统计口径将慢学生和冷门课移出核算分母，人均效率瞬间领跑全校！',
    effectHint: '每年 绩效 +5 · 人心 -3（高反噬风险）',
    yearlyDelta: { kpi: +5, warmth: -3, hiddenCost: +6 },
    stressDelta: +1,
  },
];

// =========================================================================
// 18 项生涯成就
// =========================================================================

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'bold-no-reimburse', name: '豪横拒报销', desc: '面对繁琐报账地狱，霸气喊出“这钱我不要了”' },
  { id: 'slow-guardian', name: '慢种子守护者', desc: '顶住分母优化压力，护住了最慢的那个年轻人' },
  { id: 'decade-sword', name: '十年磨一剑', desc: '完成一项 4 年重大慢课题并引爆学界突破' },
  { id: 'pantry-spark', name: '茶水间哲学家', desc: '在看似低效的闲聊留白中收获重大跨界灵感' },
  { id: 'rebut-r2', name: '手撕审稿人二号', desc: '拒绝强迫自引并成功申诉原文录用' },
  { id: 'five-graduates', name: '桃李满门', desc: '亲手培养或托举出至少 5 位优秀毕业生/代表成果' },
  { id: 'clean-slate', name: '零捷径清流', desc: '坚持 15 年以上未启用任何激进提效捷径' },
  { id: 'metric-wizard', name: '绩效魔术师', desc: '显性绩效突破 85 分大关，登顶全院红榜' },
  { id: 'rule-changer', name: '重画尺子的人', desc: '在掌尺时刻亲手改写了全校唯速度评价规则' },
  { id: 'merger-survivor', name: '撤并潮幸存者', desc: '在第三浪高校大撤并潮中保住了自己的教研室' },
  { id: 'human-hall', name: '活人课堂捍卫者', desc: '在全自动 AI 代理浪潮下死守面对面课堂' },
  { id: 'blackout-hero', name: '拖鞋救数据', desc: '在后勤拉闸限电夜狂奔抢救回珍贵研究数据' },
  { id: 'truth-teller', name: '真相记录者', desc: '拒绝 999 元割韭菜课，公开揭露高校效率幻觉' },
  { id: 'top-rank', name: '象牙塔之巅', desc: '晋升至所在身份的最高职级头衔' },
  { id: 'classic-trans', name: '传世经典', desc: '早年拒绝切香肠的作品十余年后译成多国语言' },
  { id: 'coffee-healer', name: '咖啡谈心师', desc: '主动请身边同伴喝咖啡谈心，化解高压危机' },
  { id: 'self-reviewer', name: '我审我自己', desc: '遇到盲审系统离奇把你自己的稿发给你审，诚实回避' },
  { id: 'cat-blessed', name: '橘猫认证学者', desc: '被校园橘猫踩过键盘，却意外收获了灵感与好运' },
];

export function getCheckpointsForProfile(profile: LifeProfile): CheckpointDef[] {
  const p = profile.university.pressure;
  const r = profile.role.id;
  if (r === 'gpa-undergrad') {
    return [
      { year: 4, title: '保研推免资格终审', reqKpi: Math.round(25 * p), reqScholar: Math.round(25 * p), desc: '绩点与学术综合评定' },
      { year: 10, title: '博士毕业与留校考核', reqKpi: Math.round(44 * p), reqScholar: Math.round(44 * p), desc: '能否踏入正式学术轨' },
      { year: 20, title: '长聘教授晋升大考', reqKpi: Math.round(64 * p), reqScholar: Math.round(62 * p), desc: '中年分水岭评估' },
    ];
  }
  if (r === 'phd-student') {
    return [
      { year: 5, title: '博士毕业盲审答辩', reqKpi: Math.round(27 * p), reqScholar: Math.round(29 * p), desc: '决定是否按时拿学位' },
      { year: 11, title: '青椒非升即走考核', reqKpi: Math.round(46 * p), reqScholar: Math.round(45 * p), desc: '六年合同生死线' },
      { year: 22, title: '正高 / 学科带头人评审', reqKpi: Math.round(66 * p), reqScholar: Math.round(64 * p), desc: '能否掌舵学术方向' },
    ];
  }
  return [
    { year: 5, title: '首轮非升即走 / 聘期大考', reqKpi: Math.round(30 * p), reqScholar: Math.round(30 * p), desc: '绩效产出或学术造诣其一达标即可过关' },
    { year: 13, title: '长聘正高 / 中层晋升考', reqKpi: Math.round(52 * p), reqScholar: Math.round(50 * p), desc: '决定能否迈入核心序列' },
    { year: 23, title: '学科评估与终身荣誉核定', reqKpi: Math.round(70 * p), reqScholar: Math.round(68 * p), desc: '全校效率竞赛终段盘点' },
  ];
}

const SURNAMES = ['林', '陈', '周', '许', '褚', '卫', '沈', '顾', '谢', '苏', '唐', '江', '宋', '陆', '梁', '孟', '贺', '姜', '程', '方'];
const GIVEN_NAMES = ['明远', '竹', '雅博', '知行', '清川', '思齐', '云帆', '安然', '书瑶', '子墨', '景行', '望舒', '嘉禾', '青柠', '若愚', '砚秋', '迟风', '星野', '念安', '闻舟'];
let compSeq = 1;

export const COFFEE_QUOTES = [
  '“这杯拿铁太救命了！刚才卡了三周的逻辑突然通了！”',
  '“本来今晚都想写退学申请了，聊完觉得还能再战两年！”',
  '“谢谢您没只问我进度条，居然先问我最近睡得好不好。”',
  '“原来您年轻时也惨遭审稿人二号毒打呀，那我瞬间平衡了！”',
  '“喝完这杯我回去就把那组怪实验重跑一遍，说不定真有发现！”',
];

export function createRandomCompanion(roleId: RoleId): Companion {
  const name =
    SURNAMES[Math.floor(Math.random() * SURNAMES.length)] +
    GIVEN_NAMES[Math.floor(Math.random() * GIVEN_NAMES.length)];
  const roleTag =
    roleId === 'gpa-undergrad'
      ? '同窗'
      : roleId === 'kpi-director'
        ? '青年团队'
        : roleId === 'journal-editor'
          ? '潜力作者'
          : roleId === 'research-assistant'
            ? '课题组员'
            : '研究生';
  return {
    id: `comp-${compSeq++}`,
    name,
    talent: 4 + Math.floor(Math.random() * 6),
    stress: 2 + Math.floor(Math.random() * 4),
    yearsLeft: 3 + Math.floor(Math.random() * 3),
    roleTag,
  };
}

export const ENDINGS_32: Record<EndingId, EndingDef> = {
  'academic-lighthouse': {
    id: 'academic-lighthouse',
    title: '一代灯塔 · 跨越周期的学者',
    category: '理想与破局',
    cast: 'dog',
    summary: '走过三十余年效率浪潮，你既没有被短视考核吞没，也没有向虚无妥协。你留下的慢研究与带出的一代人，成了这所大学最耐看的名字。',
    stoneConcept: 'Redefine Efficiency · 重新定义效率',
    stoneNote: '把时间尺度拉长到三十年，当年被嫌“慢”的真问题与真培养，反而成了回报率最高的投入。',
  },
  'rule-rewriter': {
    id: 'rule-rewriter',
    title: '重画尺子的人',
    category: '理想与破局',
    cast: 'duo',
    summary: '你没有只顾着自己通关，而是在掌权与发声的时刻亲手推动学校建立起长周期代表作与隐形劳动认可制度。',
    stoneConcept: 'Efficiency as Value Contestation',
    stoneNote: '效率从来不是中性算术——改写衡量标准本身，比在糟糕的尺子里跑第一名更根本。',
  },
  'living-water-emeritus': {
    id: 'living-water-emeritus',
    title: '活水荣休 · 带着体温走完一生',
    category: '理想与破局',
    cast: 'green',
    summary: '荣休那天没有浮夸排场，几十届学生与老友从天南海北赶回那间小教室，为你办了一场不考核 KPI 的告别茶话会。',
    stoneConcept: 'Input = Output · 过程即目的',
    stoneNote: '在教育里，人与人彼此照亮的漫长过程本身就是最高产出，而不是应该被压缩的成本。',
  },
  'beloved-educator': {
    id: 'beloved-educator',
    title: '桃李满径 · 育人宗师',
    category: '理想与破局',
    cast: 'dog',
    summary: '你的论文总数从来不是全院最高，但你护住的慢孩子、认真写过的每一页批注，在三十年后长成了一片茂密的森林。',
    stoneConcept: 'Secondary Outputs · 隐性副产出的复利',
    stoneNote: '考核表漏记的信任、勇气与好奇心，往往要等十年后才能在世界各处显现惊人价值。',
  },
  'late-blooming-classic': {
    id: 'late-blooming-classic',
    title: '十年一剑 · 迟到的奠基之作',
    category: '理想与破局',
    cast: 'duo',
    summary: '前半生屡屡在年度表格里垫底，直到中年后那部死磕十年的完整大作震动学界，被译成多国文字改写教科书。',
    stoneConcept: 'Apparently Wasteful Input → Breakthrough',
    stoneNote: '许多颠覆性突破在蓄力期都呈“零产出”形态——按年挥舞镰刀，只会提前割掉所有大树。',
  },
  'cross-field-pioneer': {
    id: 'cross-field-pioneer',
    title: '无界摆渡人 · 跨学科开山者',
    category: '理想与破局',
    cast: 'egg',
    summary: '当年茶水间里看似“不务正业”的跨界闲聊，最终让你打通了两个老死不相往来的学科，开辟出全新版图。',
    stoneConcept: 'Slack as Innovation Buffer · 留白即缓冲',
    stoneNote: '看似“低效冗余”的自由探索空间，正是复杂系统抵御僵化、孕育新物种的唯一温床。',
  },
  'last-lamp-keeper': {
    id: 'last-lamp-keeper',
    title: '绝学守灯人',
    category: '理想与破局',
    cast: 'duo',
    summary: '经历高校大撤并潮，你用半辈子死死守住了那间生均成本最高的冷门资料室。退休时，终于有年轻身影接过了钥匙。',
    stoneConcept: 'Cultural & Intergenerational Value',
    stoneNote: '有些文明火种无法在短期财务报表中盈利，却决定了精神世界是否会沦为荒漠。',
  },
  'quiet-craftsman': {
    id: 'quiet-craftsman',
    title: '独行手艺人',
    category: '理想与破局',
    cast: 'green',
    summary: '一生不站队、不混圈、也不追逐风口，像个古怪的钟表匠默默修琢着自己的真问题，清清爽爽干到了退休。',
    stoneConcept: 'Intrinsic Motivation vs External Metrics',
    stoneNote: '守住内在的尺子，能让你在喧嚣的指标海啸里保持最后一份清醒。',
  },
  'kpi-emperor-hollow': {
    id: 'kpi-emperor-hollow',
    title: '红榜至尊 · 空心永动机',
    category: '效率异化',
    cast: 'red',
    summary: '你拿遍所有帽子与绩效第一，履历打印出来足有三十页。可退休整理书房那晚，竟挑不出一篇想读给后辈听的文章。',
    stoneConcept: 'Goal Displacement · 指标替代目标',
    stoneNote: '当数字成了唯一目的，跑得越快、拿分越高，反而越早丢失出发时的灵魂。',
  },
  'dean-of-metrics': {
    id: 'dean-of-metrics',
    title: '铁腕算盘 · 效能总设计师',
    category: '效率异化',
    cast: 'red',
    summary: '你亲手把整所大学改造成了一台精密运转的分数工厂，冲进全国前列——但连你自己都不敢把孩子送进这所学校。',
    stoneConcept: 'Institutional Optimization Paradox',
    stoneNote: '站在指挥台上看全是丝滑的曲线，走下楼梯才听见机器缝隙里压抑的叹息。',
  },
  'efficiency-guru': {
    id: 'efficiency-guru',
    title: '全网效率教父',
    category: '效率异化',
    cast: 'red',
    summary: '你彻底参透了时代密码：不再亲自卷 KPI，而是向数百万焦虑的硕博与青椒售卖《999元暴力提效秘籍》，实现财富自由。',
    stoneConcept: 'Commodification of Efficiency Anxiety',
    stoneNote: '当整个社会迷信“速成效率”，贩卖焦虑本身就会长出利润最高的产业链。',
  },
  'infinity-empty-hall': {
    id: 'infinity-empty-hall',
    title: '效率 ∞：无声象牙塔',
    category: '效率异化',
    cast: 'red',
    summary: '你把所有慢学生、冷门课、讨论室和“冗余活人”全部优化完毕，大楼由 AI 代理全天候自动发论文，账面效率终于抵达 ∞。',
    stoneConcept: 'Eliminating the Human Subject',
    stoneNote: '如果为了提升分子而把“人”当成分母清除干净，最终得到的只是一座华丽的空殿。',
  },
  'sausage-factory': {
    id: 'sausage-factory',
    title: '香肠论文流水线之王',
    category: '效率异化',
    cast: 'dog',
    summary: '你发明了将任意一个小想法精准切成五篇最小可发表单元的绝技，一生发表两百余篇论文，无一被驳回，也无一被记住。',
    stoneConcept: 'Quantity Over Substance · 产出碎片化',
    stoneNote: '按件计酬的效率制度，最擅长把整块美玉逼成一车廉价标准砖。',
  },
  'ghost-pillar': {
    id: 'ghost-pillar',
    title: '无名基石 · 幕后托举者',
    category: '效率异化',
    cast: 'yellow',
    summary: '三十五年来你接住了实验室甩下来的每一张报销单、每一台坏仪器与每一场危机。校庆大屏上闪过无数耀眼名字，你的名字只在致谢末行。',
    stoneConcept: 'Invisible Maintenance Labor · 隐形投入',
    stoneNote: '台前每一场“高效率奇迹”，往往都建立在台下不被计费的无名托举之上。',
  },
  'gpa-lost-prodigy': {
    id: 'gpa-lost-prodigy',
    title: '3.99 满分优等生的失语',
    category: '效率异化',
    cast: 'egg',
    summary: '从 18 岁起你精准算对每一次选课、保研、发刊的得分点，一生从未考过第二名——直到中年某天，你发觉自己从未热爱过任何一件事。',
    stoneConcept: 'Hyper-Optimization of Youth',
    stoneNote: '把人训练成最会迎合规则的解题机，是狭隘效率最隐蔽也最昂贵的代价。',
  },
  'ai-review-loop': {
    id: 'ai-review-loop',
    title: 'AI 写给 AI 看的黄金时代',
    category: '效率异化',
    cast: 'dog',
    summary: '在你的推动下，期刊实现了 AI 写稿、AI 审稿、AI 引用的完美闭环，三天即可见刊——只是地球上再也没有活人真正读过这些论文。',
    stoneConcept: 'Self-Referential Metric Loops',
    stoneNote: '脱离了真实人类理解的极速生产循环，只是一场昂贵的电力消耗表演。',
  },
  'shadow-avalanche': {
    id: 'shadow-avalanche',
    title: '外部代价总清算',
    category: '成本反噬',
    cast: 'yellow',
    summary: '多年来转嫁给学生、助教、同门与公共学术池的每一笔隐性成本，在同一场全面审计与舆论风波中连本带利滚回了你头上。',
    stoneConcept: 'Cost Shifting & Delayed Reckoning',
    stoneNote: '被藏起来的成本从未消失，它们只是在时间里默默复利，等待总清算的一天。',
  },
  'delayed-retraction': {
    id: 'delayed-retraction',
    title: '十一年后的迟来撤稿',
    category: '成本反噬',
    cast: 'red',
    summary: '就在你即将评上最高头衔的前夜，新一代 AI 溯源系统翻出了你十多年前走捷径造出的那几篇快文。一夜之间，半生大厦倾塌。',
    stoneConcept: 'Intertemporal Risk of Shortcuts',
    stoneNote: '所有用注水和造假借来的“短期效率”，都在暗中标好了十倍的未来罚息。',
  },
  'blacklisted-tyrant': {
    id: 'blacklisted-tyrant',
    title: '高校避雷帖置顶人物',
    category: '成本反噬',
    cast: 'red',
    summary: '多年的高压压榨与甩锅外包终于引爆联名举报，你的名字挂在避雷榜第一整整五年，实验室再也没招进过一个新人。',
    stoneConcept: 'Reputational Collapse · 信任耗尽',
    stoneNote: '把人当耗材换取的短期加速度，最终会让你彻底失去同行与后辈的协作可能。',
  },
  'up-or-out-early': {
    id: 'up-or-out-early',
    title: '非升即走 · 抱着纸箱的傍晚',
    category: '成本反噬',
    cast: 'dog',
    summary: '考核截止日钟声落下，你的指标停在红线下方几步之遥。走出校门时晚霞很美，怀里的纸箱装着半部未完的手稿。',
    stoneConcept: 'Rigid Institutional Thresholds',
    stoneNote: '一刀切的刚性效率红线便于行政管理，却也无情切掉了大量大器晚成的可能。',
  },
  'midlife-demoted': {
    id: 'midlife-demoted',
    title: '中年降聘 · 边缘资料室的余生',
    category: '成本反噬',
    cast: 'green',
    summary: '熬过了年轻时的非升即走，却在中年撞上了新一轮末位降级改革。你被调去了边缘闲职，在平淡与不甘里走到退休。',
    stoneConcept: 'Ratchet Effect · 棘轮效应',
    stoneNote: '在不断抬高的效率竞赛里，今天跑赢的标准，明天就会变成淘汰你的底线。',
  },
  'burnout-collapse': {
    id: 'burnout-collapse',
    title: '过劳熔断 · 急诊室通知单',
    category: '成本反噬',
    cast: 'yellow',
    summary: '长期透支睡眠与心神，身体替你按下了强制休止符。病床上你收到学院礼貌的慰问，随即看见你的课程被分给了候补者。',
    stoneConcept: 'Unaccounted Human Depreciation',
    stoneNote: '不把活人的折旧写进成本，任何账面上的“高效率”都是在吃人血本金。',
  },
  'funds-bankrupt': {
    id: 'funds-bankrupt',
    title: '经费断链 · 熄灯的实验室',
    category: '成本反噬',
    cast: 'egg',
    summary: '连续申请落榜加上预算缩减，仪器停机、账上见底。最后一次拉下实验室电闸，你明白没有资源底座的理想同样寸步难行。',
    stoneConcept: 'Real Resource Scarcity · 稀缺约束',
    stoneNote: '批判唯速度 KPI 并不否认资源的稀缺——守住资源边界是无法逃避的现实。',
  },
  'merged-vanished': {
    id: 'merged-vanished',
    title: '撤并潮下的消失门牌',
    category: '成本反噬',
    cast: 'duo',
    summary: '高校大撤并袭来，你的教研室因为“生均投入产出比垫底”被彻底撤销合并。昔日的资料室改成了网红打卡墙。',
    stoneConcept: 'Structural Reallocation Costs',
    stoneNote: '宏观层面看似高效的资源整合，落在具体学科与个体身上，是一整个世界的消失。',
  },
  'industry-tycoon': {
    id: 'industry-tycoon',
    title: '降维破圈 · 业界掌舵人',
    category: '体制外新生',
    cast: 'egg',
    summary: '你果断跳出内耗表格，把扎实功底带进真实产业界，不仅财务自由，晚年还反手捐了一笔“绝不看年度 KPI”的慢科研基金。',
    stoneConcept: 'Talent Reallocation · 用脚投票',
    stoneNote: '当旧制度用短视尺子筛人，真正有创造力的人会去更宽阔的草原重建规则。',
  },
  'graceful-departure': {
    id: 'graceful-departure',
    title: '体面退场 · 走出那道红线',
    category: '体制外新生',
    cast: 'green',
    summary: '你没有等到被表格宣判失败，而是清醒地把工牌扣在桌上转身离开。离开后的二十年，你找回了失落已久的睡眠与好奇心。',
    stoneConcept: 'Exit as Rational Choice',
    stoneNote: '拒绝在扭曲的评价体系里自我消耗，有时是最清醒也最高效的人生止损。',
  },
  'seaside-bookstore': {
    id: 'seaside-bookstore',
    title: '海边旧书店老板',
    category: '体制外新生',
    cast: 'yellow',
    summary: '告别无休止的报销表和考核打分后，你在海边小镇开了间不装打卡机的小书店。常有年轻学者推门进来和你聊一整晚真问题。',
    stoneConcept: 'Reclaiming Non-Commodified Time',
    stoneNote: '离开被量化切割的时间，人才能重新拥有属于自己的慢节奏生活。',
  },
  'independent-writer': {
    id: 'independent-writer',
    title: '体制外独立著述者',
    category: '体制外新生',
    cast: 'duo',
    summary: '离开高校后你靠专栏与翻译谋生，用十五年自由写完了三部掷地有声的书——没有一页是为了凑工分，却被无数学生私下传阅。',
    stoneConcept: 'Output Beyond Institutional Walls',
    stoneNote: '真正的思想产出从不依赖考核表的盖章，它只听命于真诚的追问。',
  },
  'policy-whistleblower': {
    id: 'policy-whistleblower',
    title: '公共观察家 · 掀开效率幕布',
    category: '体制外新生',
    cast: 'yellow',
    summary: '你把亲历的高校效率荒诞剧写成了轰动社会的调查纪实，引发全国关于教育评价改革的大讨论，成了比当教授更有影响力的声音。',
    stoneConcept: 'Public Accountability · 公开外部成本',
    stoneNote: '把隐形的社会成本摊到阳光下，本身就是撬动制度进步的强大力量。',
  },
  'delayed-wilderness-phd': {
    id: 'delayed-wilderness-phd',
    title: '延毕三年 · 旷野慢行者',
    category: '沧桑众生',
    cast: 'green',
    summary: '你没能赶上流水线规定的毕业年限，在同龄人都拿完头衔时才慢吞吞走出校园——但也正因这几年慢路，你避开了所有人踩过的陷阱。',
    stoneConcept: 'Time-Horizon Diversity',
    stoneNote: '人生不是百米统一发令枪，强行用同一套时间表催熟所有人，本身就是最大的浪费。',
  },
  'zen-survivor': {
    id: 'zen-survivor',
    title: '佛系常青树 · 笑看风云退',
    category: '沧桑众生',
    cast: 'green',
    summary: '三十多年里，你看着一波波激进效率方案来了又去、一个个卷王倒下又换新，自己不紧不慢踩线达标，健健康康领到了退休金。',
    stoneConcept: 'Resilience Over Peak Speed',
    stoneNote: '在超长周期的真实人生里，活得久、不崩盘，往往比短期冲刺拿第一更难得。',
  },
  'ordinary-majority': {
    id: 'ordinary-majority',
    title: '惊险压线 · 真实的绝大多数',
    category: '沧桑众生',
    cast: 'dog',
    summary: '这几十年你偶尔妥协发过水文，也偶尔倔强护过好学生；发量少了一半，良心留了大半。你没成为传奇，却真真实实活过了一个时代。',
    stoneConcept: 'Living Inside the Policy Paradox',
    stoneNote: '政策悖论不是遥远的理论，而是每个普通人每天都在缝隙里权衡与呼吸的现实。',
  },
};

export const ENDING_IDS = Object.keys(ENDINGS_32) as EndingId[];

export function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Math.round(v)));
}

export function createLifeProfile(
  roleId: RoleId,
  universityId: UniversityId,
  selectedTraits: Record<TraitCategory, TraitId>,
): { profile: LifeProfile; initialStats: Stats; initialCompanions: Companion[] } {
  const role = ROLES.find((r) => r.id === roleId) ?? ROLES[0];
  const university = UNIVERSITIES.find((u) => u.id === universityId) ?? UNIVERSITIES[0];
  const ability = getTraitForRole(TRAITS.find((t) => t.id === selectedTraits.ability) ?? TRAITS[0], roleId);
  const style = getTraitForRole(TRAITS.find((t) => t.id === selectedTraits.style) ?? TRAITS[5], roleId);
  const survival = getTraitForRole(TRAITS.find((t) => t.id === selectedTraits.survival) ?? TRAITS[10], roleId);

  const s: Stats = { ...role.baseStats };
  const add = (d?: Partial<Stats>) => {
    if (!d) return;
    if (d.kpi) s.kpi += d.kpi;
    if (d.scholar) s.scholar += d.scholar;
    if (d.warmth) s.warmth += d.warmth;
    if (d.funds) s.funds += d.funds;
    if (d.health) s.health += d.health;
    if (d.hiddenCost) s.hiddenCost += d.hiddenCost;
  };
  add(university.statMod);
  add(ability.statMod);
  add(style.statMod);
  add(survival.statMod);

  const initialStats: Stats = {
    kpi: clamp(s.kpi, 0, 100),
    scholar: clamp(s.scholar, 0, 100),
    warmth: clamp(s.warmth, 0, 100),
    funds: clamp(s.funds, 8, 100),
    health: clamp(s.health, 45, 100),
    hiddenCost: clamp(s.hiddenCost, 0, 100),
  };

  const num = String(Math.floor(Math.random() * 999) + 1).padStart(4, '0');
  const initialCompanions = [
    createRandomCompanion(roleId),
    createRandomCompanion(roleId),
    createRandomCompanion(roleId),
  ];

  return {
    profile: {
      code: `#${num}`,
      role,
      university,
      traits: { ability, style, survival },
      startYear: 2026,
    },
    initialStats,
    initialCompanions,
  };
}

export function hasTrait(profile: LifeProfile, id: TraitId): boolean {
  return (
    profile.traits.ability.id === id ||
    profile.traits.style.id === id ||
    profile.traits.survival.id === id
  );
}
