import type { PeepKind, PeepMood } from '../components/Peep';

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
}

export const circlePresets: Record<'equal' | 'merit' | 'aid' | 'strict_aid' | 'balance', { label: string; policy: CirclePolicy }> = {
  equal: { label: '人人平分', policy: { floor: 100, merit: 0, aid: 0, audit: 0, lottery: false } },
  merit: { label: '纯功绩竞争', policy: { floor: 0, merit: 100, aid: 0, audit: 0, lottery: false } },
  aid: { label: '定向补贴', policy: { floor: 20, merit: 30, aid: 70, audit: 10, lottery: false } },
  strict_aid: { label: '严格审核', policy: { floor: 20, merit: 30, aid: 70, audit: 85, lottery: false } },
  balance: { label: '真实社会', policy: { floor: 30, merit: 45, aid: 30, audit: 45, lottery: false } },
};

export function getCircleFunding(policy: CirclePolicy, hasAidRecipients = true) {
  const floor = policy.floor / 100;
  const aid = hasAidRecipients ? (1 - floor) * (policy.aid / 100) : 0;
  const remainder = Math.max(0, 1 - floor - aid);
  const lottery = policy.lottery ? remainder * 0.45 : 0;
  return { floor, aid, merit: remainder - lottery, lottery };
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

export function distributeCircle(state: CircleState, policy: CirclePolicy): CircleState {
  let seed = state.seed;
  const rand = () => {
    const r = nextRand(seed);
    seed = r.seed;
    return r.value;
  };

  const { floor: floorW, aid: aidW } = getCircleFunding(policy);
  const meritW = Math.max(0, 1 - floorW - aidW);
  const auditW = policy.audit / 100;
  // 审核强度只改变申领成功率和处理成本。
  const generousAid = aidW >= 0.2;
  const pureEqual = floorW >= 0.78 && meritW < 0.15;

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
  const aidClaims = state.agents.map((a) => {
    if (aidW === 0) return { weight: 0, disguised: false };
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
        return { weight: passed ? 1.15 : 0, disguised: true };
      }
    }
    return { weight: 0, disguised: false };
  });

  const adminLoss = applicationCount > 0 ? grossCake * aidW * (0.04 + 0.42 * auditW * auditW) : 0;
  const netCake = grossCake - adminLoss;
  const claimSum = aidClaims.reduce((s, claim) => s + claim.weight, 0);
  const funding = getCircleFunding(policy, claimSum > 0);
  const floorPool = netCake * funding.floor;
  const aidPool = netCake * funding.aid;
  const lotteryPool = netCake * funding.lottery;
  const meritPool = netCake * funding.merit;

  const meritWeights = state.agents.map((a, i) => {
    const speedEdge = a.kind === 'optimizer' ? 1.85 : a.kind === 'workhorse' ? 1.25 : 0.85;
    return Math.pow(Math.max(0.08, baked[i]), 1.35) * (0.25 + (policy.merit / 100) * speedEdge);
  });
  const meritSum = meritWeights.reduce((s, v) => s + v, 0) || 1;

  const shares = state.agents.map((_, i) => {
    let s = floorPool / state.agents.length;
    if (claimSum > 0) s += (aidPool * aidClaims[i].weight) / claimSum;
    s += (meritPool * meritWeights[i]) / meritSum;
    return s;
  });

  if (lotteryPool > 0) {
    for (let t = 0; t < 3; t += 1) {
      const idx = Math.floor(rand() * state.agents.length);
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
  const nextAgents: CircleAgent[] = state.agents.map((a, i) => {
    const got = shares[i];
    const fed = got >= needs[a.kind];
    if (fed) fedCount += 1;
    const disguised = aidClaims[i].disguised;
    let mood: PeepMood = fed ? 'happy' : 'sad';
    if (disguised) mood = 'smug';
    else if (a.kind === 'workhorse' && (pureEqual || generousAid)) mood = 'angry';
    else if (a.kind === 'optimizer' && got > 1.35) mood = 'smug';

    const fitness = got / needs[a.kind] + (a.kind === 'workhorse' && (pureEqual || generousAid) ? -0.38 : 0);

    return {
      ...a,
      score: Math.round(fitness * 100) / 100,
      share: got,
      fed,
      mood,
      disguised,
    };
  });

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
  positions.sort((a, b) => (highestFirst ? b.score - a.score : a.score - b.score) || a.tie - b.tie);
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
