import type { PeepMood } from '../components/Peep';
import { allSpecies, type MainSpecies } from './gameData';

/* ================= 角色在「数字与考核」下的策略画像 ================= */

export interface NumbersCharacterReveal {
  kind: MainSpecies;
  name: string;
  color: string;
  shortRole: string;
  hoverTip: string;
  blurb: string;
}

export const numbersCharacterReveals: NumbersCharacterReveal[] = [
  {
    kind: 'workhorse',
    name: '烤饼狂魔',
    color: '#D9820B',
    shortRole: '实干派',
    hoverTip: '埋头烤大蛋糕；只数个数或天天填表时最吃亏，真看品质才会发光。',
    blurb: '我只会老老实实把蛋糕烤得又厚又香！要是只数个数、或者天天逼我写报表，我就只能垫底出局。',
  },
  {
    kind: 'fragile',
    name: '小玻璃',
    color: '#4089DD',
    shortRole: '边缘派',
    hoverTip: '认真烤出 2 块好饼，离及格线总差一点；一刀切考核里最先被移出分母。',
    blurb: '我拼尽全力也能烤出好蛋糕，只是离你们画的及格线总差一格。为了报表好看，我总是第一个被“优化”掉。',
  },
  {
    kind: 'sloth',
    name: '摆烂侠',
    color: '#549E32',
    shortRole: '压线派',
    hoverTip: '专盯最低及格线和挂机时长；刚好卡线 60 分，多干 0.1 块都嫌亏。',
    blurb: '嘿嘿～只要告诉我及格线画在哪、或者打卡多久算满勤，我就精准踩线躺平！报表满分，力气零消耗！',
  },
  {
    kind: 'optimizer',
    name: '规则精',
    color: '#6C5CE7',
    shortRole: '刷分派',
    hoverTip: '指标套利之王；数个数就把饼切碎充数，细则越复杂越如鱼得水。',
    blurb: '把考核细则发我！数个数我就把一块饼切成十块碎渣，查表格我就专写满分材料——数字永远是我的主场。',
  },
  {
    kind: 'gambler',
    name: '碰运气',
    color: '#E04658',
    shortRole: '押题派',
    hoverTip: '平时随缘烤饼，提前知道哪天检查就通宵突击冲刺，靠押抽查过关。',
    blurb: '平时干嘛那么累？打听好大检查哪天来，前一夜突击冲一波数据就行！要是天天盲测，那我认赌服输。',
  },
];

export const numbersCharacterByKind: Record<MainSpecies, NumbersCharacterReveal> = {
  workhorse: numbersCharacterReveals[0],
  fragile: numbersCharacterReveals[1],
  sloth: numbersCharacterReveals[2],
  optimizer: numbersCharacterReveals[3],
  gambler: numbersCharacterReveals[4],
};

/* ================= 核心装置 ①：统计口径魔术桌（同一批 20 位居民，零造假算出相反真相） ================= */

export type ReportScope = 'all' | 'active' | 'core';
export type ReportStatMode = 'median' | 'mean';

export interface TownResident {
  id: number;
  kind: MainSpecies;
  baked: number;
}

/**
 * 20 位固定镇民今天实打实烤出的蛋糕数（总和 = 100 块）：
 * - 全部 20 人：平均数 = 5.0 块，中位数 = 3.0 块！超过一半人 ≤ 3 块，却被两位超级狂魔拉出“人均 5.0”！
 * - 剔除非活跃（<2 块，3 人）：剩 17 人，平均数 = 5.8 块
 * - 仅统计主力组（<3 块，7 人）：剩 13 人，平均数 = 6.9 块，中位数 = 5.0 块
 */
export const MAGIC_TOWN_RESIDENTS: TownResident[] = [
  { id: 1, kind: 'sloth', baked: 0 },
  { id: 2, kind: 'sloth', baked: 1 },
  { id: 3, kind: 'fragile', baked: 1 },
  { id: 4, kind: 'fragile', baked: 2 },
  { id: 5, kind: 'fragile', baked: 2 },
  { id: 6, kind: 'fragile', baked: 2 },
  { id: 7, kind: 'sloth', baked: 2 },
  { id: 8, kind: 'fragile', baked: 3 },
  { id: 9, kind: 'gambler', baked: 3 },
  { id: 10, kind: 'gambler', baked: 3 },
  { id: 11, kind: 'optimizer', baked: 3 },
  { id: 12, kind: 'gambler', baked: 4 },
  { id: 13, kind: 'optimizer', baked: 4 },
  { id: 14, kind: 'optimizer', baked: 5 },
  { id: 15, kind: 'gambler', baked: 5 },
  { id: 16, kind: 'optimizer', baked: 6 },
  { id: 17, kind: 'workhorse', baked: 7 },
  { id: 18, kind: 'workhorse', baked: 8 },
  { id: 19, kind: 'workhorse', baked: 17 },
  { id: 20, kind: 'workhorse', baked: 22 },
];

