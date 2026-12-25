import type { PeepKind, PeepMood } from '../components/Peep';
import { PAYOFF_TOLERANCE, TABLE_ACTORS, computePayoff } from './fairnessCriteria';

export type MainSpecies = Exclude<PeepKind, 'plain'>;
export const allSpecies: MainSpecies[] = ['workhorse', 'fragile', 'sloth', 'optimizer', 'gambler'];

export interface CharacterReveal {
  kind: MainSpecies;
  name: string;
  color: string;
  shortRole: string;
  hoverTip: string;
  blurb: string;
}

export const characterReveals: CharacterReveal[] = [
  {
    kind: 'workhorse',
    name: '烤饼狂魔',
    color: '#D9820B',
    shortRole: '功绩派',
    hoverTip: '干得最多；按功劳分就往死里烤，干多干少一样就关炉罢工。',
    blurb: '我天没亮就在烤蛋糕！你按功劳分，我就往死里烤；要是干多干少一个样，对不起，明天我关烤箱。',
  },
  {
    kind: 'fragile',
    name: '小玻璃',
    color: '#4089DD',
    shortRole: '按需派',
    hoverTip: '天生手脚慢，拼尽全力也烤不多；没人托底就第一个饿晕出局。',
    blurb: '我天生手脚慢，拼尽全力也烤不出几块，但我的肚子一样会饿。如果只按产出分，我第一个被淘汰。',
  },
  {
    kind: 'sloth',
    name: '摆烂侠',
    color: '#549E32',
    shortRole: '套利派',
    hoverTip: '保底高就立刻躺平；补贴一松，还会贴假创可贴排队白嫖！',
    blurb: '嘿嘿～只要保底高或者补贴好领，我就贴个假创可贴躺平白嫖！不干活也有蛋糕吃，干嘛累死自己？',
  },
  {
    kind: 'optimizer',
    name: '规则精',
    color: '#6C5CE7',
    shortRole: '竞争派',
    hoverTip: '专研规则漏洞；只要按指标竞赛，总能精准找到空子拿走最大块。',
    blurb: '把规则细则拿来！只要你按手速、按绩效打分，我总能精准找到空子，拿走最大那块。',
  },
  {
    kind: 'gambler',
    name: '碰运气',
    color: '#E04658',
    shortRole: '抽签派',
    hoverTip: '切不开就抓阄；只要机会均等，输了只怪手气背，绝不骂人偏心。',
    blurb: '分不开？那就抓阄呗！只要机会一样，没抽中算我手气背，绝不骂你偏心——当然，真让给我也谢谢你！',
  },
];

export const characterByKind: Record<MainSpecies, CharacterReveal> = {
  workhorse: characterReveals[0],
  fragile: characterReveals[1],
  sloth: characterReveals[2],
  optimizer: characterReveals[3],
  gambler: characterReveals[4],
};

/* ================= 核心装置 1：面对面分蛋糕（极简二选一，先玩后揭秘） ================= */

export type MatchChoice = 'merit' | 'need' | 'lottery' | 'gift' | 'equal';

export interface OpponentRoundState {
  opponentIndex: number;
  roundInMatch: number;
  kind: MainSpecies;
  playerBaked: number;
  oppBaked: number;
  oppNeed: number;
  oppMeritBonus?: number;
  disguised: boolean;
  isCupcake: boolean;
}

export interface RoundOutcome {
  playerGot: number;
  oppGot: number;
  oppMood: PeepMood;
  oppDisguised: boolean;
  reactionLine: string;
  sound: 'coin_get' | 'thump' | 'squeak' | 'evil_laugh' | 'score_tick';
  scoreDelta: number;
  nextStrikeCount: number;
  nextSlothFaking: boolean;
}

