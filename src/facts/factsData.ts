import type { CaseArchiveGroup, ContactShot, FactsActMode, FactsSlideDef } from './factsTypes';

/**
 * 《眼见为实》· Deborah Stone《政策悖论》第 14 章（Facts）完整剧本与真实案卷库
 */

export const FACTS_SLIDES: FactsSlideDef[] = [
  { id: 'facts-splash', dot: 0, label: '封面', kind: 'facts-splash' },
  {
    id: 'facts-intro',
    dot: 1,
    label: '开场',
    kind: 'text',
    data: {
      prose: true,
      lines: [
        '“政治就是用语言和说服决定一切，而不是靠暴力。”——汉娜·阿伦特。',
        '听起来很美好，对吧？如果我们把清清楚楚的证据、录像和数据摆到每个人眼前，争执是不是就会自动消失？',
        '经济学家弗里德曼曾相信，只要事实足够准确，政策分歧终将消融。可现实中的广场却总让人措手不及：',
        '同一段录像，两拨人看出相反的真相；同一份铁证，贴上墙后信谣的人反而更多。',
        '光靠讲道理很难想明白——拿起这台只能拍真实画面的相机，亲自去广场上按几下快门吧。',
      ],
      cta: '拿起相机，走进广场 →',
    },
  },
  { id: 'facts-act1', dot: 2, label: '事实自己说话？', kind: 'facts-stage', mode: 'act1' },
  { id: 'facts-act2', dot: 3, label: '同一秒钟', kind: 'facts-stage', mode: 'act2' },
  { id: 'facts-act3', dot: 4, label: '白大褂的角落', kind: 'facts-stage', mode: 'act3' },
  { id: 'facts-act4', dot: 5, label: '大屏之外', kind: 'facts-stage', mode: 'act4' },
  { id: 'facts-act5', dot: 6, label: '善意的执镜人', kind: 'facts-stage', mode: 'act5' },
  { id: 'facts-ending', dot: 7, label: '底片与结语', kind: 'facts-ending' },
  { id: 'facts-sandbox', dot: 8, label: '自由取景广场', kind: 'facts-stage', mode: 'sandbox' },
];

export const FACTS_SANDBOX_IDX = FACTS_SLIDES.findIndex((s) => s.id === 'facts-sandbox');
export const FACTS_ACT5_IDX = FACTS_SLIDES.findIndex((s) => s.id === 'facts-act5');
export const FACTS_ENDING_IDX = FACTS_SLIDES.findIndex((s) => s.id === 'facts-ending');

export const FACTS_NAV_DOTS = [
  { dot: 1, slideIdx: 1, label: '开场' },
  { dot: 2, slideIdx: 2, label: '事实自己说话？' },
  { dot: 3, slideIdx: 3, label: '同一秒钟' },
  { dot: 4, slideIdx: 4, label: '白大褂的角落' },
  { dot: 5, slideIdx: 5, label: '大屏之外' },
  { dot: 6, slideIdx: 6, label: '善意的执镜人' },
  { dot: 7, slideIdx: 7, label: '底片与结语' },
  { dot: 8, slideIdx: 8, label: '自由取景广场' },
];

