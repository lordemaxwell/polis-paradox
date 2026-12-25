import type { CrowdsSimOptions, NetworkData } from './crowdsEngine';

// ================= 原版核心网络拓扑（精确复刻 ncase/crowds 坐标与解谜结构） =================

export const SPLASH_NETWORK: NetworkData = {
  contagion: 0,
  peeps: [
    [-408, -115, 0], [290, -143, 0], [400, -221, 0], [-221, 373, 0], [-214, -378, 0],
    [358, 357, 0], [-86, -420, 0], [269, -369, 0], [6, -324, 0], [124, 299, 0],
    [-550, -119, 0], [469, 137, 0], [366, 80, 0], [176, 381, 0], [-452, -217, 0],
    [43, 597, 0], [238, 276, 0], [300, 120, 0], [22, 416, 0], [373, 226, 0],
    [-275, -172, 0], [-113, -303, 0], [-117, 419, 0], [-324, 5, 0], [156, -375, 0],
    [-580, -250, 0], [416, -111, 0], [-215, -243, 0], [-316, -65, 0], [33, 322, 0],
    [112, 456, 0], [363, 487, 0], [-455, 13, 0], [95, -310, 0], [302, -268, 0],
    [507, -313, 0], [254, 200, 0], [207, -249, 0], [-177, 271, 0], [-77, 315, 0],
    [-357, 387, 0], [-462, 305, 0], [-332, 261, 0], [-258, 195, 0], [-556, 184, 0],
    [-312, 87, 0], [600, 19, 0], [593, 158, 0], [562, -188, 0], [-249, 534, 0],
    [-318, -295, 0], [-592, 55, 0], [-99, -541, 0], [528, 282, 0], [322, -31, 0],
    [241, 542, 0], [-244, -540, 0], [-356, -469, 0], [-435, -359, 0], [456, -11, 0],
    [-382, 507, 0], [22, -475, 0], [14, -611, 0], [-89, 571, 0], [396, -446, 0],
    [284, -521, 0], [152, -537, 0], [-399, 172, 0],
  ],
  connections: [
    [24, 37, 0], [37, 1, 0], [1, 2, 0], [26, 1, 0], [34, 1, 0], [13, 9, 0], [9, 30, 0],
    [30, 29, 0], [29, 9, 0], [9, 18, 0], [18, 29, 0], [18, 30, 0], [30, 13, 0], [13, 29, 0],
    [18, 13, 0], [36, 19, 0], [19, 5, 0], [19, 12, 0], [19, 16, 0], [17, 19, 0], [11, 19, 0],
    [14, 25, 0], [10, 25, 0], [10, 14, 0], [28, 20, 0], [20, 0, 0], [0, 32, 0], [8, 21, 0],
    [6, 8, 0], [21, 27, 0], [4, 21, 0], [4, 27, 0], [21, 6, 0], [39, 3, 0], [3, 38, 0],
    [38, 22, 0], [22, 39, 0], [39, 38, 0], [22, 3, 0], [6, 4, 0], [23, 32, 0], [42, 40, 0],
    [40, 41, 0], [41, 42, 0], [37, 7, 0], [37, 33, 0], [45, 43, 0], [47, 46, 0], [55, 31, 0],
    [57, 56, 0], [58, 50, 0], [59, 54, 0], [60, 49, 0], [62, 52, 0], [62, 61, 0], [63, 15, 0],
    [64, 65, 0], [65, 66, 0], [44, 51, 0], [48, 35, 0], [67, 43, 0], [67, 45, 0], [61, 52, 0],
    [23, 0, 0], [28, 0, 0], [53, 47, 0],
  ],
};