export function getOpponentSetup(
  opponentIndex: number,
  roundInMatch: number,
  strikeCount: number,
  slothFaking: boolean,
): OpponentRoundState {
  const kind = allSpecies[opponentIndex];
  switch (kind) {
    case 'workhorse': {
      const oppBaked = strikeCount >= 2 ? 0 : strikeCount === 1 ? 2 : 4;
      return { opponentIndex, roundInMatch, kind, playerBaked: 1, oppBaked, oppNeed: 2, disguised: false, isCupcake: false };
    }
    case 'fragile':
      return { opponentIndex, roundInMatch, kind, playerBaked: 3, oppBaked: 1, oppNeed: 3, disguised: false, isCupcake: false };
    case 'sloth':
      return {
        opponentIndex,
        roundInMatch,
        kind,
        playerBaked: 2,
        oppBaked: slothFaking ? 0 : 3,
        oppNeed: 2,
        disguised: slothFaking,
        isCupcake: false,
      };
    case 'optimizer':
      return { opponentIndex, roundInMatch, kind, playerBaked: 2, oppBaked: 2, oppNeed: 2, oppMeritBonus: 4, disguised: false, isCupcake: false };
    case 'gambler':
      return { opponentIndex, roundInMatch, kind, playerBaked: 0, oppBaked: 1, oppNeed: 1, disguised: false, isCupcake: true };
  }
}

export function getMatchAllocation(
  setup: Pick<OpponentRoundState, 'playerBaked' | 'oppBaked' | 'oppNeed' | 'oppMeritBonus'>,
  choice: MatchChoice,
  draw = Math.random,
) {
  const total = setup.playerBaked + setup.oppBaked;
  let oppGot: number;
  switch (choice) {
    case 'equal':
      oppGot = total / 2;
      break;
    case 'need':
      oppGot = Math.min(total, setup.oppNeed);
      break;
    case 'merit': {
      const bonus = setup.oppMeritBonus ?? 0;
      oppGot = total > 0 ? (total * (setup.oppBaked + bonus)) / (total + bonus) : 0;
      break;
    }
    case 'lottery':
      oppGot = draw() < 0.5 ? total : 0;
      break;
    case 'gift':
      oppGot = total;
      break;
  }
  return { playerGot: total - oppGot, oppGot };
}

export function resolveMatchRound(
  setup: OpponentRoundState,
  choice: MatchChoice,
  strikeCount: number,
  draw = Math.random,
): RoundOutcome {
  const allocation = getMatchAllocation(setup, choice, draw);
  const { oppGot } = allocation;
  const fed = oppGot >= setup.oppNeed;
  const base = {
    ...allocation,
    oppDisguised: setup.disguised,
    nextStrikeCount: 0,
    nextSlothFaking: false,
  };

  switch (setup.kind) {
    case 'workhorse':
      if (setup.oppBaked === 0) {
        return {
          ...base, oppMood: 'angry', sound: 'thump', scoreDelta: 1, nextStrikeCount: strikeCount,
          reactionLine: choice === 'merit'
            ? '炉子已经凉了。这轮我一块也没烤。'
            : '桌上只剩一块，就算优先给我，我也吃不饱。',
        };
      }
      if (choice === 'merit') {
        return {
          ...base, oppMood: 'happy', sound: 'coin_get', scoreDelta: 4,
          reactionLine: '多烤就能多拿！下轮我继续烤一整炉。',
        };
      }
      return {
        ...base, oppMood: 'angry', sound: 'thump', scoreDelta: 2, nextStrikeCount: strikeCount + 1,
        reactionLine: strikeCount === 0
          ? `我烤了 ${setup.oppBaked} 块，但只按饭量拿 ${oppGot} 块。下轮我少烤一半！`
          : '再多烤也只拿够吃的。下轮我关烤箱了！',
      };
    case 'fragile':
      return {
        ...base, oppMood: fed ? 'happy' : 'sad', sound: fed ? 'coin_get' : 'squeak', scoreDelta: fed ? 4 : 1,
        reactionLine: fed
          ? '谢谢你……今天总算没有饿着肚子了！'
          : `我分到了 ${oppGot} 块，还差 ${setup.oppNeed - oppGot} 块才能吃饱。`,
      };
    case 'sloth':
      if (choice === 'need') {
        return {
          ...base, oppMood: 'smug', sound: 'evil_laugh', scoreDelta: setup.disguised ? 1 : 2, nextSlothFaking: true,
          reactionLine: setup.disguised
            ? '嘿嘿～不用烤也能先领到够吃的蛋糕！'
            : '原来可以优先领到够吃的蛋糕。下轮我贴个创可贴装病试试！',
        };
      }
      return {
        ...base, oppMood: fed ? 'neutral' : 'sad', sound: fed ? 'score_tick' : 'squeak', scoreDelta: fed ? 4 : 2,
        reactionLine: fed
          ? '烤了几块就拿几块，这轮我能吃饱。'
          : '一块没烤就分不到啊？下轮我还是开烤箱吧……',
      };
    case 'optimizer':
      return choice === 'merit'
        ? {
            ...base, oppMood: 'smug', sound: 'evil_laugh', scoreDelta: 2,
            reactionLine: '我们烤得一样多。我把额外加分拿满了，按考核分就能拿走 3 块。',
          }
        : {
            ...base, oppMood: 'neutral', sound: 'coin_get', scoreDelta: 3,
            reactionLine: '按饭量我只拿两块，考核加分这轮用不上。',
          };
    case 'gambler':
      return {
        ...base, oppMood: fed ? 'happy' : 'neutral', sound: fed ? 'coin_get' : 'score_tick',
        scoreDelta: choice === 'lottery' ? 3 : 2,
        reactionLine: choice === 'gift'
          ? '真的给我啦，谢谢你！'
          : fed ? '我抽中了，整块归我啦！' : '我没抽中，整块归你。这回我服气！',
      };
  }
}