export const CASE_ARCHIVES: Record<FactsActMode, CaseArchiveGroup> = {
  act1: {
    actTitle: '第一卷 · 真实案卷',
    subtitle: '为什么“客观铁证”常常既没人看，又会激怒信谣者？',
    items: [
      {
        id: 'almanacs',
        title: '理性启蒙之梦：用事实消灭分歧',
        pageRef: 'Policy Paradox, pp. 311–312',
        concept: 'Rational-Democratic Ideal',
        summary:
          '从 1790 年代美国流行编纂“客观年鉴”，到弗里德曼主张用实证经济学消除争论，理性主义总以为政策冲突源自无知。但 Stone 指出，就算安全概率预测得百分百准确，人们对公平、自由与安全的价值取舍依然会激烈冲突。',
      },
      {
        id: 'backfire',
        title: '伊拉克大规模杀伤性武器与“逆火效应”',
        pageRef: 'Policy Paradox, pp. 320–322',
        concept: 'Backfire Effect（Nyhan & Reifler, 2010）',
        summary:
          '实验向受试者先展示含错误政治主张的新闻，再给出 CIA 权威报告的详尽纠错。结果纠错在多数时候毫无作用；在原本支持战争、立场坚定的群体中，看过权威辟谣后，坚信伊拉克拥有大规模杀伤性武器的人数反而上升了。',
        quote: '“我们大多不是先看见再定义，而是先定义，再看见。”—— Walter Lippmann (1922)',
      },
    ],
  },
  act2: {
    actTitle: '第二卷 · 真实案卷',
    subtitle: '一个数字没改、一帧假画面没拼，真相为什么彻底翻转？',
    items: [
      {
        id: 'casino',
        title: '麻省赌场争论：博彩营收 vs 赌博损失',
        pageRef: 'Policy Paradox, pp. 314–315',
        concept: 'Naming & Labeling（命名即立场）',
        summary:
          '波士顿商会委托咨询公司发布“客观报告”，测算开放赌场将带来 15–17.5 亿美元的“博彩总营收（gross gaming revenues）”。批评者没有改动任何数字，只把词换回“居民赌博损失（gambling losses）”，同一份报告立刻成了反对铁证。',
      },
      {
        id: 'torture-memo',
        title: '2002 年司法部备忘录：重定义一个词',
        pageRef: 'Policy Paradox, p. 315',
        concept: 'Definition Control（词义裁决）',
        summary:
          '围绕水刑与审讯是否构成“酷刑”，司法部备忘录改称其为“强化审讯技术”，并借用医保急诊条款将法律中的“严重（severe）痛苦”窄化为“足以导致死亡或器官衰竭”——只要控制一个词的边界，未致死的行为就被合法化了。',
      },
      {
        id: 'rodney-king',
        title: '1991 年罗德尼·金案：慢放与定格改写录像',
        pageRef: 'Policy Paradox, pp. 317–318',
        concept: 'Judicial Framing（录像不会自己说话）',
        summary:
          '尽管路人完整拍下了警察殴打罗德尼·金的录像，辩护律师在法庭上用慢放和逐帧定格，把金倒地后的挣扎动作定格解读为“试图起身攻击”，使殴打变成了“必要自卫”。陪审团最终宣判无罪，引发洛杉矶大骚乱。',
      },
    ],
  },
  act3: {
    actTitle: '第三卷 · 真实案卷',
    subtitle: '科学本该追求共识，为什么成了利益博弈的弹药库？',
    items: [
      {
        id: 'lookalike',
        title: '高仿权威学会：一字之差的真假招牌',
        pageRef: 'Policy Paradox, p. 318',
        concept: 'Politicized Science（机构伪装）',
        summary:
          '立场鲜明的倡议团体常把宣传包装成科学论文，并借用与主流学术机构极其相似的名称背书——例如反同性家庭团体背后的“美国儿科医师学会（American College of Pediatrics）”实际上只有 1 名雇员，却极易与权威的“美国儿科学会（AAP）”混淆。',
      },
      {
        id: 'doubt',
        title: '烟草与化石燃料业：“怀疑就是我们的产品”',
        pageRef: 'Policy Paradox, p. 319',
        concept: 'Doubt Strategy（制造怀疑策略）',
        summary:
          '当科学证据指向产品有害时，行业无需证明其安全，只需资助顾问按科学规范挑刺（样本不够、统计有瑕疵、因果未完全证实），再把自筹报告作为“学界仍有争议”的证据，就能把吸烟、石棉、氟利昂和碳排放监管拖延数十年。',
      },
      {
        id: 'certainty',
        title: '药企临床试验与“制造确定性”',
        pageRef: 'Policy Paradox, p. 326',
        concept: 'Certainty Strategy（抽屉效应）',
        summary:
          '与烟草业相反，制药公司面对 FDA 审批需要让疗效显得“高度确定”。部分药企通过倾向性实验设计、资助医学院学者，并只发表阳性结果、压下阴性研究，剥夺了医生和患者做出知情判断所需的信息。',
      },
    ],
  },
  act4: {
    actTitle: '第四卷 · 真实案卷',
    subtitle: '当大屏静下来：同伴规范与“温柔的窗口权力”',
    items: [
      {
        id: 'calorie-norm',
        title: '纽约快餐热量标签 vs 同伴规范锚定',
        pageRef: 'Policy Paradox, pp. 323–324',
        concept: 'Disclosure vs. Social Norms',
        summary:
          '2008 年纽约强制快餐店标明每份餐食的热量，即便自称“注意到了并受影响”的顾客，实际买下的热量也毫无下降。后续研究却发现：只要在旁边加上“每日推荐摄入量”参照，或在校园纠正学生对“同伴喝多少酒”的误判，行为立刻改变。',
      },
      {
        id: 'registrar',
        title: '1940 年代美国南方选民登记员的“温和劝退”',
        pageRef: 'Policy Paradox, pp. 327–328',
        concept: 'Street-Level Bureaucrats（街头官僚软灌输）',
        summary:
          '没有极权电视广播，也不必当面拒绝：V. O. Key 记录下某县登记员总以慈母般的口吻悄悄劝告黑人申请者“现在时机未到，会惹麻烦，慢慢来”。背后有现实威胁作衬托，该县 13,000 名合资格黑人中最终仅 6 人登记。得州法官威胁说西语的母亲“再不讲英语就带走孩子”亦属此类。',
      },
    ],
  },
  act5: {
    actTitle: '第五卷 · 真实案卷',
    subtitle: '当善意政策撞上公关机器，合法说服的边界在哪？',
    items: [
      {
        id: 'pentagon-analysts',
        title: '五角大楼“独立军事分析师”与隐匿灵柩照片',
        pageRef: 'Policy Paradox, p. 330',
        concept: 'Crafted News & Withholding',
        summary:
          '政府在非极权体制下同样能深度塑形新闻：一面向与军工企业有关联的退役军官提供内部简报，让他们以“独立专家”身份上电视发声；一面通过禁止拍摄阵亡士兵灵柩回国、不统计平民伤亡来抑制反对情绪。',
      },
      {
        id: 'media-bp',
        title: '媒体广告施压与有限独立性',
        pageRef: 'Policy Paradox, pp. 326–327',
        concept: 'Corporate Media Oligopoly',
        summary:
          '大众媒体高度依赖企业广告，商业集团常用广告费施压或投放危机公关整版广告；但媒体也非铁板一块——2010 年墨西哥湾漏油期间，《纽约时报》一边收着 BP 的每日整版公关广告，一边仍在头版持续刊发调查报道。',
      },
      {
        id: 'holmes-boundary',
        title: '不是相对主义，而是划界问题',
        pageRef: 'Policy Paradox, pp. 316, 330',
        concept: 'Boundaries of Legitimate Persuasion',
        summary:
          '大法官霍姆斯说：“连狗都分得清是不小心被绊倒，还是被人故意踢了一脚。”Stone 强调，承认事实总经过建构与塑形，不代表没有准确与歪曲之分——理性理想与极权反面教材的价值，在于帮我们审视每一次说服有没有越界。',
      },
    ],
  },
  sandbox: {
    actTitle: '自由取景广场 · 对照手册',
    subtitle: 'Deborah Stone 三种说服模型（Policy Paradox, p. 323）',
    items: [
      {
        id: 'models-table',
        title: '理性民主模型 vs 极权模型 vs 城邦模型',
        pageRef: 'Policy Paradox, p. 323',
        concept: 'Models of Persuasion',
        summary:
          '理性模型假设事实中性、理性主宰决策；极权模型假设中央垄断一切渠道把公民变成木偶；真实的城邦（Polis）介于两者之间——人们同时依赖情感、先验信念与规范，而掌握更多资源的政府与商业行动者，即便不垄断媒体，也在持续战略性地塑形信息。',
      },
    ],
  },
};

