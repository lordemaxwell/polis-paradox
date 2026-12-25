import dogGif from '../assets/efficiency/dog.gif';
import duoGif from '../assets/efficiency/duo.gif';
import eggGif from '../assets/efficiency/egg.gif';
import greenGif from '../assets/efficiency/green.gif';
import redGif from '../assets/efficiency/red.gif';
import yellowGif from '../assets/efficiency/yellow.gif';

export type EfficiencyCastId = 'dog' | 'duo' | 'egg' | 'green' | 'yellow' | 'red';

export interface CastMember {
  id: EfficiencyCastId;
  src: string;
  name: string;
  role: string;
  alt: string;
}

export const EFFICIENCY_CAST: Record<EfficiencyCastId, CastMember> = {
  green: {
    id: 'green',
    src: greenGif,
    name: '小绿',
    role: '靠窗一排的学生',
    alt: '慢悠悠歪头晃手的小绿同学',
  },
  dog: {
    id: 'dog',
    src: dogGif,
    name: '黄老师',
    role: '爱写板书也偶尔漏负号的任课老师',
    alt: '摇摆踩点讲课的黄老师',
  },
  duo: {
    id: 'duo',
    src: duoGif,
    name: '阿青与小黄',
    role: '总挤半张桌子讲题的前桌死党',
    alt: '阿青背着小黄凑在一起讲题',
  },
  egg: {
    id: 'egg',
    src: eggGif,
    name: '小彩',
    role: '爱提跑题怪问题的活宝同学',
    alt: '挥舞两条彩虹长臂的小彩同学',
  },
  yellow: {
    id: 'yellow',
    src: yellowGif,
    name: '桌底隐形分身',
    role: '替系统后台擦屁股的忙活人',
    alt: '在讲台桌布底下四脚朝天忙活的隐形分身',
  },
  red: {
    id: 'red',
    src: redGif,
    name: '阿红',
    role: '信息组热心推试点的大嗓门老师',
    alt: '大嗓门喊着提效方案的阿红老师',
  },
};