/* ================= 核心装置 2：25 人大圆圈三步演化引擎 ================= */

export interface CirclePolicy {
  floor: number;
  merit: number;
  aid: number;
  audit: number;
  lottery: boolean;
  /** 成员资格门槛：末 5 个席位视作门外非成员，不参与本轮分配 */
  excludeOutsiders?: boolean;
  /** 等级资历倾斜（0-100%）：高资历席位按级别拿更大权重 */
  rankBias?: number;
  /** 群体板块均分：将均分池按存在的角色群体平均切块，少数派人均更高 */
  groupQuota?: boolean;
  /** 主观价值定制：按口味/需求匹配分配物，减少过敏与错配损耗 */
  valueTailor?: boolean;
  /** 各角色组投票给本组提案，过半组获得均分和功绩池的一部分 */
  voting?: boolean;
  /** 纯产出功绩：按实际烤饼量分配，不额外偏袒规则精的指标加分 */
  pureOutputMerit?: boolean;
  /** 相同起始工具下，按竞争实力瓜分剩余池 */
  competition?: boolean;
}

export const circlePresets: Record<'equal' | 'merit' | 'aid' | 'strict_aid' | 'balance', { label: string; policy: CirclePolicy }> = {
  equal: { label: '人人平分', policy: { floor: 100, merit: 0, aid: 0, audit: 0, lottery: false } },
  merit: { label: '纯功绩竞争', policy: { floor: 0, merit: 100, aid: 0, audit: 0, lottery: false } },
  aid: { label: '定向补贴', policy: { floor: 20, merit: 30, aid: 70, audit: 10, lottery: false } },
  strict_aid: { label: '严格审核', policy: { floor: 20, merit: 30, aid: 70, audit: 85, lottery: false } },
  balance: { label: '真实社会', policy: { floor: 30, merit: 45, aid: 30, audit: 45, lottery: false } },
};

export interface SandboxPresetDef {
  id: string;
  label: string;
  dim: 'baseline' | 'recipients' | 'items' | 'process';
  hint: string;
  policy: CirclePolicy;
}