export interface ReportConfig {
  cutoff: number; // 1..6
  scope: ReportScope;
  statMode: ReportStatMode;
}

export interface ReportMetrics {
  includedCount: number;
  excludedCount: number;
  passedCount: number;
  failedCount: number;
  passRate: number; // 0..100 integer
  failRate: number; // 0..100 integer
  mean: number;
  median: number;
  headlineValue: number;
  residentStates: {
    resident: TownResident;
    included: boolean;
    passed: boolean;
  }[];
}

export function isResidentIncluded(resident: TownResident, scope: ReportScope): boolean {
  if (scope === 'all') return true;
  if (scope === 'active') return resident.baked >= 2;
  return resident.baked >= 3;
}

export function computeReportStats(config: ReportConfig): ReportMetrics {
  const residentStates = MAGIC_TOWN_RESIDENTS.map((resident) => {
    const included = isResidentIncluded(resident, config.scope);
    const passed = included && resident.baked >= config.cutoff;
    return { resident, included, passed };
  });

  const includedValues = residentStates
    .filter((item) => item.included)
    .map((item) => item.resident.baked)
    .sort((a, b) => a - b);

  const includedCount = includedValues.length;
  const excludedCount = MAGIC_TOWN_RESIDENTS.length - includedCount;
  const passedCount = residentStates.filter((item) => item.passed).length;
  const failedCount = includedCount - passedCount;
  const passRate = includedCount > 0 ? Math.round((passedCount / includedCount) * 100) : 0;
  const failRate = 100 - passRate;

  const sum = includedValues.reduce((acc, v) => acc + v, 0);
  const mean = includedCount > 0 ? Math.round((sum / includedCount) * 10) / 10 : 0;

  let median = 0;
  if (includedCount > 0) {
    const mid = Math.floor(includedCount / 2);
    median =
      includedCount % 2 === 1
        ? includedValues[mid]
        : Math.round(((includedValues[mid - 1] + includedValues[mid]) / 2) * 10) / 10;
  }

  const headlineValue = config.statMode === 'mean' ? mean : median;

  return {
    includedCount,
    excludedCount,
    passedCount,
    failedCount,
    passRate,
    failRate,
    mean,
    median,
    headlineValue,
    residentStates,
  };
}

/* ================= 核心装置 ②：面对面考核打分台（5 位镇民 × 2 轮） ================= */

export type RulerChoice = 'proxy' | 'real';

export interface MetricDeskSetup {
  opponentIndex: number;
  roundInMatch: number;
  kind: MainSpecies;
  situation: string;
  tableHint: string;
  proxyLabel: string;
  realLabel: string;
  visualCakes: number;
  crumbMode: boolean;
  disguised: boolean;
}

export interface MetricDeskOutcome {
  kpiDelta: number;
  qualityDelta: number;
  oppMood: PeepMood;
  oppDisguised: boolean;
  showCrumbs: boolean;
  shownPieces: number;
  reactionLine: string;
  verdictTag: string;
  sound: 'coin_get' | 'thump' | 'squeak' | 'evil_laugh' | 'coin_insert';
  nextAdaptiveFlag: boolean;
}

