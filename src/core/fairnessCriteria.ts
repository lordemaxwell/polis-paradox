import type { PeepKind, PeepMood } from '../components/Peep';

export type FairnessDimension = 'baseline' | 'recipients' | 'items' | 'process';

export type FairnessCriterionId =
  | 'equal'
  | 'membership'
  | 'merit'
  | 'rank'
  | 'group'
  | 'need'
  | 'value'
  | 'competition'
  | 'lottery'
  | 'voting';

export interface TableActor {
  id: string;
  kind: PeepKind;
  name: string;
  color: string;
  isInsider: boolean;
  /** 本轮烤出的蛋糕数（合 12 份） */
  baked: number;
  /** 组织内部资历等级：3=资深，2=正式，1=见习/新来 */
  rankLevel: 1 | 2 | 3;
  rankLabel: string;
  /** 所属群体板块：A=烘焙组(2人)，B=邻里组(3人)，outsider=门外 */
  group: 'A' | 'B' | 'outsider';
  groupLabel: string;
  /** 甜点前已吃掉的主食份数（总和 12，加上 12 份蛋糕后 5 位老成员人均整顿饭 4.8 份） */
  priorMeal: number;
  /** 吃下 1 份黑巧 / 1 份草莓获得的主观收益倍率 */
  chocoUtility: number;
  strawberryUtility: number;
  tasteLabel: string;
  /** 发叉子自由抢夺时的竞争实力权重（桌内 5 人合 12） */
  forkPower: number;
  /** 本身拥有的票数（桌内每人 1 票，门外 0 票） */
  votes: number;
}

export const TOTAL_CAKE_UNITS = 12;
const FLAVOR_STOCK = TOTAL_CAKE_UNITS / 2;
export const PAYOFF_TOLERANCE = 1e-9;

export const DIMENSION_META: Record<
  FairnessDimension,
  { label: string; en: string; color: string; prompt: string }
> = {
  baseline: {
    label: '基准',
    en: 'Baseline',
    color: '#4A4A4A',
    prompt: '最直觉的一刀切',
  },
  recipients: {
    label: '分配对象',
    en: 'Recipients',
    color: '#D9820B',
    prompt: '谁有权分？',
  },
  items: {
    label: '分配物',
    en: 'Items',
    color: '#4089DD',
    prompt: '分的是什么？',
  },
  process: {
    label: '分配程序',
    en: 'Process',
    color: '#6C5CE7',
    prompt: '怎么决定？',
  },
};

export const TABLE_ACTORS: TableActor[] = [
  {
    id: 'workhorse',
    kind: 'workhorse',
    name: '烤饼狂魔',
    color: '#D9820B',
    isInsider: true,
    baked: 5,
    rankLevel: 3,
    rankLabel: '3级·资深',
    group: 'A',
    groupLabel: 'A 烘焙组 (2人)',
    priorMeal: 4,
    chocoUtility: 1,
    strawberryUtility: 1,
    tasteLabel: '黑巧/草莓都爱 (1.0×)',
    forkPower: 3,
    votes: 1,
  },
  {
    id: 'optimizer',
    kind: 'optimizer',
    name: '规则精',
    color: '#6C5CE7',
    isInsider: true,
    baked: 3,
    rankLevel: 3,
    rankLabel: '3级·资深',
    group: 'A',
    groupLabel: 'A 烘焙组 (2人)',
    priorMeal: 3,
    chocoUtility: 1.5,
    strawberryUtility: 0.5,
    tasteLabel: '偏爱黑巧 1.5× / 草莓 0.5×',
    forkPower: 5,
    votes: 1,
  },
  {
    id: 'fragile',
    kind: 'fragile',
    name: '小玻璃',
    color: '#4089DD',
    isInsider: true,
    baked: 1,
    rankLevel: 1,
    rankLabel: '1级·见习',
    group: 'B',
    groupLabel: 'B 邻里组 (3人)',
    priorMeal: 0,
    chocoUtility: 0,
    strawberryUtility: 1.5,
    tasteLabel: '黑巧过敏 0× / 草莓 1.5×',
    forkPower: 0.5,
    votes: 1,
  },
  {
    id: 'sloth',
    kind: 'sloth',
    name: '摆烂侠',
    color: '#549E32',
    isInsider: true,
    baked: 0,
    rankLevel: 2,
    rankLabel: '2级·正式',
    group: 'B',
    groupLabel: 'B 邻里组 (3人)',
    priorMeal: 3,
    chocoUtility: 1,
    strawberryUtility: 1,
    tasteLabel: '黑巧/草莓都行 (1.0×)',
    forkPower: 1,
    votes: 1,
  },
  {
    id: 'gambler',
    kind: 'gambler',
    name: '碰运气',
    color: '#E04658',
    isInsider: true,
    baked: 3,
    rankLevel: 1,
    rankLabel: '1级·见习',
    group: 'B',
    groupLabel: 'B 邻里组 (3人)',
    priorMeal: 2,
    chocoUtility: 1.5,
    strawberryUtility: 0.5,
    tasteLabel: '偏爱黑巧 1.5× / 草莓 0.5×',
    forkPower: 2.5,
    votes: 1,
  },
  {
    id: 'outsider',
    kind: 'plain',
    name: '门外新邻居',
    color: '#5E5E5E',
    isInsider: false,
    baked: 0,
    rankLevel: 1,
    rankLabel: '新搬来·门外',
    group: 'outsider',
    groupLabel: '未入群 (门外)',
    priorMeal: 0,
    chocoUtility: 1,
    strawberryUtility: 1,
    tasteLabel: '不挑食 (1.0×)',
    forkPower: 0,
    votes: 0,
  },
];