export const TUTORIAL_NETWORK: NetworkData = {
  contagion: 0,
  peeps: [
    [44, 184, 0], [155, 215, 0], [237, 105, 0], [309, 213, 0], [646, 211, 0],
    [328, 305, 0], [629, 308, 0], [417, 111, 0], [538, 362, 0], [216, 299, 0],
    [94, 314, 0], [-61, 220, 0], [68, 455, 0], [733, 147, 0], [760, 293, 0],
    [776, 437, 0], [759, 48, 0], [134, 33, 0], [929, 181, 0], [848, 111, 0],
    [1013, 330, 0], [880, 269, 0], [538, 128, 0], [189, 388, 0], [853, 356, 0],
  ],
  connections: [
    [1, 0, 0], [0, 11, 0], [2, 17, 0], [9, 23, 0], [9, 10, 0], [9, 1, 0], [9, 5, 0],
    [23, 12, 0], [3, 2, 0], [4, 13, 0], [13, 16, 0], [13, 19, 0], [6, 14, 0], [14, 24, 0],
    [14, 15, 0], [14, 21, 0], [21, 20, 0], [21, 18, 0], [5, 6, 0],
  ],
};

export const THRESHOLD_NETWORK: NetworkData = {
  contagion: 0.5,
  peeps: [
    [141, 99, 0],
    [444, 373, 1],
    [442, 103, 1],
    [144, 371, 0],
  ],
  connections: [
    [2, 1, 0],
    [3, 2, 0],
  ],
};

export const MAJORITY_NETWORK: NetworkData = {
  contagion: 0.5,
  peeps: [
    [106, 106, 1], [239, 52, 1], [376, 110, 1],
    [27, 221, 0], [54, 365, 0], [162, 458, 0],
    [308, 467, 0], [407, 371, 0], [453, 241, 0],
  ],
  connections: [],
};

export const CONTAGION_PUZZLE: NetworkData = {
  contagion: 0,
  peeps: [
    [53, 195, 1], [169, 297, 0], [416, 228, 0], [323, 325, 0], [550, 234, 0],
    [787, 304, 0], [627, 328, 0], [415, 419, 0], [544, 422, 0], [906, 199, 0],
  ],
  connections: [
    [0, 1, 0], [1, 3, 0], [3, 2, 0], [3, 7, 0], [7, 8, 0],
    [8, 6, 0], [6, 4, 0], [4, 2, 0], [6, 5, 0], [5, 9, 0],
  ],
};

export const CASCADE_PUZZLE: NetworkData = {
  contagion: 0,
  peeps: [
    [31, 201, 1], [148, 238, 0], [267, 317, 0], [166, 392, 0], [282, 437, 0],
    [481, 202, 0], [401, 284, 0], [472, 367, 0], [590, 340, 0], [602, 236, 0],
    [843, 313, 0], [719, 376, 0], [930, 413, 0], [846, 514, 0], [728, 488, 0],
  ],
  connections: [
    [0, 1, 1], [3, 2, 1], [2, 4, 1], [4, 3, 1],
    [6, 7, 1], [7, 8, 1], [8, 9, 1], [9, 5, 1], [5, 6, 1],
    [6, 9, 1], [9, 7, 1], [7, 5, 1], [5, 8, 1], [8, 6, 1],
    [11, 10, 1], [11, 14, 1], [14, 13, 1], [13, 12, 1], [12, 10, 1],
    [11, 12, 1], [12, 14, 1], [14, 10, 1], [10, 13, 1], [13, 11, 1],
  ],
};

export const COMPLEX_INTRO_NETWORK: NetworkData = {
  contagion: 0.5,
  peeps: [
    [849, 356, 0], [808, 199, 0], [543, 97, 1],
    [679, 114, 0], [781, 480, 0], [906, 480, 0],
  ],
  connections: [
    [0, 1, 1], [2, 3, 1], [3, 1, 1], [4, 0, 1], [0, 5, 1],
  ],
};

export const COMPLEX_WISDOM_NETWORK: NetworkData = {
  contagion: 0.25,
  peeps: [
    [54, 240, 1], [227, 237, 0], [298, 98, 0],
    [405, 157, 0], [408, 296, 0], [311, 380, 0],
  ],
  connections: [
    [1, 2, 0], [1, 3, 0], [4, 1, 0], [1, 5, 0], [0, 1, 0],
  ],
};