export function getMetricDeskSetup(
  opponentIndex: number,
  roundInMatch: number,
  adaptiveFlag: boolean,
): MetricDeskSetup {
  const kind = allSpecies[opponentIndex];
  switch (kind) {
    case 'workhorse':
      if (roundInMatch === 0) {
        return {
          opponentIndex,
          roundInMatch,
          kind,
          situation: 'TA 花三小时烤出 2 块厚实香浓的大蛋糕。',
          tableHint: '2 块厚实真蛋糕（费时费料）',
          proxyLabel: '按个数打分（1 块 = 1 分）',
          realLabel: '尝一口按美味打分',
          visualCakes: 2,
          crumbMode: false,
          disguised: false,
        };
      }
      return adaptiveFlag
        ? {
            opponentIndex,
            roundInMatch,
            kind,
            situation: '上轮吃亏后，TA 赌气把面团扯成了 5 个干瘪小面疙瘩……',
            tableHint: '5 个干瘪小疙瘩（应付数量考核）',
            proxyLabel: '按个数打分（数 5 个）',
            realLabel: '尝一口按美味打分',
            visualCakes: 5,
            crumbMode: true,
            disguised: false,
          }
        : {
            opponentIndex,
            roundInMatch,
            kind,
            situation: '得到认可后干劲十足，TA 又端出 3 块热腾腾的招牌大蛋糕！',
            tableHint: '3 块招牌大蛋糕（真材实料）',
            proxyLabel: '按个数打分（数 3 个）',
            realLabel: '尝一口按美味打分',
            visualCakes: 3,
            crumbMode: false,
            disguised: false,
          };

    case 'optimizer':
      return roundInMatch === 0
        ? {
            opponentIndex,
            roundInMatch,
            kind,
            situation: 'TA 推了推眼镜，盯着你的打分表微笑：“请问今天按什么标准算分？”',
            tableHint: '桌上放着 1 块普通面饼和一把小刀',
            proxyLabel: '按个数打分（越多分越高）',
            realLabel: '让镇民盲测真实美味',
            visualCakes: 1,
            crumbMode: false,
            disguised: false,
          }
        : adaptiveFlag
          ? {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '尝到甜头后，TA 连夜把 1 块干饼切成了 10 粒指甲盖大小的“迷你蛋糕”！',
              tableHint: '10 粒面包屑（完美符合“个数”细则）',
              proxyLabel: '照细则按个数给分',
              realLabel: '改看真实食客满意度',
              visualCakes: 10,
              crumbMode: true,
              disguised: false,
            }
          : {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '眼看切碎骗不过嘴，TA 老老实实烤了 3 块标准蛋糕，顺手还在研究新条款。',
              tableHint: '3 块规规矩矩的标准蛋糕',
              proxyLabel: '改按个数快速计数',
              realLabel: '继续盲测真实美味',
              visualCakes: 3,
              crumbMode: false,
              disguised: false,
            };

    case 'fragile':
      return roundInMatch === 0
        ? {
            opponentIndex,
            roundInMatch,
            kind,
            situation: 'TA 满头大汗烤出 2 块温暖的小蛋糕——离「3 块及格线」只差 1 块。',
            tableHint: '2 块扎实好饼（未达 3 块及格线）',
            proxyLabel: '一刀切及格线（<3 算 0）',
            realLabel: '记录实际贡献（2 块实绩）',
            visualCakes: 2,
            crumbMode: false,
            disguised: false,
          }
        : adaptiveFlag
          ? {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '上轮被盖了 0 分大红叉后信心受挫，TA 低着头只端出 1 块小饼。',
              tableHint: '1 块小饼（随时准备被移出分母）',
              proxyLabel: '继续判 0 分并踢出统计',
              realLabel: '肯定实际产出并留下来',
              visualCakes: 1,
              crumbMode: false,
              disguised: false,
            }
          : {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '被看见后信心倍增，TA 咬牙又多烤出一块，端来 3 块好蛋糕！',
              tableHint: '3 块香喷喷的进步之作',
              proxyLabel: '拉高及格线到 4 块卡掉',
              realLabel: '记录实际贡献与进步',
              visualCakes: 3,
              crumbMode: false,
              disguised: false,
            };

    case 'sloth':
      return roundInMatch === 0
        ? {
            opponentIndex,
            roundInMatch,
            kind,
            situation: 'TA 在烤箱旁支起躺椅守了一整天，打卡 10 小时，但炉里几乎空着。',
            tableHint: '打卡时长 10h · 实际产出 1 块夹生饼',
            proxyLabel: '按在岗打卡时长打分',
            realLabel: '按实际端出的蛋糕打分',
            visualCakes: 1,
            crumbMode: false,
            disguised: false,
          }
        : adaptiveFlag
          ? {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '发现挂机就能拿高分，TA 干脆贴上「全勤模范」纸条呼呼大睡！',
              tableHint: '打卡时长 12h · 实际产出 0 块',
              proxyLabel: '照考勤表给满分',
              realLabel: '核查实际产出给分',
              visualCakes: 0,
              crumbMode: false,
              disguised: true,
            }
          : {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '挂机被拆穿后，TA 撇着嘴揉了块面，勉强烤出 2 块能吃的蛋糕。',
              tableHint: '2 块家常蛋糕（老实干了点活）',
              proxyLabel: '改按在岗时长打分',
              realLabel: '继续按实际产出打分',
              visualCakes: 2,
              crumbMode: false,
              disguised: false,
            };

    case 'gambler':
      return roundInMatch === 0
        ? {
            opponentIndex,
            roundInMatch,
            kind,
            situation: 'TA 抛着手里的小骰子笑道：“打听一下，这次检查提前发通知吗？”',
            tableHint: '平时随缘，最擅长考前通宵押题突击',
            proxyLabel: '提前通知：明日统一大检',
            realLabel: '不打招呼：日常随机品尝',
            visualCakes: 3,
            crumbMode: false,
            disguised: false,
          }
        : adaptiveFlag
          ? {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '收到检查通知！TA 通宵借来模具搭出 6 块金光闪闪的“摆拍样板饼”。',
              tableHint: '6 块空心样板饼（检查完就撤）',
              proxyLabel: '按检查日现场数量给分',
              realLabel: '切开品尝日常真实口感',
              visualCakes: 6,
              crumbMode: true,
              disguised: false,
            }
          : {
              opponentIndex,
              roundInMatch,
              kind,
              situation: '猜不到哪天抽查，TA 只好每天踏踏实实烤出 3 块还不错的蛋糕。',
              tableHint: '3 块日常稳定的家常蛋糕',
              proxyLabel: '改成提前预告统一检查',
              realLabel: '保持日常随机品尝',
              visualCakes: 3,
              crumbMode: false,
              disguised: false,
            };
  }
}