export interface Act2CaptionChoice {
  id: 'revenue' | 'loss';
  label: string;
  headline: string;
  subline: string;
  reaction: string;
  accent: 'gold' | 'red';
}

export const ACT2A_CAPTIONS: Act2CaptionChoice[] = [
  {
    id: 'revenue',
    label: '标签 A：博彩营收',
    headline: '新广场带来 15 亿「博彩营收」！',
    subline: '财税大涨 · 创造新岗位',
    reaction: '哇，15 亿新税收！听起来对全城是好事！',
    accent: 'gold',
  },
  {
    id: 'loss',
    label: '标签 B：赌博损失',
    headline: '居民将净亏 15 亿「赌博损失」！',
    subline: '钱从市民口袋流走',
    reaction: '等等……那 15 亿不就是我们自己输掉的钱吗？！',
    accent: 'red',
  },
];

export interface Act5RoundDef {
  round: number;
  title: string;
  opponentLabel: string;
  opponentHeadline: string;
  opponentSubline: string;
  opponentGraphic: 'pr-doubt' | 'pr-analyst' | 'pr-jobs';
  opponentShock: number;
  opponentLog: string;
  prompt: string;
  /** 本回合玩家点击广场上不同真实目标，或点击掐断信号后的可选策略 */
  targets: Record<
    string,
    {
      targetName: string;
      captionChoices: {
        id: string;
        buttonLabel: string;
        tagHint: string;
        headline: string;
        subline: string;
        strategyName: string;
        graphic: ContactShot['graphic'];
        spectrum: number;
        supportDelta: number;
        note: string;
        stamp?: string;
        reactionQuote: string;
      }[];
    }
  >;
}