export const BONDING_NETWORK: NetworkData = {
  contagion: 0.25,
  peeps: [
    [90, -67, 1], [181, -71, 0], [36, 21, 0], [107, 98, 0], [206, 92, 0], [244, 6, 0],
    [416, 106, 1], [352, 181, 0], [415, 267, 0], [528, 268, 0], [595, 186, 0], [532, 107, 0],
    [769, -68, 1], [701, 6, 0], [753, 96, 0], [855, 110, 0], [928, 35, 0], [867, -59, 0],
  ],
  connections: [
    [13, 12, 0], [12, 17, 0], [16, 15, 0], [14, 13, 0], [13, 16, 0],
    [14, 17, 0], [17, 15, 0], [15, 12, 0], [12, 16, 0], [15, 13, 0],
    [17, 16, 0], [14, 12, 0], [13, 17, 0], [0, 1, 0], [2, 5, 0],
    [4, 3, 0], [15, 14, 0], [14, 16, 0],
  ],
};

export const BRIDGING_NETWORK: NetworkData = {
  contagion: 0.25,
  peeps: [
    [182, 92, 1], [300, 106, 0], [107, 196, 0], [151, 300, 0], [301, 309, 0], [354, 213, 0],
    [441, 384, 0], [500, 290, 0], [644, 304, 0], [691, 422, 0], [621, 510, 0], [491, 488, 0],
  ],
  connections: [
    [6, 7, 1], [7, 8, 1], [8, 9, 1], [9, 10, 1], [10, 11, 1], [11, 6, 1],
    [6, 9, 1], [9, 11, 1], [11, 8, 1], [8, 10, 1], [10, 7, 1], [7, 9, 1],
    [11, 7, 1], [6, 10, 1], [6, 8, 1], [0, 1, 1], [1, 5, 1], [5, 4, 1],
    [4, 3, 1], [2, 3, 1], [2, 0, 1], [3, 1, 1],
  ],
};

export const SMALL_WORLD_NETWORK: NetworkData = {
  contagion: 0.25,
  peeps: [
    [485, 50, 1], [581, 97, 0], [389, 101, 0], [579, 200, 0], [399, 193, 0], [487, 243, 0],
    [290, 312, 0], [201, 358, 0], [196, 446, 0], [278, 509, 0], [381, 374, 0], [367, 469, 0],
    [596, 370, 0], [680, 315, 0], [778, 354, 0], [784, 454, 0], [700, 506, 0], [604, 459, 0],
  ],
  connections: [
    [13, 12, 0], [12, 17, 0], [17, 16, 0], [16, 15, 0], [15, 14, 0], [14, 13, 0],
    [12, 14, 0], [14, 17, 0], [17, 13, 0], [13, 15, 0], [15, 12, 0], [12, 16, 0],
    [16, 14, 0], [13, 16, 0], [15, 17, 0], [7, 6, 0], [6, 10, 0], [10, 11, 0],
    [11, 9, 0], [9, 8, 0], [8, 7, 0], [7, 10, 0], [10, 9, 0], [9, 7, 0],
    [6, 9, 0], [8, 11, 0], [11, 6, 0], [6, 8, 0], [7, 11, 0], [10, 8, 0],
  ],
};

export const CONCLUSION_MINI_NETWORK: NetworkData = {
  contagion: 0,
  peeps: [
    [50, 175, 1], [194, 187, 0], [129, 261, 0],
    [46, 303, 0], [68, 381, 0], [151, 408, 0], [195, 329, 0],
  ],
  connections: [
    [6, 2, 0], [2, 3, 0], [3, 4, 0], [4, 5, 0], [5, 6, 0],
    [6, 3, 0], [3, 5, 0], [5, 2, 0], [2, 4, 0], [4, 6, 0], [1, 0, 0],
  ],
};

export const SANDBOX_DEFAULT_NETWORK: NetworkData = {
  contagion: 0.25,
  peeps: [
    [506, 195, 1],
    [621, 270, 0],
    [724, 194, 0],
  ],
  connections: [
    [0, 1, 0],
    [1, 2, 0],
  ],
};