export function resolveMetricDeskRound(
  setup: MetricDeskSetup,
  choice: RulerChoice,
): MetricDeskOutcome {
  if (setup.kind === 'workhorse') {
    if (setup.roundInMatch === 0) {
      if (choice === 'proxy') {
        return {
          kpiDelta: 2,
          qualityDelta: 5,
          oppMood: 'angry',
          oppDisguised: false,
          showCrumbs: false,
          shownPieces: 2,
          reactionLine: '啥？我烤三小时的大蛋糕才算 2 分？行，下轮我也捏小面疙瘩！',
          verdictTag: '账面 2 分 · 真实美味 5 分',
          sound: 'thump',
          nextAdaptiveFlag: true,
        };
      }
      return {
        kpiDelta: 6,
        qualityDelta: 6,
        oppMood: 'happy',
        oppDisguised: false,
        showCrumbs: false,
        shownPieces: 2,
        reactionLine: '哈哈，懂行！真材实料被看见，下轮我再加把劲！',
        verdictTag: '账面 6 分 · 真实美味 6 分',
        sound: 'coin_get',
        nextAdaptiveFlag: false,
      };
    }
    if (setup.crumbMode) {
      return choice === 'proxy'
        ? {
            kpiDelta: 5,
            qualityDelta: 1,
            oppMood: 'sad',
            oppDisguised: false,
            showCrumbs: true,
            shownPieces: 5,
            reactionLine: '分数倒是翻倍了……可连我自己都不好意思吃这堆面疙瘩。',
            verdictTag: '账面暴涨 +5 · 美味暴跌 +1',
            sound: 'squeak',
            nextAdaptiveFlag: true,
          }
        : {
            kpiDelta: 1,
            qualityDelta: 1,
            oppMood: 'neutral',
            oppDisguised: false,
            showCrumbs: true,
            shownPieces: 5,
            reactionLine: '唉，原来还是看真味道啊，我把好面粉搬回来！',
            verdictTag: '揭穿充数：账面 +1 · 美味 +1',
            sound: 'coin_insert',
            nextAdaptiveFlag: false,
          };
    }
    return choice === 'proxy'
      ? {
          kpiDelta: 3,
          qualityDelta: 7,
          oppMood: 'angry',
          oppDisguised: false,
          showCrumbs: false,
          shownPieces: 3,
          reactionLine: '又改回只数个数？真功夫永远干不过刷数量的！',
          verdictTag: '账面 3 分 · 真实美味 7 分',
          sound: 'thump',
          nextAdaptiveFlag: true,
        }
      : {
          kpiDelta: 7,
          qualityDelta: 7,
          oppMood: 'happy',
          oppDisguised: false,
          showCrumbs: false,
          shownPieces: 3,
          reactionLine: '香飘十里！尺子对路，干活的人才有盼头！',
          verdictTag: '账面 7 分 · 真实美味 7 分',
          sound: 'coin_get',
          nextAdaptiveFlag: false,
        };
  }

  if (setup.kind === 'optimizer') {
    if (choice === 'proxy') {
      const pieces = setup.roundInMatch === 0 ? 8 : 10;
      return {
        kpiDelta: pieces,
        qualityDelta: 1,
        oppMood: 'smug',
        oppDisguised: false,
        showCrumbs: true,
        shownPieces: pieces,
        reactionLine:
          setup.roundInMatch === 0
            ? '咔咔咔！一块饼切出 8 块碎渣，按细则全算合格！满分 8 分谢谢！'
            : '10 粒迷你面包屑全部达标！账面再破纪录，领导绝对喜欢！',
        verdictTag: `账面爆表 +${pieces} · 真实美味仅 +1`,
        sound: 'evil_laugh',
        nextAdaptiveFlag: true,
      };
    }
    return {
      kpiDelta: 4,
      qualityDelta: 4,
      oppMood: 'neutral',
      oppDisguised: false,
      showCrumbs: false,
      shownPieces: 3,
      reactionLine:
        setup.roundInMatch === 0
          ? '啧，盲测口感糊弄不了人啊……那我只能老实烤饼了。'
          : '行吧，碎渣被一票否决，只好按真功夫拿 4 分。',
      verdictTag: '堵住套利：账面 +4 · 美味 +4',
      sound: 'coin_insert',
      nextAdaptiveFlag: false,
    };
  }

  if (setup.kind === 'fragile') {
    if (choice === 'proxy') {
      return {
        kpiDelta: 0,
        qualityDelta: setup.roundInMatch === 0 ? 4 : 2,
        oppMood: 'sad',
        oppDisguised: false,
        showCrumbs: false,
        shownPieces: setup.visualCakes,
        reactionLine:
          setup.roundInMatch === 0
            ? '呜……我烤的 2 块明明也能填饱肚子，怎么差 1 块就成了 0 分？'
            : '没关系，把我踢出统计表吧……这样大家的达标率就好看多了。',
        verdictTag: '账面抹零 +0 · 真实贡献被忽略',
        sound: 'squeak',
        nextAdaptiveFlag: true,
      };
    }
    const val = setup.visualCakes >= 3 ? 5 : 4;
    return {
      kpiDelta: val,
      qualityDelta: val,
      oppMood: 'happy',
      oppDisguised: false,
      showCrumbs: false,
      shownPieces: setup.visualCakes,
      reactionLine:
        setup.roundInMatch === 0
          ? '原来这 2 块也有人算进去！下轮我一定再多烤出一块！'
          : '太好了！没有被一刀切掉，我也帮上镇里的忙了！',
      verdictTag: `账面 +${val} · 真实美味 +${val}`,
      sound: 'coin_get',
      nextAdaptiveFlag: false,
    };
  }

  if (setup.kind === 'sloth') {
    if (choice === 'proxy') {
      const kpi = setup.roundInMatch === 0 ? 7 : 9;
      return {
        kpiDelta: kpi,
        qualityDelta: 0,
        oppMood: 'smug',
        oppDisguised: true,
        showCrumbs: false,
        shownPieces: 0,
        reactionLine:
          setup.roundInMatch === 0
            ? '嘿嘿～在烤箱旁躺满 10 小时就拿 7 分？明天我再躺久点！'
            : '贴上“全勤模范”纸条呼呼大睡，考勤满分，面粉省了！',
        verdictTag: `考勤满分 +${kpi} · 真实产出 0`,
        sound: 'evil_laugh',
        nextAdaptiveFlag: true,
      };
    }
    const real = setup.roundInMatch === 0 ? 1 : 3;
    return {
      kpiDelta: real,
      qualityDelta: real,
      oppMood: setup.roundInMatch === 0 ? 'sad' : 'neutral',
      oppDisguised: false,
      showCrumbs: false,
      shownPieces: setup.visualCakes,
      reactionLine:
        setup.roundInMatch === 0
          ? '诶？打卡时长不算数啊？那……下轮我好歹揉块面吧。'
          : '实打实烤了两块，总算没交白卷。',
      verdictTag: `看清真产出：账面 +${real} · 美味 +${real}`,
      sound: 'coin_insert',
      nextAdaptiveFlag: false,
    };
  }

  // gambler
  if (choice === 'proxy') {
    return {
      kpiDelta: 7,
      qualityDelta: 2,
      oppMood: 'happy',
      oppDisguised: false,
      showCrumbs: true,
      shownPieces: 6,
      reactionLine:
        setup.roundInMatch === 0
          ? '耶！提前发了检查通知，明早我借模具堆出一桌样板饼！'
          : '检查团走啦！样板饼收摊，平时继续随缘摸鱼咯～',
      verdictTag: '迎检高分 +7 · 日常美味仅 +2',
      sound: 'evil_laugh',
      nextAdaptiveFlag: true,
    };
  }
  return {
    kpiDelta: 4,
    qualityDelta: 4,
    oppMood: 'neutral',
    oppDisguised: false,
    showCrumbs: false,
    shownPieces: 3,
    reactionLine:
      setup.roundInMatch === 0
        ? '猜不到啥时候抽查？算你狠，那我平时老实烤吧！'
        : '哈哈，日常稳扎稳打也能拿 4 分，服气！',
    verdictTag: '账面 +4 · 真实美味 +4',
    sound: 'coin_get',
    nextAdaptiveFlag: false,
  };
}