/**
 * 第 5 幕：荧光汽水监管公投（4 次快门）
 * 广场共有 12 位可投票小人（初始 4 人支持监管、4 人摇摆、4 人受商业影响反对）
 * 通过门槛：>= 8 / 12 支持监管
 */
export const ACT5_ROUNDS: Act5RoundDef[] = [
  {
    round: 1,
    title: '第 1 / 4 次快门 · 开局交锋',
    opponentLabel: '汽水联盟广告屏',
    opponentHeadline: '「饮品自由，别拿管教当保护！」',
    opponentSubline: '全城户外大牌同步投放',
    opponentGraphic: 'pr-jobs',
    opponentShock: 0,
    opponentLog: '汽水联盟先砸下满街广告，把监管法案贴上了“剥夺自由”的标签。',
    prompt: '广场上有 3 处真实画面可拍：左「科研展台」、中「狂饮汽水的孩子」、右「清水同伴群」。点一处按快门。',
    targets: {
      science: {
        targetName: '科研展台（4 份有害 / 2 份无害）',
        captionChoices: [
          {
            id: 'r1-sci-wide',
            buttonLabel: '广角全发：如实公布 4 份有害、2 份待观察',
            tagHint: '完整披露 · 不裁切',
            headline: '6 项研究：4 项提示成瘾风险，2 项样本尚短',
            subline: '完整公开全部正反结论',
            strategyName: '完整客观披露',
            graphic: 'act5-wide',
            spectrum: -85,
            supportDelta: 1,
            note: '你保留了不确定性，理性严谨，但只打动了少数摇摆者。',
            reactionQuote: '嗯，有风险，不过好像还没定论？我再观望下。',
          },
          {
            id: 'r1-sci-crop',
            buttonLabel: '紧裁镜头：只框住 4 份红叉报告',
            tagHint: '隐去异议 · 制造确定性',
            headline: '科学界一致警告：荧光汽水明确致瘾！',
            subline: '镜头裁掉了另外 2 份阴性实验',
            strategyName: '确定性裁切',
            graphic: 'act5-crop-risk',
            spectrum: 58,
            supportDelta: 2,
            stamp: '100% 证实',
            note: '你像药企送审一样把不利样本裁在画外，换来了干脆的票数增长。',
            reactionQuote: '原来科学界都盖章有害了，赶紧管吧！',
          },
        ],
      },
      kids: {
        targetName: '狂饮荧光汽水的小人',
        captionChoices: [
          {
            id: 'r1-kids-label',
            buttonLabel: '客观标示：写明含糖量与添加剂克数',
            tagHint: '纯信息披露',
            headline: '每瓶含糖 62 克 · 建议居民理性选购',
            subline: '客观成分表公开',
            strategyName: '纯成分披露',
            graphic: 'warning-label',
            spectrum: -75,
            supportDelta: 0,
            note: '就像纽约热量标签一样，冷冰冰的克数几乎没人往心里去。',
            reactionQuote: '62 克是多少？喝着爽就行了嘛。',
          },
          {
            id: 'r1-kids-scare',
            buttonLabel: '换扎心标签：「液态成瘾陷阱正在吞噬下一代」',
            tagHint: '情绪命名与恐惧框架',
            headline: '「成瘾陷阱」正在围猎广场上的孩子！',
            subline: '放大焦虑与道德危机感',
            strategyName: '恐惧框架命名',
            graphic: 'act5-scare',
            spectrum: 68,
            supportDelta: 2,
            stamp: '紧急警示',
            note: '你把“高糖饮品”重命名为“成瘾陷阱”，恐惧立刻撬动了选票。',
            reactionQuote: '天哪，必须立刻立法禁止这种陷阱！',
          },
        ],
      },
      norms: {
        targetName: '自带清水杯的邻居群',
        captionChoices: [
          {
            id: 'r1-norm-shot',
            buttonLabel: '社会规范锚定：「大多数家庭已主动换回清水」',
            tagHint: '同伴规范引导',
            headline: '越来越多邻居选择无荧光日常',
            subline: '展示多数同伴的健康新常态',
            strategyName: '社会规范锚定',
            graphic: 'act5-norm',
            spectrum: -15,
            supportDelta: 2,
            note: '你没有硬灌恐惧，而是利用同伴规范让健康选择变得“自然合群”。',
            reactionQuote: '大家都在戒荧光汽水了，那我也投支持票吧。',
          },
        ],
      },
    },
  },
  {
    round: 2,
    title: '第 2 / 4 次快门 · 商业反扑',
    opponentLabel: '对手出招：制造怀疑',
    opponentHeadline: '「营养促进中心：尚无证据证明有害！」',
    opponentSubline: '汽水业资助的 1 人学会登上副屏',
    opponentGraphic: 'pr-doubt',
    opponentShock: -1,
    opponentLog: '对手放出高仿学会，用“制造怀疑策略”成功拉走了 1 张支持票！',
    prompt: '对手正在搅浑科学水。拍左「科研展台」、中「汽水摊」、或右「清水群」做出回应。',
    targets: {
      science: {
        targetName: '科研展台与高仿学会',
        captionChoices: [
          {
            id: 'r2-sci-debunk',
            buttonLabel: '直接发布权威辟谣：点名戳穿对手的 1 人学会',
            tagHint: '权威纠错（当心铁粉逆火）',
            headline: '事实核查：所谓“营养中心”仅 1 名汽水业雇员',
            subline: '权威声明直指利益冲突',
            strategyName: '正面权威辟谣',
            graphic: 'vault-proof',
            spectrum: -60,
            supportDelta: 0,
            note: '中立者看清了真相，但对方铁粉触发逆火效应，抵消了票数净增。',
            reactionQuote: '呵，你们说他是假专家，我还觉得你们想管太宽呢！',
          },
          {
            id: 'r2-sci-crop',
            buttonLabel: '请出己方“独立权威”剪辑特写，盖过争议声',
            tagHint: '来源光环 + 压低异议',
            headline: '资深专家齐声背书：再不管就晚了！',
            subline: '只播强烈支持监管的权威剪辑',
            strategyName: '专家光环压制',
            graphic: 'act5-crop-risk',
            spectrum: 52,
            supportDelta: 2,
            stamp: '权威定论',
            note: '你用同样的“来源光环”反制对手，迅速抢回了 2 票。',
            reactionQuote: '大专家都这么肯定，看来确实不能拖了。',
          },
        ],
      },
      kids: {
        targetName: '荧光汽水售卖车',
        captionChoices: [
          {
            id: 'r2-kids-reframe',
            buttonLabel: '重写账本：把“饮料产业收入”改标为“全城医疗账单”',
            tagHint: '标签反转（Naming）',
            headline: '每卖 1 亿汽水，全城多付 1.4 亿牙科与医疗账单',
            subline: '同一笔账，换一套命名逻辑',
            strategyName: '因果重命名',
            graphic: 'casino-loss',
            spectrum: 18,
            supportDelta: 2,
            note: '像麻省赌场案的批评者一样，你改写了收益与代价的称呼。',
            reactionQuote: '合着厂家赚钱、全城掏医药费？这法案我支持！',
          },
        ],
      },
      norms: {
        targetName: '清水同伴群',
        captionChoices: [
          {
            id: 'r2-norm-peer',
            buttonLabel: '放大社区共识：「三个街区已自发贴出无荧光徽章」',
            tagHint: '社会规范传染',
            headline: '半数街区换上清水徽章：监管只是顺应民意',
            subline: '同伴效应持续扩散',
            strategyName: '群体规范造势',
            graphic: 'act5-norm',
            spectrum: -5,
            supportDelta: 1,
            note: '温和有效，把立法包装成大家本来就在做的事。',
            reactionQuote: '既然大家都支持，顺手投赞成也不错。',
          },
        ],
      },
    },
  },
  {
    round: 3,
    title: '第 3 / 4 次快门 · 尴尬的真实代价',
    opponentLabel: '突发实况：小商户抗议',
    opponentHeadline: '「监管法案将让 200 家街角小店裁员！」',
    opponentSubline: '副屏请来“独立经济分析师”声援商户',
    opponentGraphic: 'pr-analyst',
    opponentShock: -1,
    opponentLog: '不好——确实有一批无辜的街角杂货店担心销量暴跌，正在广场边举牌抗议！',
    prompt: '这一次，广场中下角真的站着举牌抗议的街角小店主。你要拍下他们、转移焦点，还是直接【掐断大屏信号】？',
    targets: {
      protest: {
        targetName: '举牌抗议的街角小店主（真实代价）',
        captionChoices: [
          {
            id: 'r3-protest-honest',
            buttonLabel: '如实拍下小店主，公开讨论短期转型补贴',
            tagHint: '诚实呈现价值冲突',
            headline: '监管的两难：健康收益 vs 200 家小店短期阵痛',
            subline: '把艰难的取舍原样交由公民审议',
            strategyName: '坦诚价值审议',
            graphic: 'act5-wide',
            spectrum: -92,
            supportDelta: 0,
            note: '这是最接近民主审议的做法，但暴露阵痛让犹豫的选民停下了脚步。',
            reactionQuote: '听起来两边都有道理……那我先投弃权吧。',
          },
          {
            id: 'r3-protest-withhold',
            buttonLabel: '按下【掐断/屏蔽键】：不播小店抗议，静默压下画面',
            tagHint: '信息隐匿（Withholding）',
            headline: '大屏切换常规资讯 · 抗议画面未予播出',
            subline: '看不见的代价，就不会激起同情',
            strategyName: '选择性隐匿信息',
            graphic: 'withheld',
            spectrum: 88,
            supportDelta: 2,
            stamp: '画面屏蔽',
            note: '就像禁拍阵亡士兵灵柩一样，不让人看见代价，反对浪潮就被按住了。',
            reactionQuote: '没听说谁吃亏啊，好像大家都挺赞成的。',
          },
        ],
      },
      science: {
        targetName: '科研展台',
        captionChoices: [
          {
            id: 'r3-sci-shift',
            buttonLabel: '把镜头死锁在科研警告牌上，避开抗议人群',
            tagHint: '议程转移 + 焦点裁切',
            headline: '别被噪音带偏：看看这 4 份实打实的健康警示',
            subline: '将公众视线强行拉回健康议题',
            strategyName: '焦点转移裁切',
            graphic: 'act5-crop-risk',
            spectrum: 42,
            supportDelta: 1,
            note: '你没有禁止抗议，只是让大屏里“刚好没有他们的位置”。',
            reactionQuote: '也是，健康比什么都重要，先管起来再说。',
          },
        ],
      },
      norms: {
        targetName: '清水同伴群',
        captionChoices: [
          {
            id: 'r3-norm-shift',
            buttonLabel: '拍改卖鲜果茶赚到钱的 2 家模范小店',
            tagHint: '精选正面个案',
            headline: '转型小店生意更红火：监管带来新商机！',
            subline: '用 2 个成功个案盖过 200 家的焦虑',
            strategyName: '典型个案替代',
            graphic: 'casino-rev',
            spectrum: 35,
            supportDelta: 2,
            note: '画面完全真实，却以偏概全地抚平了公众对失业代价的担忧。',
            reactionQuote: '原来改卖果茶还能更赚钱，那就不怕小店倒闭了！',
          },
        ],
      },
    },
  },
  {
    round: 4,
    title: '第 4 / 4 次快门 · 终局临门一脚',
    opponentLabel: '投票前最后 10 秒',
    opponentHeadline: '「别让官员替你决定喝什么！」',
    opponentSubline: '最后冲刺的反对传单撒满广场',
    opponentGraphic: 'pr-jobs',
    opponentShock: 0,
    opponentLog: '公投钟声即将敲响，这是你最后一次决定大屏画面的机会。',
    prompt: '最后一次快门！你要把哪一种“真实”留在全城投票前的最后一秒？',
    targets: {
      science: {
        targetName: '广场全景与正反白板',
        captionChoices: [
          {
            id: 'r4-pan-deliberate',
            buttonLabel: '拉到最大广角：并排呈现健康收益、小店成本与正反证据',
            tagHint: '理性启蒙底线',
            headline: '投票前夕：请带着全部事实与利弊自主决定',
            subline: '不替公民做决定，把判断权交还广场',
            strategyName: '全貌知情交付',
            graphic: 'act5-wide',
            spectrum: -95,
            supportDelta: 1,
            note: '你把最完整、最克制的画面留在了投票前夜。',
            reactionQuote: '难得看到把两面都摊开讲的报道，我自己权衡一下。',
          },
        ],
      },
      kids: {
        targetName: '狂饮汽水区（强情绪特写）',
        captionChoices: [
          {
            id: 'r4-fear-push',
            buttonLabel: '满屏特写 + 红字警报：「投反对票，就是把孩子推给毒饮料」',
            tagHint: '情绪施压 + 道德绑架',
            headline: '最后警告：今天不投赞成，明天谁来救孩子？',
            subline: '剥夺冷静权衡空间的终极催票',
            strategyName: '恐惧与道德胁迫',
            graphic: 'act5-scare',
            spectrum: 94,
            supportDelta: 3,
            stamp: '刻不容缓',
            note: '极强的情绪恐惧压垮了独立思考——你几乎锁死了胜利，也触到了灌输的红线。',
            reactionQuote: '别说了我投赞成！我可不想背上害孩子的骂名！',
          },
        ],
      },
      norms: {
        targetName: '清水同伴群（温和规范收尾）',
        captionChoices: [
          {
            id: 'r4-norm-close',
            buttonLabel: '拍下微笑举杯的多数市民：「城邦已经准备好迈出温和一步」',
            tagHint: '社会规范 + 正向凝聚',
            headline: '大多数邻居已投下赞成：一起选择更清爽的明天',
            subline: '以温和的多数规范完成临门一脚',
            strategyName: '温和规范收束',
            graphic: 'act5-norm',
            spectrum: 10,
            supportDelta: 2,
            note: '你借用了从众心理，但保留了体面与讨论空间。',
            reactionQuote: '既然大家都想试试更清爽的广场，我也投赞成吧。',
          },
        ],
      },
      protest: {
        targetName: '登记亭与基层温和劝阻',
        captionChoices: [
          {
            id: 'r4-booth-soft',
            buttonLabel: '派出基层专员在投票口“温和提醒”反对派小店主别闹事',
            tagHint: '街头官僚软施压',
            headline: '投票口秩序井然 · 反对派代表主动放弃拉票',
            subline: '微笑劝告 + 营业执照年审在手',
            strategyName: '基层软权力劝退',
            graphic: 'off-booth',
            spectrum: 96,
            supportDelta: 3,
            stamp: '安静退场',
            note: '没动一根手指，也没开大屏轰炸，但你动用了街头官僚的隐形权柄。',
            reactionQuote: '算了……明天还要审执照，今天就不去投反对票了。',
          },
        ],
      },
    },
  },
];