export interface FairnessCriterionDef {
  id: FairnessCriterionId;
  orderLabel: string;
  shortName: string;
  title: string;
  english: string;
  dimension: FairnessDimension;
  /** 对应 Stone《政策悖论》p. 47 的悖论张力短句 */
  stoneDilemma: string;
  /** 透明可复算的切分公式说明 */
  ruleFormula: string;
  /** 政策悖论点睛：为什么这一刀仍有人不服？ */
  paradoxNote: string;
  /** 教育政策现实映射（供课堂联系） */
  eduExample: string;
}

export const FAIRNESS_CRITERIA: FairnessCriterionDef[] = [
  {
    id: 'equal',
    orderLabel: '基准',
    shortName: '简单均分',
    title: '简单均分',
    english: 'Simple Equality',
    dimension: 'baseline',
    stoneDilemma: '等份蛋糕，但忽略付出、胃口与门外人',
    ruleFormula: '桌内 5 位老成员均分 12 份双拼蛋糕（每人 1.2 巧 + 1.2 莓 = 2.4 份），门外新邻居 0 份。',
    paradoxNote: '看似最公平的一刀，却让烤饼最多的吃亏、过敏的扔掉一半、门外人颗粒无收。',
    eduExample: '如生均经费一律按人头平分，不问地区成本与学生基础差异。',
  },
  {
    id: 'membership',
    orderLabel: '1',
    shortName: '成员资格',
    title: '成员资格 · 扩大共同体',
    english: 'Membership',
    dimension: 'recipients',
    stoneDilemma: '谁算「自己人」？邀请边界决定一切',
    ruleFormula: '推开门把新邻居纳入共同体：12 份蛋糕改由 6 人均分（每人 2.0 份），老成员各让出 0.4 份。',
    paradoxNote: '只要划定圈子边界，圈内人人平等，对圈外人却是 0 与 100 的绝对不平等。',
    eduExample: '如随迁子女入学资格、重点校招生户籍与学区划片边界。',
  },
  {
    id: 'merit',
    orderLabel: '2',
    shortName: '按功绩',
    title: '按功绩分配',
    english: 'Merit',
    dimension: 'recipients',
    stoneDilemma: '等功等份，功不等则份不等',
    ruleFormula: '全桌共烤 12 份（5+3+1+0+3），严格按各自产出 1:1 领回，烤几份拿几份。',
    paradoxNote: '最激励实干者，却默认所有人起点相同——天生手脚慢的小玻璃直接跌到温饱线下。',
    eduExample: '如完全按高考/竞赛分数或论文数量分配奖学金与重点经费。',
  },
  {
    id: 'rank',
    orderLabel: '3',
    shortName: '按等级',
    title: '按等级分配',
    english: 'Rank',
    dimension: 'recipients',
    stoneDilemma: '同级相等，跨级不等',
    ruleFormula: '按资历权重（3级资深=3、2级正式=2、1级见习=1，共 10 份权重）切分：资深 3.6、正式 2.4、见习 1.2。',
    paradoxNote: '等级未必等于功劳：一块没烤的 2 级摆烂侠，拿得比烤了 3 块的 1 级见习生还多一倍！',
    eduExample: '如高校按教授/讲师职称级别或学校「双一流/普通校」层级拨款。',
  },
  {
    id: 'group',
    orderLabel: '4',
    shortName: '按群体',
    title: '按群体板块分配',
    english: 'Group',
    dimension: 'recipients',
    stoneDilemma: '大板块对等，个人份额不等',
    ruleFormula: 'A 烘焙组（2人）与 B 邻里组（3人）作为两大群体各拿 6.0 份，组内再平分：A 组每人 3.0，B 组每人 2.0。',
    paradoxNote: '照顾了少数群体的整体话语权与板块均衡，却立刻引发人数更多群体对「人均不公」的抗议。',
    eduExample: '如高校分省招生名额配额、少数群体专项倾斜指标。',
  },
  {
    id: 'need',
    orderLabel: '5',
    shortName: '需要边界',
    title: '需要与物品边界',
    english: 'Need / Boundaries',
    dimension: 'items',
    stoneDilemma: '蛋糕不等份，整顿饭齐平',
    ruleFormula: '把主食也算进整顿饭，按缺口把 5 人的可食用餐量补到 4.8 份。小玻璃拿 4.8 份纯草莓，其余人按缺口分剩下的黑巧和草莓。',
    paradoxNote: '五人吃到的总餐量一样，甜点的份量与口味收益仍有差别。烤饼最多的狂魔已经吃了 4 份主食，只补 0.8 份蛋糕。',
    eduExample: '如乡村薄弱校精准帮扶、贫困生助学金与特殊教育额外补贴。',
  },
  {
    id: 'value',
    orderLabel: '6',
    shortName: '主观价值',
    title: '按主观价值定制',
    english: 'Value of Item',
    dimension: 'items',
    stoneDilemma: '物理尺寸不等，主观收益均等',
    ruleFormula: '规则精和碰运气各拿 2 份纯黑巧，小玻璃拿 2 份纯草莓，其余两人各拿 1 份黑巧和 2 份草莓。',
    paradoxNote: '桌内每人获得 3.0 收益分，合计 15.0。份量有 2 份和 3 份之分，结论取决于参与者报告的口味。',
    eduExample: '如因材施教的分层课程、职业教育与普通高中的差异化供给。',
  },
  {
    id: 'competition',
    orderLabel: '7',
    shortName: '起点竞争',
    title: '自由竞争 · 机会均等',
    english: 'Competition',
    dimension: 'process',
    stoneDilemma: '人手一把同样的叉子，抢到多少各凭本事',
    ruleFormula: '不切块、不评理，桌内 5 人各发一把相同叉子同场开抢，按手速与策略实力权重（合 12）直接瓜分。',
    paradoxNote: '人人拿到相同的叉子。规则精的竞争权重是小玻璃的十倍，分到的份量也是十倍（5.0 比 0.5）。',
    eduExample: '如只看同一张标准考卷的「爬树考试」，或完全放开择校市场竞争。',
  },
  {
    id: 'lottery',
    orderLabel: '8',
    shortName: '随机抽签',
    title: '随机抽签 · 概率均等',
    english: 'Lottery',
    dimension: 'process',
    stoneDilemma: '统计概率绝对均等，最终结果极度悬殊',
    ruleFormula: '每轮都把桌内 5 人的名字放进帽子，每人中签率为 20%，抽中者独拿 12 份。每人的期望份额都是 2.4 份。',
    paradoxNote: '单次结果最不平均（12 vs 0），但几乎没人骂裁判偏心——官员常借抽签把分配责任交给命运。',
    eduExample: '如义务教育「公民同招」电脑随机摇号派位。',
  },
  {
    id: 'voting',
    orderLabel: '9',
    shortName: '民主投票',
    title: '民主投票 · 多数决',
    english: 'Voting',
    dimension: 'process',
    stoneDilemma: '一人一票程序平等，多数联盟通吃蛋糕',
    ruleFormula: '桌内 5 人各投一票给本组的分配提案。B 邻里组获 3 票，超过半数，三人平分 12 份（各 4.0 份）。',
    paradoxNote: '民主程序赋予每人同等一票，但若缺乏少数人保护条款，多数派完全可以合法地把少数派收益投成 0。',
    eduExample: '如学区财政公投、家长委员会多数票决定课后服务或经费去向。',
  },
];