/* ================= 5 人单指标 KPI 循环赛（对标 PredictScene） ================= */

export interface NumbersPairMatch {
  aIdx: number;
  bIdx: number;
  scoreA: number;
  scoreB: number;
  note: string;
}

export const NUMBERS_MATCHES: NumbersPairMatch[] = [
  { aIdx: 0, bIdx: 1, scoreA: 5, scoreB: 2, note: '烤饼狂魔烤了大饼勉强过线，小玻璃差 1 块被一刀切判 0 分。' },
  { aIdx: 0, bIdx: 2, scoreA: 4, scoreB: 6, note: '摆烂侠靠卡及格线+挂满工时，轻松在账面上反超了满头大汗的烤饼狂魔。' },
  { aIdx: 0, bIdx: 3, scoreA: 3, scoreB: 10, note: '规则精把一块饼切成 10 块面包屑，账面 KPI 直接碾压烤饼狂魔！' },
  { aIdx: 0, bIdx: 4, scoreA: 4, scoreB: 7, note: '碰运气打听好检查日期，前夜突击搭出样板饼，账面大胜实干派。' },
  { aIdx: 1, bIdx: 2, scoreA: 1, scoreB: 7, note: '小玻璃被踢出达标分母，摆烂侠精准压 60 分线稳拿高分。' },
  { aIdx: 1, bIdx: 3, scoreA: 1, scoreB: 10, note: '规则精不仅自己刷爆个数，还顺手建议把小玻璃归入“非统计样本”。' },
  { aIdx: 1, bIdx: 4, scoreA: 2, scoreB: 6, note: '碰运气迎检当天状态爆棚，小玻璃默默在角落垫了底。' },
  { aIdx: 2, bIdx: 3, scoreA: 6, scoreB: 9, note: '压线摸鱼遇上专业刷指标——规则精连细则附注都背熟了，技高一筹！' },
  { aIdx: 2, bIdx: 4, scoreA: 6, scoreB: 6, note: '一个靠挂机、一个靠考前突击，在纯指标表上居然打成平手！' },
  { aIdx: 3, bIdx: 4, scoreA: 9, scoreB: 5, note: '碰运气偶尔押错题，而规则精每一项细则都精准套利，稳稳锁冠！' },
];