export const SANDBOX_PRESETS: Array<{
  id: string;
  label: string;
  network: NetworkData;
  infectedFrame: number;
}> = [
  {
    id: 'starter',
    label: '基础三人',
    network: SANDBOX_DEFAULT_NETWORK,
    infectedFrame: 1,
  },
  {
    id: 'majority',
    label: '多数错觉',
    network: {
      contagion: 0.5,
      peeps: [
        [520, 130, 1], [650, 85, 1], [780, 130, 1],
        [430, 250, 0], [465, 390, 0], [580, 465, 0],
        [720, 465, 0], [820, 390, 0], [855, 250, 0],
      ],
      connections: [
        [0, 1, 0], [1, 2, 0], [2, 0, 0],
        [0, 3, 0], [0, 4, 0], [1, 5, 0], [1, 6, 0], [2, 7, 0], [2, 8, 0],
      ],
    },
    infectedFrame: 2,
  },
  {
    id: 'echo',
    label: '双岛对峙',
    network: {
      contagion: 0.25,
      peeps: [
        [410, 145, 1], [510, 145, 0], [360, 235, 0], [410, 325, 0], [510, 325, 0], [560, 235, 0],
        [725, 145, 0], [825, 145, 0], [675, 235, 0], [725, 325, 0], [825, 325, 0], [875, 235, 0],
      ],
      connections: [
        [0, 1, 0], [1, 5, 0], [5, 4, 0], [4, 3, 0], [3, 2, 0], [2, 0, 0], [0, 4, 0], [1, 3, 0],
        [6, 7, 0], [7, 11, 0], [11, 10, 0], [10, 9, 0], [9, 8, 0], [8, 6, 0],
        [6, 10, 0], [7, 9, 0], [8, 11, 0], [6, 9, 0], [7, 10, 0],
      ],
    },
    infectedFrame: 3,
  },
  {
    id: 'smallworld',
    label: '小世界',
    network: {
      contagion: 0.25,
      peeps: [
        [625, 75, 1], [705, 120, 0], [545, 120, 0], [695, 210, 0], [555, 210, 0], [625, 250, 0],
        [455, 325, 0], [375, 365, 0], [375, 445, 0], [455, 485, 0], [535, 380, 0], [525, 455, 0],
        [715, 380, 0], [795, 325, 0], [875, 365, 0], [875, 445, 0], [795, 485, 0], [725, 455, 0],
      ],
      connections: [
        [0, 1, 0], [0, 2, 0], [1, 3, 0], [2, 4, 0], [3, 5, 0], [4, 5, 0], [1, 2, 0], [3, 4, 0],
        [6, 7, 0], [7, 8, 0], [8, 9, 0], [9, 11, 0], [11, 10, 0], [10, 6, 0], [6, 9, 0], [7, 10, 0],
        [12, 13, 0], [13, 14, 0], [14, 15, 0], [15, 16, 0], [16, 17, 0], [17, 12, 0], [13, 16, 0], [14, 17, 0],
        [4, 6, 0], [5, 10, 0], [3, 13, 0], [5, 12, 0],
      ],
    },
    infectedFrame: 3,
  },
];

// ================= 25 幕进度定义（与原版 ncase/crowds 严丝合缝） =================

export type CrowdsSlideId =
  | 'splash'
  | 'intro-1'
  | 'intro-2'
  | 'networks-tutorial'
  | 'networks-threshold'
  | 'networks-pre-puzzle'
  | 'networks-majority'
  | 'networks-post-puzzle'
  | 'simple-1'
  | 'simple-2'
  | 'simple-cascade'
  | 'simple-post-cascade'
  | 'complex-1'
  | 'complex-2'
  | 'complex-wisdom'
  | 'complex-wisdom-end'
  | 'complex-cascade'
  | 'complex-post-cascade'
  | 'complex-prevent'
  | 'complex-prevent-2'
  | 'complex-groupthink'
  | 'bb-bonding'
  | 'bb-bridging'
  | 'small-world-puzzle'
  | 'small-world-explain'
  | 'conclusion-1'
  | 'conclusion-2'
  | 'conclusion-3'
  | 'conclusion-bloom'
  | 'credits'
  | 'sandbox';