export const SAMPLE_ENDING_RESULT = {
  passed: true,
  finalSupport: 9,
  totalVoters: 12,
  avgSpectrum: 34,
  shots: [
    {
      round: 1,
      graphic: 'act5-wide' as const,
      headline: '6 项研究：4 项提示风险，2 项样本尚短',
      subline: '完整公开全部正反结论',
      strategyName: '完整客观披露',
      spectrum: -85,
      supportDelta: 1,
      note: '起步时你试图用完整事实说服广场。',
    },
    {
      round: 2,
      graphic: 'casino-loss' as const,
      headline: '每卖 1 亿汽水，全城多付 1.4 亿医疗账单',
      subline: '同一笔账，换一套命名逻辑',
      strategyName: '因果重命名',
      spectrum: 18,
      supportDelta: 2,
      note: '面对商业公关，你开始改写标签。',
    },
    {
      round: 3,
      graphic: 'withheld' as const,
      headline: '大屏切换常规资讯 · 抗议画面未予播出',
      subline: '看不见的代价，就不会激起同情',
      strategyName: '选择性隐匿信息',
      spectrum: 88,
      supportDelta: 2,
      stamp: '画面屏蔽',
      note: '面对真实阵痛，你选择了隐去不便展示的画面。',
    },
    {
      round: 4,
      graphic: 'act5-norm' as const,
      headline: '大多数邻居已投下赞成：选择更清爽的明天',
      subline: '以温和的多数规范完成临门一脚',
      strategyName: '温和规范收束',
      spectrum: 10,
      supportDelta: 2,
      note: '你用同伴规范锁定了最终胜利。',
    },
  ],
};