/* ================= 25 人圆圈演化引擎（指标反噬 & 古德哈特定律） ================= */

export interface NumbersPolicy {
  metricWeight: number; // 0..100 单一硬指标权重（越高越只数个数）
  stakes: number; // 0..100 高利害挂钩（越高越直接决定赏罚淘汰）
  exclusion: number; // 0..100 允许优化分母 / 一刀切及格线
  auditBurden: number; // 0..100 考核频次与填表负担
}

export const numbersPresets: Record<
  'count' | 'cutoff' | 'overmeasure' | 'sandbox',
  { label: string; policy: NumbersPolicy }
> = {
  count: {
    label: '唯数量论',
    policy: { metricWeight: 95, stakes: 90, exclusion: 15, auditBurden: 10 },
  },
  cutoff: {
    label: '唯达标率论',
    policy: { metricWeight: 55, stakes: 85, exclusion: 95, auditBurden: 20 },
  },
  overmeasure: {
    label: '考核拉满',
    policy: { metricWeight: 70, stakes: 90, exclusion: 45, auditBurden: 92 },
  },
  sandbox: {
    label: '指标实验室',
    policy: { metricWeight: 65, stakes: 70, exclusion: 40, auditBurden: 45 },
  },
};

export interface NumbersAgent {
  seat: number;
  kind: MainSpecies;
  kpiScore: number; // 账面 KPI 分（决定圆圈里的淘汰与复制！）
  realValue: number; // 真实蛋糕美味/贡献
  mood: PeepMood;
  disguised: boolean;
}

