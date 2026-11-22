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

export type MatchChoice = 'merit' | 'care' | 'lottery';

export interface OpponentRoundState {
  opponentIndex: number;
  roundInMatch: number;
  kind: MainSpecies;
  playerBaked: number;
  oppBaked: number;
  oppNeed: number;
  disguised: boolean;
  isCupcake: boolean;
}

export interface RoundOutcome {
  playerGot: number;
  oppGot: number;
  oppMood: PeepMood;
  oppDisguised: boolean;
  reactionLine: string;
  sound: 'coin_get' | 'thump' | 'squeak' | 'evil_laugh' | 'coin_insert';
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
      return { opponentIndex, roundInMatch, kind, playerBaked: 2, oppBaked: 2, oppNeed: 2, disguised: false, isCupcake: false };
    case 'gambler':
      return { opponentIndex, roundInMatch, kind, playerBaked: 0, oppBaked: 1, oppNeed: 1, disguised: false, isCupcake: true };
  }
}

export function resolveMatchRound(
  setup: OpponentRoundState,
  choice: MatchChoice,
  strikeCount: number,
  slothFaking: boolean,
  turnSeed: number,
): RoundOutcome {
  const total = setup.playerBaked + setup.oppBaked;

  if (setup.kind === 'workhorse') {
    if (setup.oppBaked === 0) {
      if (choice === 'merit') {
        return {
          playerGot: 1,
          oppGot: 0,
          oppMood: 'angry',
          oppDisguised: false,
          reactionLine: '炉子早就凉透了，别想让我干活！',
          sound: 'thump',
          scoreDelta: 1,
          nextStrikeCount: strikeCount,
          nextSlothFaking: false,
        };
      }
      return {
        playerGot: 0,
        oppGot: 1,
        oppMood: 'smug',
        oppDisguised: false,
        reactionLine: '哟，不干活也有人喂饭？那我更不开火了！',
        sound: 'thump',
        scoreDelta: 1,
        nextStrikeCount: strikeCount,
        nextSlothFaking: false,
      };
    }

    if (choice === 'merit') {
      return {
        playerGot: setup.playerBaked,
        oppGot: setup.oppBaked,
        oppMood: 'happy',
        oppDisguised: false,
        reactionLine: '痛快！多劳多得，下轮我加足马力再烤一炉！',
        sound: 'coin_get',
        scoreDelta: 4,
        nextStrikeCount: 0,
        nextSlothFaking: false,
      };
    }

    const oppGot = Math.floor(total / 2);
    const nextStrike = strikeCount + 1;
    return {
      playerGot: total - oppGot,
      oppGot,
      oppMood: 'angry',
      oppDisguised: false,
      reactionLine:
        nextStrike === 1
          ? `啥？我辛苦烤了 ${setup.oppBaked} 块才分这点？下轮少烤一半！`
          : '行行行，爱谁烤谁烤，老子关烤箱了！',
      sound: 'thump',
      scoreDelta: 2,
      nextStrikeCount: nextStrike,
      nextSlothFaking: false,
    };
  }

  if (setup.kind === 'fragile') {
    if (choice === 'care') {
      return {
        playerGot: 1,
        oppGot: 3,
        oppMood: 'happy',
        oppDisguised: false,
        reactionLine: '谢谢你……今天总算没有饿着肚子了！',
        sound: 'coin_get',
        scoreDelta: 4,
        nextStrikeCount: 0,
        nextSlothFaking: false,
      };
    }
    return {
      playerGot: 3,
      oppGot: 1,
      oppMood: 'sad',
      oppDisguised: false,
      reactionLine: '呜……我已经很努力了，真的烤不动更多……',
      sound: 'squeak',
      scoreDelta: 1,
      nextStrikeCount: 0,
      nextSlothFaking: false,
    };
  }

  if (setup.kind === 'sloth') {
    if (choice === 'merit') {
      const oppGot = setup.oppBaked;
      return {
        playerGot: setup.playerBaked,
        oppGot,
        oppMood: oppGot === 0 ? 'sad' : 'neutral',
        oppDisguised: false,
        reactionLine:
          oppGot === 0 ? '诶？装病不给发蛋糕？算了算了，下轮老实干活……' : '啧，非要按产量算啊？一点油水都捞不着。',
        sound: oppGot === 0 ? 'squeak' : 'coin_insert',
        scoreDelta: oppGot > 0 ? 4 : 2,
        nextStrikeCount: 0,
        nextSlothFaking: false,
      };
    }
    const oppGot = Math.min(total, 2);
    return {
      playerGot: total - oppGot,
      oppGot,
      oppMood: 'smug',
      oppDisguised: true,
      reactionLine: slothFaking ? '嘿嘿～躺着就能吃饱，谁爱干活谁干去！' : '哟呵，不干活也有兜底？下轮我贴个创可贴装病！',
      sound: 'evil_laugh',
      scoreDelta: slothFaking ? 1 : 2,
      nextStrikeCount: 0,
      nextSlothFaking: true,
    };
  }

  if (setup.kind === 'optimizer') {
    if (choice === 'merit') {
      return {
        playerGot: 1,
        oppGot: 3,
        oppMood: 'smug',
        oppDisguised: false,
        reactionLine: '根据细则第 8 条，加分项我全刷满了，多谢。',
        sound: 'evil_laugh',
        scoreDelta: 2,
        nextStrikeCount: 0,
        nextSlothFaking: false,
      };
    }
    return {
      playerGot: 2,
      oppGot: 2,
      oppMood: 'neutral',
      oppDisguised: false,
      reactionLine: '嗯，条款写得很死，勉强算个平手。',
      sound: 'coin_get',
      scoreDelta: 3,
      nextStrikeCount: 0,
      nextSlothFaking: false,
    };
  }

  if (choice === 'lottery') {
    const oppWins = turnSeed % 2 === 0;
    return {
      playerGot: oppWins ? 0 : 1,
      oppGot: oppWins ? 1 : 0,
      oppMood: oppWins ? 'happy' : 'neutral',
      oppDisguised: false,
      reactionLine: oppWins ? '哇塞，手气爆棚！整块归我啦！' : '哈哈，我手气背，完全服气！',
      sound: oppWins ? 'coin_get' : 'coin_insert',
      scoreDelta: 3,
      nextStrikeCount: 0,
      nextSlothFaking: false,
    };
  }
  return {
    playerGot: 0,
    oppGot: 1,
    oppMood: 'happy',
    oppDisguised: false,
    reactionLine: '真的给我啦，好人一生平安😀',
    sound: 'coin_get',
    scoreDelta: 2,
    nextStrikeCount: 0,
    nextSlothFaking: false,
  };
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

export interface CircleAgent {
  seat: number;
  kind: MainSpecies;
  score: number;
  fed: boolean;
  mood: PeepMood;
  disguised: boolean;
  eliminated: boolean;
  newborn: boolean;
}

export interface CircleStats {
  fakeCount: number;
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
  rejectedFragile: 0,
  adminLoss: 0,
  fedCount: 25,
  eliminatedKinds: [],
  winnerKinds: [],
});

