import { useEffect, useRef, useState } from 'react';
import { Home, LayoutGrid, RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import type { ConclusionStage } from './components/ConclusionSequence';
import { ScratcherOverlay, type ScratcherHandle } from './components/ScratcherOverlay';
import { SplashNetworkCanvas } from './components/SplashNetworkCanvas';
import { EPISODES, FAVICONS, readEpisodeFromHash, writeEpisodeToHash, type PlayableEpisodeId } from './core/episodes';
import type { MainSpecies } from './core/gameData';
import { pauseMusic, playSound, setMusicDuck, setMuted, startMusic } from './core/sound';
import { CROWDS_NAV_DOTS, CROWDS_SANDBOX_IDX, CROWDS_SLIDES } from './crowds/crowdsSlides';
import { EfficiencyScene } from './efficiency/EfficiencyScene';
import { FACTS_ACT5_IDX, FACTS_ENDING_IDX, FACTS_NAV_DOTS, FACTS_SANDBOX_IDX, FACTS_SLIDES } from './facts/factsData';
import { FactsEndingScene } from './facts/FactsEndingScene';
import { FactsStageScene } from './facts/FactsStageScene';
import type { Act5Result } from './facts/factsTypes';
import { VoluntaryTable } from './liberty/VoluntaryTable';
import { SecurityPasture } from './security/SecurityPasture';
import { CircleEvolutionScene, type CircleMode } from './scenes/CircleEvolutionScene';
import { CriteriaLabScene } from './scenes/CriteriaLabScene';
import { CrowdsEpisodeScene } from './scenes/CrowdsEpisodeScene';
import { EndingScene } from './scenes/EndingScene';
import { HubScene } from './scenes/HubScene';
import { MagicReportScene } from './scenes/MagicReportScene';
import { MetricDeskScene } from './scenes/MetricDeskScene';
import { NumbersCircleScene, type NumbersCircleMode } from './scenes/NumbersCircleScene';
import { NumbersEndingScene } from './scenes/NumbersEndingScene';
import { NumbersPredictScene } from './scenes/NumbersPredictScene';
import { NumbersRevealScene } from './scenes/NumbersRevealScene';
import { PredictScene } from './scenes/PredictScene';
import { RevealScene } from './scenes/RevealScene';
import { SchoolAllianceScene } from './scenes/SchoolAllianceScene';
import { SchoolBillboardScene } from './scenes/SchoolBillboardScene';
import { SchoolCampaignScene } from './scenes/SchoolCampaignScene';
import { SchoolCommunityScene } from './scenes/SchoolCommunityScene';
import { SchoolCountingScene } from './scenes/SchoolCountingScene';
import { SchoolEndingScene } from './scenes/SchoolEndingScene';
import { SchoolTimetableScene } from './scenes/SchoolTimetableScene';
import { SchoolWarmupScene } from './scenes/SchoolWarmupScene';
import { SchoolXrayScene } from './scenes/SchoolXrayScene';
import { SplashScene } from './scenes/SplashScene';
import { TableMatchScene } from './scenes/TableMatchScene';
import { TextSlide, type TextSlideData } from './scenes/TextSlide';
import { TrilogyScene } from './scenes/TrilogyScene';

type FairnessSlideDef =
  | { id: string; dot: number; label: string; kind: 'splash'; dark?: boolean }
  | { id: string; dot: number; label: string; kind: 'text'; dark?: boolean; data: TextSlideData }
  | { id: string; dot: number; label: string; kind: 'match'; mode: 'warmup' | 'gauntlet' }
  | { id: string; dot: number; label: string; kind: 'reveal' }
  | { id: string; dot: number; label: string; kind: 'criteria-lab' }
  | { id: string; dot: number; label: string; kind: 'predict' }
  | { id: string; dot: number; label: string; kind: 'trilogy' }
  | { id: string; dot: number; label: string; kind: 'circle'; mode: CircleMode }
  | { id: string; dot: number; label: string; kind: 'ending'; dark: true };

type NumbersSlideDef =
  | { id: string; dot: number; label: string; kind: 'numbers-splash'; dark?: boolean }
  | { id: string; dot: number; label: string; kind: 'text'; dark?: boolean; data: TextSlideData }
  | { id: string; dot: number; label: string; kind: 'magic-report' }
  | { id: string; dot: number; label: string; kind: 'metric-desk' }
  | { id: string; dot: number; label: string; kind: 'numbers-reveal' }
  | { id: string; dot: number; label: string; kind: 'numbers-predict' }
  | { id: string; dot: number; label: string; kind: 'numbers-trilogy' }
  | { id: string; dot: number; label: string; kind: 'numbers-circle'; mode: NumbersCircleMode }
  | { id: string; dot: number; label: string; kind: 'numbers-ending'; dark: true };

type SchoolSlideDef =
  | { id: string; dot: number; label: string; kind: 'school-splash'; dark?: boolean }
  | { id: string; dot: number; label: string; kind: 'text'; dark?: boolean; data: TextSlideData }
  | { id: string; dot: number; label: string; kind: 'school-warmup' }
  | { id: string; dot: number; label: string; kind: 'school-counting' }
  | { id: string; dot: number; label: string; kind: 'school-xray' }
  | { id: string; dot: number; label: string; kind: 'school-billboard' }
  | { id: string; dot: number; label: string; kind: 'school-community'; dark: true }
  | { id: string; dot: number; label: string; kind: 'school-timetable' }
  | { id: string; dot: number; label: string; kind: 'school-alliance' }
  | { id: string; dot: number; label: string; kind: 'school-campaign' }
  | { id: string; dot: number; label: string; kind: 'school-ending'; dark: true };

const FAIRNESS_SLIDES: FairnessSlideDef[] = [
  { id: 'splash', dot: 0, label: '封面', kind: 'splash' },
  {
    id: 'intro-text',
    dot: 1,
    label: '开场',
    kind: 'text',
    data: {
      prose: true,
      lines: [
        <>在尼泊尔的一个村庄，公平曾经闹出过一场笑话。</>,
        <>
          村里拿到了一笔建自来水系统的钱，买回了一批崭新的长水管。
          <br />
          为了做到绝对「公平」，村民们决定把每根长水管按户数锯开，
          <br />
          分给每家一根长度完全一样的短管——
          <br />
          结果，全村再也没剩下够长的水管，供水系统彻底修不起来了。
        </>,
        <>
          听起来很荒唐，对吧？可只要一涉及「怎么分」，现实中的我们每天都在为此争执。
          <br />
          同样是一句「要公平」，有人看重功劳，有人看重需要，有人只想钻空子。
          <br />
          所以，我们难免会有这样的疑问：
        </>,
        <>
          <b>为什么所有人都高喊着要公平，最后却越分越不服气？</b>
          <br />
          <b>为什么同样是一份好心，换一条规则，就会把一群人逼成完全不同的模样？</b>
        </>,
        <>光靠讲道理很难想明白——不如，先来玩一个关于分蛋糕的小游戏。</>,
      ],
      cta: '…我们来玩个游戏吧 →',
    },
  },
  { id: 'warmup', dot: 1, label: '热身', kind: 'match', mode: 'warmup' },
  {
    id: 'gauntlet-intro',
    dot: 2,
    label: '分蛋糕',
    kind: 'text',
    data: {
      lines: [
        <>只要两人的付出和胃口完全一样，公平只是一道除法题。</>,
        <>可现实里，坐在你对面的人从来不一样。</>,
        <>继续往下分几轮，看看对面的人会怎么反应。</>,
      ],
      cta: '继续 →',
    },
  },
  { id: 'gauntlet', dot: 2, label: '分蛋糕', kind: 'match', mode: 'gauntlet' },
  { id: 'reveal', dot: 3, label: '揭晓身份', kind: 'reveal' },
  { id: 'criteria-lab', dot: 4, label: '十把公平尺', kind: 'criteria-lab' },
  { id: 'predict', dot: 5, label: '预测', kind: 'predict' },
  { id: 'trilogy', dot: 5, label: '进化规则', kind: 'trilogy' },
  { id: 'circle-equal', dot: 6, label: '人人平分', kind: 'circle', mode: 'equal' },
  {
    id: 'between-merit',
    dot: 7,
    label: '按功劳分',
    kind: 'text',
    data: {
      peep: { kind: 'workhorse', mood: 'angry', facing: 'right' },
      lines: [
        <>人人平分后，每个人分到的量一样。吃饱的人数和留下来的角色会随代变化。</>,
        <>接下来试试<b>按考核分蛋糕</b>，看看产量和考核指标会怎样改变份额。</>,
        <>如果整个圆圈彻底改用「按功劳分」，又会怎样？</>,
      ],
      cta: '试试按功劳分 →',
    },
  },
  { id: 'circle-merit', dot: 7, label: '按功劳分', kind: 'circle', mode: 'merit' },
  {
    id: 'between-aid',
    dot: 8,
    label: '定向补贴',
    kind: 'text',
    dark: true,
    data: {
      dark: true,
      peep: { kind: 'sloth', mood: 'smug', disguised: true, facing: 'right' },
      lines: [
        <>分配规则会改变产量，也会改变每个人吃饱的机会。</>,
        <>听起来，只要折中一下就完美了——<b>既奖励干活，又定向补贴弱者</b>。</>,
        <>……等等，那个绿帽子正在往脑门上贴什么？</>,
      ],
      cta: '看看会发生什么 →',
    },
  },
  { id: 'circle-aid', dot: 8, label: '定向补贴', kind: 'circle', mode: 'aid' },
  { id: 'circle-strict-aid', dot: 9, label: '严格审核', kind: 'circle', mode: 'strict_aid' },
  { id: 'circle-sandbox', dot: 10, label: '真实社会', kind: 'circle', mode: 'sandbox' },
  { id: 'ending', dot: 11, label: '结语', kind: 'ending', dark: true },
];

const NUMBERS_SLIDES: NumbersSlideDef[] = [
  { id: 'numbers-splash', dot: 0, label: '封面', kind: 'numbers-splash' },
  {
    id: 'numbers-intro',
    dot: 1,
    label: '开场',
    kind: 'text',
    data: {
      prose: true,
      lines: [
        <>上个世纪，一家造钉子的工厂，曾经闹出过一场著名笑话。</>,
        <>
          为了衡量产量，上级一开始只按<b>「钉子个数」</b>考核工厂——
          <br />
          结果工人们连夜赶出满仓库像绣花针一样细的小钉子，一敲就弯，却拿了满分奖章。
          <br />
          上级气坏了，赶紧改成按<b>「钉子总重量」</b>考核——
          <br />
          结果下个月，工厂造出了一根重达十吨、谁也搬不动的巨无霸大铁钉。
        </>,
        <>
          听起来很荒唐，对吧？可只要一涉及「打分、达标率、看数据」，现实中的我们每天都在重演同样的故事。
          <br />
          我们总以为数字最客观，却常常忘了：<b>数字是谁画的线？被考核的人又会怎么对付这把尺子？</b>
        </>,
        <>
          <b>为什么同一群人，换把尺子就能算出截然相反的「真相」？</b>
          <br />
          <b>为什么一旦把某个数字定成目标，它就会反过来把一群人改造成完全陌生的模样？</b>
        </>,
        <>光靠讲道理很难想明白——不如，来当一回蛋糕镇的首席统计官。</>,
      ],
      cta: '…来当一回统计官吧 →',
    },
  },
  { id: 'magic-report', dot: 2, label: '口径魔术', kind: 'magic-report' },
  {
    id: 'desk-intro',
    dot: 3,
    label: '考核尺子',
    kind: 'text',
    data: {
      lines: [
        <>刚才那 20 个小人一动不动，仅仅换把尺子，你就写出了「大捷喜报」和「全镇危机」。</>,
        <>可更魔幻的事还在后面——如果数字不再只是墙上的报表，而是变成了<b>考核 KPI</b>呢？</>,
        <>当你把尺子亮出来那一刻，<b>尺子底下的人，可不会乖乖待在原地。</b></>,
      ],
      cta: '坐上考核打分台 →',
    },
  },
  { id: 'metric-desk', dot: 3, label: '考核打分', kind: 'metric-desk' },
  { id: 'numbers-reveal', dot: 4, label: '揭晓对策', kind: 'numbers-reveal' },
  { id: 'numbers-predict', dot: 5, label: '指标排位', kind: 'numbers-predict' },
  { id: 'numbers-trilogy', dot: 5, label: '演化规则', kind: 'numbers-trilogy' },
  { id: 'numbers-circle-count', dot: 6, label: '数量优先', kind: 'numbers-circle', mode: 'count' },
  {
    id: 'between-cutoff',
    dot: 7,
    label: '达标率优先',
    kind: 'text',
    dark: true,
    data: {
      dark: true,
      peep: { kind: 'fragile', mood: 'sad', facing: 'right' },
      lines: [
        <>只数个数，把整座镇子逼成了切面包屑的刷分狂欢。</>,
        <>那换个听起来很科学的指标吧：不比谁切得多，只考核全镇的<b>「及格达标率」</b>！</>,
        <>……等等，怎么刚一画线，那些站边上的蓝帽子就被请出分母了？</>,
      ],
      cta: '看看达标率的代价 →',
    },
  },
  { id: 'numbers-circle-cutoff', dot: 7, label: '达标率优先', kind: 'numbers-circle', mode: 'cutoff' },
  {
    id: 'between-overmeasure',
    dot: 8,
    label: '考核拉满',
    kind: 'text',
    data: {
      peep: { kind: 'optimizer', mood: 'smug', facing: 'right' },
      lines: [
        <>单一指标容易钻空子，一刀切达标率又挤走了弱者。</>,
        <>那就<b>把考核细则拉满</b>——十项指标、天天打分、实时填表，把漏洞全堵死！</>,
        <>……只是，那个戴眼镜的紫皇冠怎么反倒笑得更开心了？</>,
      ],
      cta: '试试考核拉满 →',
    },
  },
  { id: 'numbers-circle-overmeasure', dot: 8, label: '考核拉满', kind: 'numbers-circle', mode: 'overmeasure' },
  { id: 'numbers-circle-sandbox', dot: 9, label: '指标实验室', kind: 'numbers-circle', mode: 'sandbox' },
  { id: 'numbers-ending', dot: 10, label: '结语', kind: 'numbers-ending', dark: true },
];

const SCHOOL_SLIDES: SchoolSlideDef[] = [
  { id: 'school-splash', dot: 0, label: '封面', kind: 'school-splash' },
  {
    id: 'school-intro',
    dot: 1,
    label: '开场',
    kind: 'text',
    data: {
      prose: true,
      lines: [
        <>上个世纪，一家造钉子的工厂，曾经闹出过一场著名笑话。</>,
        <>
          为了衡量产量，上级一开始只按<b>「钉子个数」</b>考核工厂——
          <br />
          结果工人们赶出满仓库像绣花针一样一敲就弯的小钉子，却拿了满分奖章。
          <br />
          上级气坏了，赶紧改成按<b>「钉子总重量」</b>考核——
          <br />
          结果下个月，工厂造出了一根重达十吨、谁也搬不动的巨无霸大铁钉。
        </>,
        <>
          听起来很荒唐，对吧？可只要一涉及「打分、达标率、看数据」，
          <br />
          现实中的我们每天都在重演同样的故事：
        </>,
        <>
          <b>为什么同一群人，换把尺子就能算出截然相反的「真相」？</b>
          <br />
          <b>为什么数字一旦贴上墙、定成目标，就会把人改造成陌生的模样？</b>
        </>,
        <>光靠讲道理很难想明白——不如走进小镇学堂，亲自当一回数据评估官。</>,
      ],
      cta: '…走进小镇学堂 →',
    },
  },
  { id: 'school-warmup', dot: 1, label: '热身', kind: 'school-warmup' },
  { id: 'school-counting', dot: 2, label: '划界与红榜', kind: 'school-counting' },
  { id: 'school-xray', dot: 3, label: '掀开同一个1', kind: 'school-xray' },
  { id: 'school-billboard', dot: 4, label: '公告牌与锤子', kind: 'school-billboard' },
  { id: 'school-community', dot: 5, label: '暗处的光', kind: 'school-community', dark: true },
  {
    id: 'school-between-timetable',
    dot: 6,
    label: '经费挂钩',
    kind: 'text',
    data: {
      peep: { kind: 'workhorse', mood: 'happy', facing: 'right' },
      lines: [
        <>原来数字并不全是坏的——它能把沉默的孩子照亮，聚成被看见的力量。</>,
        <>镇长拍手叫好：“既然数据这么管用，那从下学期起，<b>学堂经费和奖金直接按主科达标率发！</b>”</>,
        <>听起来奖优罚劣、合情合理……<b>等等，教室墙上的课程表怎么开始响起撕胶带的声音？</b></>,
      ],
      cta: '推开教室门看看 →',
    },
  },
  { id: 'school-timetable', dot: 6, label: '消失的体育课', kind: 'school-timetable' },
  {
    id: 'school-between-alliance',
    dot: 7,
    label: '师生评教',
    kind: 'text',
    dark: true,
    data: {
      dark: true,
      peep: { kind: 'optimizer', mood: 'smug', facing: 'right' },
      lines: [
        <>刚才都是上级拿数字考核学堂。那反过来，<b>让被考核的学生来给老师打评教分</b>呢？</>,
        <>政治学者 Deborah Stone 打过一个绝妙的比方——这有时就像<b>「学生按份付钱请老师批卷子」</b>。</>,
        <>把评教满意度直接挂钩老师奖金，讲台上会发生什么？</>,
      ],
      cta: '看看讲台上的交易 →',
    },
  },
  { id: 'school-alliance', dot: 7, label: '师生评教', kind: 'school-alliance' },
  { id: 'school-campaign', dot: 8, label: '活体学堂', kind: 'school-campaign' },
  { id: 'school-ending', dot: 9, label: '结语', kind: 'school-ending', dark: true },
];

const LIBERTY_SLIDES = [
  { id: 'liberty-splash', dot: 0, label: '封面', kind: 'liberty-splash' },
  { id: 'liberty-table', dot: 1, label: '自由牌桌', kind: 'liberty-table' },
] as const;

const FAIRNESS_SANDBOX_IDX = FAIRNESS_SLIDES.findIndex((s) => s.id === 'circle-sandbox');
const NUMBERS_SANDBOX_IDX = NUMBERS_SLIDES.findIndex((s) => s.id === 'numbers-circle-sandbox');
const SCHOOL_CAMPAIGN_IDX = SCHOOL_SLIDES.findIndex((s) => s.id === 'school-campaign');

const FAIRNESS_NAV_DOTS = [
  { dot: 1, slideIdx: 1, label: '开场与热身' },
  { dot: 2, slideIdx: 4, label: '面对面分蛋糕' },
  { dot: 3, slideIdx: 5, label: '揭晓角色' },
  { dot: 4, slideIdx: 6, label: '十把公平尺 · 分配收益' },
  { dot: 5, slideIdx: 7, label: '循环赛预测' },
  { dot: 6, slideIdx: 9, label: '人人平分' },
  { dot: 7, slideIdx: 11, label: '按功劳分' },
  { dot: 8, slideIdx: 13, label: '定向补贴' },
  { dot: 9, slideIdx: 14, label: '严格审核' },
  { dot: 10, slideIdx: 15, label: '真实社会沙盒' },
  { dot: 11, slideIdx: 16, label: '结语' },
];

const NUMBERS_NAV_DOTS = [
  { dot: 1, slideIdx: 1 },
  { dot: 2, slideIdx: 2 },
  { dot: 3, slideIdx: 4 },
  { dot: 4, slideIdx: 5 },
  { dot: 5, slideIdx: 6 },
  { dot: 6, slideIdx: 8 },
  { dot: 7, slideIdx: 10 },
  { dot: 8, slideIdx: 12 },
  { dot: 9, slideIdx: 13 },
  { dot: 10, slideIdx: 14 },
];

const SCHOOL_NAV_DOTS = [
  { dot: 1, slideIdx: 1 },
  { dot: 2, slideIdx: 3 },
  { dot: 3, slideIdx: 4 },
  { dot: 4, slideIdx: 5 },
  { dot: 5, slideIdx: 6 },
  { dot: 6, slideIdx: 8 },
  { dot: 7, slideIdx: 10 },
  { dot: 8, slideIdx: 11 },
  { dot: 9, slideIdx: 12 },
];

const STAGE_W = 960;
const STAGE_H = 540;
const FOOTER_H = 54;

function computeScale() {
  if (typeof window === 'undefined') return 1;
  const availW = Math.max(320, window.innerWidth - 24);
  const availH = Math.max(240, window.innerHeight - FOOTER_H - 16);
  return Math.min(availW / STAGE_W, availH / STAGE_H, 1.12);
}

function attachLightDismissFallback(dialog: HTMLDialogElement | null) {
  if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return () => {};
  const outside = (e: PointerEvent) => {
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  const onDown = (e: PointerEvent) => {
    pressedOutside = outside(e);
  };
  const onUp = (e: PointerEvent) => {
    if (pressedOutside && outside(e)) dialog.close();
    pressedOutside = false;
  };
  dialog.addEventListener('pointerdown', onDown);
  dialog.addEventListener('pointerup', onUp);
  return () => {
    dialog.removeEventListener('pointerdown', onDown);
    dialog.removeEventListener('pointerup', onUp);
  };
}

export function App() {
  const [activeView, setActiveView] = useState<'hub' | PlayableEpisodeId>(() => readEpisodeFromHash());
  const [slideIdx, setSlideIdx] = useState(() => {
    const query = new URLSearchParams(window.location.search);
    const restore = window.location.pathname === '/collection' &&
      ['open', 'room', 'screen', 'class'].some(k => query.has(k));
    return activeView === 'liberty' && restore ? 1 : 0;
  });

  // 第 1 篇状态（公平）
  const [matchScore, setMatchScore] = useState(38);
  const [prediction, setPrediction] = useState<MainSpecies | null>(null);

  // 第 2-A 篇状态（蛋糕镇·数字的进化）
  const [numbersDeskScore, setNumbersDeskScore] = useState({ kpiScore: 42, qualityScore: 28 });
  const [numbersPrediction, setNumbersPrediction] = useState<MainSpecies | null>(null);

  // 第 7 篇状态（Facts·眼见为实）
  const [factsAct5Result, setFactsAct5Result] = useState<Act5Result | null>(null);
  const [factsEndingStage, setFactsEndingStage] = useState<ConclusionStage | 'contact'>('contact');

  const [isMuted, setIsMuted] = useState(false);
  const [scale, setScale] = useState(computeScale);
  const [runKey, setRunKey] = useState(0);
  const [endingStage, setEndingStage] = useState<ConclusionStage>('lessons');
  const resetDialog = useRef<HTMLDialogElement>(null);
  const scratcherRef = useRef<ScratcherHandle>(null);

  const activeEpisode = EPISODES.find(({ id }) => id === activeView);
  const coverEpisode =
    activeView !== 'interests' && activeView !== 'efficiency' && activeView !== 'security' && slideIdx === 0
      ? activeEpisode
      : undefined;
  const activeSlides =
    activeView === 'liberty'
      ? LIBERTY_SLIDES
      : activeView === 'facts'
        ? FACTS_SLIDES
        : activeView === 'school'
          ? SCHOOL_SLIDES
          : activeView === 'numbers'
            ? NUMBERS_SLIDES
            : FAIRNESS_SLIDES;
  const activeNavDots =
    activeView === 'interests'
      ? CROWDS_NAV_DOTS
      : activeView === 'facts'
        ? FACTS_NAV_DOTS
        : activeView === 'school'
          ? SCHOOL_NAV_DOTS
          : activeView === 'numbers'
            ? NUMBERS_NAV_DOTS
            : FAIRNESS_NAV_DOTS;
  const currentCrowdsSlide =
    activeView === 'interests' ? (CROWDS_SLIDES[slideIdx] ?? CROWDS_SLIDES[0]) : null;
  const currentSlide =
    activeView === 'hub' || activeView === 'interests' || activeView === 'efficiency' || activeView === 'security'
      ? null
      : activeSlides[slideIdx] ?? activeSlides[0];
  const currentSlideLabel = currentCrowdsSlide?.label ?? currentSlide?.label ?? '';
  const currentSlideDot = currentCrowdsSlide?.dot ?? currentSlide?.dot ?? 0;
  const isEndingSlide = Boolean(
    currentSlide &&
      (currentSlide.kind === 'ending' ||
        currentSlide.kind === 'numbers-ending' ||
        currentSlide.kind === 'school-ending' ||
        currentSlide.kind === 'facts-ending'),
  );
  const happyEndingCanvas =
    isEndingSlide &&
    (currentSlide?.kind === 'facts-ending'
      ? factsEndingStage === 'pearl' || factsEndingStage === 'finale'
      : endingStage === 'pearl' || endingStage === 'finale');
  const isDark =
    activeView === 'interests'
      ? Boolean(currentCrowdsSlide?.dark)
      : currentSlide?.kind === 'facts-ending'
        ? factsEndingStage === 'contact' || factsEndingStage === 'credits'
        : isEndingSlide
          ? endingStage === 'credits'
          : Boolean(currentSlide && 'dark' in currentSlide && currentSlide.dark);
  const atTable = currentSlide?.kind === 'liberty-table';
  const showSplashNetwork =
    !atTable &&
    activeView !== 'interests' &&
    activeView !== 'efficiency' &&
    (activeView === 'hub' || slideIdx === 0 || slideIdx === 1 || happyEndingCanvas);

  useEffect(() => {
    setEndingStage('lessons');
    setFactsEndingStage('contact');
  }, [activeView, slideIdx, runKey]);

  useEffect(() => {
    const onResize = () => setScale(computeScale());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const target = readEpisodeFromHash();
      setActiveView(target);
      setSlideIdx(0);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!favicon) return;
    const { href, type } = FAVICONS[activeView];
    favicon.type = type;
    favicon.href = href;
  }, [activeView]);

  useEffect(() => {
    if (!activeEpisode) {
      document.title = '政策悖论 · 可交互社会实验合集';
      return;
    }
    if (!currentSlideLabel || slideIdx === 0) {
      document.title = `${activeEpisode.fullTitle} | 政策悖论合集`;
    } else {
      document.title = `${currentSlideLabel} | ${activeEpisode.fullTitle}`;
    }
  }, [activeEpisode, slideIdx, currentSlideLabel]);

  useEffect(() => attachLightDismissFallback(resetDialog.current), []);

  useEffect(() => {
    setMusicDuck(atTable);
    if (!atTable && location.pathname === '/collection' && location.search) {
      history.replaceState(null, '', location.pathname + location.hash);
    }
  }, [atTable]);

  function commitTransition(fn: () => void, scratch = true) {
    if (scratch && scratcherRef.current) {
      scratcherRef.current.trigger(fn);
    } else {
      fn();
      playSound('page');
    }
  }

  function openEpisode(ep: PlayableEpisodeId, opts?: { scratch?: boolean }) {
    if (ep === 'efficiency' || ep === 'security') {
      pauseMusic();
    } else {
      startMusic();
    }
    commitTransition(() => {
      setActiveView(ep);
      setSlideIdx(0);
      setRunKey((k) => k + 1);
      writeEpisodeToHash(ep);
    }, opts?.scratch ?? false);
  }

  function openHub() {
    commitTransition(() => {
      setActiveView('hub');
      setSlideIdx(0);
      writeEpisodeToHash('hub');
    }, true);
  }

  function goTo(idx: number, opts?: { scratch?: boolean; reset?: boolean }) {
    const total = activeView === 'interests' ? CROWDS_SLIDES.length : activeSlides.length;
    if (activeView === 'hub' || idx < 0 || idx >= total) return;
    commitTransition(() => {
      setSlideIdx(idx);
      if (opts?.reset) setRunKey((k) => k + 1);
    }, opts?.scratch ?? true);
  }

  function nextSlide() {
    goTo(slideIdx + 1, { scratch: true });
  }

  function handleStartEpisode() {
    startMusic();
    goTo(1, { scratch: activeView === 'liberty' });
  }

  function handleWakeTableAudio() {
    if (!isMuted) {
      startMusic();
    }
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    setMuted(next);
    if (!next) {
      if (activeView !== 'efficiency') startMusic();
      playSound('click');
    }
  }

  function handleRestart() {
    resetDialog.current?.close();
    commitTransition(() => {
      setSlideIdx(0);
      if (activeView === 'fairness') {
        setMatchScore(38);
        setPrediction(null);
      } else if (activeView === 'numbers') {
        setNumbersDeskScore({ kpiScore: 42, qualityScore: 28 });
        setNumbersPrediction(null);
      } else if (activeView === 'facts') {
        setFactsAct5Result(null);
      }
      setRunKey((k) => k + 1);
    }, true);
  }

  if (activeView === 'security') {
    return (
      <>
        <SecurityPasture muted={isMuted} onBackToHub={openHub} />
        <ScratcherOverlay ref={scratcherRef} />
      </>
    );
  }

  if (activeView === 'efficiency') {
    return (
      <>
        <EfficiencyScene key={`efficiency-${runKey}`} onBackToHub={openHub} />
        <ScratcherOverlay ref={scratcherRef} />
      </>
    );
  }

  return (
    <div className={isDark ? 'viewport viewport--dark' : 'viewport'}>
      <main className="stage-host" id="play">
        {showSplashNetwork && (
          <SplashNetworkCanvas happy={happyEndingCanvas} endingContentScale={happyEndingCanvas ? scale : undefined} />
        )}
        {activeView === 'liberty' && (
          <VoluntaryTable
            key={`liberty-${runKey}`}
            active={atTable}
            muted={isMuted}
            onWakeAudio={handleWakeTableAudio}
          />
        )}
        {atTable ? null : activeView === 'interests' ? (
          <CrowdsEpisodeScene
            slideIdx={slideIdx}
            scale={scale}
            runKey={runKey}
            onGoSlide={(idx, opts) => goTo(idx, opts)}
            onStartMusic={startMusic}
            onRestart={handleRestart}
            onBackToHub={openHub}
            onOpenSandbox={() => goTo(CROWDS_SANDBOX_IDX, { scratch: true })}
          />
        ) : (
        <div
          className="stage-frame"
          style={{
            width: STAGE_W,
            height: STAGE_H,
            transform: `scale(${scale})`,
          }}
        >
          {coverEpisode && (
            <SplashScene
              key={`${coverEpisode.id}-${runKey}`}
              episode={coverEpisode}
              onStart={handleStartEpisode}
            />
          )}
          {activeView === 'hub' && <HubScene onSelectEpisode={(id) => openEpisode(id)} />}

          {/* ================= 第 1 篇：公平的进化 ================= */}
          {activeView === 'fairness' && currentSlide && (
            <>
              {currentSlide.kind === 'text' && (
                <TextSlide key={`${currentSlide.id}-${runKey}`} data={currentSlide.data} onNext={nextSlide} />
              )}

              {currentSlide.kind === 'match' && (
                <TableMatchScene
                  key={`${currentSlide.id}-${runKey}`}
                  mode={currentSlide.mode}
                  onFinish={(score) => {
                    if (currentSlide.mode === 'gauntlet') setMatchScore(score);
                    nextSlide();
                  }}
                />
              )}

              {currentSlide.kind === 'reveal' && (
                <RevealScene key={`reveal-${runKey}`} score={matchScore} onContinue={nextSlide} />
              )}

              {currentSlide.kind === 'criteria-lab' && (
                <CriteriaLabScene key={`criteria-lab-${runKey}`} onContinue={nextSlide} />
              )}

              {currentSlide.kind === 'predict' && (
                <PredictScene
                  key={`predict-${runKey}`}
                  onPredict={(pick) => {
                    setPrediction(pick);
                    nextSlide();
                  }}
                />
              )}

              {currentSlide.kind === 'trilogy' && (
                <TrilogyScene key={`trilogy-${runKey}`} variant="fairness" onContinue={nextSlide} />
              )}

              {currentSlide.kind === 'circle' && (
                <CircleEvolutionScene
                  key={`${currentSlide.id}-${runKey}`}
                  mode={currentSlide.mode}
                  prediction={prediction}
                  onContinue={nextSlide}
                />
              )}

              {currentSlide.kind === 'ending' && (
                <EndingScene
                  key={`ending-${runKey}`}
                  onBackToSandbox={() => goTo(FAIRNESS_SANDBOX_IDX, { scratch: true })}
                  onRestart={handleRestart}
                  onNextEpisode={() => openEpisode('school', { scratch: true })}
                  onBackToHub={openHub}
                  onStageChange={setEndingStage}
                />
              )}
            </>
          )}

          {/* ================= 第 2-A 篇：数字的进化（蛋糕镇版，保留对比） ================= */}
          {activeView === 'numbers' && currentSlide && (
            <>
              {currentSlide.kind === 'text' && (
                <TextSlide key={`${currentSlide.id}-${runKey}`} data={currentSlide.data} onNext={nextSlide} />
              )}

              {currentSlide.kind === 'magic-report' && (
                <MagicReportScene key={`magic-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'metric-desk' && (
                <MetricDeskScene
                  key={`desk-${runKey}`}
                  onFinish={(res) => {
                    setNumbersDeskScore(res);
                    nextSlide();
                  }}
                />
              )}

              {currentSlide.kind === 'numbers-reveal' && (
                <NumbersRevealScene
                  key={`num-reveal-${runKey}`}
                  kpiScore={numbersDeskScore.kpiScore}
                  qualityScore={numbersDeskScore.qualityScore}
                  onContinue={nextSlide}
                />
              )}

              {currentSlide.kind === 'numbers-predict' && (
                <NumbersPredictScene
                  key={`num-predict-${runKey}`}
                  onPredict={(pick) => {
                    setNumbersPrediction(pick);
                    nextSlide();
                  }}
                />
              )}

              {currentSlide.kind === 'numbers-trilogy' && (
                <TrilogyScene key={`num-trilogy-${runKey}`} variant="numbers" onContinue={nextSlide} />
              )}

              {currentSlide.kind === 'numbers-circle' && (
                <NumbersCircleScene
                  key={`${currentSlide.id}-${runKey}`}
                  mode={currentSlide.mode}
                  prediction={numbersPrediction}
                  onContinue={nextSlide}
                />
              )}

              {currentSlide.kind === 'numbers-ending' && (
                <NumbersEndingScene
                  key={`num-ending-${runKey}`}
                  onBackToSandbox={() => goTo(NUMBERS_SANDBOX_IDX, { scratch: true })}
                  onRestart={handleRestart}
                  onOpenFairness={() => openEpisode('fairness', { scratch: true })}
                  onBackToHub={openHub}
                  onStageChange={setEndingStage}
                />
              )}
            </>
          )}

          {/* ================= 第 2-B 篇：数字怎么说话（小镇学堂篇） ================= */}
          {activeView === 'school' && currentSlide && (
            <>
              {currentSlide.kind === 'text' && (
                <TextSlide key={`${currentSlide.id}-${runKey}`} data={currentSlide.data} onNext={nextSlide} />
              )}

              {currentSlide.kind === 'school-warmup' && (
                <SchoolWarmupScene key={`school-warmup-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-counting' && (
                <SchoolCountingScene key={`school-counting-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-xray' && (
                <SchoolXrayScene key={`school-xray-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-billboard' && (
                <SchoolBillboardScene key={`school-billboard-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-community' && (
                <SchoolCommunityScene key={`school-community-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-timetable' && (
                <SchoolTimetableScene key={`school-timetable-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-alliance' && (
                <SchoolAllianceScene key={`school-alliance-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-campaign' && (
                <SchoolCampaignScene key={`school-campaign-${runKey}`} onFinish={nextSlide} />
              )}

              {currentSlide.kind === 'school-ending' && (
                <SchoolEndingScene
                  key={`school-ending-${runKey}`}
                  onBackToCampaign={() => goTo(SCHOOL_CAMPAIGN_IDX, { scratch: true, reset: true })}
                  onRestart={handleRestart}
                  onCompareCakeNumbers={() => openEpisode('numbers', { scratch: true })}
                  onBackToHub={openHub}
                  onStageChange={setEndingStage}
                />
              )}
            </>
          )}

          {/* ================= 第 7 篇：眼见为实（Facts · 事实与说服） ================= */}
          {activeView === 'facts' && currentSlide && (
            <>
              {currentSlide.kind === 'text' && (
                <TextSlide key={`${currentSlide.id}-${runKey}`} data={currentSlide.data} onNext={nextSlide} />
              )}

              {currentSlide.kind === 'facts-stage' && (
                <FactsStageScene
                  key={`${currentSlide.id}-${runKey}`}
                  mode={currentSlide.mode}
                  onFinish={(act5Res) => {
                    if (act5Res) setFactsAct5Result(act5Res);
                    if (currentSlide.mode === 'sandbox') {
                      goTo(FACTS_ENDING_IDX, { scratch: true });
                    } else {
                      nextSlide();
                    }
                  }}
                />
              )}

              {currentSlide.kind === 'facts-ending' && (
                <FactsEndingScene
                  key={`facts-ending-${runKey}`}
                  result={factsAct5Result}
                  onReplayAct5={() => goTo(FACTS_ACT5_IDX, { scratch: true, reset: true })}
                  onOpenSandbox={() => goTo(FACTS_SANDBOX_IDX, { scratch: true, reset: true })}
                  onRestart={handleRestart}
                  onBackToHub={openHub}
                  onStageChange={setFactsEndingStage}
                />
              )}
            </>
          )}

        </div>
        )}
        <ScratcherOverlay ref={scratcherRef} />
      </main>

      <footer className="trust-footer" aria-label="控制栏">
        <div className="trust-footer-inner">
          <button
            type="button"
            className="footer-sound"
            aria-label={isMuted ? '开启声音' : '静音'}
            aria-pressed={isMuted}
            onClick={toggleMute}
          >
            {isMuted ? <VolumeX size={20} aria-hidden="true" /> : <Volume2 size={20} aria-hidden="true" />}
            <span>{isMuted ? '关' : '开'}</span>
          </button>

          {activeView === 'hub' ? (
            <span className="footer-series-tag">Deborah Stone《政策悖论》交互实验系列</span>
          ) : !atTable && slideIdx > 0 && (currentSlide || currentCrowdsSlide) ? (
            <nav className="footer-dots" aria-label="章节导航">
              <ol>
                {activeNavDots.map((item) => {
                  const active = currentSlideDot === item.dot;
                  const dotTitle =
                    'label' in item && typeof item.label === 'string'
                      ? item.label
                      : activeSlides[item.slideIdx].label;
                  return (
                    <li key={item.dot} className="footer-dot-item">
                      <button
                        type="button"
                        className={active ? 'footer-dot footer-dot--active' : 'footer-dot'}
                        aria-label={dotTitle}
                        aria-current={active ? 'step' : undefined}
                        onClick={() => {
                          startMusic();
                          goTo(item.slideIdx, { scratch: true, reset: item.slideIdx === slideIdx });
                        }}
                      />
                      <span className="footer-dot-label" aria-hidden="true">{dotTitle}</span>
                    </li>
                  );
                })}
              </ol>
            </nav>
          ) : (
            <button type="button" className="footer-back-hub" onClick={openHub}>
              ← 返回政策悖论合集
            </button>
          )}

          <div className="footer-right">
            {activeView !== 'hub' && (
              <button
                type="button"
                className="footer-icon-btn"
                title="返回合集大厅"
                aria-label="返回合集大厅"
                onClick={openHub}
              >
                <LayoutGrid size={18} aria-hidden="true" />
              </button>
            )}
            {activeView !== 'hub' && slideIdx > 0 && (
              <>
                <button
                  type="button"
                  className="footer-icon-btn"
                  title="返回本篇封面"
                  aria-label="返回本篇封面"
                  onClick={() => goTo(0, { scratch: true })}
                >
                  <Home size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="footer-icon-btn"
                  title="重新开始本篇"
                  aria-label="重新开始本篇"
                  onClick={() => {
                    playSound('click');
                    resetDialog.current?.showModal();
                  }}
                >
                  <RotateCcw size={17} aria-hidden="true" />
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      <dialog
        ref={resetDialog}
        className="reset-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="reset-dialog-title"
      >
        <form method="dialog">
          <div className="dialog-top">
            <h2 id="reset-dialog-title">重新开始本篇</h2>
            <button className="dialog-x" aria-label="关闭">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <p>当前篇章的进度和得分将重置。</p>
          <div className="dialog-btns">
            <button type="submit" className="dialog-plain-btn" autoFocus>
              取消
            </button>
            <button type="button" className="dialog-confirm-btn" onClick={handleRestart}>
              重新开始
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
}