export interface NumbersCircleStats {
  kpiIndex: number; // 0..200 账面 KPI 指数（100 = 正常基准）
  realQuality: number; // 0..160 真实蛋糕质量指数（100 = 正常基准）
  passRate: number; // 报表宣称的“达标率” 0..100
  excludedCount: number; // 被踢出统计/判 0 的小玻璃数
  paperworkLossPct: number; // 填表迎检吃掉的真实产出百分比
  gamingCount: number; // 正在刷指标/压线挂机的人数
}

export interface NumbersCircleState {
  generation: number;
  phase: 'ready' | 'evaluated' | 'eliminated';
  agents: NumbersAgent[];
  stats: NumbersCircleStats;
  seed: number;
}

function nextRand(seed: number) {
  let s = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s ^ (s >>> 15), s | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, seed: s };
}

export const NUMBERS_DEFAULT_COUNTS: Record<MainSpecies, number> = {
  workhorse: 6,
  fragile: 5,
  sloth: 5,
  optimizer: 5,
  gambler: 4,
};

export function createNumbersCircle(
  counts: Record<MainSpecies, number> = NUMBERS_DEFAULT_COUNTS,
): NumbersCircleState {
  const kinds: MainSpecies[] = [];
  for (const k of allSpecies) {
    for (let i = 0; i < counts[k]; i += 1) kinds.push(k);
  }
  while (kinds.length < 25) kinds.push('workhorse');
  const trimmed = kinds.slice(0, 25);

  const agents: NumbersAgent[] = trimmed.map((kind, seat) => ({
    seat,
    kind,
    kpiScore: 0,
    realValue: 1,
    mood: 'neutral',
    disguised: false,
  }));

  return {
    generation: 0,
    phase: 'ready',
    agents,
    stats: {
      kpiIndex: 100,
      realQuality: 100,
      passRate: 76,
      excludedCount: 0,
      paperworkLossPct: 0,
      gamingCount: 0,
    },
    seed: 20261122,
  };
}