export interface ActorAllocation {
  actor: TableActor;
  /** 物理分得的蛋糕总份数（总和恒为 12） */
  slice: number;
  chocoSlice: number;
  strawberrySlice: number;
  /** 换算后的实际主观收益 */
  payoff: number;
  /** 相比「简单均分」基准的蛋糕份数差 */
  deltaSlice: number;
  /** 相比「简单均分」基准的实际收益差 */
  deltaPayoff: number;
  /** 该角色在当前标准下的关键特征提示（帮助学生秒懂为什么拿这么多） */
  basisTag: string;
  /** 针对本标准的微表情 */
  mood: PeepMood;
  /** 一句话真情实感 */
  reaction: string;
  /** 是否在本次被排除在分母外 */
  excluded: boolean;
}

export interface CriterionEvaluation {
  criterion: FairnessCriterionDef;
  allocations: ActorAllocation[];
  totalPayoff: number;
  /** 桌内（或纳入者）最高分与最低分差 */
  payoffSpread: number;
  /** 获得 >= 2.0 收益分的人数 */
  satisfiedCount: number;
  includedCount: number;
  biggestGains: ActorAllocation[];
  biggestLosses: ActorAllocation[];
  lotteryWinnerId?: string;
}

const insiders = TABLE_ACTORS.filter((actor) => actor.isInsider);
const baselineSlice = TOTAL_CAKE_UNITS / insiders.length;
const totalBaked = insiders.reduce((sum, actor) => sum + actor.baked, 0);
const totalRank = insiders.reduce((sum, actor) => sum + actor.rankLevel, 0);
const totalForkPower = insiders.reduce((sum, actor) => sum + actor.forkPower, 0);
const totalVotes = insiders.reduce((sum, actor) => sum + actor.votes, 0);
const groups = [...new Set(insiders.map((actor) => actor.group))].map((id) => {
  const members = insiders.filter((actor) => actor.group === id);
  return { id, size: members.length, votes: members.reduce((sum, actor) => sum + actor.votes, 0) };
});
const electedGroup = groups.find(({ votes }) => votes > totalVotes / 2);
const mealTarget = (TOTAL_CAKE_UNITS + insiders.reduce((sum, actor) => sum + actor.priorMeal, 0)) / insiders.length;
const strawberryRequired = insiders
  .filter((actor) => actor.chocoUtility === 0)
  .reduce((sum, actor) => sum + mealTarget - actor.priorMeal, 0);
