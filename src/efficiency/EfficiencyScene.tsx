import { useCallback, useMemo, useRef, useState } from 'react';
import { gameAudio } from './efficiencyAudio';
import { GifActor } from './GifActor';
import {
  ACHIEVEMENTS,
  clamp,
  COFFEE_QUOTES,
  createLifeProfile,
  createRandomCompanion,
  ENDING_IDS,
  ENDINGS_32,
  getCheckpointsForProfile,
  getEraForYear,
  getTraitCategoriesForRole,
  getTraitsForRole,
  hasTrait,
  PROJECTS,
  ROLES,
  TRAITS,
  UNIVERSITIES,
  UPGRADES,
} from './ivoryData';
import {
  buildLifeEchoes,
  evaluateThreeLenses,
  pickRandomYearEvent,
  resolveFinalEnding,
} from './ivoryEvents';
import type {
  ActiveProject,
  ArchiveEntry,
  Companion,
  EndingDef,
  EndingId,
  EvalLens,
  GraduateRecord,
  LifeProfile,
  LogDeltaChip,
  LogItem,
  ProjectDef,
  RandomEventDef,
  RandomEventOption,
  RoleId,
  Stats,
  TraitCategory,
  TraitId,
  UniversityId,
  UpgradeDef,
} from './ivoryTypes';
import './efficiency.css';

interface EfficiencySceneProps {
  onBackToHub: () => void;
}

const ARCHIVE_KEY = 'policy-paradox-ivory-v3-archive';
const ENDINGS_KEY = 'policy-paradox-ivory-v3-endings';

function applyDelta(cur: Stats, d?: Partial<Stats>): Stats {
  if (!d) return cur;
  return {
    kpi: clamp(cur.kpi + (d.kpi ?? 0), 0, 100),
    scholar: clamp(cur.scholar + (d.scholar ?? 0), 0, 100),
    warmth: clamp(cur.warmth + (d.warmth ?? 0), 0, 100),
    funds: clamp(cur.funds + (d.funds ?? 0), 0, 100),
    health: clamp(cur.health + (d.health ?? 0), 0, 100),
    hiddenCost: clamp(cur.hiddenCost + (d.hiddenCost ?? 0), 0, 100),
  };
}

// 刻意不暴露 hiddenCost，把效率外部代价的揭晓留给终局三尺审计与回旋镖事件！
function makeVisibleDeltaChips(d?: Partial<Stats>): LogDeltaChip[] | undefined {
  if (!d) return undefined;
  const list: LogDeltaChip[] = [];
  const push = (val: number | undefined, label: string) => {
    if (!val) return;
    list.push({ text: `${label} ${val > 0 ? `+${val}` : val}`, tone: val > 0 ? 'up' : 'down' });
  };
  push(d.kpi, '绩效');
  push(d.scholar, '造诣');
  push(d.warmth, '人心');
  push(d.funds, '经费');
  push(d.health, '身心');
  return list.length > 0 ? list : undefined;
}