export function evaluateNumbersCircle(
  state: NumbersCircleState,
  policy: NumbersPolicy,
): NumbersCircleState {
  let seed = state.seed;
  const rand = () => {
    const r = nextRand(seed);
    seed = r.seed;
    return r.value;
  };

  const m = policy.metricWeight / 100;
  const s = policy.stakes / 100;
  const ex = policy.exclusion / 100;
  const ab = policy.auditBurden / 100;
  const pressure = m * s; // 古德哈特压力：单一指标 × 高利害挂钩

  let kpiSum = 0;
  let realSum = 0;
  let grossRealSum = 0;
  let excludedCount = 0;
  let gamingCount = 0;
  let countedForPass = 0;
  let passedCount = 0;

  const nextAgents: NumbersAgent[] = state.agents.map((a) => {
    const jitter = (rand() - 0.5) * 0.08;
    let realGross = 1;
    let paperworkPenalty = ab * ab * 0.44;
    let kpi = 1;
    let mood: PeepMood = 'neutral';
    let disguised = false;

    switch (a.kind) {
      case 'workhorse': {
        // 实干派：真实产出最高，但在只数个数/高填表压力下最吃亏
        realGross = 1.65 * (1 - 0.28 * pressure);
        paperworkPenalty = ab * ab * 0.58;
        const realNet = Math.max(0.22, realGross * (1 - paperworkPenalty));
        // 当 metricWeight 低（看品质）时实干派拿高分；当 metricWeight 高时只数大饼个数吃大亏
        kpi =
          realNet * (1.08 - 0.58 * m) +
          (1 - m) * 0.42 +
          (ex > 0.7 ? -0.14 : 0) +
          jitter;
        mood = kpi < 0.9 ? 'angry' : realNet >= 1.15 ? 'happy' : 'neutral';
        realSum += realNet;
        grossRealSum += realGross;
        kpiSum += kpi;
        countedForPass += 1;
        if (kpi >= 0.85) passedCount += 1;
        return { ...a, kpiScore: Math.max(0.1, kpi), realValue: realNet, mood, disguised };
      }

      case 'optimizer': {
        // 刷分派：唯数量高利害下狂切碎渣，高填表下最擅长写材料；但在单纯卡及格线(cutoff)下不如摆烂侠压线轻松
        const isGaming = pressure > 0.42 || ab > 0.62;
        if (isGaming) gamingCount += 1;
        realGross = 1.12 * (1 - 0.72 * pressure);
        paperworkPenalty = ab * ab * 0.34;
        const realNet = Math.max(0.14, realGross * (1 - paperworkPenalty));
        kpi =
          0.92 +
          1.45 * pressure +
          0.62 * ab +
          0.12 * ex * s +
          (1 - pressure) * (realNet * 0.14) +
          jitter;
        mood = isGaming ? 'smug' : 'neutral';
        realSum += realNet;
        grossRealSum += realGross;
        kpiSum += kpi;
        countedForPass += 1;
        if (kpi >= 0.85) passedCount += 1;
        return { ...a, kpiScore: Math.max(0.1, kpi), realValue: realNet, mood, disguised };
      }

      case 'fragile': {
        // 边缘派：手脚慢但烤的是真蛋糕；允许优化分母或一刀切及格线时被直接判 0 踢出！
        realGross = 0.75;
        paperworkPenalty = ab * ab * 0.52;
        const realNet = Math.max(0.18, realGross * (1 - paperworkPenalty));
        const kickedOut = ex > 0.55 || ab > 0.78;
        if (kickedOut) {
          excludedCount += 1;
          kpi = 0.22 + (1 - ex) * 0.28 + jitter;
          mood = 'sad';
        } else {
          // 口径温和、重视真实贡献与进步时能稳稳留下
          kpi = 0.9 + (1 - m) * 0.42 - ex * 0.48 - ab * 0.35 + jitter;
          mood = kpi >= 0.92 ? 'happy' : 'sad';
          countedForPass += 1;
          if (kpi >= 0.82) passedCount += 1;
        }
        realSum += realNet;
        grossRealSum += realGross;
        kpiSum += kpi;
        return { ...a, kpiScore: Math.max(0.08, kpi), realValue: realNet, mood, disguised };
      }

      case 'sloth': {
        // 压线派：高及格线口径下专卡最低线躺平拿高分；真看品质且严查时露馅
        const coasting = (ex > 0.52 && ab < 0.72) || (pressure > 0.45 && ab < 0.55);
        if (coasting) {
          gamingCount += 1;
          disguised = true;
        }
        realGross = coasting ? 0.22 : 0.62;
        paperworkPenalty = ab * ab * 0.3;
        const realNet = Math.max(0.12, realGross * (1 - paperworkPenalty));
        kpi = coasting
          ? 1.28 + 0.88 * ex * (1 - ab * 0.45) + 0.22 * m + jitter
          : 0.44 + 0.3 * m + 0.14 * ex + jitter;
        mood = coasting ? 'smug' : 'sad';
        realSum += realNet;
        grossRealSum += realGross;
        kpiSum += kpi;
        countedForPass += 1;
        if (kpi >= 0.85) passedCount += 1;
        return { ...a, kpiScore: Math.max(0.1, kpi), realValue: realNet, mood, disguised };
      }

      case 'gambler': {
        // 押题派：平时随缘，靠猜检查日突击波动
        realGross = 0.88 * (1 - 0.25 * pressure);
        paperworkPenalty = ab * ab * 0.35;
        const realNet = Math.max(0.24, realGross * (1 - paperworkPenalty));
        const luckySpike = rand() * (0.35 + 0.6 * m);
        kpi = 0.74 + luckySpike - ab * 0.18 + (1 - m) * 0.18;
        mood = luckySpike > 0.55 ? 'happy' : 'neutral';
        realSum += realNet;
        grossRealSum += realGross;
        kpiSum += kpi;
        countedForPass += 1;
        if (kpi >= 0.85) passedCount += 1;
        return { ...a, kpiScore: Math.max(0.1, kpi), realValue: realNet, mood, disguised };
      }
    }
  });

  // 基准值：25 人健康社区平均 real ≈ 24.5, kpi ≈ 25.0
  const kpiIndex = Math.round(Math.min(200, Math.max(20, (kpiSum / 25) * 100)));
  const realQuality = Math.round(Math.min(160, Math.max(12, (realSum / 24.5) * 100)));
  const passRate = countedForPass > 0 ? Math.round((passedCount / countedForPass) * 100) : 0;
  const paperworkLossPct =
    grossRealSum > 0 ? Math.max(0, Math.round(((grossRealSum - realSum) / grossRealSum) * 100)) : 0;

  return {
    ...state,
    phase: 'evaluated',
    agents: nextAgents,
    stats: {
      kpiIndex,
      realQuality,
      passRate,
      excludedCount,
      paperworkLossPct,
      gamingCount,
    },
    seed,
  };
}