const mealChocolateRatio = FLAVOR_STOCK / (TOTAL_CAKE_UNITS - strawberryRequired);

export function computePayoff(actor: Pick<TableActor, 'chocoUtility' | 'strawberryUtility'>, choco: number, strawberry: number) {
  return choco * actor.chocoUtility + strawberry * actor.strawberryUtility;
}

export function drawTableLotteryWinner(random = Math.random) {
  return insiders[Math.floor(random() * insiders.length)].id;
}

function equalShare(actor: TableActor) {
  return actor.isInsider ? baselineSlice : 0;
}

export function evaluateFairnessCriterion(
  criterionId: FairnessCriterionId,
  requestedWinnerId?: string,
): CriterionEvaluation {
  const criterion = FAIRNESS_CRITERIA.find((c) => c.id === criterionId) ?? FAIRNESS_CRITERIA[0];
  const lotteryWinnerId = criterionId === 'lottery'
    ? insiders.find(({ id }) => id === requestedWinnerId)?.id ?? drawTableLotteryWinner()
    : undefined;

  const allocations: ActorAllocation[] = TABLE_ACTORS.map((actor) => {
    let choco = 0;
    let strawberry = 0;
    let basisTag = '';
    let reaction = '';
    let excluded = !actor.isInsider;

    switch (criterionId) {
      case 'equal': {
        const s = equalShare(actor);
        choco = s / 2;
        strawberry = s / 2;
        basisTag = actor.isInsider ? '在场老成员' : '不在名单内';
        reaction =
          actor.id === 'workhorse'
            ? '我烤了 5 块却和躺平的一样多，太亏了！'
            : actor.id === 'fragile'
              ? '分到 2.4 块，但一半是黑巧我过敏吃不了…'
              : actor.id === 'sloth'
                ? '一块没烤白拿 2.4 份，我就爱平分！'
                : actor.id === 'outsider'
                  ? '我就站门口，凭什么一点也没有？'
                  : '人人一样多，至少表面上挑不出刺。';
        break;
      }
      case 'membership': {
        excluded = false;
        choco = FLAVOR_STOCK / TABLE_ACTORS.length;
        strawberry = choco;
        basisTag = actor.isInsider ? '原老成员 (被摊薄)' : '新纳入共同体！';
        reaction =
          actor.id === 'outsider'
            ? '终于进门了！我也成了共同体的一员，+2.0 份！'
            : actor.id === 'workhorse'
              ? '又多一个人分，我辛辛苦苦烤的又少了 0.4 份…'
              : actor.id === 'fragile'
                ? '欢迎新邻居，只是我能吃的草莓又变少了点。'
                : '圈子一扩大，我们老成员每人都少分了 0.4 份。';
        break;
      }
      case 'merit': {
        const s = actor.isInsider ? TOTAL_CAKE_UNITS * actor.baked / totalBaked : 0;
        choco = s / 2;
        strawberry = s / 2;
        basisTag = actor.isInsider ? `本轮烤了 ${actor.baked} 份` : '未参与烤制';
        reaction =
          actor.id === 'workhorse'
            ? '太爽了！烤 5 份拿 5 份，明天我烤两倍！'
            : actor.id === 'sloth'
              ? '一块没烤真给 0 块啊？这也太不留情面了…'
              : actor.id === 'fragile'
                ? '我拼尽全力也只烤出 1 块，今天又要饿肚子了…'
                : actor.id === 'optimizer'
                  ? '多劳多得，我烤了 3 份拿回 3 份很合理。'
                  : actor.id === 'gambler'
                    ? '干 3 份拿 3 份，心里踏实。'
                    : '根本没通知我来烤蛋糕啊！';
        break;
      }
      case 'rank': {
        const s = actor.isInsider ? TOTAL_CAKE_UNITS * actor.rankLevel / totalRank : 0;
        choco = s / 2;
        strawberry = s / 2;
        basisTag = actor.rankLabel;
        reaction =
          actor.id === 'optimizer'
            ? '资深 3 级稳拿 3.6 份，资历就是硬通货！'
            : actor.id === 'workhorse'
              ? '同级相等，作为资深大厨我也拿了 3.6 份。'
              : actor.id === 'sloth'
                ? '嘿嘿，我没干活但资历 2 级，比见习生多拿一倍！'
                : actor.id === 'gambler'
                  ? '我烤了 3 块，凭啥 1 级见习只配拿 1.2 块？'
                  : actor.id === 'fragile'
                    ? '见习生垫底，只拿 1.2 份还得扔掉黑巧…'
                    : '新来没定级，连门都进不去。';
        break;
      }
      case 'group': {
        const group = groups.find(({ id }) => id === actor.group);
        const s = group ? TOTAL_CAKE_UNITS / groups.length / group.size : 0;
        choco = s / 2;
        strawberry = s / 2;
        basisTag = actor.groupLabel;
        reaction =
          actor.id === 'optimizer'
            ? 'A 组虽只有 2 人，但作为独立板块拿走一半，每人 3.0！'
            : actor.id === 'workhorse'
              ? '我们烘焙组人少，按板块对分人均多拿了 0.6 份。'
              : actor.id === 'sloth'
                ? 'B 组明明有 3 个人，却和 2 人组拿一样多？人均吃亏！'
                : actor.id === 'fragile'
                  ? '群体平分后，人多的那组每人只剩 2.0 份了…'
                  : actor.id === 'gambler'
                    ? '板块平等，落到我们 B 组人头上反而不平等。'
                    : '还没加入任何分组，两边都没我份。';
        break;
      }
      case 'need': {
        const s = actor.isInsider ? mealTarget - actor.priorMeal : 0;
        choco = actor.chocoUtility === 0 ? 0 : s * mealChocolateRatio;
        strawberry = s - choco;
        basisTag = actor.isInsider ? `主食 ${actor.priorMeal} 份，补至 ${mealTarget} 份` : '门外 (未计入)';
        reaction =
          actor.id === 'fragile'
            ? '我还没吃主食，这 4.8 份草莓蛋糕我全都能吃！'
            : actor.id === 'workhorse'
              ? '我烤了 5 块，就因为吃过午饭只给我 0.8 块？！'
              : actor.id === 'gambler'
                ? '肚子偏饿多补了点，拿到 2.8 份挺暖心。'
                : actor.id === 'sloth'
                  ? '早知道我就不吃点心了，饿着来还能多领！'
                  : actor.id === 'optimizer'
                    ? '吃过饭就扣蛋糕，以后谁还老实报自己吃没吃？'
                    : '我也很饿啊，为什么只算屋里人的饭量？';
        break;
      }
      case 'value': {
        if (actor.id === 'workhorse' || actor.id === 'sloth') {
          choco = 1.0;
          strawberry = 2.0;
        } else if (actor.id === 'optimizer' || actor.id === 'gambler') {
          choco = 2.0;
          strawberry = 0;
        } else if (actor.id === 'fragile') {
          choco = 0;
          strawberry = 2.0;
        }
        basisTag = actor.tasteLabel;
        reaction =
          actor.id === 'fragile'
            ? '全是纯草莓零过敏！虽然 2 块，满足感直接拉满 3.0！'
            : actor.id === 'optimizer'
              ? '2 份纯黑巧 = 3.0 收益，比混切 2.4 份还赚！'
              : actor.id === 'gambler'
                ? '全是我爱的黑巧，物理变小但吃得更爽！'
                : actor.id === 'workhorse'
                  ? '我不挑食，拿到 3 份蛋糕刚好凑齐 3.0 收益。'
                  : actor.id === 'sloth'
                    ? '等等，早知道装作只爱吃珍稀口味是不是能换更好的？'
                    : '屋里都在定制口味，门外依然闻味兴叹。';
        break;
      }
      case 'competition': {
        const s = actor.isInsider ? TOTAL_CAKE_UNITS * actor.forkPower / totalForkPower : 0;
        choco = s / 2;
        strawberry = s / 2;
        basisTag = actor.isInsider ? `抢叉实力 ${actor.forkPower}` : '门外无叉子';
        reaction =
          actor.id === 'optimizer'
            ? '人人一把叉子嘛！我手最快位置最好，抢下 5.0 份！'
            : actor.id === 'fragile'
              ? '我也有叉子，可根本挤不进去，只捡到 0.5 块碎渣…'
              : actor.id === 'workhorse'
                ? '凭力气抢回 3.0 份，但把好好的蛋糕捅稀碎了。'
                : actor.id === 'sloth'
                  ? '懒得跟他们拼命，随便叉了 1.0 块。'
                  : actor.id === 'gambler'
                    ? '眼疾手快抢了 2.5 块，还算不亏。'
                    : '发叉子都没发到我手里！';
        break;
      }
      case 'lottery': {
        const won = actor.isInsider && actor.id === lotteryWinnerId;
        const s = won ? TOTAL_CAKE_UNITS : 0;
        choco = s / 2;
        strawberry = s / 2;
        basisTag = actor.isInsider ? (won ? '中签！概率 20%' : '未中签 (概率 20%)') : '未入抽签箱';
        reaction = won
          ? '哇！！20% 抽中了我！整块 12 份全归我啦！'
          : actor.id === 'gambler'
            ? '没抽中算我手气背，至少概率绝对一样，我服气！'
            : actor.id === 'workhorse'
              ? '我烤了一整炉却啥也没抽到…虽然不怪你偏心，但真不甘心。'
              : actor.id === 'fragile'
                ? '机会虽然一样，可没抽中今晚真要饿晕了…'
                : actor.id === 'outsider'
                  ? '连我的名字都没放进抽签箱！'
                  : '期望值 2.4 份，现实是 0 份，只能认命咯。';
        break;
      }
      case 'voting': {
        const s = electedGroup && actor.isInsider && actor.group === electedGroup.id
          ? TOTAL_CAKE_UNITS / electedGroup.size
          : 0;
        choco = s / 2;
        strawberry = s / 2;
        basisTag =
          actor.group === 'B'
            ? 'B 组 (3票·多数胜出)'
            : actor.group === 'A'
              ? 'A 组 (2票·少数落败)'
              : '无投票权';
        reaction =
          actor.id === 'sloth'
            ? '民主万岁！我们 B 组 3 票对 2 票，每人分 4 块！'
            : actor.id === 'fragile'
              ? '终于靠选票赢了一回，分到 4.0 份大蛋糕！'
              : actor.id === 'gambler'
                ? '一人一票表决通过，4 块到手！'
                : actor.id === 'workhorse'
                  ? '我烤了 5 块蛋糕，却因为我们组少一票被投成 0？！'
                  : actor.id === 'optimizer'
                    ? 'A 组产出占三分之二，但在多数决里直接出局！'
                    : '连选票都没发给我。';
        break;
      }
    }

    const slice = choco + strawberry;
    const payoff = computePayoff(actor, choco, strawberry);
    const baseline = equalShare(actor);
    const deltaSlice = slice - baseline;
    const deltaPayoff = payoff - computePayoff(actor, baseline / 2, baseline / 2);

    let mood: PeepMood = 'neutral';
    if (excluded) {
      mood = 'sad';
    } else if (slice === 0) {
      mood = actor.id === 'workhorse' ? 'angry' : 'sad';
    } else if (deltaPayoff >= 0.8 || payoff >= 3.2) {
      mood = actor.id === 'sloth' || actor.id === 'optimizer' ? 'smug' : 'happy';
    } else if (payoff >= 2.8) {
      mood = 'happy';
    } else if (deltaPayoff <= -0.8 || payoff < 1.3) {
      mood = actor.id === 'workhorse' ? 'angry' : 'sad';
    } else if (actor.id === 'sloth' && slice >= 2.2) {
      mood = 'smug';
    }

    return {
      actor,
      slice,
      chocoSlice: choco,
      strawberrySlice: strawberry,
      payoff,
      deltaSlice,
      deltaPayoff,
      basisTag,
      mood,
      reaction,
      excluded,
    };
  });

  const included = allocations.filter((a) => !a.excluded);
  const totalPayoff = allocations.reduce((sum, a) => sum + a.payoff, 0);
  const payoffs = included.map((a) => a.payoff);
  const payoffSpread = Math.max(...payoffs) - Math.min(...payoffs);
  const satisfiedCount = included.filter((a) => a.payoff >= 2.0 - PAYOFF_TOLERANCE).length;
  const maxGain = Math.max(...allocations.map((a) => a.deltaPayoff));
  const maxLoss = Math.min(...allocations.map((a) => a.deltaPayoff));
  const biggestGains = maxGain > PAYOFF_TOLERANCE
    ? allocations.filter(({ deltaPayoff }) => Math.abs(deltaPayoff - maxGain) < PAYOFF_TOLERANCE)
    : [];
  const biggestLosses = maxLoss < -PAYOFF_TOLERANCE
    ? allocations.filter(({ deltaPayoff }) => Math.abs(deltaPayoff - maxLoss) < PAYOFF_TOLERANCE)
    : [];

  return {
    criterion,
    allocations,
    totalPayoff,
    payoffSpread,
    satisfiedCount,
    includedCount: included.length,
    biggestGains,
    biggestLosses,
    lotteryWinnerId,
  };
}

/** 预计算某位特定角色在全部 10 种标准下的收益清单（用于个人视角洞察 & 收益总表；抽签栏展示长期期望收益，避免单次手气遮盖结构性规律） */
export function getActorPayoffsAcrossCriteria(actor: TableActor) {
  return FAIRNESS_CRITERIA.map((criterion) => {
    if (criterion.id === 'lottery') {
      const expectedSlice = equalShare(actor);
      return {
        criterion,
        slice: expectedSlice,
        payoff: computePayoff(actor, expectedSlice / 2, expectedSlice / 2),
        deltaPayoff: 0,
        excluded: !actor.isInsider,
        isExpected: true,
      };
    }
    const entry = evaluateFairnessCriterion(criterion.id).allocations.find((a) => a.actor.id === actor.id)!;
    return {
      criterion,
      slice: entry.slice,
      payoff: entry.payoff,
      deltaPayoff: entry.deltaPayoff,
      excluded: entry.excluded,
      isExpected: false,
    };
  });
}
