export type Mood = 'happy' | 'neutral' | 'shocked' | 'crying' | 'angry' | 'chewing' | 'sleeping';

export interface CritterData {
  id: string;
  name: string;
  tag: string;
  sizeRatio: number; // 相对胃口大小（1.0 为标准，5.0 为大胃怪）
  color: string;
  mood: Mood;
  dialogue?: string;
}

export interface CutResult {
  sliceA: number; // 左边小人分得的百分比 (0 - 100)
  sliceB: number; // 右边小人分得的百分比 (0 - 100)
  line: {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
  };
}

export type SceneId = 'intro' | 'size' | 'merit' | 'value' | 'process' | 'sandbox' | 'epilogue';