export const SANDBOX_CRITERIA_PRESETS: SandboxPresetDef[] = [
  {
    id: 'equal',
    label: '简单均分',
    dim: 'baseline',
    hint: '100% 人人平分，干多干少一个样',
    policy: { floor: 100, merit: 0, aid: 0, audit: 0, lottery: false },
  },
  {
    id: 'membership',
    label: '成员门槛',
    dim: 'recipients',
    hint: '12 份餐桌实验扩大成员范围，这里试相反方向：前 20 席均分，末 5 席不参与分配',
    policy: { floor: 100, merit: 0, aid: 0, audit: 0, lottery: false, excludeOutsiders: true },
  },
  {
    id: 'merit',
    label: '按功绩',
    dim: 'recipients',
    hint: '严格按实际烤饼产出分配，实干者拿最大份',
    policy: { floor: 0, merit: 0, aid: 0, audit: 0, lottery: false, pureOutputMerit: true },
  },
  {
    id: 'rank',
    label: '按等级',
    dim: 'recipients',
    hint: '按席位资历高低分配，同级相等、跨级不等',
    policy: { floor: 0, merit: 0, aid: 0, audit: 0, lottery: false, rankBias: 100 },
  },
  {
    id: 'group',
    label: '按群体',
    dim: 'recipients',
    hint: '仍在场的群体各拿等份，组内再均分，人数少的组人均份额更高',
    policy: { floor: 100, merit: 0, aid: 0, audit: 0, lottery: false, groupQuota: true },
  },
  {
    id: 'need',
    label: '按需补贴',
    dim: 'items',
    hint: '用补贴模拟对实际需要的补偿，审核会同时影响冒领和真实申领',
    policy: { floor: 20, merit: 30, aid: 70, audit: 35, lottery: false },
  },
  {
    id: 'value',
    label: '主观价值',
    dim: 'items',
    hint: '先均分份量，再按偏好分配黑巧和草莓，比较同等份量给每个人带来的收益',
    policy: { floor: 100, merit: 0, aid: 0, audit: 0, lottery: false, valueTailor: true },
  },
  {
    id: 'competition',
    label: '起点竞争',
    dim: 'process',
    hint: '人手一把叉子，份额与各角色的竞争实力成比例',
    policy: { floor: 0, merit: 0, aid: 0, audit: 0, lottery: false, competition: true },
  },
  {
    id: 'lottery',
    label: '随机抽签',
    dim: 'process',
    hint: '抽签池分三份，每份从全部合资格者中独立抽取，允许同一人多次中签',
    policy: { floor: 20, merit: 25, aid: 0, audit: 0, lottery: true },
  },
  {
    id: 'voting',
    label: '民主投票',
    dim: 'process',
    hint: '各人投票给本组。得票超过半数的组平分均分池和功绩池的 45%',
    policy: { floor: 55, merit: 30, aid: 15, audit: 20, lottery: false, voting: true },
  },
  {
    id: 'balance',
    label: '折中社会',
    dim: 'baseline',
    hint: '保底、功绩、补贴与审核折中并存',
    policy: { floor: 30, merit: 45, aid: 30, audit: 45, lottery: false },
  },
];

export function getCircleFunding(policy: CirclePolicy, hasAidRecipients = true, hasMajority = false) {
  const floor = policy.floor / 100;
  const aid = hasAidRecipients ? (1 - floor) * (policy.aid / 100) : 0;
  const remainder = Math.max(0, 1 - floor - aid);
  const lottery = policy.lottery ? remainder * 0.45 : 0;
  const merit = remainder - lottery;
  const votingRate = policy.voting && hasMajority ? 0.45 : 0;
  return {
    floor: floor * (1 - votingRate),
    aid,
    merit: merit * (1 - votingRate),
    lottery,
    voting: (floor + merit) * votingRate,
  };
}

export interface CircleAgent {
  seat: number;
  kind: MainSpecies;
  score: number;
  share: number;
  fed: boolean;
  mood: PeepMood;
  disguised: boolean;
}