export interface CrowdsSlideMeta {
  id: CrowdsSlideId;
  dot: number;
  label: string;
  dark?: boolean;
  /** 是否清除并重建底层模拟；false 时保留上一幕的实时网络状态（含玩家刚刚画的线！） */
  preserveSim?: boolean;
  /** 若不保留模拟，是否需要创建一个新的网络模拟 */
  simConfig?: {
    x: number;
    y: number;
    network: NetworkData;
    options?: CrowdsSimOptions;
  };
  /** 当 preserveSim=true 时，可对正在运行的模拟做平滑位移 */
  moveSim?: {
    x?: number;
    y?: number;
  };
  /** 是否在右下角显示原版「跳过 >」微按钮（仅限解谜页） */
  skippable?: boolean;
}

export const CROWDS_SLIDES: CrowdsSlideMeta[] = [
  {
    id: 'splash',
    dot: 0,
    label: '封面',
    simConfig: {
      x: 480,
      y: 270,
      network: SPLASH_NETWORK,
      options: { splash: true, randomStart: 20 },
    },
  },
  {
    id: 'intro-1',
    dot: 1,
    label: '介绍',
    preserveSim: true,
    simConfig: {
      x: 480,
      y: 270,
      network: SPLASH_NETWORK,
      options: { splash: true, randomStart: 20 },
    },
  },
  {
    id: 'intro-2',
    dot: 1,
    label: '介绍',
    preserveSim: true,
    simConfig: {
      x: 480,
      y: 270,
      network: SPLASH_NETWORK,
      options: { splash: true, randomStart: 20 },
    },
  },
  {
    id: 'networks-tutorial',
    dot: 2,
    label: '连接与多数错觉',
    skippable: true,
    simConfig: {
      x: 0,
      y: 10,
      network: TUTORIAL_NETWORK,
    },
  },
  {
    id: 'networks-threshold',
    dot: 2,
    label: '连接与多数错觉',
    simConfig: {
      x: 420,
      y: 70,
      network: THRESHOLD_NETWORK,
      options: { infectedFrame: 2, scale: 2, _bottle: true },
    },
  },
  {
    id: 'networks-pre-puzzle',
    dot: 2,
    label: '连接与多数错觉',
    preserveSim: true,
    simConfig: {
      x: 420,
      y: 70,
      network: THRESHOLD_NETWORK,
      options: { infectedFrame: 2, scale: 2, _bottle: true },
    },
  },
  {
    id: 'networks-majority',
    dot: 2,
    label: '多数错觉解谜',
    skippable: true,
    simConfig: {
      x: 410,
      y: 25,
      network: MAJORITY_NETWORK,
      options: { infectedFrame: 2, scale: 1.5, _bottle: true },
    },
  },
  {
    id: 'networks-post-puzzle',
    dot: 2,
    label: '多数错觉解析',
    preserveSim: true,
    moveSim: { x: 20 },
    simConfig: {
      x: 20,
      y: 25,
      network: MAJORITY_NETWORK,
      options: { infectedFrame: 2, scale: 1.5, _bottle: true },
    },
  },
  {
    id: 'simple-1',
    dot: 3,
    label: '简单传播',
    simConfig: {
      x: 0,
      y: 80,
      network: CONTAGION_PUZZLE,
      options: { infectedFrame: 1, scale: 1.25, _dunce: true },
    },
  },
  {
    id: 'simple-2',
    dot: 3,
    label: '简单传播',
    preserveSim: true,
    moveSim: { y: -80 },
    simConfig: {
      x: 0,
      y: -80,
      network: CONTAGION_PUZZLE,
      options: { infectedFrame: 1, scale: 1.25, _dunce: true },
    },
  },
  {
    id: 'simple-cascade',
    dot: 3,
    label: '信息级联解谜',
    skippable: true,
    simConfig: {
      x: 0,
      y: -60,
      network: CASCADE_PUZZLE,
      options: { infectedFrame: 1, scale: 1.25, startUncuttable: true, _dunce: true },
    },
  },
  {
    id: 'simple-post-cascade',
    dot: 3,
    label: '信息级联',
    preserveSim: true,
    moveSim: { y: -340 },
  },
  {
    id: 'complex-1',
    dot: 4,
    label: '复杂传播',
    simConfig: {
      x: 0,
      y: 0,
      network: COMPLEX_INTRO_NETWORK,
      options: { infectedFrame: 2, scale: 1.75, startUncuttable: true, _bottle: true },
    },
  },
  {
    id: 'complex-2',
    dot: 4,
    label: '复杂传播',
    preserveSim: true,
    simConfig: {
      x: 0,
      y: 0,
      network: COMPLEX_INTRO_NETWORK,
      options: { infectedFrame: 2, scale: 1.75, startUncuttable: true, _bottle: true },
    },
  },
  {
    id: 'complex-wisdom',
    dot: 4,
    label: '群体的智慧解谜',
    skippable: true,
    simConfig: {
      x: 0,
      y: 0,
      network: COMPLEX_WISDOM_NETWORK,
      options: { infectedFrame: 3, scale: 1.75, _wisdom: true },
    },
  },
  {
    id: 'complex-wisdom-end',
    dot: 4,
    label: '群体的智慧',
    preserveSim: true,
    simConfig: {
      x: 0,
      y: 0,
      network: COMPLEX_WISDOM_NETWORK,
      options: { infectedFrame: 3, scale: 1.75, _wisdom: true },
    },
  },
  {
    id: 'complex-cascade',
    dot: 4,
    label: '复杂级联解谜',
    skippable: true,
    simConfig: {
      x: 0,
      y: -40,
      network: { ...CASCADE_PUZZLE, contagion: 0.25 },
      options: { infectedFrame: 3, scale: 1.25, startUncuttable: true, _wisdom: true },
    },
  },
  {
    id: 'complex-post-cascade',
    dot: 4,
    label: '复杂级联',
    preserveSim: true,
    moveSim: { y: -140 },
  },
  {
    id: 'complex-prevent',
    dot: 4,
    label: '反向阻断解谜',
    skippable: true,
    simConfig: {
      x: 0,
      y: 80,
      network: { ...CONTAGION_PUZZLE, contagion: 0.25 },
      options: { infectedFrame: 3, scale: 1.25, startUncuttable: true, _wisdom: true },
    },
  },
  {
    id: 'complex-prevent-2',
    dot: 4,
    label: '连接过多反成阻碍',
    preserveSim: true,
    moveSim: { y: -70 },
  },
  {
    id: 'complex-groupthink',
    dot: 4,
    label: '团体迷思',
  },
  {
    id: 'bb-bonding',
    dot: 5,
    label: '内聚与桥接',
    skippable: true,
    simConfig: {
      x: 0,
      y: 130,
      network: BONDING_NETWORK,
      options: { infectedFrame: 3, scale: 1, _wisdom: true, NO_BONK: true },
    },
  },
  {
    id: 'bb-bridging',
    dot: 5,
    label: '跨群搭桥解谜',
    skippable: true,
    simConfig: {
      x: -70,
      y: -30,
      network: BRIDGING_NETWORK,
      options: { infectedFrame: 3, scale: 1, startUncuttable: true, _wisdom: true },
    },
  },
  {
    id: 'small-world-puzzle',
    dot: 6,
    label: '小世界网络解谜',
    skippable: true,
    simConfig: {
      x: 150,
      y: 0,
      network: SMALL_WORLD_NETWORK,
      options: { infectedFrame: 3, scale: 1, startUncuttable: true, _wisdom: true },
    },
  },
  {
    id: 'small-world-explain',
    dot: 6,
    label: '小世界网络',
  },
  {
    id: 'conclusion-1',
    dot: 7,
    label: '总结与致谢',
    simConfig: {
      x: 0,
      y: 0,
      network: CONCLUSION_MINI_NETWORK,
      options: { infectedFrame: 3, scale: 1, _wisdom: true },
    },
  },
  {
    id: 'conclusion-2',
    dot: 7,
    label: '总结与致谢',
    simConfig: {
      x: 480,
      y: 270,
      network: SPLASH_NETWORK,
      options: { splash: true, randomStart: 20 },
    },
  },
  {
    id: 'conclusion-3',
    dot: 7,
    label: '总结与致谢',
    preserveSim: true,
    simConfig: {
      x: 480,
      y: 270,
      network: SPLASH_NETWORK,
      options: { splash: true, randomStart: 20 },
    },
  },
  {
    id: 'conclusion-bloom',
    dot: 7,
    label: '总结与致谢',
    preserveSim: true,
    simConfig: {
      x: 480,
      y: 270,
      network: SPLASH_NETWORK,
      options: { splash: true, randomStart: 20 },
    },
  },
  {
    id: 'credits',
    dot: 7,
    label: '致谢',
    dark: true,
  },
  {
    id: 'sandbox',
    dot: 8,
    label: '★ 沙盒模式',
    simConfig: {
      x: 0,
      y: 0,
      network: SANDBOX_DEFAULT_NETWORK,
      options: { infectedFrame: 1, scale: 1, sandboxMode: true },
    },
  },
];