export function createCircle(
  counts: Record<MainSpecies, number> = { workhorse: 6, fragile: 5, sloth: 5, optimizer: 5, gambler: 4 },
): CircleState {
  const kinds: MainSpecies[] = [];
  for (const k of allSpecies) {
    for (let i = 0; i < counts[k]; i += 1) kinds.push(k);
  }
  while (kinds.length < 25) kinds.push('workhorse');
  const trimmed = kinds.slice(0, 25);

  const agents: CircleAgent[] = trimmed.map((kind, seat) => ({
    seat,
    kind,
    score: 0,
    fed: true,
    mood: 'neutral',
    disguised: false,
    eliminated: false,
    newborn: false,
  }));

  return {
    generation: 0,
    phase: 'ready',
    agents,
    cakeTotal: 25,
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

  const floorW = policy.floor / 100;
  const aidW = (1 - floorW) * (policy.aid / 100);
  const meritW = Math.max(0, 1 - floorW - aidW);
  const auditW = policy.audit / 100;
  const easyAid = aidW >= 0.2 && auditW < 0.65;
  const pureEqual = floorW >= 0.78 && meritW < 0.15;

  const baked = state.agents.map((a) => {
    switch (a.kind) {
      case 'workhorse': {
        const strike = pureEqual ? 0.32 : easyAid ? 0.52 : 1 + meritW * 0.55;
        return 1.75 * strike;
      }
      case 'optimizer':
        return 1.2 * (1 + meritW * 0.65);
      case 'fragile':
        return 0.35;
      case 'sloth':
        return pureEqual || easyAid ? 0.1 : 0.75 * (0.7 + meritW * 0.5);
      case 'gambler':
        return 0.85;
    }
  });

  const grossCake = baked.reduce((s, v) => s + v, 0);
  const adminLoss = grossCake * aidW * (0.04 + 0.42 * auditW * auditW);
  const netCake = Math.max(0, grossCake - adminLoss);

  let fakeCount = 0;
  let rejectedFragile = 0;
  const aidClaims = state.agents.map((a) => {
    if (aidW <= 0.02) return { weight: 0, disguised: false };
    if (a.kind === 'fragile') {
      const rejected = rand() < 0.52 * auditW * auditW;
      if (rejected) rejectedFragile += 1;
      return { weight: rejected ? 0 : 1.2, disguised: false };
    }
    if (a.kind === 'sloth' && aidW >= 0.18) {
      const tries = rand() < 0.9;
      if (tries) {
        const passed = rand() > auditW * 0.92;
        if (passed) fakeCount += 1;
        return { weight: passed ? 1.15 : 0, disguised: true };
      }
    }
    return { weight: 0, disguised: false };
  });

  const floorPool = netCake * floorW;
  const claimSum = aidClaims.reduce((s, c) => s + c.weight, 0);
  const aidPool = claimSum > 0 ? netCake * aidW : 0;
  const restPool = Math.max(0, netCake - floorPool - aidPool);
  const lotteryPool = policy.lottery ? restPool * 0.45 : 0;
  const meritPool = restPool - lotteryPool;

  const meritWeights = state.agents.map((a, i) => {
    const speedEdge = a.kind === 'optimizer' ? 1.85 : a.kind === 'workhorse' ? 1.25 : 0.85;
    return Math.pow(Math.max(0.08, baked[i]), 1.35) * (0.25 + (policy.merit / 100) * speedEdge);
  });
  const meritSum = meritWeights.reduce((s, v) => s + v, 0) || 1;

  const shares = state.agents.map((_, i) => {
    let s = floorPool / 25;
    if (claimSum > 0) s += (aidPool * aidClaims[i].weight) / claimSum;
    s += (meritPool * meritWeights[i]) / meritSum;
    return s;
  });

  if (lotteryPool > 0) {
    for (let t = 0; t < 3; t += 1) {
      const idx = Math.floor(rand() * 25);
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
    else if (a.kind === 'workhorse' && (pureEqual || easyAid)) mood = 'angry';
    else if (a.kind === 'optimizer' && got > 1.35) mood = 'smug';

    const fitness = got / needs[a.kind] + (a.kind === 'workhorse' && (pureEqual || easyAid) ? -0.38 : 0);

    return {
      ...a,
      score: Math.round(fitness * 100) / 100,
      fed,
      mood,
      disguised,
      eliminated: false,
      newborn: false,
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
      rejectedFragile,
      adminLoss,
      fedCount,
    },
    seed,
  };
}

export function eliminateCircle(state: CircleState): CircleState {
  const ranked = [...state.agents].sort((a, b) => a.score - b.score || a.seat - b.seat);
  const doomed = new Set(ranked.slice(0, 5).map((a) => a.seat));
  const eliminatedKinds = ranked.slice(0, 5).map((a) => a.kind);

  const nextAgents = state.agents.map((a) =>
    doomed.has(a.seat) ? { ...a, eliminated: true, mood: 'dead' as PeepMood } : a,
  );

  return {
    ...state,
    phase: 'eliminated',
    agents: nextAgents,
    stats: {
      ...state.stats,
      eliminatedKinds,
    },
  };
}

export function reproduceCircle(state: CircleState): CircleState {
  const alive = state.agents.filter((a) => !a.eliminated);
  const winners = [...alive].sort((a, b) => b.score - a.score || a.seat - b.seat).slice(0, 5);
  const winnerKinds = winners.map((w) => w.kind);

  const nextKinds: { kind: MainSpecies; newborn: boolean }[] = [];
  for (const a of alive) nextKinds.push({ kind: a.kind, newborn: false });
  for (const w of winners) nextKinds.push({ kind: w.kind, newborn: true });

  const orderMap: Record<MainSpecies, number> = {
    workhorse: 0,
    fragile: 1,
    sloth: 2,
    optimizer: 3,
    gambler: 4,
  };
  nextKinds.sort((a, b) => orderMap[a.kind] - orderMap[b.kind]);

  const nextAgents: CircleAgent[] = nextKinds.map((item, seat) => ({
    seat,
    kind: item.kind,
    score: 0,
    fed: true,
    mood: item.newborn ? 'happy' : 'neutral',
    disguised: false,
    eliminated: false,
    newborn: item.newborn,
  }));

  return {
    ...state,
    generation: state.generation + 1,
    phase: 'ready',
    agents: nextAgents,
    stats: {
      ...state.stats,
      winnerKinds,
    },
  };
}