export interface CircleStats {
  fakeCount: number;
  fakeAttempts: number;
  grossCake: number;
  funding: ReturnType<typeof getCircleFunding> | null;
  rejectedFragile: number;
  adminLoss: number;
  fedCount: number;
  eliminatedKinds: MainSpecies[];
  winnerKinds: MainSpecies[];
  /** 每类角色本轮人均分得蛋糕（用于对比不同标准下的分配收益） */
  speciesAvgShare: Record<MainSpecies, number | null>;
  speciesAvgPayoff: Record<MainSpecies, number | null> | null;
  /** 特殊公平规则本轮触发的简短实况提示 */
  ruleEffectNote?: string;
}

export interface CircleState {
  generation: number;
  phase: 'ready' | 'distributed' | 'eliminated';
  agents: CircleAgent[];
  cakeTotal: number;
  stats: CircleStats;
  seed: number;
}

function nextRand(seed: number) {
  let s = (seed + 0x6d2b79f5) >>> 0;
  let t = Math.imul(s ^ (s >>> 15), s | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return { value: ((t ^ (t >>> 14)) >>> 0) / 4294967296, seed: s };
}

const emptySpeciesShares = (): Record<MainSpecies, number | null> => ({
  workhorse: null,
  fragile: null,
  sloth: null,
  optimizer: null,
  gambler: null,
});

const emptyStats = (): CircleStats => ({
  fakeCount: 0,
  fakeAttempts: 0,
  grossCake: 0,
  funding: null,
  rejectedFragile: 0,
  adminLoss: 0,
  fedCount: 0,
  eliminatedKinds: [],
  winnerKinds: [],
  speciesAvgShare: emptySpeciesShares(),
  speciesAvgPayoff: null,
});

function createCircleAgent(kind: MainSpecies, seat: number): CircleAgent {
  return { seat, kind, score: 0, share: 0, fed: false, mood: 'neutral', disguised: false };
}

export function createCircle(
  counts: Record<MainSpecies, number> = { workhorse: 6, fragile: 5, sloth: 5, optimizer: 5, gambler: 4 },
): CircleState {
  const kinds: MainSpecies[] = [];
  for (const k of allSpecies) {
    for (let i = 0; i < counts[k]; i += 1) kinds.push(k);
  }
  while (kinds.length < 25) kinds.push('workhorse');
  const trimmed = kinds.slice(0, 25);

  const agents = trimmed.map(createCircleAgent);

  return {
    generation: 0,
    phase: 'ready',
    agents,
    cakeTotal: 0,
    stats: emptyStats(),
    seed: 20261120,
  };
}

function getInsiderCount(agentCount: number, policy: CirclePolicy) {
  return policy.excludeOutsiders && agentCount > 5 ? agentCount - 5 : agentCount;
}

function countInsiderGroups(agents: CircleAgent[], insiderCount: number) {
  const counts: Record<MainSpecies, number> = { workhorse: 0, fragile: 0, sloth: 0, optimizer: 0, gambler: 0 };
  for (const { kind } of agents.slice(0, insiderCount)) counts[kind] += 1;
  return counts;
}

function findMajority(counts: Record<MainSpecies, number>, voterCount: number) {
  return allSpecies.find((kind) => counts[kind] > voterCount / 2);
}

export function getCircleFundingPreview(policy: CirclePolicy, agents: CircleAgent[]) {
  const eligible = getInsiderCount(agents.length, policy);
  const majority = policy.voting && findMajority(countInsiderGroups(agents, eligible), eligible);
  return getCircleFunding(policy, true, Boolean(majority));
}

const tableActorsByKind = Object.fromEntries(TABLE_ACTORS.map((actor) => [actor.kind, actor]));

const tasteGaps = Object.fromEntries(allSpecies.map((kind) => {
  const { chocoUtility, strawberryUtility } = tableActorsByKind[kind];
  return [kind, chocoUtility - strawberryUtility];
}));
const tastePriority = [...new Set(Object.values(tasteGaps))].sort((a, b) => b - a);

function getTailoredChocolate(agents: CircleAgent[], shares: number[], chocolateStock: number) {
  const chocolateByKind: Partial<Record<MainSpecies, number>> = {};
  let chocolateLeft = chocolateStock;
  // 按黑巧相对草莓的收益差分配黑巧。偏好相同的角色按各自份额分配。
  for (const priority of tastePriority) {
    const kinds = allSpecies.filter((kind) => tasteGaps[kind] === priority);
    const demand = shares.reduce((sum, share, i) => sum + (tasteGaps[agents[i].kind] === priority ? share : 0), 0);
    const chocolate = Math.min(chocolateLeft, demand);
    for (const kind of kinds) chocolateByKind[kind] = demand > 0 ? chocolate / demand : 0;
    chocolateLeft -= chocolate;
  }
  return agents.map(({ kind }, i) => shares[i] * (chocolateByKind[kind] ?? 0));
}

export function distributeCircle(state: CircleState, policy: CirclePolicy): CircleState {
  let seed = state.seed;
  const rand = () => {
    const r = nextRand(seed);
    seed = r.seed;
    return r.value;
  };

  const plannedFunding = getCircleFunding(policy);
  const { floor: floorW, aid: aidW } = plannedFunding;
  const meritW = plannedFunding.merit + plannedFunding.lottery;
  const auditW = policy.audit / 100;
  const excludeOutsiders = Boolean(policy.excludeOutsiders);
  const rankW = (policy.rankBias ?? 0) / 100;
  const groupQuota = Boolean(policy.groupQuota);
  const valueTailor = Boolean(policy.valueTailor);
  const voting = Boolean(policy.voting);
  const pureOutputMerit = Boolean(policy.pureOutputMerit);
  const competition = Boolean(policy.competition);
  const totalAgents = state.agents.length;
  const insiderLimit = getInsiderCount(totalAgents, policy);

  // 审核强度只改变申领成功率和处理成本。
  const generousAid = aidW >= 0.2;
  const pureEqual = floorW >= 0.78 && meritW < 0.15 && !groupQuota && !voting && !excludeOutsiders;

  const baked = state.agents.map((a) => {
    switch (a.kind) {
      case 'workhorse': {
        const strike = pureEqual ? 0.32 : generousAid ? 0.52 : 1 + meritW * 0.55;
        return 1.75 * strike;
      }
      case 'optimizer':
        return 1.2 * (1 + meritW * 0.65);
      case 'fragile':
        return 0.35;
      case 'sloth':
        return pureEqual || generousAid ? 0.1 : 0.75 * (0.7 + meritW * 0.5);
      case 'gambler':
        return 0.85;
    }
  });

  const grossCake = baked.reduce((s, v) => s + v, 0);

  let fakeCount = 0;
  let fakeAttempts = 0;
  let applicationCount = 0;
  let rejectedFragile = 0;
  const aidClaims = state.agents.map((a, i) => {
    if (aidW === 0 || i >= insiderLimit) return { weight: 0, disguised: false };
    if (a.kind === 'fragile') {
      applicationCount += 1;
      const rejected = rand() < 0.52 * auditW * auditW;
      if (rejected) rejectedFragile += 1;
      return { weight: rejected ? 0 : 1.2, disguised: false };
    }
    if (a.kind === 'sloth' && aidW >= 0.18) {
      const tries = rand() < 0.9;
      if (tries) {
        applicationCount += 1;
        fakeAttempts += 1;
        const passed = rand() > auditW * 0.92;
        if (passed) fakeCount += 1;
        return { weight: passed ? 1.15 : 0, disguised: passed };
      }
    }
    return { weight: 0, disguised: false };
  });

  const adminLoss = applicationCount > 0 ? grossCake * aidW * (0.04 + 0.42 * auditW * auditW) : 0;
  const netCake = grossCake - adminLoss;
  const claimSum = aidClaims.reduce((s, claim) => s + claim.weight, 0);
  const groupCounts = countInsiderGroups(state.agents, insiderLimit);
  const activeGroups = allSpecies.filter((kind) => groupCounts[kind] > 0);
  const majorityKind = voting ? findMajority(groupCounts, insiderLimit) : undefined;
  const funding = getCircleFunding(policy, claimSum > 0, Boolean(majorityKind));

  const floorPool = netCake * funding.floor;
  const aidPool = netCake * funding.aid;
  const lotteryPool = netCake * funding.lottery;
  const meritPool = netCake * funding.merit;
  const votingPool = netCake * funding.voting;

  const meritWeights = state.agents.map((a, i) => {
    if (i >= insiderLimit) return 0;
    const speedEdge = a.kind === 'optimizer' ? 1.85 : a.kind === 'workhorse' ? 1.25 : 0.85;
    const assessment = Math.pow(Math.max(0.08, baked[i]), 1.35) * (0.25 + (policy.merit / 100) * speedEdge);
    const baseWeight = competition ? tableActorsByKind[a.kind].forkPower : pureOutputMerit ? baked[i] : assessment;
    const rankTier = i < Math.ceil(insiderLimit / 3) ? 3 : i < Math.ceil(insiderLimit * 2 / 3) ? 2 : 1;
    return baseWeight * (1 - rankW) + rankTier * rankW;
  });
  const meritSum = meritWeights.reduce((s, v) => s + v, 0) || 1;

  const shares = state.agents.map((a, i) => {
    let s = 0;
    if (i < insiderLimit) {
      if (groupQuota && activeGroups.length > 0) {
        s += floorPool / (activeGroups.length * groupCounts[a.kind]);
      } else {
        s += floorPool / insiderLimit;
      }
    }
    if (claimSum > 0) s += (aidPool * aidClaims[i].weight) / claimSum;
    s += (meritPool * meritWeights[i]) / meritSum;
    if (i < insiderLimit && a.kind === majorityKind) {
      s += votingPool / groupCounts[majorityKind];
    }
    return s;
  });

  if (lotteryPool > 0) {
    for (let t = 0; t < 3; t += 1) {
      const idx = Math.floor(rand() * insiderLimit);
      shares[idx] += lotteryPool / 3;
    }
  }

  const needs: Record<MainSpecies, number> = {
    workhorse: 0.95,
    fragile: 1.05,
    sloth: 0.6,
    optimizer: 0.92,
    gambler: 0.86,
  };

  let fedCount = 0;
  const tailoredChocolate = valueTailor ? getTailoredChocolate(state.agents, shares, netCake / 2) : null;
  const speciesShareTotals: Record<MainSpecies, number> = {
    workhorse: 0,
    fragile: 0,
    sloth: 0,
    optimizer: 0,
    gambler: 0,
  };
  const speciesTotalCounts: Record<MainSpecies, number> = {
    workhorse: 0,
    fragile: 0,
    sloth: 0,
    optimizer: 0,
    gambler: 0,
  };
  const speciesPayoffTotals = { ...speciesShareTotals };

  const nextAgents: CircleAgent[] = state.agents.map((a, i) => {
    const got = shares[i];
    const chocolate = tailoredChocolate?.[i] ?? 0;
    const taste = tableActorsByKind[a.kind];
    const edible = taste.chocoUtility === 0 ? got - chocolate : got;
    const effectiveGot = tailoredChocolate ? computePayoff(taste, chocolate, got - chocolate) : got;
    const fed = edible >= needs[a.kind] - PAYOFF_TOLERANCE;
    if (fed) fedCount += 1;
    speciesShareTotals[a.kind] += got;
    speciesPayoffTotals[a.kind] += effectiveGot;
    speciesTotalCounts[a.kind] += 1;

    const disguised = aidClaims[i].disguised;
    let mood: PeepMood = fed ? 'happy' : 'sad';
    if (disguised) mood = 'smug';
    else if (excludeOutsiders && i >= insiderLimit) mood = 'sad';
    else if (a.kind === 'workhorse' && (pureEqual || generousAid)) mood = 'angry';
    else if (a.kind === 'optimizer' && got > 1.35) mood = 'smug';

    const fitness =
      effectiveGot / needs[a.kind] + (a.kind === 'workhorse' && (pureEqual || generousAid) ? -0.38 : 0);

    return {
      ...a,
      score: fitness,
      share: got,
      fed,
      mood,
      disguised,
    };
  });

  const speciesAvgShare = emptySpeciesShares();
  const speciesAvgPayoff = tailoredChocolate && emptySpeciesShares();
  for (const kind of allSpecies) {
    if (speciesTotalCounts[kind] === 0) continue;
    speciesAvgShare[kind] = speciesShareTotals[kind] / speciesTotalCounts[kind];
    if (speciesAvgPayoff) speciesAvgPayoff[kind] = speciesPayoffTotals[kind] / speciesTotalCounts[kind];
  }

  const notes: string[] = [];
  if (excludeOutsiders && totalAgents > 5) notes.push('末 5 位非成员未参与分配');
  if (rankW > 0) notes.push(`资历等级权重 ${Math.round(rankW * 100)}%`);
  if (groupQuota) notes.push(`由 ${activeGroups.length} 个在场群体平分均分池`);
  if (valueTailor) notes.push('口味收益计入留存分。吃饱人数按可食用份量统计');
  if (voting) {
    notes.push(majorityKind
      ? `${characterByKind[majorityKind].name}获 ${groupCounts[majorityKind]}/${insiderLimit} 票，过半通过，获得均分池与功绩池的 45%`
      : `共 ${insiderLimit} 张有效票，无一组过半，投票池为 0`);
  }

  return {
    ...state,
    phase: 'distributed',
    agents: nextAgents,
    cakeTotal: netCake,
    stats: {
      ...state.stats,
      fakeCount,
      fakeAttempts,
      grossCake,
      funding,
      rejectedFragile,
      adminLoss,
      fedCount,
      speciesAvgShare,
      speciesAvgPayoff,
      ruleEffectNote: notes.length > 0 ? notes.join('；') : undefined,
    },
    seed,
  };
}

export function simulateEqualPair(first: MainSpecies, second: MainSpecies) {
  const agents = [createCircleAgent(first, 0), createCircleAgent(second, 1)];
  return distributeCircle({ ...createCircle(), agents }, circlePresets.equal.policy).agents;
}

export function rankSelection(scores: number[], seed: number, highestFirst = false) {
  const positions = scores.map((score, index) => {
    const draw = nextRand(seed);
    seed = draw.seed;
    return { score, index, tie: draw.value };
  });
  positions.sort((a, b) => {
    const scoreDifference = highestFirst ? b.score - a.score : a.score - b.score;
    return Math.abs(scoreDifference) > PAYOFF_TOLERANCE ? scoreDifference : a.tie - b.tie;
  });
  return positions.map(({ index }) => index);
}

export function eliminateCircle(state: CircleState) {
  const indices = rankSelection(state.agents.map((a) => a.score), state.seed + state.generation).slice(0, 5);
  const doomed = new Set(indices);
  const next: CircleState = {
    ...state,
    phase: 'eliminated',
    agents: state.agents.filter((_, index) => !doomed.has(index)),
    stats: { ...state.stats, eliminatedKinds: indices.map((index) => state.agents[index].kind) },
  };
  return { next, indices };
}

export function reproduceCircle(state: CircleState) {
  const indices = rankSelection(state.agents.map((a) => a.score), state.seed + state.generation, true).slice(0, 5);
  const winners = new Set(indices);
  const agents: CircleAgent[] = [];
  for (const [index, agent] of state.agents.entries()) {
    // 画布把新角色插在原型前面，计算状态沿用同一顺序。
    if (winners.has(index)) agents.push(createCircleAgent(agent.kind, agents.length));
    agents.push(createCircleAgent(agent.kind, agents.length));
  }

  const next: CircleState = {
    ...state,
    generation: state.generation + 1,
    phase: 'ready',
    agents,
    stats: { ...state.stats, winnerKinds: indices.map((index) => state.agents[index].kind) },
  };
  return { next, indices };
}