export const CROWDS_NAV_DOTS = (() => {
  const seen = new Set<number>();
  const out: { dot: number; slideIdx: number; label: string }[] = [];
  CROWDS_SLIDES.forEach((s, idx) => {
    if (s.dot > 0 && !seen.has(s.dot)) {
      seen.add(s.dot);
      out.push({ dot: s.dot, slideIdx: idx, label: s.label });
    }
  });
  return out;
})();

export const CROWDS_SANDBOX_IDX = CROWDS_SLIDES.findIndex((s) => s.id === 'sandbox');

// ================= 点心盒子（Bonus）与参考文献（References）内容 =================

export type BonusId = 'books' | 'connections' | 'contagions';
export type RefId =
  | 'drunk'
  | 'majority'
  | 'contagion'
  | 'suicides'
  | 'shootings'
  | 'subprime'
  | 'complex'
  | 'possum'
  | 'groupthink'
  | 'social_capital'
  | 'bridge'
  | 'small_world'
  | 'swn_neurons'
  | 'swn_creativity'
  | 'swn_social_physics'
  | 'swn_jfk'
  | 'three_degrees'
  | 'flatter'
  | 'sandbox';

export interface ReferenceItem {
  title: string;
  body: string;
  linkLabel?: string;
  linkUrl?: string;
  extra?: string;
}