function loadArchive(): ArchiveEntry[] {
  try {
    const raw = localStorage.getItem(ARCHIVE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveArchive(list: ArchiveEntry[]) {
  try {
    localStorage.setItem(ARCHIVE_KEY, JSON.stringify(list.slice(0, 30)));
  } catch {
    // ignore
  }
}

function loadUnlocked(): EndingId[] {
  try {
    const raw = localStorage.getItem(ENDINGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is EndingId => id in ENDINGS_32) : [];
  } catch {
    return [];
  }
}

function saveUnlocked(list: EndingId[]) {
  try {
    localStorage.setItem(ENDINGS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function EfficiencyScene({ onBackToHub }: EfficiencySceneProps) {
  const [phase, setPhase] = useState<'setup' | 'play' | 'ended'>('setup');
  const [setupStep, setSetupStep] = useState<1 | 2>(1);
  const [muted, setMuted] = useState(false);

  // Step 1 & Step 2 卡片选择状态
  const [selectedRole, setSelectedRole] = useState<RoleId>('young-faculty');
  const [selectedUni, setSelectedUni] = useState<UniversityId>('double-first');
  const [selectedTraits, setSelectedTraits] = useState<Record<TraitCategory, TraitId>>({
    ability: 'pragmatist',
    style: 'gentle-mentor',
    survival: 'social-butterfly',
  });

  // 运行中的核心状态
  const [profile, setProfile] = useState<LifeProfile | null>(null);
  const [year, setYear] = useState(0);
  const [rankIndex, setRankIndex] = useState(0);
  const [stats, setStats] = useState<Stats>({
    kpi: 14,
    scholar: 20,
    warmth: 24,
    funds: 22,
    health: 84,
    hiddenCost: 4,
  });
  const [companions, setCompanions] = useState<Companion[]>([]);
  const [graduates, setGraduates] = useState<GraduateRecord[]>([]);
  const [activeProject, setActiveProject] = useState<ActiveProject | null>(null);
  const [upgrades, setUpgrades] = useState<string[]>([]);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [flags, setFlags] = useState<Record<string, boolean>>({});
  const [shortcutCount, setShortcutCount] = useState(0);
  const [logs, setLogs] = useState<LogItem[]>([]);
  const [headlineQuote, setHeadlineQuote] = useState('新旅程即将开启，点击右上角「申报」「建设」或「下一年」开始。');
  const [milestones, setMilestones] = useState<string[]>([]);
  const [usedEventIds, setUsedEventIds] = useState<string[]>([]);
  const [lastEventId, setLastEventId] = useState<string | null>(null);

  // 趣味微交互：每年一次请同伴喝咖啡 + 3 年冷却的主动休整 + 属性变动微闪烁
  const [chattedThisYear, setChattedThisYear] = useState(false);
  const [lastRestYear, setLastRestYear] = useState(-10);
  const [flashedKeys, setFlashedKeys] = useState<(keyof Stats)[]>([]);
  const [copiedReport, setCopiedReport] = useState(false);

  // 弹窗状态
  const [activeEvent, setActiveEvent] = useState<RandomEventDef | null>(null);
  const [showDeclare, setShowDeclare] = useState(false);
  const [showBuild, setShowBuild] = useState(false);
  const [showAchModal, setShowAchModal] = useState(false);

  // 结局与档案馆
  const [endingId, setEndingId] = useState<EndingId | null>(null);
  const [evalLens, setEvalLens] = useState<EvalLens>('official');
  const [archive, setArchive] = useState<ArchiveEntry[]>(() => loadArchive());
  const [unlocked, setUnlocked] = useState<EndingId[]>(() => loadUnlocked());
  const [showArchive, setShowArchive] = useState(false);
  const [archiveTab, setArchiveTab] = useState<'runs' | 'endings'>('runs');
  const [endingFilter, setEndingFilter] = useState<'全部' | EndingDef['category']>('全部');

  const logSeqRef = useRef(1);
  const gradSeqRef = useRef(1);
  const flashTimerRef = useRef<number | null>(null);
  const nextLogId = () => `lg-${logSeqRef.current++}`;

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    gameAudio.setMuted(next);
    if (!next) gameAudio.play('toggle');
  };

  const triggerStatFlash = useCallback((delta?: Partial<Stats>) => {
    if (!delta) return;
    const keys = (['kpi', 'scholar', 'warmth', 'funds'] as const).filter(
      (k) => delta[k] && delta[k] !== 0,
    );
    if (keys.length === 0) return;
    setFlashedKeys(keys);
    if (flashTimerRef.current) window.clearTimeout(flashTimerRef.current);
    flashTimerRef.current = window.setTimeout(() => setFlashedKeys([]), 620);
  }, []);

  const pushLogs = useCallback((items: Omit<LogItem, 'id'>[]) => {
    if (items.length === 0) return;
    setLogs((prev) => [...items.map((it) => ({ ...it, id: nextLogId() })), ...prev].slice(0, 140));
  }, []);

  // 纯同步合并新成就，杜绝异步状态陈旧与 StrictMode 重复日志！
  const mergeAchievements = useCallback(
    (curList: string[], candidateIds: (string | undefined)[], curYear: number) => {
      const next = [...curList];
      const achLogs: Omit<LogItem, 'id'>[] = [];
      for (const id of candidateIds) {
        if (!id || next.includes(id)) continue;
        const def = ACHIEVEMENTS.find((a) => a.id === id);
        if (def) {
          next.push(id);
          achLogs.push({
            year: curYear,
            kind: 'milestone',
            text: `🏆 解锁成就【${def.name}】：${def.desc}`,
          });
        }
      }
      return { next, achLogs };
    },
    [],
  );

  const launchLife = useCallback(
    (roleId: RoleId, uniId: UniversityId, traits: Record<TraitCategory, TraitId>) => {
      const { profile: p, initialStats, initialCompanions } = createLifeProfile(roleId, uniId, traits);
      setProfile(p);
      setYear(0);
      setRankIndex(0);
      setStats(initialStats);
      setCompanions(initialCompanions);
      setGraduates([]);
      setActiveProject(null);
      setUpgrades([]);
      setAchievements([]);
      setFlags({});
      setShortcutCount(0);
      setMilestones([]);
      setUsedEventIds([]);
      setLastEventId(null);
      setChattedThisYear(false);
      setLastRestYear(-10);
      setCopiedReport(false);
      setActiveEvent(null);
      setShowDeclare(false);
      setShowBuild(false);
      setEndingId(null);
      setEvalLens('official');
      setHeadlineQuote(`"${p.role.startAge} 岁入驻${p.university.name}，${p.role.totalYears} 年象牙塔生涯正式开始。"`);
      setLogs([
        {
          id: nextLogId(),
          year: 0,
          kind: 'system',
          text: `进入「${p.university.name}」，以【${p.role.name}】身份开启 ${p.role.totalYears} 年生涯。`,
        },
      ]);
      setPhase('play');
      gameAudio.play('approve');
    },
    [],
  );

  const launchRandom = useCallback(() => {
    const r = pickRandom(ROLES).id;
    const u = pickRandom(UNIVERSITIES).id;
    const t: Record<TraitCategory, TraitId> = {
      ability: pickRandom(TRAITS.filter((x) => x.category === 'ability')).id,
      style: pickRandom(TRAITS.filter((x) => x.category === 'style')).id,
      survival: pickRandom(TRAITS.filter((x) => x.category === 'survival')).id,
    };
    setSelectedRole(r);
    setSelectedUni(u);
    setSelectedTraits(t);
    launchLife(r, u, t);
  }, [launchLife]);

  const finishLife = useCallback(
    (
      endId: EndingId,
      p: LifeProfile,
      finalStats: Stats,
      finalYear: number,
      finalRank: number,
      finalShortcuts: number,
      finalFlags: Record<string, boolean>,
      achCount: number,
    ) => {
      const def = ENDINGS_32[endId];
      setEndingId(endId);
      setActiveEvent(null);
      setShowDeclare(false);
      setShowBuild(false);
      setCopiedReport(false);
      setPhase('ended');
      gameAudio.play(def.category === '理想与破局' || def.category === '体制外新生' ? 'endingGood' : 'endingChaos');

      const lenses = evaluateThreeLenses({
        profile: p,
        stats: finalStats,
        yearsLived: Math.max(1, finalYear),
        shortcutCount: finalShortcuts,
        flags: finalFlags,
      });

      const entry: ArchiveEntry = {
        id: `life-${Date.now()}`,
        savedAt: Date.now(),
        code: p.code,
        roleName: p.role.shortName,
        cast: p.role.cast,
        universityName: p.university.name,
        traitNames: [p.traits.ability.name, p.traits.style.name, p.traits.survival.name],
        startAge: p.role.startAge,
        endAge: p.role.startAge + Math.max(1, finalYear),
        yearsLived: Math.max(1, finalYear),
        finalRank: p.role.ranks[Math.min(finalRank, p.role.ranks.length - 1)],
        endingId: endId,
        endingTitle: def.title,
        endingCategory: def.category,
        officialGrade: lenses.official.grade,
        fullCostGrade: lenses['full-cost'].grade,
        humanLifeGrade: lenses['human-life'].grade,
        achievementsCount: achCount,
      };

      setArchive((prev) => {
        const next = [entry, ...prev].slice(0, 30);
        saveArchive(next);
        return next;
      });
      setUnlocked((prev) => {
        if (prev.includes(endId)) return prev;
        const next = [...prev, endId];
        saveUnlocked(next);
        return next;
      });
    },
    [],
  );

  // =========================================================================
  // 点击同伴请喝咖啡谈心（每年限 1 次，电子宠物温情微交互！）
  // =========================================================================
  const handleCoffeeChat = (comp: Companion) => {
    if (!profile || activeEvent || chattedThisYear) return;
    if (stats.funds < 2) {
      setHeadlineQuote('"经费不足 2，连两杯拿铁都快请不起了……先去申报横向回血吧。"');
      gameAudio.play('reject');
      return;
    }

    const inspired = comp.talent >= 7 && comp.stress <= 5 && Math.random() < 0.38;
    const delta: Partial<Stats> = {
      funds: -2,
      warmth: +2,
      health: +2,
      scholar: inspired ? +2 : 0,
    };
    const nextStats = applyDelta(stats, delta);
    const nextComps = companions.map((c) =>
      c.id === comp.id ? { ...c, stress: clamp(c.stress - 2, 0, 10) } : c,
    );
    const quote = COFFEE_QUOTES[Math.floor(Math.random() * COFFEE_QUOTES.length)];
    const { next: nextAchs, achLogs } = mergeAchievements(achievements, ['coffee-healer'], year);

    setStats(nextStats);
    setCompanions(nextComps);
    setAchievements(nextAchs);
    setChattedThisYear(true);
    triggerStatFlash(delta);
    setHeadlineQuote(`"请 ${comp.name} 喝了杯咖啡谈心：${quote}"`);
    pushLogs([
      ...achLogs,
      {
        year,
        kind: inspired ? 'milestone' : 'system',
        text: `☕ 请 ${comp.name} 喝咖啡谈心（压力 -2）：${quote}${inspired ? ' 顺带撞出科研火花！' : ''}`,
        chips: makeVisibleDeltaChips(delta),
      },
    ]);
    gameAudio.play(inspired ? 'sparkle' : 'approve');
  };

  // =========================================================================
  // 主动休整 / 学术休假（3 年冷却，过劳预警时主动自救！）
  // =========================================================================
  const canRest = year - lastRestYear >= 3 && stats.funds >= 3 && !activeEvent;

  const handleSabbaticalRest = () => {
    if (!profile || !canRest) return;
    const delta: Partial<Stats> = { funds: -3, health: +15, warmth: +3, hiddenCost: -3 };
    const nextStats = applyDelta(stats, delta);
    const nextComps = companions.map((c) => ({ ...c, stress: clamp(c.stress - 2, 0, 10) }));
    setStats(nextStats);
    setCompanions(nextComps);
    setLastRestYear(year);
    triggerStatFlash(delta);
    setHeadlineQuote('"你给自己和团队批了一次短暂休整，关掉工作群睡了三天好觉。"');
    pushLogs([
      {
        year,
        kind: 'milestone',
        text: '☕ 启动短期休整与学术休假：关掉考核群，全员压力 -2，身心大幅回血！',
        chips: makeVisibleDeltaChips(delta),
      },
    ]);
    gameAudio.play('sparkle');
  };

  // =========================================================================
  // 核心推进：「下一年」-> 时代浪潮 + 15特质联动 + 设施 + 项目 + 学生 + 考核 + 随机事件！
  // =========================================================================
  const handleNextYear = () => {
    if (!profile || activeEvent) return;
    const nextYear = year + 1;
    const age = profile.role.startAge + nextYear;
    const newLogs: Omit<LogItem, 'id'>[] = [];
    let curStats = { ...stats };
    let curRank = rankIndex;
    let curFlags = { ...flags };
    let curShortcuts = shortcutCount;
    let curProj = activeProject;
    const curComps = companions.map((c) => ({ ...c }));
    const newGrads: GraduateRecord[] = [];
    const candidateAchs: string[] = [];

    // 0. 检查是否步入新一轮历史时代浪潮！
    const prevEra = getEraForYear(year);
    const nowEra = getEraForYear(nextYear);
    if (nowEra.id !== prevEra.id) {
      newLogs.push({
        year: nextYear,
        kind: 'warn',
        text: `🌊 时代切换【${nowEra.shortName}】：${nowEra.headline}（${nowEra.ruleHint}）`,
      });
    }

    // 1. 每年演进：时代大环境 + 3 大随身特质 + 已建设施！
    const passive: Partial<Stats> = {
      kpi: 1 + (nowEra.yearlyDelta.kpi ?? 0),
      scholar: 1 + (nowEra.yearlyDelta.scholar ?? 0),
      warmth: nowEra.yearlyDelta.warmth ?? 0,
      funds: nowEra.yearlyDelta.funds ?? -1,
      health: (age > 50 ? -2 : -1) + (nowEra.yearlyDelta.health ?? 0),
      hiddenCost: 0,
    };

    const addPassive = (d?: Partial<Stats>) => {
      if (!d) return;
      passive.kpi = (passive.kpi ?? 0) + (d.kpi ?? 0);
      passive.scholar = (passive.scholar ?? 0) + (d.scholar ?? 0);
      passive.warmth = (passive.warmth ?? 0) + (d.warmth ?? 0);
      passive.funds = (passive.funds ?? 0) + (d.funds ?? 0);
      passive.health = (passive.health ?? 0) + (d.health ?? 0);
      passive.hiddenCost = (passive.hiddenCost ?? 0) + (d.hiddenCost ?? 0);
    };

    let yearlyStressDelta = 0;
    const activeTraits = [profile.traits.ability, profile.traits.style, profile.traits.survival];
    for (const tr of activeTraits) {
      addPassive(tr.yearlyDelta);
      if (tr.stressEvery2Years && nextYear % 2 === 0) {
        yearlyStressDelta += tr.stressEvery2Years;
      }
    }

    for (const uid of upgrades) {
      const u = UPGRADES.find((x) => x.id === uid);
      if (!u) continue;
      addPassive(u.yearlyDelta);
      if (u.stressDelta) yearlyStressDelta += u.stressDelta;
    }

    curStats = applyDelta(curStats, passive);

    // 2. 推进当前在研项目（附加特质结项加成！）
    if (curProj) {
      const done = curProj.yearsDone + 1;
      if (done >= curProj.def.duration) {
        const finalReward: Partial<Stats> = { ...curProj.def.reward };
        for (const tr of activeTraits) {
          if (tr.projectBonus) {
            if (tr.id === 'interdisciplinary' && !curProj.def.isSlowGem) continue;
            finalReward.kpi = (finalReward.kpi ?? 0) + (tr.projectBonus.kpi ?? 0);
            finalReward.scholar = (finalReward.scholar ?? 0) + (tr.projectBonus.scholar ?? 0);
            finalReward.funds = (finalReward.funds ?? 0) + (tr.projectBonus.funds ?? 0);
            finalReward.warmth = (finalReward.warmth ?? 0) + (tr.projectBonus.warmth ?? 0);
          }
        }
        curStats = applyDelta(curStats, finalReward);
        if (curProj.def.isShortcut) curShortcuts += 1;
        newLogs.push({
          year: nextYear,
          kind: 'milestone',
          text: `🎉 项目结项：《${curProj.def.name}》顺利验收！`,
          chips: makeVisibleDeltaChips(finalReward),
        });
        newGrads.push({
          id: `g-${gradSeqRef.current++}`,
          name: `《${curProj.def.name}》`,
          year: nextYear,
          outcome: curProj.def.isSlowGem ? '重磅慢成果' : '项目结项',
          tone: curProj.def.isSlowGem ? 'great' : 'normal',
        });
        if (curProj.def.id === 'national-key-slow') {
          candidateAchs.push('decade-sword');
          curFlags = { ...curFlags, keptClassic: true };
          setMilestones((prev) => [...prev, `第 ${nextYear} 年：耗时四年完成《重大基础慢课题》，震动学界`]);
        }
        curProj = null;
      } else {
        curProj = { ...curProj, yearsDone: done };
      }
    }

    // 3. 身边同伴成长、毕业或过劳离场
    const survivingComps: Companion[] = [];
    const careerCoachBonus = hasTrait(profile, 'career-coach') ? 1 : 0;
    for (const c of curComps) {
      const nextStress = clamp(c.stress + yearlyStressDelta + (curStats.warmth < 25 ? 1 : 0), 0, 10);
      const nextLeft = c.yearsLeft - 1;
      if (nextStress >= 10) {
        newLogs.push({
          year: nextYear,
          kind: 'warn',
          text: `⚠️ ${c.name} 因压力爆表（压:10）提前离开，引发了一阵议论。`,
          chips: [{ text: '人心 -6', tone: 'down' }],
        });
        curStats = applyDelta(curStats, { warmth: -6, hiddenCost: +8 });
        newGrads.push({
          id: `g-${gradSeqRef.current++}`,
          name: c.name,
          year: nextYear,
          outcome: '过劳提前离开',
          tone: 'left',
        });
      } else if (nextLeft <= 0) {
        const star = c.talent + careerCoachBonus >= 7 && nextStress <= 6;
        const gradReward = star ? { warmth: +5, kpi: +3, scholar: +3 } : { warmth: +2, kpi: +2 };
        newLogs.push({
          year: nextYear,
          kind: 'milestone',
          text: star
            ? `🎓 ${c.name} 优秀毕业并拿下顶级去向，你的口碑大涨！`
            : `🎓 ${c.name} 顺利完成学业/合作周期，踏上新旅途。`,
          chips: makeVisibleDeltaChips(gradReward),
        });
        curStats = applyDelta(curStats, gradReward);
        newGrads.push({
          id: `g-${gradSeqRef.current++}`,
          name: c.name,
          year: nextYear,
          outcome: star ? '优秀毕业' : '顺利毕业',
          tone: star ? 'great' : 'normal',
        });
      } else {
        survivingComps.push({ ...c, stress: nextStress, yearsLeft: nextLeft });
      }
    }
    if (survivingComps.length < 3 && Math.random() < 0.72) {
      const rookie = createRandomCompanion(profile.role.id);
      survivingComps.push(rookie);
      newLogs.push({
        year: nextYear,
        kind: 'system',
        text: `👋 新成员 ${rookie.name}（天:${rookie.talent}）加入你的身边。`,
      });
    }

    // 4. 阶段考核红线核验
    const checkpoints = getCheckpointsForProfile(profile);
    const hitCp = checkpoints.find((cp) => cp.year === nextYear);
    if (hitCp) {
      const passed = curStats.kpi >= hitCp.reqKpi || curStats.scholar >= hitCp.reqScholar;
      if (passed) {
        curRank = Math.min(profile.role.ranks.length - 1, curRank + 1);
        curStats = applyDelta(curStats, { funds: +10, health: +6 });
        newLogs.push({
          year: nextYear,
          kind: 'milestone',
          text: `✅ 通过【${hitCp.title}】！晋升为「${profile.role.ranks[curRank]}」！`,
          chips: [{ text: '经费 +10', tone: 'up' }, { text: '身心 +6', tone: 'up' }],
        });
        setMilestones((prev) => [...prev, `第 ${nextYear} 年：通过${hitCp.title}，晋升「${profile.role.ranks[curRank]}」`]);
        if (curRank === profile.role.ranks.length - 1) candidateAchs.push('top-rank');
      } else if (hitCp.year <= 6) {
        const { next: nextAchs, achLogs } = mergeAchievements(achievements, candidateAchs, nextYear);
        setYear(nextYear);
        setStats(curStats);
        setAchievements(nextAchs);
        setCompanions(survivingComps);
        setGraduates((prev) => [...newGrads, ...prev]);
        pushLogs([
          {
            year: nextYear,
            kind: 'warn',
            text: `❌ 未能通过【${hitCp.title}】（需要绩效 ≥ ${hitCp.reqKpi} 或 造诣 ≥ ${hitCp.reqScholar}）。`,
          },
          ...achLogs,
          ...newLogs,
        ]);
        const earlyEnd: EndingId =
          profile.role.id === 'phd-student' && curStats.scholar >= 24
            ? 'delayed-wilderness-phd'
            : 'up-or-out-early';
        finishLife(earlyEnd, profile, curStats, nextYear, curRank, curShortcuts, curFlags, nextAchs.length);
        return;
      } else {
        curStats = applyDelta(curStats, { funds: -8, health: -6 });
        newLogs.push({
          year: nextYear,
          kind: 'warn',
          text: `⚠️ 【${hitCp.title}】未达预期线，暂缓晋升并扣减年度经费。`,
          chips: [{ text: '经费 -8', tone: 'down' }, { text: '身心 -6', tone: 'down' }],
        });
      }
    }

    // 自然成就与职级检查
    if (curStats.kpi >= 85) candidateAchs.push('metric-wizard');
    if (nextYear >= 15 && curShortcuts === 0) candidateAchs.push('clean-slate');
    if (graduates.length + newGrads.length >= 5) candidateAchs.push('five-graduates');
    if (curRank < profile.role.ranks.length - 1 && nextYear >= 26 && (curStats.kpi >= 68 || curStats.scholar >= 66)) {
      curRank = profile.role.ranks.length - 1;
      candidateAchs.push('top-rank');
    }

    const { next: nextAchs, achLogs } = mergeAchievements(achievements, candidateAchs, nextYear);

    setYear(nextYear);
    setRankIndex(curRank);
    setStats(curStats);
    setFlags(curFlags);
    setShortcutCount(curShortcuts);
    setActiveProject(curProj);
    setCompanions(survivingComps);
    setAchievements(nextAchs);
    setChattedThisYear(false);
    if (newGrads.length > 0) setGraduates((prev) => [...newGrads, ...prev]);
    pushLogs([...achLogs, ...newLogs]);

    // 实时提前终局检查
    if (curStats.health <= 0) {
      finishLife('burnout-collapse', profile, curStats, nextYear, curRank, curShortcuts, curFlags, nextAchs.length);
      return;
    }
    if (curStats.funds <= 0) {
      finishLife('funds-bankrupt', profile, curStats, nextYear, curRank, curShortcuts, curFlags, nextAchs.length);
      return;
    }
    if (curStats.hiddenCost >= 100) {
      finishLife('shadow-avalanche', profile, curStats, nextYear, curRank, curShortcuts, curFlags, nextAchs.length);
      return;
    }

    // 抵达退休年限 -> 终局结算！
    if (nextYear >= profile.role.totalYears) {
      const endId = resolveFinalEnding({
        profile,
        year: nextYear,
        age,
        rankIndex: curRank,
        stats: curStats,
        companions: survivingComps,
        upgrades,
        flags: curFlags,
        shortcutCount: curShortcuts,
      });
      finishLife(endId, profile, curStats, nextYear, curRank, curShortcuts, curFlags, nextAchs.length);
      return;
    }

    // 每年立刻弹出一个「报账地狱」风格随机事件（带防连续重复校验！）
    const ev = pickRandomYearEvent(
      {
        profile,
        year: nextYear,
        age,
        rankIndex: curRank,
        stats: curStats,
        companions: survivingComps,
        upgrades,
        flags: curFlags,
        shortcutCount: curShortcuts,
      },
      usedEventIds,
      lastEventId,
    );
    setActiveEvent(ev);
    gameAudio.play((ev.priority ?? 50) >= 85 ? 'rush' : 'toggle');
  };

  // 处理随机事件选择
  const handleEventOption = (opt: RandomEventOption) => {
    if (!profile || !activeEvent) return;
    const age = profile.role.startAge + year;
    const res = opt.resolve({
      profile,
      year,
      age,
      rankIndex,
      stats,
      companions,
      upgrades,
      flags,
      shortcutCount,
    });

    const nextStats = applyDelta(stats, res.delta);
    const nextRank = Math.min(profile.role.ranks.length - 1, rankIndex + (res.rankBoost ?? 0));
    const nextShortcuts = shortcutCount + (res.shortcutAdd ?? 0);
    const nextFlags = res.setFlags
      ? Object.entries(res.setFlags).reduce<Record<string, boolean>>(
          (acc, [k, v]) => {
            if (typeof v === 'boolean') acc[k] = v;
            return acc;
          },
          { ...flags },
        )
      : flags;

    let nextComps = companions.map((c) => ({
      ...c,
      stress: clamp(c.stress + (res.stressAll ?? 0), 0, 10),
    }));
    if (res.addCompanion && nextComps.length < 5) {
      nextComps = [...nextComps, createRandomCompanion(profile.role.id)];
    }
    if (res.removeSlowest && nextComps.length > 0) {
      const sorted = [...nextComps].sort((a, b) => a.talent - b.talent);
      const removed = sorted[0];
      nextComps = nextComps.filter((c) => c.id !== removed.id);
      setGraduates((prev) => [
        {
          id: `g-${gradSeqRef.current++}`,
          name: removed.name,
          year,
          outcome: '被移出分母名录',
          tone: 'left',
        },
        ...prev,
      ]);
    }

    const candAchs: (string | undefined)[] = [
      res.achievementId,
      nextRank === profile.role.ranks.length - 1 ? 'top-rank' : undefined,
      nextStats.kpi >= 85 ? 'metric-wizard' : undefined,
    ];
    const { next: nextAchs, achLogs } = mergeAchievements(achievements, candAchs, year);

    const evLine = `事件：${activeEvent.title} -> 选择：${opt.label}`;
    setHeadlineQuote(`"${evLine}"`);
    pushLogs([
      ...achLogs,
      {
        year,
        kind: 'result',
        text: `结果：${res.resultLine}`,
        chips: makeVisibleDeltaChips(res.delta),
      },
      { year, kind: 'event', text: evLine },
    ]);

    if (res.milestoneText) {
      setMilestones((prev) => [...prev, `第 ${year} 年：${res.milestoneText}`]);
    }

    setStats(nextStats);
    setRankIndex(nextRank);
    setShortcutCount(nextShortcuts);
    setFlags(nextFlags);
    setCompanions(nextComps);
    setAchievements(nextAchs);
    setLastEventId(activeEvent.id);
    setUsedEventIds((prev) => (prev.includes(activeEvent.id) ? prev : [...prev, activeEvent.id]));
    setActiveEvent(null);
    triggerStatFlash(res.delta);
    gameAudio.play(res.sfx ?? 'approve');

    if (res.triggerEnding) {
      finishLife(res.triggerEnding, profile, nextStats, year, nextRank, nextShortcuts, nextFlags, nextAchs.length);
      return;
    }
    if (nextStats.health <= 0) {
      finishLife('burnout-collapse', profile, nextStats, year, nextRank, nextShortcuts, nextFlags, nextAchs.length);
    } else if (nextStats.funds <= 0) {
      finishLife('funds-bankrupt', profile, nextStats, year, nextRank, nextShortcuts, nextFlags, nextAchs.length);
    } else if (nextStats.hiddenCost >= 100) {
      finishLife('shadow-avalanche', profile, nextStats, year, nextRank, nextShortcuts, nextFlags, nextAchs.length);
    }
  };

  const handleDeclareProject = (proj: ProjectDef) => {
    if (!profile || activeProject || stats.funds < proj.costFunds) return;
    const delta = { funds: -proj.costFunds };
    setStats(applyDelta(stats, delta));
    setActiveProject({ def: proj, yearsDone: 0 });
    setShowDeclare(false);
    triggerStatFlash(delta);
    setHeadlineQuote(`"成功申报立项：《${proj.name}》（周期 ${proj.duration} 年）"`);
    pushLogs([
      {
        year,
        kind: 'system',
        text: `📋 申报成功：《${proj.name}》（周期 ${proj.duration} 年）。`,
        chips: proj.costFunds > 0 ? [{ text: `经费 -${proj.costFunds}`, tone: 'down' }] : undefined,
      },
    ]);
    gameAudio.play('approve');
  };

  const handleBuyUpgrade = (upg: UpgradeDef) => {
    if (!profile || upgrades.includes(upg.id) || stats.funds < upg.costFunds) return;
    const delta: Partial<Stats> = {
      funds: -upg.costFunds,
      hiddenCost: upg.kind === 'shortcut' ? +6 : -4,
    };
    setStats(applyDelta(stats, delta));
    setUpgrades((prev) => [...prev, upg.id]);
    if (upg.kind === 'shortcut') setShortcutCount((n) => n + 1);
    setShowBuild(false);
    triggerStatFlash(delta);
    setHeadlineQuote(`"建设完成：【${upg.name}】已投入运行。"`);
    pushLogs([
      {
        year,
        kind: upg.kind === 'shortcut' ? 'warn' : 'milestone',
        text: `🛒 建成设施【${upg.name}】：${upg.effectHint}`,
        chips: [{ text: `经费 -${upg.costFunds}`, tone: 'down' }],
      },
    ]);
    gameAudio.play(upg.kind === 'shortcut' ? 'catapult' : 'sparkle');
  };

  const handleCopyShareCard = () => {
    if (!profile || !endingDef || !endLenses) return;
    const text = [
      `【象牙塔 1/1000 · 高校人生结案单】`,
      `身份：${profile.university.name} · ${profile.role.name}（${profile.role.startAge}–${profile.role.startAge + year}岁 · ${profile.role.ranks[rankIndex]}）`,
      `特质：${profile.traits.ability.name} / ${profile.traits.style.name} / ${profile.traits.survival.name}`,
      `终局结局：【${endingDef.title}】（${endingDef.category}）`,
      `三把效率尺审计：校方绩效尺 ${endLenses.official.grade} ｜ 全成本真效尺 ${endLenses['full-cost'].grade} ｜ 三十年人本尺 ${endLenses['human-life'].grade}`,
      `生涯成就：${achievements.length}/${ACHIEVEMENTS.length} · 已解锁结局 ${unlocked.length}/32`,
      `《政策悖论》反思：${endingDef.stoneNote}`,
    ].join('\n');
    try {
      void navigator.clipboard.writeText(text);
    } catch {
      // 离线剪贴板降级
    }
    setCopiedReport(true);
    gameAudio.play('sparkle');
    window.setTimeout(() => setCopiedReport(false), 2400);
  };

  const nextCheckpoint = useMemo(() => {
    if (!profile) return null;
    const cps = getCheckpointsForProfile(profile);
    return cps.find((cp) => cp.year > year) ?? null;
  }, [profile, year]);

  const activeEra = getEraForYear(year);
  const endingDef = endingId ? ENDINGS_32[endingId] : null;
  const endLenses = useMemo(() => {
    if (!profile || phase !== 'ended') return null;
    return evaluateThreeLenses({
      profile,
      stats,
      yearsLived: Math.max(1, year),
      shortcutCount,
      flags,
    });
  }, [flags, phase, profile, shortcutCount, stats, year]);

  const endEchoes = useMemo(() => {
    if (!profile || phase !== 'ended') return [];
    return buildLifeEchoes({ stats, flags, endYear: profile.startYear + year });
  }, [flags, phase, profile, stats, year]);

  const filteredEndingIds = useMemo(() => {
    if (endingFilter === '全部') return ENDING_IDS;
    return ENDING_IDS.filter((id) => ENDINGS_32[id].category === endingFilter);
  }, [endingFilter]);

  return (
    <div className="ms-root">
      {/* 极简顶栏 */}
      <header className="ms-topbar">
        <div className="ms-top-left">
          <button
            type="button"
            className="ms-btn"
            onClick={() => {
              gameAudio.play('toggle');
              onBackToHub();
            }}
          >
            ← 返回合集
          </button>
          <span className="ms-brand">
            <b>03</b> 象牙塔 1/1000
          </span>
          {phase === 'play' && profile && (
            <span className="ms-brand-sub">
              {profile.university.name} · {profile.role.name}
            </span>
          )}
        </div>

        <div className="ms-top-right">
          {phase !== 'setup' && (
            <button
              type="button"
              className="ms-btn"
              onClick={() => {
                gameAudio.play('toggle');
                setPhase('setup');
                setSetupStep(1);
              }}
            >
              重新开局
            </button>
          )}
          <button
            type="button"
            className="ms-btn"
            onClick={() => {
              gameAudio.play('toggle');
              setShowArchive(true);
            }}
          >
            人生档案馆 ({unlocked.length}/32)
          </button>
          <button
            type="button"
            className="ms-btn ms-btn--icon"
            onClick={toggleMute}
            aria-label={muted ? '开启声音' : '静音'}
          >
            {muted ? '🔇' : '🔊'}
          </button>
        </div>
      </header>

      {/* =================================================================
          开局大卡片面板（Step 1 起点与高校 / Step 2 角色适配三列特质面板）
         ================================================================= */}
      {phase === 'setup' && (
        <main className="ms-setup-wrap">
          <div className="ms-setup-container">
            {setupStep === 1 ? (
              <>
                <div className="ms-setup-head">
                  <div>
                    <p className="ms-step-eyebrow">STEP 1 / 2 · 6,000 种高校人生起点</p>
                    <h1>选择你的象牙塔起点（身份与高校）</h1>
                    <p className="ms-setup-sub">
                      横跨 31～42 年完整高校人生：经历五轮时代浪潮与 58+ 真实随机事件，最终用三把效率尺重算一生。
                    </p>
                  </div>
                  <button type="button" className="ms-btn ms-btn--accent" onClick={launchRandom}>
                    🎲 一键随机盲盒开局
                  </button>
                </div>

                <section className="ms-pick-sec">
                  <div className="ms-pick-label">起始身份（8 选 1）</div>
                  <div className="ms-role-grid">
                    {ROLES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className={`ms-card-opt ${selectedRole === r.id ? 'is-selected' : ''}`}
                        onClick={() => {
                          setSelectedRole(r.id);
                          gameAudio.play('hover');
                        }}
                      >
                        <div className="ms-role-head">
                          <GifActor id={r.cast} height={42} />
                          <div>
                            <strong>{r.name}</strong>
                            <span className="ms-meta">{r.tagline}</span>
                          </div>
                        </div>
                        <p>{r.desc}</p>
                      </button>
                    ))}
                  </div>
                </section>

                <section className="ms-pick-sec">
                  <div className="ms-pick-label">高校环境（6 选 1）</div>
                  <div className="ms-uni-grid">
                    {UNIVERSITIES.map((u) => (
                      <button
                        key={u.id}
                        type="button"
                        className={`ms-card-opt ${selectedUni === u.id ? 'is-selected' : ''}`}
                        onClick={() => {
                          setSelectedUni(u.id);
                          gameAudio.play('hover');
                        }}
                      >
                        <div className="ms-uni-head">
                          <strong>{u.name}</strong>
                          <span>{u.badge}</span>
                        </div>
                        <p>{u.desc}</p>
                      </button>
                    ))}
                  </div>
                </section>

                <div className="ms-setup-foot">
                  <button
                    type="button"
                    className="ms-btn"
                    onClick={() => {
                      setSelectedRole(pickRandom(ROLES).id);
                      setSelectedUni(pickRandom(UNIVERSITIES).id);
                      gameAudio.play('toggle');
                    }}
                  >
                    换一组随机起点
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn--primary ms-btn--lg"
                    onClick={() => {
                      gameAudio.play('toggle');
                      setSetupStep(2);
                    }}
                  >
                    下一步：选择 3 个初始特质 →
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="ms-setup-head">
                  <div>
                    <p className="ms-step-eyebrow">STEP 2 / 2 · 定制你的人格与生存底色（全程持续生效）</p>
                    <h1>请选择 3 个初始特质（每类各选一个）</h1>
                    <p className="ms-setup-sub">
                      已选起点：<b>{ROLES.find((r) => r.id === selectedRole)?.name}</b> ·{' '}
                      <b>{UNIVERSITIES.find((u) => u.id === selectedUni)?.name}</b>
                    </p>
                  </div>
                  <button
                    type="button"
                    className="ms-btn"
                    onClick={() => {
                      setSelectedTraits({
                        ability: pickRandom(TRAITS.filter((x) => x.category === 'ability')).id,
                        style: pickRandom(TRAITS.filter((x) => x.category === 'style')).id,
                        survival: pickRandom(TRAITS.filter((x) => x.category === 'survival')).id,
                      });
                      gameAudio.play('toggle');
                    }}
                  >
                    🎲 随机帮我挑特质
                  </button>
                </div>

                <div className="ms-trait-cols">
                  {getTraitCategoriesForRole(selectedRole).map((cat) => (
                    <div key={cat.id} className="ms-trait-col">
                      <div className="ms-trait-col-title">{cat.title}</div>
                      <div className="ms-trait-list">
                        {getTraitsForRole(selectedRole)
                          .filter((t) => t.category === cat.id)
                          .map((t) => {
                            const active = selectedTraits[cat.id] === t.id;
                            return (
                              <button
                                key={t.id}
                                type="button"
                                className={`ms-card-opt ms-trait-card ${active ? 'is-selected' : ''}`}
                                onClick={() => {
                                  setSelectedTraits((prev) => ({ ...prev, [cat.id]: t.id }));
                                  gameAudio.play('hover');
                                }}
                              >
                                <div className="ms-trait-card-head">
                                  <strong>{t.name}</strong>
                                  {active && <span className="ms-check">✓</span>}
                                </div>
                                <p>{t.desc}</p>
                              </button>
                            );
                          })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="ms-setup-foot">
                  <button
                    type="button"
                    className="ms-btn"
                    onClick={() => {
                      gameAudio.play('toggle');
                      setSetupStep(1);
                    }}
                  >
                    ← 返回修改起点
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn--primary ms-btn--lg"
                    onClick={() => launchLife(selectedRole, selectedUni, selectedTraits)}
                  >
                    开启我的象牙塔生涯 →
                  </button>
                </div>
              </>
            )}
          </div>
        </main>
      )}

      {/* =================================================================
          核心玩法：极简直观两栏 Bento 界面
         ================================================================= */}
      {phase === 'play' && profile && (
        <main className="ms-play-wrap">
          <div className="ms-bento">
            {/* 左栏：年份与时代 + 职称 + 四色属性条 + 统计块 + 特质与设施 */}
            <aside className="ms-sidebar">
              <section className="ms-card ms-status-card">
                <div className="ms-year-row">
                  <h2>第 {year} 年</h2>
                  <span className="ms-retire-pill">
                    距离退休：{Math.max(0, profile.role.totalYears - year)}年
                  </span>
                </div>

                <div className="ms-era-pill" title={`${activeEra.headline}（${activeEra.ruleHint}）`}>
                  <span>🌊 {activeEra.shortName}</span>
                </div>

                <div className="ms-rank-section">
                  <span className="ms-small-label">当前职称 · {profile.role.startAge + year} 岁</span>
                  <div className="ms-rank-box">
                    <GifActor id={profile.role.cast} height={36} />
                    <strong>{profile.role.ranks[rankIndex]}</strong>
                  </div>
                </div>

                {/* 四色图标属性条（变动时有柔和闪烁提示） */}
                <div className="ms-stats-list">
                  {(
                    [
                      { key: 'kpi', label: '绩效产出', icon: '📘', color: '#2563EB', bg: '#EFF6FF' },
                      { key: 'scholar', label: '学术造诣', icon: '🏅', color: '#7C3AED', bg: '#F5F3FF' },
                      { key: 'warmth', label: '人心爱戴', icon: '🩷', color: '#DB2777', bg: '#FDF2F8' },
                      { key: 'funds', label: '经费资源', icon: '💼', color: '#16A34A', bg: '#F0FDF4' },
                    ] as const
                  ).map((st) => {
                    const val = stats[st.key];
                    const flashed = flashedKeys.includes(st.key);
                    return (
                      <div key={st.key} className={`ms-stat-row ${flashed ? 'is-flashed' : ''}`}>
                        <span
                          className="ms-stat-ico"
                          style={{ background: st.bg, color: st.color }}
                        >
                          {st.icon}
                        </span>
                        <div className="ms-stat-main">
                          <div className="ms-stat-head">
                            <span>{st.label}</span>
                            <b>{val}/100</b>
                          </div>
                          <div className="ms-stat-track">
                            <i style={{ width: `${val}%`, background: st.color }} />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className={`ms-health-note ${stats.health <= 32 ? 'is-low' : ''}`}>
                  <span>身心状态</span>
                  <b>
                    {stats.health >= 70
                      ? `充沛 (${stats.health})`
                      : stats.health >= 35
                        ? `疲惫 (${stats.health})`
                        : `⚠️ 过劳预警 (${stats.health})`}
                  </b>
                </div>

                <div className="ms-mini-tiles">
                  <div className="ms-mini-tile">
                    <span>{profile.role.companionLabel}</span>
                    <strong>{companions.length}</strong>
                  </div>
                  <button
                    type="button"
                    className="ms-mini-tile ms-mini-tile--btn"
                    onClick={() => {
                      gameAudio.play('toggle');
                      setShowAchModal(true);
                    }}
                  >
                    <span>获得成就</span>
                    <strong>{achievements.length}</strong>
                  </button>
                </div>
              </section>

              <section className="ms-card ms-traits-panel">
                <div className="ms-card-label">特质 & 已建构设施</div>
                <div className="ms-pill-wrap">
                  <span title={profile.traits.ability.desc}>{profile.traits.ability.name}</span>
                  <span title={profile.traits.style.desc}>{profile.traits.style.name}</span>
                  <span title={profile.traits.survival.desc}>{profile.traits.survival.name}</span>
                  {upgrades.map((uid) => {
                    const u = UPGRADES.find((x) => x.id === uid);
                    if (!u) return null;
                    return (
                      <span
                        key={uid}
                        title={u.effectHint}
                        className={u.kind === 'shortcut' ? 'is-shortcut' : 'is-foundation'}
                      >
                        {u.name}
                      </span>
                    );
                  })}
                </div>
              </section>
            </aside>

            {/* 右栏：顶栏[申报/建设/休整/下一年] + 考核与项目卡 + 可互动同伴与毕业卡 + 生涯记录 */}
            <section className="ms-main">
              <div className="ms-card ms-action-bar">
                <p className="ms-quote">{headlineQuote}</p>
                <div className="ms-action-btns">
                  <button
                    type="button"
                    className="ms-btn ms-btn--bar"
                    onClick={() => {
                      gameAudio.play('toggle');
                      setShowDeclare(true);
                    }}
                  >
                    📋 申报
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn--bar"
                    onClick={() => {
                      gameAudio.play('toggle');
                      setShowBuild(true);
                    }}
                  >
                    🛒 建设
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn--bar"
                    disabled={!canRest}
                    title={
                      year - lastRestYear < 3
                        ? `休整冷却中（还需 ${3 - (year - lastRestYear)} 年）`
                        : '花费 3 经费安排短期学术休假：身心 +15，全员减压 -2'
                    }
                    onClick={handleSabbaticalRest}
                  >
                    ☕ 休整
                  </button>
                  <button
                    type="button"
                    className="ms-btn ms-btn--next"
                    onClick={handleNextYear}
                  >
                    下一年
                  </button>
                </div>
              </div>

              {/* Row 1：阶段考核倒计时 + 当前在研项目 */}
              <div className="ms-row-2">
                <div className="ms-card ms-cp-card">
                  {nextCheckpoint ? (
                    <>
                      <div className="ms-cp-top">
                        <span>◎ {nextCheckpoint.title}（YEAR {nextCheckpoint.year}）</span>
                        <b>{nextCheckpoint.year - year}y</b>
                      </div>
                      <p className="ms-cp-req">
                        达标条件：绩效产出 ≥ {nextCheckpoint.reqKpi} 或 学术造诣 ≥{' '}
                        {nextCheckpoint.reqScholar}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="ms-cp-top">
                        <span>✅ 已通过全部硬性阶段考核</span>
                        <b>自由深耕</b>
                      </div>
                      <p className="ms-cp-req">
                        距荣休还有 {Math.max(0, profile.role.totalYears - year)} 年，自由塑造晚年遗产。
                      </p>
                    </>
                  )}
                </div>

                <div className="ms-card ms-proj-card">
                  <div className="ms-proj-top">
                    <span>🎯 当前在研项目</span>
                    {activeProject && (
                      <b>
                        {activeProject.yearsDone} / {activeProject.def.duration} 年
                      </b>
                    )}
                  </div>
                  {activeProject ? (
                    <>
                      <strong>{activeProject.def.name}</strong>
                      <div className="ms-proj-bar">
                        <i
                          style={{
                            width: `${(activeProject.yearsDone / activeProject.def.duration) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="ms-proj-hint">结项预期：{activeProject.def.rewardText}</span>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="ms-proj-empty"
                      onClick={() => {
                        gameAudio.play('toggle');
                        setShowDeclare(true);
                      }}
                    >
                      暂无在研项目，点击「申报」立项 →
                    </button>
                  )}
                </div>
              </div>

              {/* Row 2：可点击请喝咖啡谈心的同伴卡 + 完整可滚动优秀毕业生卡 */}
              <div className="ms-row-2">
                <div className="ms-card ms-list-card">
                  <div className="ms-list-head">
                    <span className="ms-card-label">🎓 {profile.role.companionLabel}</span>
                    <span className="ms-list-tip">
                      {chattedThisYear ? '今年已谈心 ✓' : '点名字可请咖啡谈心 (经费-2)'}
                    </span>
                  </div>
                  {companions.length === 0 ? (
                    <div className="ms-empty-sm">暂无成员，推进年份后将迎来新人</div>
                  ) : (
                    <div className="ms-comp-list">
                      {companions.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          className={`ms-comp-row ms-comp-row--btn ${c.stress >= 7 ? 'is-urgent' : ''}`}
                          disabled={chattedThisYear}
                          title={
                            chattedThisYear
                              ? '今年已经请喝过咖啡啦，明年再来'
                              : `点击请 ${c.name} 喝咖啡谈心（经费 -2，压力 -2，人心 +2，高天赋同伴有几率撞出灵感！）`
                          }
                          onClick={() => handleCoffeeChat(c)}
                        >
                          <span className="ms-comp-left">
                            <strong>{c.name}</strong>
                            {!chattedThisYear && c.stress >= 7 && (
                              <span className="ms-sos-pill">☕ 谈心</span>
                            )}
                          </span>
                          <div className="ms-comp-nums">
                            <span className="is-talent">天:{c.talent}</span>
                            <span className={c.stress >= 7 ? 'is-stress-hi' : 'is-stress'}>
                              压:{c.stress}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="ms-card ms-list-card">
                  <div className="ms-list-head">
                    <span className="ms-card-label">
                      🏆 {profile.role.graduateLabel}
                      {graduates.length > 0 ? ` (${graduates.length})` : ''}
                    </span>
                  </div>
                  {graduates.length === 0 ? (
                    <div className="ms-empty-sm">暂无毕业生或结项代表成果</div>
                  ) : (
                    <div className="ms-comp-list ms-comp-list--scroll">
                      {graduates.map((g) => (
                        <div key={g.id} className="ms-comp-row">
                          <strong>{g.name}</strong>
                          <span className={`ms-grad-tag is-${g.tone}`}>
                            Y{g.year} · {g.outcome}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 3：生涯记录（最新置顶，附极简数值变化标签！） */}
              <div className="ms-card ms-log-card">
                <div className="ms-card-label">↻ 生涯记录</div>
                <div className="ms-log-list">
                  {logs.map((item) => (
                    <div key={item.id} className={`ms-log-item is-${item.kind}`}>
                      <span className="ms-log-year">YEAR {item.year}</span>
                      <div className="ms-log-main">
                        <span className="ms-log-text">{item.text}</span>
                        {item.chips && (
                          <span className="ms-log-chips">
                            {item.chips.map((c, idx) => (
                              <i key={idx} className={`ms-delta is-${c.tone}`}>
                                {c.text}
                              </i>
                            ))}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </main>
      )}

      {/* =================================================================
          弹窗 1：「报账地狱」风格居中随机事件弹窗
         ================================================================= */}
      {activeEvent && profile && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" aria-label={activeEvent.title}>
          <div className="ms-event-modal">
            <div className="ms-ev-header">
              <div className="ms-ev-cat">
                <span>{activeEvent.icon}</span>
                <span>{activeEvent.category}</span>
              </div>
              <span className="ms-ev-year">
                第 {year} 年 · {profile.role.startAge + year} 岁
              </span>
            </div>

            <div className="ms-ev-body">
              <div className="ms-ev-title-row">
                <div>
                  <h2>{activeEvent.title}</h2>
                  <p>{activeEvent.prompt}</p>
                </div>
                <GifActor id={activeEvent.speaker} height={58} />
              </div>

              <div className="ms-ev-options">
                {activeEvent.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    className="ms-ev-opt"
                    onClick={() => handleEventOption(opt)}
                  >
                    <span>➤</span>
                    <strong>{opt.label}</strong>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          弹窗 2：📋 申报课题 / 项目
         ================================================================= */}
      {showDeclare && profile && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowDeclare(false)}>
          <div className="ms-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ms-dialog-head">
              <div>
                <h2>📋 申报新课题 / 项目</h2>
                <p>当前可用经费资源：{stats.funds} · 同一时间仅可主持一项在研课题</p>
              </div>
              <button type="button" className="ms-btn" onClick={() => setShowDeclare(false)}>
                关闭
              </button>
            </div>

            <div className="ms-dialog-grid">
              {PROJECTS.map((p) => {
                const blocked =
                  Boolean(activeProject) ||
                  stats.funds < p.costFunds ||
                  (p.minScholar !== undefined && stats.scholar < p.minScholar);
                return (
                  <button
                    key={p.id}
                    type="button"
                    className={`ms-card-opt ms-shop-card ${blocked ? 'is-disabled' : ''}`}
                    disabled={blocked}
                    onClick={() => handleDeclareProject(p)}
                  >
                    <div className="ms-shop-head">
                      <strong>{p.name}</strong>
                      <span className="ms-shop-tag">{p.tag}</span>
                    </div>
                    <p>{p.desc}</p>
                    <div className="ms-shop-foot">
                      <span>立项投入：经费 {p.costFunds}</span>
                      <b>{p.rewardText}</b>
                    </div>
                    {p.minScholar && stats.scholar < p.minScholar && (
                      <span className="ms-shop-lock">需要学术造诣 ≥ {p.minScholar}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          弹窗 3：🛒 建设与提效设施
         ================================================================= */}
      {showBuild && profile && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowBuild(false)}>
          <div className="ms-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ms-dialog-head">
              <div>
                <h2>🛒 建设实验室与效率设施</h2>
                <p>当前可用经费资源：{stats.funds} · 建成后每年自动生效，也会深刻影响未来事件走向</p>
              </div>
              <button type="button" className="ms-btn" onClick={() => setShowBuild(false)}>
                关闭
              </button>
            </div>

            <div className="ms-pick-label">真实夯基建设（慢复利 · 护人护学问）</div>
            <div className="ms-dialog-grid">
              {UPGRADES.filter((u) => u.kind === 'foundation').map((u) => {
                const owned = upgrades.includes(u.id);
                const cantAfford = stats.funds < u.costFunds;
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`ms-card-opt ms-shop-card ${owned ? 'is-owned' : cantAfford ? 'is-disabled' : ''}`}
                    disabled={owned || cantAfford}
                    onClick={() => handleBuyUpgrade(u)}
                  >
                    <div className="ms-shop-head">
                      <strong>{u.name}</strong>
                      <span className="ms-shop-tag">{owned ? '已建成 ✓' : `经费 ${u.costFunds}`}</span>
                    </div>
                    <p>{u.desc}</p>
                    <div className="ms-shop-foot">
                      <b>{u.effectHint}</b>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="ms-pick-label" style={{ marginTop: 6 }}>
              激进提效工具（立竿见影 · 外部代价与回旋镖风险）
            </div>
            <div className="ms-dialog-grid">
              {UPGRADES.filter((u) => u.kind === 'shortcut').map((u) => {
                const owned = upgrades.includes(u.id);
                const cantAfford = stats.funds < u.costFunds;
                return (
                  <button
                    key={u.id}
                    type="button"
                    className={`ms-card-opt ms-shop-card ${owned ? 'is-owned' : cantAfford ? 'is-disabled' : ''}`}
                    disabled={owned || cantAfford}
                    onClick={() => handleBuyUpgrade(u)}
                  >
                    <div className="ms-shop-head">
                      <strong>{u.name}</strong>
                      <span className="ms-shop-tag">{owned ? '已启用 ✓' : `经费 ${u.costFunds}`}</span>
                    </div>
                    <p>{u.desc}</p>
                    <div className="ms-shop-foot">
                      <b>{u.effectHint}</b>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          弹窗 4：本局已获成就
         ================================================================= */}
      {showAchModal && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowAchModal(false)}>
          <div className="ms-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ms-dialog-head">
              <div>
                <h2>🏆 本局生涯成就 ({achievements.length} / {ACHIEVEMENTS.length})</h2>
                <p>在漫长岁月的不同抉择中触发特殊印记</p>
              </div>
              <button type="button" className="ms-btn" onClick={() => setShowAchModal(false)}>
                关闭
              </button>
            </div>
            <div className="ms-ach-grid">
              {ACHIEVEMENTS.map((a) => {
                const got = achievements.includes(a.id);
                return (
                  <div key={a.id} className={`ms-ach-tile ${got ? 'is-got' : ''}`}>
                    <strong>{got ? `🏆 ${a.name}` : '🔒 未解锁成就'}</strong>
                    <p>{got ? a.desc : '继续在高校岁月里做出独特抉择以解锁'}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          结案页：象牙塔人生报告单 + 三尺审计 + 一键复制分享战报
         ================================================================= */}
      {phase === 'ended' && profile && endingDef && endLenses && (
        <main className="ms-end-wrap">
          <div className="ms-end-sheet">
            <div className="ms-end-top">
              <span className="ms-end-cat">{endingDef.category}</span>
              <span>
                {profile.code} · {profile.role.startAge}岁 — {profile.role.startAge + year}岁（历时{' '}
                {Math.max(1, year)} 年 · {profile.role.ranks[rankIndex]}）
              </span>
              <span>
                本局成就 {achievements.length}/{ACHIEVEMENTS.length} · 结局 {unlocked.length}/32
              </span>
            </div>

            <div className="ms-end-hero">
              <GifActor id={endingDef.cast} height={94} />
              <div>
                <h1>{endingDef.title}</h1>
                <p>{endingDef.summary}</p>
              </div>
            </div>

            {/* 三把效率尺审计 */}
            <section className="ms-lens-box">
              <div className="ms-lens-top">
                <strong>换一把尺子，重新审计你这 {Math.max(1, year)} 年的效率</strong>
                <div className="ms-lens-tabs">
                  {(['official', 'full-cost', 'human-life'] as EvalLens[]).map((lk) => {
                    const lr = endLenses[lk];
                    return (
                      <button
                        key={lk}
                        type="button"
                        className={evalLens === lk ? 'is-on' : ''}
                        onClick={() => {
                          setEvalLens(lk);
                          gameAudio.play('toggle');
                        }}
                      >
                        {lr.label} <b>{lr.grade}</b>
                      </button>
                    );
                  })}
                </div>
              </div>

              {(() => {
                const cur = endLenses[evalLens];
                return (
                  <div className="ms-lens-body">
                    <div
                      className="ms-grade-box"
                      style={{ color: cur.accent, borderColor: cur.accent }}
                    >
                      {cur.grade}
                    </div>
                    <div>
                      <p className="ms-lens-verdict">{cur.verdict}</p>
                      <p className="ms-lens-detail">{cur.detail}</p>
                      <div className="ms-lens-bullets">
                        {cur.bullets.map((b) => (
                          <span key={b}>{b}</span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })()}
            </section>

            <section className="ms-stone-strip">
              <div className="ms-stone-label">《政策悖论》第 03 章 · {endingDef.stoneConcept}</div>
              <p>{endingDef.stoneNote}</p>
            </section>

            <section className="ms-echo-sec">
              <div className="ms-pick-label">多年之后，与你擦肩而过的人</div>
              <div className="ms-echo-grid">
                {endEchoes.map((ec, i) => (
                  <div key={i} className="ms-echo-item">
                    <GifActor id={ec.cast} height={52} />
                    <div>
                      <div className="ms-echo-top">
                        <strong>{ec.who}</strong>
                        <span>{ec.when}</span>
                      </div>
                      <p>{ec.text}</p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {milestones.length > 0 && (
              <section className="ms-milestones">
                <div className="ms-pick-label">这一生的关键印记</div>
                <ul>
                  {milestones.map((m, i) => (
                    <li key={i}>{m}</li>
                  ))}
                </ul>
              </section>
            )}

            <div className="ms-end-foot">
              <button type="button" className="ms-btn ms-btn--lg" onClick={handleCopyShareCard}>
                {copiedReport ? '✓ 已复制战报到剪贴板' : '📋 一键复制人生战报'}
              </button>
              <button
                type="button"
                className="ms-btn ms-btn--lg"
                onClick={() => {
                  gameAudio.play('toggle');
                  setArchiveTab('runs');
                  setShowArchive(true);
                }}
              >
                打开人生档案馆对比
              </button>
              <button
                type="button"
                className="ms-btn ms-btn--lg"
                onClick={() => {
                  gameAudio.play('toggle');
                  setPhase('setup');
                  setSetupStep(1);
                }}
              >
                自选新起点
              </button>
              <button type="button" className="ms-btn ms-btn--primary ms-btn--lg" onClick={launchRandom}>
                🎲 随机开启下一世
              </button>
            </div>
          </div>
        </main>
      )}

      {/* =================================================================
          弹窗 5：人生档案馆 & 32 大结局图鉴
         ================================================================= */}
      {showArchive && (
        <div className="ms-modal-backdrop" role="dialog" aria-modal="true" onClick={() => setShowArchive(false)}>
          <div className="ms-dialog ms-dialog--wide" onClick={(e) => e.stopPropagation()}>
            <div className="ms-dialog-head">
              <div>
                <h2>象牙塔人生档案馆</h2>
                <p>已收录 {archive.length} 段平行人生 · 已解锁 {unlocked.length} / 32 种结局</p>
              </div>
              <button type="button" className="ms-btn" onClick={() => setShowArchive(false)}>
                关闭
              </button>
            </div>

            <div className="ms-tab-row">
              <button
                type="button"
                className={`ms-btn ${archiveTab === 'runs' ? 'ms-btn--primary' : ''}`}
                onClick={() => setArchiveTab('runs')}
              >
                平行人生对照 ({archive.length})
              </button>
              <button
                type="button"
                className={`ms-btn ${archiveTab === 'endings' ? 'ms-btn--primary' : ''}`}
                onClick={() => setArchiveTab('endings')}
              >
                32 大结局图鉴 ({unlocked.length}/32)
              </button>
            </div>

            {archiveTab === 'runs' ? (
              archive.length === 0 ? (
                <div className="ms-empty-box">暂无归档记录，完成一局高校生涯后将自动永久收藏于此。</div>
              ) : (
                <div className="ms-arch-list">
                  {archive.map((r) => (
                    <div key={r.id} className="ms-arch-row">
                      <GifActor id={r.cast} height={46} />
                      <div className="ms-arch-info">
                        <div className="ms-arch-title">
                          <strong>{r.endingTitle}</strong>
                          <span>{r.endingCategory}</span>
                        </div>
                        <p>
                          {r.universityName} · {r.roleName}（{r.startAge}–{r.endAge}岁 · {r.finalRank} ·{' '}
                          {r.achievementsCount}成就）
                        </p>
                      </div>
                      <div className="ms-arch-grades">
                        <div>
                          <span>绩效尺</span>
                          <b>{r.officialGrade}</b>
                        </div>
                        <div>
                          <span>真效尺</span>
                          <b>{r.fullCostGrade}</b>
                        </div>
                        <div>
                          <span>人本尺</span>
                          <b>{r.humanLifeGrade}</b>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            ) : (
              <>
                <div className="ms-filter-bar">
                  {(['全部', '理想与破局', '效率异化', '成本反噬', '体制外新生', '沧桑众生'] as const).map(
                    (cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={endingFilter === cat ? 'is-on' : ''}
                        onClick={() => setEndingFilter(cat)}
                      >
                        {cat}
                      </button>
                    ),
                  )}
                </div>
                <div className="ms-endings-grid">
                  {filteredEndingIds.map((id) => {
                    const e = ENDINGS_32[id];
                    const open = unlocked.includes(id);
                    return (
                      <div key={id} className={`ms-end-tile ${open ? 'is-open' : ''}`}>
                        <div className="ms-end-tile-top">
                          <span>{e.category}</span>
                          {open && <b>已解锁</b>}
                        </div>
                        {open ? (
                          <>
                            <strong>{e.title}</strong>
                            <p>{e.summary}</p>
                          </>
                        ) : (
                          <>
                            <strong className="is-locked">尚未解锁</strong>
                            <p className="is-locked">尝试不同身份、建设路线与长期选择以解锁。</p>
                          </>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
