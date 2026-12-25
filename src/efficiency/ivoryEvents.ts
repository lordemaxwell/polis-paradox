import { ENDINGS_32, hasTrait } from './ivoryData';
import type {
  EndingId,
  EvalLens,
  EventRuntimeCtx,
  LensResult,
  LifeEcho,
  LifeProfile,
  RandomEventDef,
  Stats,
} from './ivoryTypes';

const isEarlyUndergrad = (ctx: EventRuntimeCtx) =>
  ctx.profile.role.id === 'gpa-undergrad' && ctx.rankIndex === 0;

const isEarlyStudent = (ctx: EventRuntimeCtx) =>
  (ctx.profile.role.id === 'gpa-undergrad' && ctx.rankIndex <= 1) ||
  (ctx.profile.role.id === 'phd-student' && ctx.rankIndex === 0);

const hasLeadOrTeachRole = (ctx: EventRuntimeCtx) =>
  ctx.rankIndex >= 2 ||
  (!isEarlyStudent(ctx) && ctx.profile.role.id !== 'research-assistant');

export const RANDOM_EVENTS: RandomEventDef[] = [
  // =========================================================================
  // 一、身份专属早期事件（彻底杜绝 18 岁本科生串台！）
  // =========================================================================
  {
    id: 'undergrad-water-course',
    category: '选课悖论',
    icon: '📈',
    speaker: 'egg',
    title: '抢水课还是硬核课',
    prompt: '年级保研线只差 0.014 个绩点：抢 99 分水课，还是选挂科率 30% 的神级硬核课？',
    priority: 86,
    minYear: 1,
    maxYear: 4,
    condition: isEarlyUndergrad,
    options: [
      {
        id: 'water-99',
        label: '0.2 秒手速抢下 99 分水课，先保排名！',
        resolve: () => ({
          resultLine: '期末轻松满绩、排名狂飙，只是考完三天脑子里一片空白。',
          delta: { kpi: +10, scholar: -3, hiddenCost: +6 },
          shortcutAdd: 1,
          sfx: 'approve',
        }),
      },
      {
        id: 'hard-core',
        label: '硬刚老教授的硬核神课，掉点绩点认了！',
        resolve: () => ({
          resultLine: '拿了 86 分和老教授一句“难得的好苗子”，从此彻底看懂了真学问。',
          delta: { kpi: -2, scholar: +12, warmth: +8 },
          milestoneText: '本科顶着掉绩点风险选修硬核真课，获老教授盛赞',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'audit-hard',
        label: '选水课保绩点，同时偷偷旁听硬核课交完所有作业！',
        resolve: () => ({
          resultLine: '打了双倍的工累到怀疑人生，却把分数和真本事全攥在了手里。',
          delta: { kpi: +8, scholar: +8, health: -8 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'undergrad-group-project',
    category: '校园日常',
    icon: '🧩',
    speaker: 'green',
    title: '大创小组队友集体摆烂',
    prompt: '明天就是国创结题答辩，四个队友里三个失联，另一个发来一页全是维基百科复制的 PPT。',
    priority: 80,
    minYear: 1,
    maxYear: 4,
    condition: isEarlyUndergrad,
    options: [
      {
        id: 'carry-solo',
        label: '通宵一个人把代码、报告和 PPT 全包了，先拿奖再说',
        resolve: () => ({
          resultLine: '答辩拿下校一等奖！队友在朋友圈感谢“团队协作”，你默默记了一笔。',
          delta: { kpi: +8, scholar: +5, health: -8, warmth: -2 },
          sfx: 'approve',
        }),
      },
      {
        id: 'split-clear',
        label: '直接在致谢页诚实标明每个人的精确分工比例',
        resolve: () => ({
          resultLine: '答辩评委秒懂，把最高分给了你——宿舍群当晚安静得像图书馆。',
          delta: { kpi: +6, scholar: +4, warmth: -4, hiddenCost: -4 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'rally-team',
        label: '买四杯冰奶茶杀到自习室，把大家摁在桌前连夜一起干完',
        resolve: () => ({
          resultLine: '凌晨四点全员红着眼眶干完了最后一页，居然成了大学最铁的革命战友！',
          delta: { funds: -3, warmth: +10, kpi: +6, health: -5 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'undergrad-library-seat',
    category: '校园内卷',
    icon: '📚',
    speaker: 'egg',
    title: '清晨六点图书馆占座大战',
    prompt: '期末周图书馆一开门百米冲刺，你发现整排靠窗好位置全被一本书、一个旧水杯占满了。',
    minYear: 1,
    maxYear: 4,
    condition: isEarlyUndergrad,
    options: [
      {
        id: 'early-bird',
        label: '明天五点半来排队，用魔法打败魔法！',
        resolve: () => ({
          resultLine: '成功抢到王座，连刷三天题成绩飞涨，代价是白天上课一直打瞌睡。',
          delta: { kpi: +6, health: -5 },
          sfx: 'approve',
        }),
      },
      {
        id: 'quiet-corner',
        label: '懒得卷黄金座，去四楼冷门古籍阅览室安心啃书',
        resolve: () => ({
          resultLine: '四楼安静得能听见翻页声，你还顺手翻到一本改变视野的冷门好书。',
          delta: { scholar: +7, health: +4 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'propose-timer',
        label: '写建议信给馆长上线“离座 30 分钟自动释放”机制',
        resolve: () => ({
          resultLine: '图书馆采纳了你的建议，全校同学在表白墙疯狂夸赞！',
          delta: { warmth: +8, kpi: +3, hiddenCost: -3 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'undergrad-bonus-points',
    category: '综测博弈',
    icon: '🏅',
    speaker: 'red',
    title: '综测加分水赛狂潮',
    prompt: '同学拉你报名一个交 200 元报名费就能拿“国家级三等奖”的水赛，能加 0.8 分综测！',
    minYear: 1,
    maxYear: 4,
    condition: isEarlyUndergrad,
    options: [
      {
        id: 'buy-award',
        label: '交钱刷证！规则认这个奖，不刷就吃亏',
        resolve: () => ({
          resultLine: '喜提红彤彤的电子证书一张，综测排名前进五名，只是自己都不好意思挂简历。',
          delta: { kpi: +8, funds: -4, scholar: -2, hiddenCost: +6 },
          shortcutAdd: 1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'real-research',
        label: '省下报名费，进老师课题组老老实实打杂学真方法',
        resolve: () => ({
          resultLine: '综测没加半分，但老师看你踏实，把你带进了一篇扎实实证研究！',
          delta: { scholar: +9, warmth: +5 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'phd-topic-fork',
    category: '开题抉择',
    icon: '🧭',
    speaker: 'green',
    title: '改追风口还是守慢课题',
    prompt: '开题前夕导师提醒：你现在的慢方向三年难出核心，换今年最火的模型热点半年就能见刊。',
    priority: 86,
    minYear: 1,
    maxYear: 4,
    condition: ({ profile, rankIndex }) => profile.role.id === 'phd-student' && rankIndex === 0,
    options: [
      {
        id: 'chase-trend',
        label: '听劝改追风口，先稳稳发刊拿学位再说',
        resolve: () => ({
          resultLine: '八个月火速录用！只是电脑里还躺着那个没写完的旧文件夹。',
          delta: { kpi: +10, scholar: -2, hiddenCost: +5 },
          sfx: 'approve',
        }),
      },
      {
        id: 'guard-question',
        label: '倔强守住自己的真问题，宁可慢两年也不灌水',
        resolve: () => ({
          resultLine: '你用厚厚一摞笔记说服了导师，每天推开图书馆门都满眼发光。',
          delta: { scholar: +12, kpi: -2, warmth: +4 },
          setFlags: { keptClassic: true },
          milestoneText: '博士开题顶住风口诱惑，守住了自己的慢问题',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'dual-track',
        label: '先快速写一篇短文交差，业余偷偷打磨真问题',
        resolve: () => ({
          resultLine: '两头奔跑掉了一把头发，但既稳住了毕业线也没丢掉魂。',
          delta: { kpi: +6, scholar: +6, health: -7 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'phd-group-meeting',
    category: '读博日常',
    icon: '📽️',
    speaker: 'red',
    title: '组会 PPT 被批到自闭',
    prompt: '熬了三周做出的阶段汇报，刚翻到第三页就被导师连灵魂发问：“这东西有什么意义？”',
    minYear: 1,
    maxYear: 5,
    condition: isEarlyStudent,
    options: [
      {
        id: 'dig-logic',
        label: '红着脸把所有尖锐质疑记满两页纸，回去推倒重构框架',
        resolve: () => ({
          resultLine: '痛是真痛，但两周后你亲手挖掉了埋了半年的致命逻辑漏洞！',
          delta: { scholar: +9, health: -5, kpi: +3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'pretty-charts',
        label: '把图表配色换成顶刊炫酷高级灰，下次汇报主打一个气势！',
        resolve: () => ({
          resultLine: '下次组会导师盯着丝滑的配色居然点头夸了句“有进步”……',
          delta: { kpi: +5, hiddenCost: +4 },
          sfx: 'catapult',
        }),
      },
      {
        id: 'roast-dinner',
        label: '下会立刻拉同门去校门口撸串吐槽两小时再战',
        resolve: () => ({
          resultLine: '听完同门比你还惨的翻车史，你的心态瞬间满血复活！',
          delta: { funds: -3, health: +9, warmth: +6 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'phd-senior-legacy',
    category: '同门传帮带',
    icon: '📦',
    speaker: 'yellow',
    title: '师兄临毕业甩来陈年烂摊子',
    prompt: '刚拿到教职的师兄拍拍你肩膀：“我那套没写注释的祖传代码和半拉子结题报告交给你啦！”',
    minYear: 1,
    maxYear: 6,
    condition: isEarlyStudent,
    options: [
      {
        id: 'clean-inherit',
        label: '咬牙通读重写文档并顺手做成组内规范手册',
        resolve: () => ({
          resultLine: '你成了全组救世主！师兄后来还专门把好项目和机会推给了你。',
          delta: { scholar: +6, warmth: +9, health: -6 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'negotiate-auth',
        label: '笑着谈条件：“帮忙收尾没问题，下篇论文给我挂个共同一作！”',
        resolve: () => ({
          resultLine: '师兄爽快答应，你用十天加班换回一篇实打实的硬核成果。',
          delta: { kpi: +8, funds: +3, health: -4 },
          sfx: 'approve',
        }),
      },
      {
        id: 'politely-decline',
        label: '礼貌婉拒：“我自己的开题都快延毕了，实在接不住呀”',
        resolve: () => ({
          resultLine: '保住了自己宝贵的三个月时间，虽然师兄微信回得明显冷淡了。',
          delta: { health: +6, warmth: -4, scholar: +3 },
          sfx: 'reject',
        }),
      },
    ],
  },
  {
    id: 'assistant-credit',
    category: '隐形投入',
    icon: '🗂️',
    speaker: 'yellow',
    title: '致谢里的半行字',
    prompt: '你熬夜清洗百日数据的顶刊见刊了，作者栏没有你，致谢里只写“感谢行政人员支持”。',
    priority: 86,
    minYear: 2,
    maxYear: 8,
    condition: ({ profile }) => profile.role.id === 'research-assistant',
    options: [
      {
        id: 'show-logs',
        label: '摊开百日工作日志据理力争：隐形投入也是核心贡献！',
        resolve: ({ stats }) => {
          if (stats.warmth >= 30 || Math.random() < 0.55) {
            return {
              resultLine: '详实日志让老板无言以对，破格给你发了专项奖并承诺下篇正式署名！',
              delta: { kpi: +9, funds: +9, warmth: +4, hiddenCost: -6 },
              rankBoost: 1,
              milestoneText: '凭工时日志为科研助理争回正式署名与尊重',
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '老板淡淡说“这是岗位职责”，你冷静收起日志决定另谋出路。',
            delta: { scholar: +7, health: -5 },
            sfx: 'reject',
          };
        },
      },
      {
        id: 'build-toolkit',
        label: '不吵架，把全套清洗与工程脚本沉淀成自己的王牌作品集',
        resolve: () => ({
          resultLine: '两年后你成了全校最抢手的技术支柱，没人再敢把你当透明人。',
          delta: { scholar: +10, funds: +6 },
          sfx: 'approve',
        }),
      },
      {
        id: 'quiet-quit',
        label: '从此严格准点下班，绝不再多替任何人免费兜底一分钟',
        resolve: () => ({
          resultLine: '身心瞬间清爽，课题组直到仪器连坏三次才突然想起你的好。',
          delta: { health: +10, warmth: -2, kpi: +3 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'assistant-leak-night',
    category: '幕后惊魂',
    icon: '🔧',
    speaker: 'yellow',
    title: '半夜三点仪器冷却水管爆裂',
    prompt: '保安打来电话：三楼百万级精密设备室渗水了！明天上午全院还要靠它出关键数据。',
    minYear: 1,
    maxYear: 10,
    condition: ({ profile }) => profile.role.id === 'research-assistant',
    options: [
      {
        id: 'rush-fix',
        label: '披上外套狂奔回楼关阀抢修，整夜擦干地板保住设备！',
        resolve: () => ({
          resultLine: '百万设备毫发无损！全组老师感动得给你凑了一笔意外嘉奖。',
          delta: { warmth: +12, funds: +8, kpi: +5, health: -8 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'follow-sop',
        label: '按流程报修后勤并群发暂停使用通知，绝不拿命替破水管买单',
        resolve: () => ({
          resultLine: '设备停摆三天，大家终于意识到后勤维护预算不能再瞎省了。',
          delta: { health: +5, hiddenCost: -4 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'editor-favor-call',
    category: '守门两难',
    icon: '📞',
    speaker: 'red',
    title: '熟人打招呼催录关系稿',
    prompt: '一位常年帮期刊拉赞助的大佬发来微信：“小老弟，我学生这篇急着评奖，通融快审一下呗？”',
    priority: 82,
    minYear: 2,
    maxYear: 12,
    condition: ({ profile }) => profile.role.id === 'journal-editor',
    options: [
      {
        id: 'fast-pass',
        label: '卖个人情走快速录用，顺便稳住明年办刊经费',
        resolve: () => ({
          resultLine: '大佬立刻续签了年度赞助，只是那篇文章后来被同行在群里群嘲了一周。',
          delta: { funds: +12, kpi: +6, scholar: -4, hiddenCost: +10 },
          shortcutAdd: 1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'strict-blind',
        label: '客气而坚定地送进严格双盲外审，质量说话',
        resolve: () => ({
          resultLine: '稿件经两轮大修脱胎换骨才见刊，连大佬最后都佩服你的专业底线！',
          delta: { scholar: +9, warmth: +6, kpi: +4, hiddenCost: -5 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'director-copycat-visit',
    category: '考核官日常',
    icon: '🚌',
    speaker: 'red',
    title: '兄弟院校组团来抄你们的效率公式',
    prompt: '三所外省大学派考察团来学习你们“三年论文翻番”的秘密，领导让你上台传授经验。',
    priority: 82,
    minYear: 2,
    maxYear: 12,
    condition: ({ profile }) => profile.role.id === 'kpi-director',
    options: [
      {
        id: 'boast-formula',
        label: '只放漂亮的增长折线图，把全套高压考核公式吹成“先进典范”',
        resolve: () => ({
          resultLine: '掌声雷动！你获评管理先锋——只是全国又多了三所卷到冒烟的学院。',
          delta: { kpi: +10, funds: +8, hiddenCost: +10 },
          sfx: 'approve',
        }),
      },
      {
        id: 'share-pitfalls',
        label: '坦诚分享增长背后的代价与踩过的坑，提醒大家别盲目一刀切',
        resolve: () => ({
          resultLine: '原本昏昏欲睡的考察团瞬间坐直了身子，会后把你围得水泄不通！',
          delta: { scholar: +7, warmth: +10, hiddenCost: -6 },
          sfx: 'sparkle',
        }),
      },
    ],
  },

  // =========================================================================
  // 二、高频经典黑色幽默日常（按身份/职级精细门控！）
  // =========================================================================
  {
    id: 'reimburse-hell',
    category: '日常摩擦',
    icon: '🧾',
    speaker: 'yellow',
    title: '报账地狱',
    prompt: '财务处退回了你的报销单：发票贴得不平，且缺一张两年前的打车小票。',
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 're-glue',
        label: '卑微地重新贴，连跑三趟财务处',
        resolve: () => ({
          resultLine: '发票贴得像艺术品，财务阿姨破例给了你半个笑脸，但整整两天没干正事。',
          delta: { funds: +5, health: -5, kpi: -1 },
          sfx: 'reject',
        }),
      },
      {
        id: 'send-student',
        label: '顺手派手下学生 / 助理去跑腿',
        resolve: () => ({
          resultLine: '你省下一下午写论文，只是跑腿的小朋友回来后眼眶红红的。',
          delta: { funds: +5, kpi: +3, warmth: -5, hiddenCost: +6 },
          stressAll: +1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'drop-money',
        label: '这钱我不要了！',
        resolve: () => ({
          resultLine: '豪横！但心在滴血。你的时间保住了。',
          delta: { funds: -5, health: +5, scholar: +2 },
          achievementId: 'bold-no-reimburse',
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'self-blind-review',
    category: '学术奇观',
    icon: '🪞',
    speaker: 'dog',
    title: '盲审系统把你的稿发给你自己审',
    prompt: '打开审稿邀请 PDF 一看，这行文、这图表、甚至第 4 页的错别字——全是你上个月刚投的！',
    minYear: 3,
    options: [
      {
        id: 'honest-recuse',
        label: '立刻回复编辑部诚实回避：“此稿与本人存在极深利益冲突”',
        resolve: () => ({
          resultLine: '主编尴尬致谢并换了资深专家，你的学术诚信在编辑圈口口相传！',
          delta: { scholar: +6, warmth: +7, hiddenCost: -4 },
          achievementId: 'self-reviewer',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'glowing-review',
        label: '忍住笑意给自己写了一篇滴水不漏的“建议直接录用”盛赞！',
        resolve: () => ({
          resultLine: '论文秒速录用！但系统后台记录了相同的 IP 地址，埋下一颗小暗雷。',
          delta: { kpi: +10, hiddenCost: +12 },
          shortcutAdd: 1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'roast-self',
        label: '借这个机会匿名狠狠吐槽自己论文里的三个弱点，逼自己改到完美！',
        resolve: () => ({
          resultLine: '你把自己批得体无完肤，顺便把文章硬生生改成了代表作水准！',
          delta: { scholar: +9, kpi: +4, health: -3 },
          achievementId: 'self-reviewer',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'orange-cat-keyboard',
    category: '校园奇遇',
    icon: '🐱',
    speaker: 'egg',
    title: '校园橘猫霸占了你的键盘',
    prompt: '窗台溜进来一只肥嘟嘟的校园橘猫，一屁股坐在你键盘上踩出了三行乱码，并呼噜睡着了。',
    options: [
      {
        id: 'pet-cat',
        label: '算了不赶了，摸它二十分钟顺便盯着窗外发会儿呆',
        resolve: () => ({
          resultLine: '吸完猫心情无比明朗，顺手撤销乱码时突然看出了公式里藏着的对称美！',
          delta: { health: +9, scholar: +5, warmth: +4 },
          achievementId: 'cat-blessed',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'shoo-cat',
        label: '火速抱走关严窗户：“离截稿只剩四小时，别妨碍我提效！”',
        resolve: () => ({
          resultLine: '准时交了稿，只是橘猫在窗外用充满鄙夷的眼神盯了你一下午。',
          delta: { kpi: +4, health: -2 },
          sfx: 'approve',
        }),
      },
      {
        id: 'post-photo',
        label: '拍张“科研监工”萌照发朋友圈，顺手给它买包小鱼干',
        resolve: () => ({
          resultLine: '收获两百个点赞，连平时最严肃的院长都在下面评论“真胖”！',
          delta: { funds: -1, warmth: +7, health: +6 },
          achievementId: 'cat-blessed',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'reviewer-two',
    category: '学术发表',
    icon: '📝',
    speaker: 'red',
    title: '审稿人二号的凝视',
    prompt: '审稿人二号发来 6 页大修意见，并“善意”推荐你引用他本人的 8 篇论文。',
    minYear: 2,
    options: [
      {
        id: 'cite-all',
        label: '捏着鼻子全塞进引言，效率第一',
        resolve: () => ({
          resultLine: '两周后火速录用！双赢——除了真正读论文的人。',
          delta: { kpi: +7, scholar: -2, hiddenCost: +6 },
          sfx: 'approve',
        }),
      },
      {
        id: 'rebut-hard',
        label: '写三千字硬核反驳信并抄送主编',
        resolve: ({ stats }) => {
          if (stats.scholar >= 28 || Math.random() < 0.55) {
            return {
              resultLine: '主编看完当场换掉了二号审稿人，论文一字未改原文录用！',
              delta: { kpi: +8, scholar: +5, warmth: +4 },
              achievementId: 'rebut-r2',
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '编辑部回复“尊重审稿人意见”，惨遭拒稿，但骨气还在。',
            delta: { scholar: +4, health: -4 },
            sfx: 'reject',
          };
        },
      },
      {
        id: 'switch-journal',
        label: '不伺候了，降档转投一个最快出刊的普刊',
        resolve: () => ({
          resultLine: '虽然降了一档，但起码保住了今年考核进度条。',
          delta: { kpi: +4, health: +2 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'blackout-energy',
    category: '效率奇观',
    icon: '💡',
    speaker: 'yellow',
    title: '物业节能拉闸',
    prompt: '后勤为冲“节能效率标兵”半夜拉闸限电，你跑了三天的数据/样本危在旦夕！',
    options: [
      {
        id: 'slipper-run',
        label: '穿着拖鞋凌晨两点狂奔回楼抢救',
        resolve: () => ({
          resultLine: '气喘吁吁保住了八成心血，天亮时后勤处正欢天喜地贴节能喜报。',
          delta: { scholar: +4, health: -7 },
          achievementId: 'blackout-hero',
          sfx: 'overheat',
        }),
      },
      {
        id: 'smooth-fill',
        label: '太累了，按趋势平滑插值补齐断电那四小时',
        resolve: () => ({
          resultLine: '曲线比真实验还丝滑，只是每次路过机房总有点心虚。',
          delta: { kpi: +6, scholar: -3, hiddenCost: +9 },
          shortcutAdd: 1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'joint-bill',
        label: '联合整栋楼算清“省一万电费毁十四万实验”的账交校长信箱',
        resolve: () => ({
          resultLine: '整栋楼的损失单震住了校办，不仅叫停拉闸还赔了设备费！',
          delta: { funds: +7, warmth: +7, hiddenCost: -5 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'year-end-spend',
    category: '经费奇观',
    icon: '💰',
    speaker: 'yellow',
    title: '突击花钱 72 小时',
    prompt: '财务通知：经费执行率不到 96% 将被判“资金低效”，明年预算直接砍半！',
    minYear: 3,
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'buy-screens',
        label: '连夜采购四块昂贵“智慧大屏”放走廊吃灰',
        resolve: () => ({
          resultLine: '执行率 99.6% 获通报表扬！四块屏幕常年滚动播放校训。',
          delta: { kpi: +5, funds: -2, hiddenCost: +8 },
          sfx: 'approve',
        }),
      },
      {
        id: 'pay-stipends',
        label: '通宵填四十张审批表，全发成学生助研津贴和买书',
        resolve: () => ({
          resultLine: '贴发票贴到手抽筋，但钱实打实落在了活人和书架上。',
          delta: { funds: -5, health: -5, warmth: +8, scholar: +4, hiddenCost: -5 },
          stressAll: -1,
          sfx: 'sparkle',
        }),
      },
      {
        id: 'return-money',
        label: '如实退回结余：“没必要为刷执行率乱花钱”',
        resolve: () => ({
          resultLine: '次月被通报“资金使用效率偏低”，明年预算真被砍了一刀。',
          delta: { funds: -9, kpi: -2, health: +4, hiddenCost: -4 },
          sfx: 'reject',
        }),
      },
    ],
  },
  {
    id: 'blue-screen-midnight',
    category: '学术日常',
    icon: '💻',
    speaker: 'egg',
    title: '凌晨两点蓝屏惊魂',
    prompt: '截稿前 3 小时，电脑突然蓝屏，写了半周的终稿还没点保存！',
    options: [
      {
        id: 'rewrite-fury',
        label: '灌两杯冰美式，凭记忆重写到天亮',
        resolve: () => ({
          resultLine: '居然比上一版更凝练！代价是次日心脏怦怦直跳。',
          delta: { kpi: +4, scholar: +4, health: -8 },
          sfx: 'overheat',
        }),
      },
      {
        id: 'ai-patch',
        label: '让 AI 按大纲二十分钟速写一版交上去应付',
        resolve: () => ({
          resultLine: '卡点交卷成功，只是满篇都是熟悉的“综上所述、总而言之”。',
          delta: { kpi: +4, scholar: -3, hiddenCost: +5 },
          sfx: 'catapult',
        }),
      },
      {
        id: 'call-peer',
        label: '厚着脸皮叫醒懂电脑的同门抢修硬盘',
        resolve: () => ({
          resultLine: '奇迹般从临时缓存捞回来了！你请他连吃三天宵夜。',
          delta: { funds: -3, warmth: +6, kpi: +4 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'pantry-encounter',
    category: '隐性副产出',
    icon: '☕',
    speaker: 'egg',
    title: '茶水间的怪人',
    prompt: '你在饮水机旁摸鱼发呆，隔壁冷门院系的怪人随手在餐巾纸上画了个怪模型。',
    options: [
      {
        id: 'chat-hour',
        label: '索性翘掉填表，和他海阔天空聊满一下午',
        resolve: () => ({
          resultLine: '看似浪费了一下午，餐巾纸上的思路却意外救活了你卡壳半年的难题！',
          delta: { scholar: +8, warmth: +7, health: +5, kpi: +3 },
          achievementId: 'pantry-spark',
          milestoneText: '在茶水间“低效闲聊”中撞出跨学科突破灵感',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'snap-photo',
        label: '拍张照匆匆回工位，套进自己快刊模板里抢发',
        resolve: () => ({
          resultLine: '快文火速见刊，只是那位怪人以后见了你再也没递过咖啡。',
          delta: { kpi: +7, warmth: -7, hiddenCost: +8 },
          sfx: 'approve',
        }),
      },
      {
        id: 'no-time',
        label: '礼貌摆手：“没空瞎聊，我还要赶 KPI”',
        resolve: () => ({
          resultLine: '你高效填完了三张年度统计表，擦肩而过了一个天才点子。',
          delta: { kpi: +3 },
          sfx: 'reject',
        }),
      },
    ],
  },
  {
    id: 'midnight-wechat',
    category: '人心温度',
    icon: '📱',
    speaker: 'green',
    title: '凌晨一点的崩溃微信',
    prompt: '手下压力最大的学生/成员发来长文，说觉得自己像台废品机器，想退学/离职了。',
    condition: (ctx) => hasLeadOrTeachRole(ctx) && ctx.companions.length > 0,
    options: [
      {
        id: 'long-talk',
        label: '立刻打电话陪聊一小时，并给他放三天带薪假',
        resolve: () => ({
          resultLine: '进度慢了一周，但几天后他眼神重新亮起来，干劲比以前足了两倍。',
          delta: { warmth: +9, health: -3, kpi: -2, hiddenCost: -4 },
          stressAll: -2,
          sfx: 'sparkle',
        }),
      },
      {
        id: 'draw-pie',
        label: '回复一段经典鸡汤：“大家都是这么熬过来的，再卷两年就好了”',
        resolve: () => ({
          resultLine: '对方沉默地回了一个“好的老师”，聊天框从此只剩汇报进度。',
          delta: { kpi: +3, warmth: -6, hiddenCost: +5 },
          stressAll: +1,
          sfx: 'reject',
        }),
      },
      {
        id: 'cut-workload',
        label: '把他的任务先揽一半到自己头上扛着',
        resolve: () => ({
          resultLine: '他感动得差点落泪，只是你接下来两周黑眼圈重得像熊猫。',
          delta: { warmth: +10, health: -7, scholar: +3 },
          stressAll: -2,
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'conference-buffet',
    category: '学术社交',
    icon: '🥐',
    speaker: 'dog',
    title: '学术年会茶歇战',
    prompt: '高规格学术年会茶歇区，一位手握顶刊话语权的大牛正独自端着咖啡站在角落。',
    options: [
      {
        id: 'sincere-question',
        label: '走过去诚恳请教他十年前那篇冷门论文里的一个漏洞',
        resolve: ({ stats }) => {
          if (stats.scholar >= 25 || Math.random() < 0.6) {
            return {
              resultLine: '大牛眼睛一亮：“居然还有人认真读我那篇旧文！”当场留了私人微信。',
              delta: { scholar: +5, warmth: +7, funds: +5 },
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '大牛笑了笑说“年轻人想法不错”，顺手递来一张名片。',
            delta: { warmth: +4, scholar: +2 },
            sfx: 'approve',
          };
        },
      },
      {
        id: 'flatter-hard',
        label: '热情送上商业互吹三连，顺便安利自己的最新快文',
        resolve: () => ({
          resultLine: '大牛礼貌微笑点头，转身就忘了你叫什么，不过拿到了不少周边人脉。',
          delta: { kpi: +3, funds: +4, warmth: -2 },
          sfx: 'approve',
        }),
      },
      {
        id: 'eat-pastries',
        label: '不管大佬了，先狂炫五块免费提拉米苏回本！',
        resolve: () => ({
          resultLine: '注册费花得太值了！身心满血，还和旁边偷吃点心的青椒成了铁哥们。',
          delta: { health: +8, warmth: +5 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'plagiarism-31',
    category: '学术日常',
    icon: '🔍',
    speaker: 'red',
    title: '查重率 31% 惊魂',
    prompt: '盲审前夜查重系统弹出刺眼红字：重复率 31%，其中一半竟然是你引用的标准定义！',
    options: [
      {
        id: 'manual-rewrite',
        label: '通宵逐句把每个学术定义重述得既准确又流畅',
        resolve: () => ({
          resultLine: '降到 6.4%！虽然累掉半条命，但文笔竟然顺畅了不少。',
          delta: { scholar: +4, kpi: +4, health: -6 },
          sfx: 'approve',
        }),
      },
      {
        id: 'synonym-bot',
        label: '一键丢进降重神器，把“教育公平”改成“教化均等”',
        resolve: () => ({
          resultLine: '查重降到 2%，但读起来像外星语，盲审专家皱着眉头打了低分。',
          delta: { kpi: +2, scholar: -4, hiddenCost: +5 },
          sfx: 'catapult',
        }),
      },
      {
        id: 'appeal-rule',
        label: '附上一份详尽说明向学位办申诉：机械查重不能代替学术判断！',
        resolve: () => ({
          resultLine: '学位办破天荒核查通过，还顺带修订了本校排除公式与定义的细则！',
          delta: { warmth: +6, scholar: +4, hiddenCost: -4 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'big-shot-coauthor',
    category: '学术规则',
    icon: '🏷️',
    speaker: 'red',
    title: '大牛挂名绿色通道',
    prompt: '圈内一位手眼通天的大佬看中了你的半成品，提出挂他通讯作者即可三周直送顶刊。',
    minYear: 3,
    options: [
      {
        id: 'accept-name',
        label: '挂！先拿到那张顶刊入场券再说',
        resolve: () => ({
          resultLine: '三周火速见刊，考核分暴涨——只是同行提起这篇文章时都叫它“大佬组的工作”。',
          delta: { kpi: +10, funds: +7, warmth: -5, hiddenCost: +9 },
          shortcutAdd: 1,
          sfx: 'approve',
        }),
      },
      {
        id: 'refuse-politely',
        label: '婉拒挂名，坚持独立署名慢慢排正常外审',
        resolve: () => ({
          resultLine: '足足等了十一个月才录用，但封面上的作者栏干干净净写着你的名字。',
          delta: { scholar: +8, kpi: +4, warmth: +4, hiddenCost: -4 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'real-collab',
        label: '提出条件：挂名可以，但必须拿出真实数据与津贴开展实质合作',
        resolve: () => ({
          resultLine: '大佬欣赏你的坦荡，爽快拨了一笔联合资助，成就了一段体面的双赢合作。',
          delta: { kpi: +7, funds: +8, scholar: +4 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'medical-checkup',
    category: '人的折旧',
    icon: '🩺',
    speaker: 'yellow',
    title: '年度体检报告',
    prompt: '校医院体检报告出炉：甲状腺结节、颈椎反弓、转氨酶偏高，满满一页向上箭头。',
    minYear: 3,
    options: [
      {
        id: 'gym-sleep',
        label: '立刻办张游泳卡，强制自己每晚十一点半关电脑',
        resolve: () => ({
          resultLine: '半年后气色红润了许多，虽然少写了两篇水文，但人终于活泛了。',
          delta: { health: +14, kpi: -2, funds: -3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'fold-away',
        label: '把报告折起来塞进抽屉最底层：“等过完这轮考核再治”',
        resolve: () => ({
          resultLine: '考核进度没耽误，只是半夜耳鸣的次数比去年翻了一倍。',
          delta: { kpi: +5, health: -9, hiddenCost: +4 },
          sfx: 'overheat',
        }),
      },
      {
        id: 'group-walk',
        label: '干脆定条规矩：每周三下午拉着身边人强制去操场打球散步！',
        resolve: () => ({
          resultLine: '大家起初不敢信，后来成了整栋楼最让人羡慕的神仙氛围。',
          delta: { health: +10, warmth: +9 },
          stressAll: -2,
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'team-building-aa',
    category: '团队日常',
    icon: '🍲',
    speaker: 'duo',
    title: '期末聚餐谁买单',
    prompt: '忙完一整年，大家眼巴巴盼着吃顿热腾腾的火锅，可是你的经费卡里严禁报销餐饮。',
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'self-pay-hotpot',
        label: '自掏腰包请全组吃顿顶配鲜切牛肉火锅！',
        resolve: () => ({
          resultLine: '钱包瘦了一圈，但那晚的笑声够大家扛过接下来半年的审稿折磨。',
          delta: { funds: -6, warmth: +10, health: +5 },
          stressAll: -2,
          sfx: 'sparkle',
        }),
      },
      {
        id: 'cancel-eat',
        label: '取消聚餐：“有这三小时不如多改两页论文”',
        resolve: () => ({
          resultLine: '没人反驳，只是微信群里从此再也没人发过表情包。',
          delta: { kpi: +4, warmth: -7 },
          stressAll: +1,
          sfx: 'reject',
        }),
      },
      {
        id: 'campus-picnic',
        label: '买几箱西瓜和奶茶，带大家去操场草坪开吐槽大会',
        resolve: () => ({
          resultLine: '花小钱办大事！吹着晚风吐槽完绩效表，全员满血复活。',
          delta: { funds: -2, warmth: +7, health: +6 },
          stressAll: -1,
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'wrong-attachment',
    category: '社死现场',
    icon: '📧',
    speaker: 'egg',
    title: '群发邮件忘加附件',
    prompt: '你给全院群发重要汇报邮件，发出三秒后惊觉忘了加附件，而且正文还有个错别字。',
    options: [
      {
        id: 'humorous-fix',
        label: '立刻补发并自嘲一句“正文太激动抢跑了，附件刚追上”',
        resolve: () => ({
          resultLine: '几位严肃的老教授竟然回复哈哈大笑，社死瞬间变成好人缘！',
          delta: { warmth: +6, health: +3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'silent-resend',
        label: '一声不吭重新发一遍，祈祷大家以为网卡了',
        resolve: () => ({
          resultLine: '相安无事，只是你自己在工位上脚趾抠出了三室一厅。',
          delta: { health: -3 },
          sfx: 'approve',
        }),
      },
      {
        id: 'blame-system',
        label: '淡定甩锅给“学校新升级的智能邮件系统吞附件”',
        resolve: () => ({
          resultLine: '居然所有人都深信不疑并纷纷附和吐槽信息办！',
          delta: { warmth: +3, hiddenCost: +3 },
          sfx: 'catapult',
        }),
      },
    ],
  },
  {
    id: 'new-student-apply',
    category: '人才抉择',
    icon: '🎓',
    speaker: 'green',
    title: '两位截然不同的申请者',
    prompt: '今年只剩最后一个名额：A 同学履历满分但眼神麻木；B 同学绩点垫底却带着一本画满批注的怪笔记。',
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'pick-a',
        label: '选绩点满分的 A：上手就能干活出文章，零风险！',
        resolve: () => ({
          resultLine: 'A 同学果然像精密机床一样准时交稿，只是从不主动多问一句为什么。',
          delta: { kpi: +6, scholar: +2 },
          addCompanion: true,
          sfx: 'approve',
        }),
      },
      {
        id: 'pick-b',
        label: '赌一把收下怪才 B：我就看中他眼里那团火！',
        resolve: () => ({
          resultLine: '前两年你差点被他的慢节奏气晕，但他的奇思妙想总让你拍案叫绝！',
          delta: { scholar: +7, warmth: +5, kpi: -2 },
          addCompanion: true,
          setFlags: { recruitedWildcard: true },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'take-both',
        label: '找院里软磨硬泡多要一个名额，两个我都要！',
        resolve: () => ({
          resultLine: '你磨破嘴皮抢来机动名额，A 的高效配 B 的脑洞竟然擦出奇妙火花！',
          delta: { funds: -5, health: -4, scholar: +5, warmth: +7 },
          addCompanion: true,
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'campus-forum-drama',
    category: '舆论风波',
    icon: '💬',
    speaker: 'yellow',
    title: '校园树洞匿名吐槽',
    prompt: '校内匿名墙有人吐槽你们院“把学生和青年老师当耗材”，评论区盖了三百层楼。',
    options: [
      {
        id: 'open-dialogue',
        label: '实名下场回复，约大家周五去操场面对面听真话',
        resolve: () => ({
          resultLine: '那场露天吐槽会吵得面红耳赤，但之后院里的戾气神奇地散了一大半。',
          delta: { warmth: +10, health: -3, hiddenCost: -7 },
          stressAll: -1,
          sfx: 'sparkle',
        }),
      },
      {
        id: 'delete-post',
        label: '联系网信办以“影响招生形象”为由连夜删帖',
        resolve: () => ({
          resultLine: '页面瞬间清净了，只是暗地里的避雷文档又多了五页截图。',
          delta: { kpi: +3, warmth: -9, hiddenCost: +9 },
          stressAll: +1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'ignore-it',
        label: '关掉手机专心干自己的活，网上的风三天就吹过去了',
        resolve: () => ({
          resultLine: '你保住了心态没内耗，只是有些问题照旧静静躺在那里。',
          delta: { health: +4 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'fieldwork-ghosted',
    category: '科研插曲',
    icon: '🚌',
    speaker: 'duo',
    title: '田野调研被放鸽子',
    prompt: '坐了六小时绿皮车赶到偏远县城做实地访谈，对接人临时通知“领导开会，今天不接待”。',
    options: [
      {
        id: 'walk-streets',
        label: '不走官方接待了！直接去菜市场和校门口找普通家长学生唠嗑',
        resolve: () => ({
          resultLine: '意外听到了会议室里绝不会出现的滚烫真话，拿回一手震撼素材！',
          delta: { scholar: +8, warmth: +5, health: -3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'online-survey',
        label: '连夜买份线上问卷样本凑够 500 份交差算了',
        resolve: () => ({
          resultLine: '两小时凑齐漂亮回归表格，虽然你自己都不太信里面那些 5 分好评。',
          delta: { kpi: +6, scholar: -4, funds: -4, hiddenCost: +8 },
          shortcutAdd: 1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'wait-two-days',
        label: '在县城小旅馆多住两天死磕到底，不见着人不走',
        resolve: () => ({
          resultLine: '对方被你的韧劲打动，第三天不仅接受了访谈还打开了全部档案柜。',
          delta: { scholar: +7, kpi: +3, funds: -4, health: -3 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'page-charge-surge',
    category: '学术生态',
    icon: '💳',
    speaker: 'dog',
    title: '开放获取版面费暴涨',
    prompt: '一篇刚录用的论文发来账单：OA 版面费折合人民币两万八，不交就撤回录用！',
    minYear: 3,
    options: [
      {
        id: 'pay-oa',
        label: '忍痛刷钱交版面费：为了赶今年考核，花钱买速度！',
        resolve: () => ({
          resultLine: '论文一周内火速上线，你的经费余额发出凄惨的哀鸣。',
          delta: { kpi: +7, funds: -11 },
          sfx: 'approve',
        }),
      },
      {
        id: 'withdraw-free',
        label: '坚决不当冤大头！撤稿改投不收版面费的传统老牌名刊',
        resolve: () => ({
          resultLine: '多等了十个月才见刊，但省下两万八全够实验室用半年了！',
          delta: { scholar: +5, funds: +3, kpi: +3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'apply-waiver',
        label: '写一封情真意切的减免申请信跟国外编辑部死磕砍价',
        resolve: () => ({
          resultLine: '居然真要到了 70% 折扣！同行纷纷来找你要模板。',
          delta: { kpi: +6, funds: -3, warmth: +4 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'form-flood',
    category: '行政日常',
    icon: '📋',
    speaker: 'yellow',
    title: '重复填表大狂欢',
    prompt: '教务处、科研处、人事处同一天发来三份几乎一模一样但格式互不兼容的 Excel 统计表。',
    options: [
      {
        id: 'fill-all-night',
        label: '认命逐格复制粘贴，熬到半夜十一点全部交齐',
        resolve: () => ({
          resultLine: '你成了行政办口中的“配合度标兵”，只是今天一行代码/论文也没写。',
          delta: { kpi: +2, health: -5 },
          sfx: 'reject',
        }),
      },
      {
        id: 'write-script',
        label: '花两小时写个一键转换小脚本，还顺手分享给全院师生！',
        resolve: () => ({
          resultLine: '全院沸腾！你帮大家省下了几百个小时的无意义劳动，口碑爆棚！',
          delta: { warmth: +10, scholar: +4, hiddenCost: -5 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'copy-last-year',
        label: '把去年的表改个年份直接交上去，赌他们根本不看',
        resolve: () => ({
          resultLine: '居然秒过审核！你对高校行政效率有了全新维度的认知。',
          delta: { health: +5, hiddenCost: +4 },
          sfx: 'catapult',
        }),
      },
    ],
  },
  {
    id: 'ppt-font-crash',
    category: '会议惊魂',
    icon: '🖥️',
    speaker: 'egg',
    title: '答辩现场 PPT 全乱码',
    prompt: '重要答辩轮到你上台，会场老电脑打开你的 PPT 后字体全部错位成天书！',
    options: [
      {
        id: 'blackboard-chalk',
        label: '干脆关掉投影仪，拿起粉笔在黑板上脱稿讲清核心逻辑！',
        resolve: ({ stats }) => {
          if (stats.scholar >= 26 || Math.random() < 0.6) {
            return {
              resultLine: '全场震撼！评委盛赞“这才是真学者，离了花哨动画照样发光”！',
              delta: { scholar: +7, kpi: +7, warmth: +7 },
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '讲得磕磕绊绊但诚意十足，勉强把核心意思说清了。',
            delta: { scholar: +3, kpi: +2 },
            sfx: 'approve',
          };
        },
      },
      {
        id: 'read-script',
        label: '硬着头皮对着乱码页面照稿念完规定十五分钟',
        resolve: () => ({
          resultLine: '台下评委集体陷入沉思，勉强给了个及格分。',
          delta: { kpi: +2, health: -4 },
          sfx: 'reject',
        }),
      },
      {
        id: 'pdf-backup',
        label: '淡定从 U 盘掏出提前转好的 PDF 备份，丝滑救场',
        resolve: () => ({
          resultLine: '稳健老手的从容赢得全场好评，评分直接拉高一档！',
          delta: { kpi: +6, warmth: +4 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'open-course-viral',
    category: '意外惊喜',
    icon: '🎬',
    speaker: 'dog',
    title: '板书录像意外爆火',
    prompt: '有学生把你一堂没用 PPT、全程沉浸推导的普通课录屏发到网上，一夜播放破百万！',
    minYear: 3,
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'keep-teaching',
        label: '婉拒商单与直播带货，继续安心上好每一堂课',
        resolve: () => ({
          resultLine: '无数外校学生慕名来旁听，你成了年轻人心里真正的“宝藏老师”！',
          delta: { warmth: +12, scholar: +5, health: +4 },
          milestoneText: '一堂沉浸推导的普通板书课在网上破百万播放，婉拒商业变现',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'monetize-course',
        label: '顺势把课程剪辑成付费精品专栏，贴补科研经费',
        resolve: () => ({
          resultLine: '真金白银滚滚而来！只是部分老派同事私下议论你“太商业化”。',
          delta: { funds: +14, warmth: -2, kpi: +4 },
          sfx: 'approve',
        }),
      },
      {
        id: 'open-source-all',
        label: '干脆把多年讲义与课件全部免费开源给偏远地区师生！',
        resolve: () => ({
          resultLine: '数千名乡村与地方高校学子发来感谢信，口碑直冲天际！',
          delta: { warmth: +14, scholar: +5, hiddenCost: -7 },
          milestoneText: '将多年讲义全部免费开源，惠及数千偏远地区学子',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'client-midnight-change',
    category: '横向江湖',
    icon: '📞',
    speaker: 'yellow',
    title: '甲方半夜两点改需求',
    prompt: '企业横向合作方半夜发来 60 秒语音：“明天老板汇报，能不能把结论方向顺手反着改一下？”',
    minYear: 4,
    options: [
      {
        id: 'keep-data-truth',
        label: '礼貌回绝：“数据不支持相反结论，但我可以帮您补充风险对策”',
        resolve: () => ({
          resultLine: '甲方大老板听完反而极度赏识你的专业诚信，续签了三年大单！',
          delta: { scholar: +6, funds: +8, warmth: +5, hiddenCost: -4 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'bend-conclusion',
        label: '拿人钱财替人消灾，挑几组漂亮子样本凑出对方要的结论',
        resolve: () => ({
          resultLine: '尾款次日秒到账！只是你把那份报告默默藏进了加密文件夹。',
          delta: { funds: +12, kpi: +3, scholar: -4, hiddenCost: +10 },
          shortcutAdd: 1,
          sfx: 'catapult',
        }),
      },
      {
        id: 'mute-phone',
        label: '装作已睡着，明早九点再从容回复专业说明',
        resolve: () => ({
          resultLine: '居然相安无事！原来 90% 的“十万火急”睡一觉就自己消失了。',
          delta: { health: +6, funds: +3 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'faculty-housing-lottery',
    category: '现实生活',
    icon: '🏠',
    speaker: 'duo',
    title: '青年公寓抽签与学区房',
    prompt: '学校新批一批过渡公寓摇号，按“近三年科研绩效分”排队，你恰好卡在最后一名边缘。',
    minYear: 4,
    maxYear: 15,
    options: [
      {
        id: 'rent-far',
        label: '不凑那波内卷了，去地铁终点站租套大太阳房换好睡眠',
        resolve: () => ({
          resultLine: '通勤多花半小时，但每天回家都能晒着夕阳做顿热饭，身心舒畅！',
          delta: { funds: -5, health: +9 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'sprint-points',
        label: '连夜凑一篇短评把绩效拉过抽签线，死也要住进校内！',
        resolve: () => ({
          resultLine: '压线摇中！每天步行五分钟到实验室，就是腰酸背痛了半个月。',
          delta: { kpi: +5, funds: +6, health: -7 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'old-prof-notes',
    category: '薪火传承',
    icon: '📦',
    speaker: 'duo',
    title: '老教授临退送来一箱手写笔记',
    prompt: '即将退休的老前辈清出书房，把积了三十年灰、从没发成论文的一箱原始田野卡片交给了你。',
    minYear: 5,
    maxYear: 22,
    options: [
      {
        id: 'digitize-study',
        label: '花半年带大家逐页数字化整理，在老笔记里挖出惊天线索！',
        resolve: () => ({
          resultLine: '你把三十年前的冷数据接上今天的新问题，写出一篇跨越两代人的神作！',
          delta: { scholar: +11, warmth: +8, kpi: +5, health: -3 },
          milestoneText: '整理老教授留下的三十年手写卡片，续写跨越两代人的研究',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'respect-store',
        label: '恭敬道谢收进书柜底层，等以后有空再翻（然后落了十年灰）',
        resolve: () => ({
          resultLine: '老前辈笑着拍拍你肩膀走了，你回过头继续追赶今年的考核表。',
          delta: { warmth: +3, kpi: +3 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'classroom-headup-check',
    category: '教学评估',
    icon: '👀',
    speaker: 'red',
    title: '教务处突击查课抬头率',
    prompt: '督导组突然推门而入，拿着平板电脑数教室里有多少学生抬着头看黑板，抬头率低于 80% 要扣绩效！',
    minYear: 4,
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'throw-debate',
        label: '顺势抛出一道全场炸锅的真实争议题，让学生吵成一团！',
        resolve: () => ({
          resultLine: '抬头率瞬间飙到 100%！连后排督导老专家都忍不住举手插了两句话！',
          delta: { warmth: +9, kpi: +6, scholar: +4 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'confiscate-phones',
        label: '立刻祭出手机收纳袋与随机点名扣平时分大法',
        resolve: () => ({
          resultLine: '督导满意打勾，台下学生抬着空洞的眼神整齐地神游天外。',
          delta: { kpi: +5, warmth: -6, hiddenCost: +5 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'ai-ppt-fail',
    category: '技术翻车',
    icon: '🤖',
    speaker: 'egg',
    title: 'AI 生成课件现场离谱翻车',
    prompt: '为省备课时间用 AI 一键生成的演示文稿里，竟然一本正经地引用了“爱因斯坦 1998 年的微信发言”！',
    minYear: 7,
    options: [
      {
        id: 'turn-into-lesson',
        label: '当场自嘲，顺手把它变成一堂《如何识破 AI 学术幻觉》的经典课！',
        resolve: () => ({
          resultLine: '满堂大笑！学生们记了一辈子这堂比教科书鲜活十倍的批判课。',
          delta: { warmth: +9, scholar: +6, kpi: +3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'skip-fast',
        label: '面不改色火速翻过这一页，假装什么都没发生',
        resolve: () => ({
          resultLine: '后排已经有人拍下来发了校园吐槽墙，你默默决定以后再也不偷懒。',
          delta: { warmth: -4, health: -3, hiddenCost: +4 },
          sfx: 'reject',
        }),
      },
    ],
  },
  {
    id: 'double-first-paint-wall',
    category: '高校奇观',
    icon: '🎨',
    speaker: 'yellow',
    title: '评估前夜全院连夜刷墙',
    prompt: '专家组明天进校考察，院里通知暂停实验半天，全体师生给走廊贴满“高绩效文化标语墙”。',
    minYear: 6,
    options: [
      {
        id: 'help-quick',
        label: '撸起袖子两小时贴完，顺便在角落偷偷贴了张自己的漫画梗图',
        resolve: () => ({
          resultLine: '评估专家路过角落时竟然笑出声，夸你们院“居然还有活人气”！',
          delta: { warmth: +6, kpi: +4, health: +2 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'hide-lab',
        label: '反锁实验室门继续跑自己的核心数据，装作没看见群通知',
        resolve: () => ({
          resultLine: '行政办记了你一笔“不合群”，但你保住了最关键的一组结果。',
          delta: { scholar: +6, kpi: -2, warmth: -2 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'airport-pickup',
    category: '人情世故',
    icon: '✈️',
    speaker: 'dog',
    title: '学术泰斗来访谁去接机',
    prompt: '国际大牛深夜十一点半降落机场，院办询问有哪位老师愿意开车往返两小时去接机。',
    minYear: 5,
    maxYear: 24,
    options: [
      {
        id: 'go-pickup',
        label: '我来开！路上正好和泰斗独处一小时聊透一个大问题',
        resolve: () => ({
          resultLine: '高速路上一小时深谈胜读三年书，泰斗临走前直接邀你去海外访学！',
          delta: { scholar: +7, warmth: +6, funds: +6, health: -4 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'decline-sleep',
        label: '礼貌推辞，把精力留给明天上午自己的实验与家人',
        resolve: () => ({
          resultLine: '睡了个好觉，只是次日合影时你站在了最后一排边角。',
          delta: { health: +6 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'mystery-dinner-vote',
    category: '职场暗流',
    icon: '🍷',
    speaker: 'red',
    title: '评审投票前夜的神秘饭局',
    prompt: '职称/项目评审前夜，有人发来私密饭局定位：“几位评委都在，过来敬杯酒稳稳过关！”',
    minYear: 7,
    maxYear: 25,
    options: [
      {
        id: 'attend-toast',
        label: '换上正装赴宴敬酒，顺便探听明天答辩风向',
        resolve: () => ({
          resultLine: '次日投票顺滑如丝！只是回到家盯着镜子，觉得自己多了几分油腻。',
          delta: { kpi: +9, funds: +6, health: -4, hiddenCost: +8 },
          sfx: 'approve',
        }),
      },
      {
        id: 'skip-dinner',
        label: '婉拒饭局，留在书房把明天的答辩硬核材料磨到无懈可击',
        resolve: ({ stats }) => {
          if (stats.scholar >= 40 || Math.random() < 0.58) {
            return {
              resultLine: '全凭硬实力征服全场！连饭局上的评委都不得不给你投赞成票！',
              delta: { scholar: +6, kpi: +7, warmth: +6, hiddenCost: -5 },
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '现场答辩极佳却惜败一票——你懂了，但依然没后悔没去敬那杯酒。',
            delta: { scholar: +5, health: -3 },
            sfx: 'reject',
          };
        },
      },
    ],
  },
  {
    id: 'meet-r2-in-person',
    category: '中年奇遇',
    icon: '🍽️',
    speaker: 'dog',
    title: '晚宴邻座竟是当年审稿人二号真人',
    prompt: '国际峰会晚宴上喝到微醺，邻座那位笑眯眯的同行聊嗨了，无意间说出当年批你六页纸的经典原话！',
    minYear: 10,
    maxYear: 28,
    options: [
      {
        id: 'laugh-clink',
        label: '举杯大笑：“原来就是你！那六页意见把我骂醒了，敬你一杯！”',
        resolve: () => ({
          resultLine: '对方先是一愣随即大笑！不打不相识，两人当晚敲定了一项顶级跨国合作！',
          delta: { scholar: +8, warmth: +9, kpi: +6 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'polite-jab',
        label: '微笑着把当年他漏掉的三个公式漏洞优雅地当面讲了一遍',
        resolve: () => ({
          resultLine: '对方听得汗流浃背连连致歉，你长出了一口憋了十年的恶气！',
          delta: { health: +8, scholar: +5 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'visa-delay',
    category: '跨洋插曲',
    icon: '🛂',
    speaker: 'egg',
    title: '国际顶会签证漫长审查',
    prompt: '好不容易中了顶级国际会议口头报告，出发前一周签证还在“行政审查”里纹丝不动。',
    minYear: 6,
    maxYear: 25,
    options: [
      {
        id: 'online-video',
        label: '熬夜录一段极其惊艳的高清讲解视频，跨时区连线答疑！',
        resolve: () => ({
          resultLine: '凌晨三点的连线问答惊艳全场，视频在海外同行圈传疯了！',
          delta: { kpi: +6, scholar: +5, health: -5 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'send-student-go',
        label: '把机票和登台机会让给签证顺利的年轻学生去见世面！',
        resolve: () => ({
          resultLine: '年轻人登台大放异彩拿回最佳学生报告奖，回来激动得热泪盈眶！',
          delta: { warmth: +12, scholar: +4, kpi: +4 },
          stressAll: -1,
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'alumni-startup-donate',
    category: '桃李回馈',
    icon: '🎁',
    speaker: 'green',
    title: '当年毕业的学生创业成功回校捐款',
    prompt: '五年前在你这儿拿了普通绩点却被你鼓励去闯荡的学生，如今公司上市，专程提着捐赠协议来看你！',
    minYear: 12,
    maxYear: 32,
    condition: ({ stats }) => stats.warmth >= 42,
    options: [
      {
        id: 'fund-slow-kids',
        label: '建议他设立“容错与慢探索奖学金”，专奖敢做冷门难题的学生！',
        resolve: () => ({
          resultLine: '他拍案叫绝！从此学院里多了一笔不看绩点排名、专保好奇心的暖心基金。',
          delta: { funds: +14, warmth: +12, scholar: +6, hiddenCost: -8 },
          milestoneText: '昔日毕业生创业成功后回校设立“容错与慢探索奖学金”',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'upgrade-lab',
        label: '欣然收下实验室设备升级款，把老掉牙的机器全换新！',
        resolve: () => ({
          resultLine: '实验室鸟枪换炮，效率与士气双双起飞！',
          delta: { funds: +18, kpi: +6, warmth: +5 },
          sfx: 'sparkle',
        }),
      },
    ],
  },

  // =========================================================================
  // 三、核心效率悖论大事件 & 跨越 10~15 年的命运回旋镖！
  // =========================================================================
  {
    id: 'slow-student-prune',
    category: '分母魔术',
    icon: '📊',
    speaker: 'green',
    title: '末位分母优化名单',
    prompt: '绩效办要求把组里进度最慢的年轻人移出统计名录，只要签字，全组人均效率立涨 36%！',
    priority: 84,
    minYear: 4,
    maxYear: 14,
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'guard-slow',
        label: '把名单退回去，替他扛下今年的分母压力',
        resolve: () => ({
          resultLine: '院里对你皱眉，但那个慢孩子红着眼眶说“谢谢您没把我当废品”。',
          delta: { kpi: -4, warmth: +10, scholar: +5, hiddenCost: -6 },
          setFlags: { protectedSlow: true },
          achievementId: 'slow-guardian',
          milestoneText: '早年顶住分母优化压力护住了最慢的年轻人',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'sign-prune',
        label: '签字同意分流，先把全组人均效率曲线拉漂亮',
        resolve: () => ({
          resultLine: '你的名字登上效率红榜！他默默收拾好笔记本离开了办公室。',
          delta: { kpi: +10, warmth: -10, hiddenCost: +14 },
          removeSlowest: true,
          shortcutAdd: 1,
          setFlags: { prunedSlow: true },
          milestoneText: '为拉升人均产出签字分流了进度最慢的同伴',
          sfx: 'catapult',
        }),
      },
      {
        id: 'secret-carry',
        label: '账面上顺从分流，私下自掏补贴利用周末继续带他',
        resolve: () => ({
          resultLine: '白天你是听话的模范，晚上你在校外帮他改论文。累惨了，心没死。',
          delta: { funds: -9, health: -7, warmth: +9, scholar: +5 },
          setFlags: { protectedSlow: true },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'sausage-slice-dilemma',
    category: '效率异化',
    icon: '✂️',
    speaker: 'dog',
    title: '整玉切香肠',
    prompt: '你磨了多年的核心构想刚成形，老同行劝你硬拆成 5 篇最小可发表单元以换五倍工分！',
    priority: 82,
    minYear: 6,
    maxYear: 16,
    condition: ({ stats }) => stats.scholar >= 32,
    options: [
      {
        id: 'keep-classic',
        label: '绝不切碎！咬牙写成一部经得起二十年检验的完整大作',
        resolve: () => ({
          resultLine: '当年考核表几乎没涨，但你合上初稿那一夜浑身发烫。',
          delta: { scholar: +14, health: +4, hiddenCost: -5 },
          setFlags: { keptClassic: true },
          milestoneText: '拒绝切香肠论文，守住了完整代表作',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'cut-5-pieces',
        label: '顺应按件计酬规则，拆成五篇收割五倍绩效！',
        resolve: () => ({
          resultLine: '五篇标准件一年内陆续见刊，奖金丰厚，只是你自己再也不想重读。',
          delta: { kpi: +15, funds: +9, scholar: -8, hiddenCost: +10 },
          shortcutAdd: 1,
          setFlags: { slicedClassic: true },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'mega-300-class',
    category: '生均效率',
    icon: '🏛️',
    speaker: 'red',
    title: '300 人直播大课提案',
    prompt: '教务处要把你的 15 人精读小班合并成 300 人大屏直播课，生均教学成本立降 75%！',
    priority: 78,
    minYear: 5,
    maxYear: 16,
    condition: hasLeadOrTeachRole,
    options: [
      {
        id: 'merge-big-class',
        label: '同意合大课，腾出精力专攻科研产出',
        resolve: () => ({
          resultLine: '三百块手机屏安安静静亮了一学期，你的生均成本全院第一！',
          delta: { kpi: +9, funds: +8, warmth: -9, hiddenCost: +9 },
          sfx: 'approve',
        }),
      },
      {
        id: 'keep-15-class',
        label: '顶住财务压力，死保 15 人面对面争论小班！',
        resolve: () => ({
          resultLine: '财务给你标了“高成本项”，但那间教室成了全校唯一有真争论的地方。',
          delta: { kpi: -3, funds: -4, warmth: +12, scholar: +7, hiddenCost: -5 },
          setFlags: { keptSmallSeminar: true },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'ai-review-wave',
    category: '第二浪 · AI 海啸',
    icon: '🤖',
    speaker: 'dog',
    title: 'AI 写给 AI 看',
    prompt: '学术界迎来 AI 写稿 + AI 审稿极速闭环，7 天即可见刊，坚持人工细磨速度只有同行的四分之一。',
    priority: 86,
    minYear: 8,
    maxYear: 16,
    options: [
      {
        id: 'join-ai-wave',
        label: '拥抱极速闭环：让 AI 帮我冲破发表速度天花板！',
        resolve: () => ({
          resultLine: '你的论文三周内获 AI 审稿人盛赞“架构严谨”，只是好像没活人读过正文。',
          delta: { kpi: +14, funds: +7, scholar: -7, hiddenCost: +14 },
          shortcutAdd: 2,
          setFlags: { joinedAILoop: true },
          sfx: 'catapult',
        }),
      },
      {
        id: 'human-slow-guild',
        label: '联合老派同行发起纯人工慢审沙龙，宁慢不水！',
        resolve: () => ({
          resultLine: '流量输给流水线，但真正做学问的人开始悄悄往你们的沙龙聚拢。',
          delta: { scholar: +12, warmth: +12, kpi: -2, hiddenCost: -8 },
          setFlags: { builtHumanGuild: true },
          milestoneText: '在 AI 泡沫海啸中发起纯人工慢审共同体',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'ai-forensic-11yr',
    category: '十一年后回旋镖',
    icon: '🚨',
    speaker: 'red',
    title: '十一年前的旧文遭 AI 溯源打假',
    prompt: '新一代学术溯源系统翻出了你多年前走捷径/用 AI 流水线攒出的旧文，举报信已抄送委员会！',
    priority: 96,
    minYear: 11,
    maxYear: 26,
    condition: ({ shortcutCount, upgrades }) =>
      shortcutCount >= 2 || upgrades.includes('ai-paper-pipe'),
    options: [
      {
        id: 'confess-retract',
        label: '不再遮掩，主动申请撤稿并公开反思',
        resolve: () => ({
          resultLine: '绩效大跌、白了许多头发，但压在胸口十几年的旧债终于卸了下来。',
          delta: { kpi: -18, health: -7, warmth: +6, hiddenCost: -26 },
          milestoneText: '十余年后主动撤回早年捷径旧文，承受代价换回清白',
          sfx: 'reject',
        }),
      },
      {
        id: 'cover-up-bet',
        label: '动用全部人脉与经费硬压下去：“当年技术标准不同！”',
        resolve: ({ stats }) => {
          const bust = stats.hiddenCost * 0.88 - stats.warmth * 0.35;
          if (Math.random() * 100 < Math.max(25, bust)) {
            return {
              resultLine: '铁证如山，国际期刊批量撤稿，委员会撤销了你的全部学术头衔！',
              delta: { kpi: -50 },
              triggerEnding: 'delayed-retraction',
              sfx: 'overheat',
            };
          }
          return {
            resultLine: '你烧掉一大笔钱把风波压进档案室最底层，从此半夜听见邮件声就心悸。',
            delta: { funds: -18, warmth: -12, health: -8, hiddenCost: +14 },
            sfx: 'catapult',
          };
        },
      },
    ],
  },
  {
    id: 'slow-student-triumph',
    category: '十二年后回响',
    icon: '🌟',
    speaker: 'green',
    title: '当年那个慢学生拿大奖回来了！',
    prompt: '十二年前你死死护住没被分母优化的年轻人，凭十年磨一剑的成果斩获国际大奖，获奖感言第一个提了你！',
    priority: 94,
    minYear: 13,
    maxYear: 28,
    condition: ({ flags }) => Boolean(flags.protectedSlow),
    options: [
      {
        id: 'launch-slow-lab',
        label: '和他联手设立“慢问题联合实验室”，把留白传统传下去！',
        resolve: () => ({
          resultLine: '当年笑你“不会算账”的人在台下拼命鼓掌——时间才是最诚实的尺子！',
          delta: { kpi: +12, scholar: +14, funds: +14, warmth: +14, hiddenCost: -10 },
          rankBoost: 1,
          setFlags: { studentBloom: true },
          milestoneText: '十二年前护住的慢学生斩获大奖归来，共创慢问题实验室',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'tea-reunion',
        label: '谢绝剪彩合影，只约他回当年茶水间喝一壶热茶',
        resolve: () => ({
          resultLine: '他在新书扉页写上“致教会我慢慢思考的人”，你觉得半生委屈全值了。',
          delta: { scholar: +9, health: +12, warmth: +15, hiddenCost: -8 },
          setFlags: { studentBloom: true },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'pruned-returns-auditor',
    category: '十二年后重逢',
    icon: '⚖️',
    speaker: 'green',
    title: '外部评估带队专家竟是老熟人',
    prompt: '进驻学科评审的专家组长，正是十二年前被你签字移出分母的那个慢年轻人。',
    priority: 92,
    minYear: 13,
    maxYear: 28,
    condition: ({ flags }) => Boolean(flags.prunedSlow),
    options: [
      {
        id: 'apologize-true',
        label: '会后独自拦下他，为当年的功利算计郑重道歉',
        resolve: () => ({
          resultLine: '他说：“我早就不恨你了，只希望你别再用那把尺子量下一代。”',
          delta: { health: +8, warmth: +8, hiddenCost: -14 },
          sfx: 'reject',
        }),
      },
      {
        id: 'act-stranger',
        label: '全程公事公办、拿漂亮报表硬撑到底',
        resolve: () => ({
          resultLine: '他在评语栏冷静写下“高度内卷、原创存疑”，转身离开没有回头。',
          delta: { kpi: -6, funds: -7, health: -7 },
          sfx: 'overheat',
        }),
      },
    ],
  },
  {
    id: 'classic-translated',
    category: '十五年后回响',
    icon: '📖',
    speaker: 'duo',
    title: '慢作品被译成四国语言！',
    prompt: '十五年前你拒绝切香肠守住的那部慢作品突然引发国际学界回潮，被收入新版教科书！',
    priority: 94,
    minYear: 17,
    maxYear: 32,
    condition: ({ flags, stats }) => Boolean(flags.keptClassic) || stats.scholar >= 68,
    options: [
      {
        id: 'donate-slow-fund',
        label: '把版税捐设“零绩效慢研究青年基金”',
        resolve: () => ({
          resultLine: '申请表第一条写着：“三年内不要求发表任何论文。”学界为之沸腾！',
          delta: { kpi: +12, scholar: +14, warmth: +14, hiddenCost: -12 },
          rankBoost: 1,
          setFlags: { classicImmortalized: true },
          achievementId: 'classic-trans',
          milestoneText: '早年慢作品译成多国语言，捐版税设立慢研究青年基金',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'industry-poach-midlife',
    category: '中年岔路口',
    icon: '🚀',
    speaker: 'egg',
    title: '业界 3 倍年薪挖角',
    prompt: '行业头部机构向你抛来橄榄枝：“别在考核表里熬干头发了，出来带队拿三倍年薪！”',
    priority: 78,
    minYear: 10,
    maxYear: 23,
    options: [
      {
        id: 'stay-campus',
        label: '谢过好意，还是想把象牙塔这场实验走到底',
        resolve: () => ({
          resultLine: '知道自己随时能体面转身却依然留下，让你看考核表多了份松弛。',
          delta: { health: +7, scholar: +4 },
          sfx: 'approve',
        }),
      },
      {
        id: 'jump-industry',
        label: '果断降维跳槽去产业界！（直接开启体制外结局）',
        resolve: ({ stats }) => ({
          resultLine: '你把多年练就的方法论带进真实产业，从此海阔天空！',
          delta: { funds: +35, health: +20 },
          triggerEnding: stats.scholar >= 44 || stats.kpi >= 52 ? 'industry-tycoon' : 'graceful-departure',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'open-bookstore',
        label: '哪儿也不卷了：去海边开旧书店 / 做独立著述者！',
        resolve: ({ stats }) => ({
          resultLine: '你彻底走出了量化时间表，海风翻动着一页页不急着交差的草稿。',
          delta: { health: +30 },
          triggerEnding: stats.scholar >= 54 ? 'independent-writer' : 'seaside-bookstore',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'mcn-999-course',
    category: '魔幻诱惑',
    icon: '🎙️',
    speaker: 'red',
    title: '999 元暴力提效爆款课',
    prompt: 'MCN 邀你拍网课《30天AI狂发十篇核心》：“全网硕博焦虑疯了，三个月赚够教授二十年工资！”',
    priority: 76,
    minYear: 9,
    maxYear: 22,
    condition: ({ stats, shortcutCount }) => stats.kpi >= 46 || shortcutCount >= 2,
    options: [
      {
        id: 'sell-shovels',
        label: '打不过就卖铲子！辞职当全网效率教父！',
        resolve: () => ({
          resultLine: '上线当晚卖爆一万份！你从流水线零件晋升为焦虑产业链之王。',
          delta: { funds: +40, hiddenCost: +30 },
          triggerEnding: 'efficiency-guru',
          sfx: 'catapult',
        }),
      },
      {
        id: 'write-expose-stay',
        label: '拒绝割韭菜，留校写十万字长文拆穿高校效率幻觉！',
        resolve: () => ({
          resultLine: '长文刷爆高校圈，无数青椒与研究生深夜留言：“谢谢你把真实代价摊在桌上。”',
          delta: { scholar: +7, warmth: +12, health: +5, hiddenCost: -10 },
          achievementId: 'truth-teller',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'go-whistleblower',
        label: '干脆转身做独立公共观察家，专职撰写教育评价改革调查纪实！',
        resolve: () => ({
          resultLine: '你的调查纪实引爆全国大讨论，成了撬动教育评价改革的重要公共声音！',
          delta: { scholar: +10, warmth: +16 },
          triggerEnding: 'policy-whistleblower',
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'blacklist-explosion',
    category: '口碑崩盘',
    icon: '🔥',
    speaker: 'yellow',
    title: '冲上高校避雷榜第一！',
    prompt: '多年累积的高压压榨与甩锅外包终于爆发，十余位前学生与助理在全网贴出聊天实锤！',
    priority: 95,
    minYear: 10,
    maxYear: 28,
    condition: ({ stats }) => stats.hiddenCost >= 54 && stats.warmth <= 32,
    options: [
      {
        id: 'apologize-compensate',
        label: '公开致歉、拆除打卡并自掏积蓄补发历年津贴',
        resolve: () => ({
          resultLine: '你用刮骨疗毒的赔付保住了最后执教资格，从此学着把人当人看。',
          delta: { funds: -16, kpi: -8, warmth: +10, hiddenCost: -22 },
          stressAll: -2,
          sfx: 'reject',
        }),
      },
      {
        id: 'lawyer-letter',
        label: '发律师函硬刚发帖者：绝不向“低效玻璃心”妥协！',
        resolve: () => ({
          resultLine: '律师函彻底引爆全校联名抗议，招生资格被无限期暂停！',
          delta: { warmth: -30 },
          triggerEnding: 'blacklisted-tyrant',
          sfx: 'overheat',
        }),
      },
    ],
  },
  {
    id: 'great-merger-tide',
    category: '第三浪 · 高校撤并',
    icon: '🌊',
    speaker: 'duo',
    title: '生源低谷与学科大撤并',
    prompt: '全国生源断崖来袭，学校要砍掉 25%“生均产出垫底”的教研室，红笔悬在了你们头上！',
    priority: 92,
    minYear: 16,
    maxYear: 22,
    options: [
      {
        id: 'defend-allies',
        label: '联合校友与学生递交《社会溢出价值报告》死保阵地！',
        resolve: ({ stats }) => {
          if (stats.scholar >= 50 || stats.warmth >= 52 || stats.funds >= 54) {
            return {
              resultLine: '三百封校友联名信飞进校长室，教研室在撤并狂潮中奇迹幸存！',
              delta: { kpi: +6, funds: +10, warmth: +12, hiddenCost: -8 },
              setFlags: { survivedMerger: true },
              achievementId: 'merger-survivor',
              milestoneText: '在第三浪高校撤并潮中靠深厚口碑死保住教研室',
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '红笔落下，教研室被正式撤销合并，旧资料室改成了网红咖啡墙。',
            delta: { health: -15 },
            triggerEnding: 'merged-vanished',
            sfx: 'overheat',
          };
        },
      },
      {
        id: 'rebrand-smart',
        label: '连夜把门牌改名“智慧数字+AI交叉中心”，门后照讲真课！',
        resolve: () => ({
          resultLine: '新招牌骗过了评估组、保住了阵地，门里依旧响起沉静的读书声。',
          delta: { kpi: +8, funds: +8, hiddenCost: +4 },
          setFlags: { survivedMerger: true },
          achievementId: 'merger-survivor',
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'draft-new-ruler',
    category: '掌尺时刻',
    icon: '📏',
    speaker: 'red',
    title: '轮到你起草《新十年考核公式》',
    prompt: '走过二十年，你终于坐上了定规则的席位。上面暗示你把全校排名再往上猛拉五位。',
    priority: 92,
    minYear: 19,
    maxYear: 28,
    options: [
      {
        id: 'rewrite-rules',
        label: '顶住压力重写尺子：废除唯数量考核，写入十年代表作与隐形劳动条款！',
        resolve: ({ stats }) => {
          if (stats.warmth >= 52 || stats.scholar >= 62) {
            return {
              resultLine: '🔥 评议会高票通过！你亲手终结了折磨几代人的唯速度狂飙！',
              delta: { kpi: +8, scholar: +10, warmth: +16, health: +10, hiddenCost: -22 },
              rankBoost: 1,
              setFlags: { rewroteRules: true },
              achievementId: 'rule-changer',
              milestoneText: '在掌尺时刻顶住阻力改写了全校唯速度评价制度',
              sfx: 'sparkle',
            };
          }
          return {
            resultLine: '步子太大被上级退回重写，但你仍硬塞进了保护青年学者的缓冲条款。',
            delta: { warmth: +8, health: -4, hiddenCost: -8 },
            sfx: 'reject',
          };
        },
      },
      {
        id: 'iron-dashboard',
        label: '打造更精密的“全校实时绩效监控大屏”，誓夺全国第一！',
        resolve: () => ({
          resultLine: '你的效能大屏成了全国样板工程，只是窗外校园再也没听见过大笑声。',
          delta: { kpi: +18, funds: +14, warmth: -18, hiddenCost: +20 },
          rankBoost: 1,
          setFlags: { builtIronMetrics: true },
          sfx: 'catapult',
        }),
      },
    ],
  },
  {
    id: 'full-auto-campus',
    category: '第四浪 · 终极诱惑',
    icon: '♾️',
    speaker: 'red',
    title: '全自动 AI 大学蓝图',
    prompt: '新提案建议用全自动科研代理接管 90% 授课与发文，只留极少数人按确认键——实现效率 ∞！',
    priority: 88,
    minYear: 24,
    maxYear: 33,
    options: [
      {
        id: 'go-infinity',
        label: '按下确认键！迎接“零人工、效率无穷大”的未来大楼！',
        resolve: ({ profile, stats }) => {
          if (profile.role.id === 'kpi-director' || stats.warmth <= 38 || stats.hiddenCost >= 50) {
            return {
              resultLine: '大楼熄灭所有台灯，只有机柜绿光闪烁。校门立起一座冰冷的 ∞ 纪念碑。',
              delta: { kpi: +35, warmth: -35 },
              triggerEnding: 'infinity-empty-hall',
              sfx: 'catapult',
            };
          }
          return {
            resultLine: '机柜轰鸣运转，账面数字美如幻觉，可整层楼再找不到一个能聊天的活人。',
            delta: { kpi: +14, funds: +12, scholar: -8, warmth: -15, hiddenCost: +18 },
            sfx: 'catapult',
          };
        },
      },
      {
        id: 'guard-human-hall',
        label: '公开反对：“大学最核心的产出，是活人与活人的相遇与发问！”',
        resolve: () => ({
          resultLine: '这句话传遍无数校园。几年后，年轻人纷纷涌回你的活人讨论课！',
          delta: { scholar: +12, warmth: +15, health: +8, hiddenCost: -12 },
          achievementId: 'human-hall',
          milestoneText: '在全自动 AI 浪潮中挺身而出，死守活人相遇的大学课堂',
          sfx: 'sparkle',
        }),
      },
    ],
  },

  // =========================================================================
  // 四、暮年与晚景专属温暖事件（让第 25~42 年后半段精彩不断！）
  // =========================================================================
  {
    id: 'student-brings-kid',
    category: '岁月回响',
    icon: '🌸',
    speaker: 'duo',
    title: '昔日学生带着孩子回校园看你',
    prompt: '春风吹过樱花道，二十年前你带过的毕业生牵着刚上小学的女儿来敲门：“老师，我带她看看当年您讲题的教室！”',
    minYear: 20,
    maxYear: 41,
    options: [
      {
        id: 'walk-campus',
        label: '放下手头报表，陪一大一小在操场草坪走了整整一个下午',
        resolve: () => ({
          resultLine: '小姑娘仰头问你“为什么树叶是绿的”，你忽然想起自己十八岁那年的眼睛。',
          delta: { health: +12, warmth: +10, scholar: +3 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'gift-book',
        label: '从书柜抽出一本珍藏的旧科普绘本写上寄语送给小姑娘',
        resolve: () => ({
          resultLine: '一颗新的好奇种子悄悄种下了——这种产出，任何绩效表都算不出来。',
          delta: { warmth: +12, health: +8 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'oral-history-archive',
    category: '时代见证',
    icon: '🎙️',
    speaker: 'yellow',
    title: '校史馆邀你口述三十年改革史',
    prompt: '年轻的校史研究员架起录音笔问你：“这三十年这么多轮提效改革，您觉得哪些真有用、哪些最荒唐？”',
    minYear: 24,
    maxYear: 41,
    options: [
      {
        id: 'tell-full-truth',
        label: '把台前的红榜与台下的隐性代价一五一十留进历史录音带',
        resolve: () => ({
          resultLine: '这份诚实的口述史后来成了全校新任管理者入职第一堂必修课！',
          delta: { scholar: +8, warmth: +10, hiddenCost: -10 },
          milestoneText: '在校史馆留下一份毫不粉饰的三十年效率改革口述史',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'gentle-summary',
        label: '温和总结：“工具没有错，错的是我们忘了为什么要赶路。”',
        resolve: () => ({
          resultLine: '这句话被刻进了新建图书馆的阅览室木牌上。',
          delta: { scholar: +6, warmth: +8, health: +6 },
          sfx: 'sparkle',
        }),
      },
    ],
  },
  {
    id: 'rehire-invitation',
    category: '晚年抉择',
    icon: '✉️',
    speaker: 'dog',
    title: '临近退休收到返聘与慢书院邀请',
    prompt: '还有几年就到荣休线，两份邀请摆在桌上：本校高薪返聘继续带队冲榜，或去小镇公益书院免费讲学。',
    minYear: 26,
    maxYear: 41,
    options: [
      {
        id: 'mentor-youth-free',
        label: '接下小镇书院的邀请，最后几年只和真心发问的年轻人聊天',
        resolve: () => ({
          resultLine: '你找回了刚进大学那年的纯粹快乐，连白发都显得格外精神！',
          delta: { health: +12, warmth: +12, scholar: +6, hiddenCost: -6 },
          sfx: 'sparkle',
        }),
      },
      {
        id: 'stay-sprint-more',
        label: '再战几年冲榜！我要把最后一个国家级大项目稳稳收官',
        resolve: () => ({
          resultLine: '老骥伏枥宝刀未老，你的绩效与经费双双再创新高！',
          delta: { kpi: +10, funds: +10, health: -6 },
          sfx: 'approve',
        }),
      },
    ],
  },
  {
    id: 'final-public-lecture',
    category: '暮年回望',
    icon: '🕯️',
    speaker: 'dog',
    title: '荣休前的最后一堂课',
    prompt: '礼堂里坐满刚满二十岁的年轻人，有人举手问：“到处都在打分和催加速，我们该怎么选？”',
    priority: 90,
    minYear: 28,
    maxYear: 41,
    options: [
      {
        id: 'write-redefine',
        label: '转身在黑板写下：“先问清你想要什么产出，再决定跑多快。”',
        resolve: () => ({
          resultLine: '掌声持续了整整两分钟，台下好几双眼睛像三十年前的你一样亮起来。',
          delta: { scholar: +8, warmth: +14, health: +8, hiddenCost: -8 },
          milestoneText: '荣休前最后一课，把“重新定义效率”的思考传给了下一代',
          sfx: 'sparkle',
        }),
      },
      {
        id: 'survival-manual',
        label: '笑着掏出手写《生存避坑手册》：“先活下来，但别把表格当全部。”',
        resolve: () => ({
          resultLine: '满场年轻人笑中带泪地拍下黑板——你留下了最真实的人间清醒。',
          delta: { kpi: +5, warmth: +12, health: +8 },
          sfx: 'approve',
        }),
      },
    ],
  },
];

export function pickRandomYearEvent(
  ctx: EventRuntimeCtx,
  usedIds: string[],
  lastEventId: string | null,
): RandomEventDef {
  const fresh = RANDOM_EVENTS.filter((ev) => {
    if (!ev.repeatable && usedIds.includes(ev.id)) return false;
    if (ev.minYear && ctx.year < ev.minYear) return false;
    if (ev.maxYear && ctx.year > ev.maxYear) return false;
    if (ev.condition && !ev.condition(ctx)) return false;
    return true;
  });

  if (fresh.length > 0) {
    const urgent = fresh.filter((e) => (e.priority ?? 50) >= 84);
    if (urgent.length > 0) {
      urgent.sort((a, b) => (b.priority ?? 50) - (a.priority ?? 50));
      return urgent[0];
    }
    return fresh[Math.floor(Math.random() * fresh.length)];
  }

  // 防连续重复兜底（过滤不满足身份条件的事件和上一年刚出过的事件）
  const fallback = RANDOM_EVENTS.filter(
    (ev) =>
      ev.id !== lastEventId &&
      (!ev.priority || ev.priority < 84) &&
      (!ev.condition || ev.condition(ctx)),
  );
  if (fallback.length > 0) {
    return fallback[Math.floor(Math.random() * fallback.length)];
  }
  return RANDOM_EVENTS[0];
}

// =========================================================================
// 32 大结局综合判定引擎 + 三尺重算审计 + 平行回响
// =========================================================================

export function resolveFinalEnding(ctx: EventRuntimeCtx): EndingId {
  const { profile, stats, flags, shortcutCount } = ctx;

  if (stats.hiddenCost >= 86) return 'shadow-avalanche';
  if (flags.rewroteRules && stats.warmth >= 55) return 'rule-rewriter';
  if (flags.classicImmortalized && stats.scholar >= 68 && stats.hiddenCost <= 45) {
    return 'late-blooming-classic';
  }
  if (hasTrait(profile, 'interdisciplinary') && stats.scholar >= 62 && stats.warmth >= 54 && stats.hiddenCost <= 44) {
    return 'cross-field-pioneer';
  }
  if (profile.role.id === 'niche-professor' && stats.scholar >= 60 && flags.survivedMerger) {
    return 'last-lamp-keeper';
  }
  if (stats.scholar >= 68 && stats.kpi >= 68 && stats.warmth >= 60 && stats.hiddenCost <= 38) {
    return 'academic-lighthouse';
  }
  if ((flags.studentBloom || flags.keptSmallSeminar || hasTrait(profile, 'gentle-mentor')) && stats.warmth >= 68 && stats.hiddenCost <= 44) {
    return 'beloved-educator';
  }
  if (stats.scholar >= 55 && stats.warmth >= 55 && stats.health >= 50 && stats.hiddenCost <= 38) {
    return 'living-water-emeritus';
  }
  if (hasTrait(profile, 'lone-wolf') && stats.scholar >= 60 && stats.hiddenCost <= 36) {
    return 'quiet-craftsman';
  }

  if (flags.builtIronMetrics || (profile.role.id === 'kpi-director' && stats.kpi >= 74 && stats.hiddenCost >= 48)) {
    return 'dean-of-metrics';
  }
  if (profile.role.id === 'journal-editor' && flags.joinedAILoop) {
    return 'ai-review-loop';
  }
  if (profile.role.id === 'gpa-undergrad' && stats.kpi >= 72 && stats.scholar <= 44) {
    return 'gpa-lost-prodigy';
  }
  if (profile.role.id === 'research-assistant' && stats.warmth >= 56 && stats.kpi < 70) {
    return 'ghost-pillar';
  }
  if (flags.slicedClassic && shortcutCount >= 2 && stats.kpi >= 68) {
    return 'sausage-factory';
  }
  if (stats.kpi >= 76 && (stats.scholar <= 46 || stats.warmth <= 40 || stats.hiddenCost >= 50)) {
    return 'kpi-emperor-hollow';
  }

  if (hasTrait(profile, 'zen-mindset') && stats.health >= 54) {
    return 'zen-survivor';
  }
  if (stats.kpi < 50 && stats.scholar < 48) {
    return 'midlife-demoted';
  }
  return 'ordinary-majority';
}

export function evaluateThreeLenses(ctx: {
  profile: LifeProfile;
  stats: Stats;
  yearsLived: number;
  shortcutCount: number;
  flags: Record<string, boolean>;
}): Record<EvalLens, LensResult> {
  const { stats, yearsLived, shortcutCount, flags } = ctx;

  let offG = 'B';
  let offA = '#2563EB';
  let offV = '按期完成大部分硬性指标，是系统里合格的履约者。';
  if (stats.kpi >= 78) {
    offG = 'S+';
    offA = '#D97706';
    offV = '全校红榜传奇！在只看显性产出率的表格里，你就是完美无瑕的效率标杆。';
  } else if (stats.kpi >= 60) {
    offG = 'A';
    offA = '#16A34A';
    offV = '表现优异！你稳稳跑赢了这几十年的考核红线。';
  } else if (stats.kpi < 42) {
    offG = 'D';
    offA = '#D63A49';
    offV = '指标未达标！在冷冰冰的年度公式里，你被划为需要优化的“低效项”。';
  }

  const realScore = stats.kpi * 0.35 + stats.scholar * 0.65 - stats.hiddenCost * 0.95 - shortcutCount * 4;
  let realG = 'B+';
  let realA = '#2563EB';
  let realV = '有妥协也有坚持，扣除外部转嫁代价后仍为正向净产出。';
  if (realScore >= 44) {
    realG = 'S';
    realA = '#16A34A';
    realV = '经得起三十年审计的真效率！没有靠甩锅、压榨和注水堆积的虚假繁荣。';
  } else if (realScore < 10) {
    realG = 'D-';
    realA = '#D63A49';
    realV = '真实净效率告负！算上转嫁给学生、助教和公共池的外部成本，高产出其实是高额倒贴。';
  }

  const humScore = stats.scholar * 0.45 + stats.warmth * 0.55 + stats.health * 0.3 - stats.hiddenCost * 0.35;
  let humG = 'B';
  let humA = '#2563EB';
  let humV = '在漫长岁月的缝隙里，你尽力护住了一部分热爱与人味。';
  if (humScore >= 72) {
    humG = 'S+';
    humA = '#16A34A';
    humV = '熠熠生辉的一生！你留下的真问题、育人羁绊与清醒尊严，远比任何排名都长寿。';
  } else if (humScore >= 52) {
    humG = 'A';
    humA = '#0D9488';
    humV = '带着体温走完漫长岁月，走出象牙塔时你依然是一个眼睛有光的活人。';
  } else if (humScore < 32) {
    humG = 'F';
    humA = '#D63A49';
    humV = '人被表格吞噬了。无论外人多羡慕你的头衔，这一生留给活人的温度太少了。';
  }

  return {
    official: {
      lens: 'official',
      label: '① 校方绩效尺',
      grade: offG,
      accent: offA,
      verdict: offV,
      detail: '官方口径只认显性绩效产出与达标速度，外部转嫁代价与育人副产出均记为 0',
      bullets: [
        `显性绩效：${stats.kpi} / 100`,
        `动用提效捷径：${shortcutCount} 次（官方不扣分）`,
        `学术造诣：${stats.scholar}（表格权重偏低）`,
      ],
    },
    'full-cost': {
      lens: 'full-cost',
      label: '② 全成本真效尺',
      grade: realG,
      accent: realA,
      verdict: realV,
      detail: '把转嫁给学生、助理、家庭与公共学术池的隐性外部成本全部放回分母重新核算',
      bullets: [
        `累计外部转嫁代价：${stats.hiddenCost} / 100`,
        `终局身心健康本金：${stats.health} / 100`,
        `扎实学术造诣：${stats.scholar} / 100`,
      ],
    },
    'human-life': {
      lens: 'human-life',
      label: '③ 三十年人的价值尺',
      grade: humG,
      accent: humA,
      verdict: humV,
      detail: '把长周期真发现、桃李羁绊、同行信任与活人的尊严放回分子重新评价',
      bullets: [
        `人心爱戴与口碑：${stats.warmth} / 100`,
        `真实学术造诣：${stats.scholar} / 100`,
        flags.rewroteRules
          ? '🔥 曾亲手改写全校唯速度评价制度'
          : `历时 ${yearsLived} 年象牙塔风雨`,
      ],
    },
  };
}

export function buildLifeEchoes(ctx: {
  stats: Stats;
  flags: Record<string, boolean>;
  endYear: number;
}): LifeEcho[] {
  const { flags, stats, endYear } = ctx;
  const list: LifeEcho[] = [];

  if (flags.protectedSlow) {
    list.push({
      cast: 'green',
      who: '当年差点被分流的慢学生',
      when: `${endYear + 3} 年`,
      text: '他成了新一任最不爱搞末位淘汰的导师，每次新生入学都会讲起当年你替他挡下的那份名单。',
    });
  } else if (flags.prunedSlow) {
    list.push({
      cast: 'green',
      who: '当年被移出分母的年轻人',
      when: `${endYear + 2} 年`,
      text: '他在另一座城市过着慢悠悠的教书生活，偶尔刷到你们学校的排名新闻，只是轻轻划了过去。',
    });
  } else {
    list.push({
      cast: 'egg',
      who: '曾一起在茶水间聊天的年轻同事',
      when: `${endYear + 2} 年`,
      text:
        stats.warmth >= 55
          ? '他把你留下的旧咖啡机一直摆在办公室门口，说那是整栋大楼里最“低效”却最珍贵的资产。'
          : '在几轮大撤并之后，茶水间早已变成刷卡工位，他也调去了另一所效率更高的高校。',
    });
  }

  if (flags.rewroteRules) {
    list.push({
      cast: 'red',
      who: '远山大学新一任绩效办主任',
      when: `${endYear + 5} 年`,
      text: '你在章程里写下的“十年代表作免检通道”至今仍在运行，无数年轻学者因此敢于触碰真正困难的大问题。',
    });
  } else if (stats.hiddenCost >= 50) {
    list.push({
      cast: 'yellow',
      who: '曾在你组里熬夜整理报表的助理',
      when: `${endYear + 1} 年`,
      text: '他写了一本匿名回忆录叫《高效率的隐性代价》，在教育政策课堂上成了年年必读的案例。',
    });
  } else {
    list.push({
      cast: 'duo',
      who: '你教过的一名普通学生',
      when: `${endYear + 4} 年`,
      text: '他早已记不清当年考试的公式，却始终记得你说过的一句话：“别让别人用一张表格替你定义这一生。”',
    });
  }
  return list;
}

export { ENDINGS_32 };