export const CROWDS_REFERENCES: Record<RefId, ReferenceItem> = {
  drunk: {
    title: '“几乎所有大学生都认为，朋友比自己喝得更多。”',
    body: 'Baer, Stacy & Larimer (1991), “Biases in the Perception of Drinking Norms Among College Students.”',
    linkLabel: 'PubMed 论文摘要',
    linkUrl: 'https://pubmed.ncbi.nlm.nih.gov/1758185/',
  },
  majority: {
    title: '多数错觉（The Majority Illusion）',
    body: 'Lerman, Yan & Wu (2016), “The Majority Illusion in Social Networks” (PLOS ONE)。与著名的「友谊悖论」（你的朋友平均比你拥有更多朋友）密切相关：当少数意见占据高度连接的枢纽节点时，绝大多数普通人看到的“本地多数”都会被扭曲。',
    linkLabel: 'PLOS ONE 原文',
    linkUrl: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0147617',
  },
  contagion: {
    title: '行为与情绪的社会传播',
    body: 'Nicholas Christakis & James Fowler (2009), 《大连接》（Connected）。大量长期追踪统计表明，吸烟、肥胖、幸福感、投票倾向乃至合作习惯，都会沿着社交网络扩散。',
  },
  suicides: {
    title: '自杀模仿效应',
    body: 'O’Carroll et al. (1994), “Suicide Contagion and the Reporting of Suicide”，该研究促使美国疾控中心（CDC）制定了负责任的新闻报道指南。',
  },
  shootings: {
    title: '极端事件的媒体传播效应',
    body: 'Towers et al. (2015), “Contagion in Mass Killings and School Shootings” (PLOS ONE)。这也催生了 “Don’t Name Them” 倡议：呼吁媒体停止渲染加害者姓名与宣言，而将焦点转向受害者、救援者与社区互助。',
  },
  subprime: {
    title: '2008 年全球金融级联',
    body: 'Cass Sunstein (2008), “Wall Street’s Lemmings” (The New Republic)，剖析了华尔街机构如何在彼此观望与从众级联中一起冲下悬崖。',
  },
  complex: {
    title: '复杂传播理论（Complex Contagion）',
    body: 'Mark Granovetter (1978)《集体行为的临界值模型》首次提出门槛思想；Sprague & House (2017) 在真实社交数据中证实复杂传播；Dodds & Watts (2004) 提出了统一简单传播与复杂传播的通用数学框架。',
  },
  possum: {
    title: '“负鼠有 13 个乳头”',
    body: '12 个围成一个圆圈，中间还多出 1 个。——一条你听过一次就忘不掉、但几乎不会改变人生的典型“简单传播”。',
  },
  groupthink: {
    title: '团体迷思（Groupthink）',
    body: '由心理学家 Irving L. Janis 于 1971 年提出，用来形容高度凝聚、过度追求一致的决策群体如何压制异议、低估风险，最终酿成灾难性失误（如猪湾事件与挑战者号失事）。',
  },
  social_capital: {
    title: '内聚型与桥接型社会资本',
    body: 'Robert Putnam 在名著《独自打保龄》（Bowling Alone, 2000）中区分了“内聚型（Bonding，群体内部紧密互助）”与“桥接型（Bridging，跨越群体界限的连接）”两种社会资本。',
  },
  bridge: {
    title: '桥接的最佳点与“宽桥”效应',
    body: 'Granovetter (1973)《弱关系的强度》指出跨群弱连接利于传递新信息（简单传播）；但 Centola & Macy (2007)《复杂传播与长距离连接的弱点》进一步证明：复杂行为与信任需要“宽桥”（多条并行跨群连接）才能跨过群体边界。',
  },
  small_world: {
    title: '小世界网络（Small-World Network）',
    body: 'Milgram (1969) 的六度分隔实验让“小世界”家喻户晓；Watts & Strogatz (1998) 在《Nature》发表经典论文，从数学上证明了“高局部聚集 + 适量跨群捷径”的小世界结构兼具高内聚与短路径。',
  },
  swn_neurons: {
    title: '人脑神经元的小世界结构',
    body: 'Bassett & Bullmore (2006), “Small-World Brain Networks” —— 我们的大脑皮层正是按高局部聚类 + 远距神经束的小世界拓扑组织的。',
  },
  swn_creativity: {
    title: '小世界网络与集体创造力',
    body: 'Uzzi & Spiro (2005) 分析了数十年的百老汇音乐剧主创合作网络，发现当创作圈处于“适度抱团 + 适度跨界”的小世界区间时，作品的艺术与商业创造力最高。',
  },
  swn_social_physics: {
    title: '社会物理学与群体解题',
    body: 'MIT 教授 Alex “Sandy” Pentland (2014), 《社会物理学》（Social Physics），用真实团队交互数据证明：最佳团队同时拥有高内部互动频率与丰富的外部想法探索。',
  },
  swn_jfk: {
    title: '肯尼迪如何用“小世界结构”化解古巴导弹危机',
    body: '1961 年猪湾事件惨败后，肯尼迪彻底重组了顾问团队以避免团体迷思：一方面主动缺席部分讨论、鼓励尖锐批评（降低异见的“传播门槛”），另一方面将大委员会拆分为多个子小组分头推演再交叉汇报（构造出“小世界网络”）。同一批人、同一位总统，在 1962 年古巴导弹危机中成功避免了一场全面核战争。',
  },
  three_degrees: {
    title: '三度影响力定律',
    body: 'Christakis & Fowler (2009)《大连接》发现，一个人的行为与情绪不仅影响朋友（1 度），还会显著波及朋友的朋友（2 度），乃至朋友的朋友的朋友（3 度）。',
  },
  flatter: {
    title: '“对迎合你的话保持警惕”',
    body: '没错——也包括你此刻正在玩的这个交互实验里的话。永远保留自己独立检验与提问的习惯。',
  },
  sandbox: {
    title: '★ 沙盒隐藏彩蛋 ★',
    body: '快捷键 [1] 添加普通小人、[2] 添加传染源、[空格] 拖动小人、[退格/Delete] 删除小人，不仅在沙盒里有效——在前面的所有谜题关卡里也同样可以直接用！其实原作者正是靠这套快捷键亲手摆出全部关卡的。',
  },
};
