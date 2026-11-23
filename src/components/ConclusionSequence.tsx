import { useEffect, useState, type ReactNode } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { HandButton } from './HandButton';
import { Peep } from './Peep';
import { playSound } from '../core/sound';

export type ConclusionStage = 'lessons' | 'pearl' | 'finale' | 'credits';

export interface ConclusionLessonItem {
  color: string;
  title: string;
  body: ReactNode;
  icon: ReactNode;
}

export interface ConclusionAction {
  label: string;
  variant: 'gold' | 'subtle';
  onClick: () => void;
}

interface ConclusionSequenceProps {
  introLead: string;
  lessons: [ConclusionLessonItem, ConclusionLessonItem, ConclusionLessonItem];
  caveat: ReactNode;
  pearlLead: ReactNode;
  pearlHeadline: ReactNode;
  pearlParagraphs: ReactNode[];
  pearlCta?: string;
  finaleLine: string;
  /** 真实历史/纪实照片 URL；置入真实图片后自动无框居中展示，未置入时显示极简留白占位框 */
  finaleImageSrc?: string;
  finaleImageAlt: string;
  finalePlaceholderNote?: string;
  finaleCaption: ReactNode;
  creditsHeadline: ReactNode;
  creditsNote: string;
  actions: ConclusionAction[];
  onStageChange?: (stage: ConclusionStage) => void;
}

/**
 * 100% 复刻《信任的进化》原版三页结论结构：
 * Page 1 (lessons)：纯白纸面 + 左侧 3 个手绘图标 + 右侧 3 条彩色大标题精炼要点 + 底部“…最大的教训。 →”
 * Page 2 (pearl)：微笑腮红小人环绕 + 全透明无方框文字居中落在纯白椭圆空区 + “所有人发现了…”
 * Page 3 (finale)：微笑腮红小人环绕 + 全透明无方框诗意半句 + 真实历史/纪实照片槽位 + 题注 + 经典「♥」按钮
 * Page 4 (credits)：点击「♥」后进入深黑谢幕页（鸣谢 + 返回沙盒 / 下一篇 / 合集大厅 / 重头再玩）
 */
export function ConclusionSequence({
  introLead,
  lessons,
  caveat,
  pearlLead,
  pearlHeadline,
  pearlParagraphs,
  pearlCta = '所有人发现了…',
  finaleLine,
  finaleImageSrc,
  finaleImageAlt,
  finalePlaceholderNote = '待置入真实纪实/历史照片（建议 16:9 或 2:1 横图）',
  finaleCaption,
  creditsHeadline,
  creditsNote,
  actions,
  onStageChange,
}: ConclusionSequenceProps) {
  const [stage, setStage] = useState<ConclusionStage>('lessons');

  useEffect(() => {
    onStageChange?.(stage);
  }, [stage, onStageChange]);

  function goStage(next: ConclusionStage) {
    setStage(next);
    playSound(next === 'credits' ? 'coin_get' : 'page');
  }

  if (stage === 'lessons') {
    return (
      <div className="slide conclusion-lessons-slide">
        <p className="conclusion-lead">{introLead}</p>

        <div className="conclusion-lesson-list">
          {lessons.map((item, idx) => (
            <div className="conclusion-lesson-row" key={idx}>
              <div className="conclusion-lesson-icon" aria-hidden="true">
                {item.icon}
              </div>
              <div className="conclusion-lesson-copy">
                <h2 style={{ color: item.color }}>{item.title}</h2>
                <p>{item.body}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="conclusion-lessons-foot">
          <p className="conclusion-caveat">{caveat}</p>
          <HandButton variant="outline" size="lg" wide rays onClick={() => goStage('pearl')}>
            …最大的教训。 →
          </HandButton>
        </div>
      </div>
    );
  }

  if (stage === 'pearl') {
    return (
      <div className="slide conclusion-pearl-slide">
        <div className="conclusion-pearl-inner">
          <p className="pearl-lead">{pearlLead}</p>
          <p className="pearl-headline">{pearlHeadline}</p>
          {pearlParagraphs.map((para, i) => (
            <p className="pearl-para" key={i}>
              {para}
            </p>
          ))}
          <div className="pearl-cta-wrap">
            <HandButton variant="outline" size="lg" rays onClick={() => goStage('finale')}>
              {pearlCta}
            </HandButton>
          </div>
        </div>
      </div>
    );
  }

  if (stage === 'finale') {
    return (
      <div className="slide conclusion-finale-slide">
        <div className="conclusion-finale-inner">
          <p className="finale-line">{finaleLine}</p>

          <figure className="finale-plate-figure">
            {finaleImageSrc ? (
              <img
                className="finale-photo"
                src={finaleImageSrc}
                alt={finaleImageAlt}
              />
            ) : (
              <div className="finale-photo-slot" role="img" aria-label={finaleImageAlt}>
                <ImageIcon size={28} strokeWidth={1.6} aria-hidden="true" />
                <strong>{finalePlaceholderNote}</strong>
                <span>找到心仪的真实照片后放进 src/assets/ui/ 即可自动展示</span>
              </div>
            )}
            <figcaption className="finale-caption">{finaleCaption}</figcaption>
          </figure>

          <div className="finale-heart-wrap">
            <HandButton
              variant="outline"
              size="md"
              rays
              className="finale-heart-btn"
              aria-label="致谢与下一步"
              onClick={() => goStage('credits')}
            >
              ♥
            </HandButton>
          </div>
        </div>
      </div>
    );
  }

  // Page 4: 点击 ♥ 后的极简深黑谢幕页
  return (
    <div className="slide slide--dark ending-slide conclusion-credits-slide">
      <div className="credits-peeps" aria-hidden="true">
        <Peep kind="workhorse" facing="right" mood="happy" size={56} />
        <Peep kind="fragile" facing="front" mood="happy" size={56} />
        <Peep kind="sloth" facing="front" mood="happy" size={56} />
        <Peep kind="optimizer" facing="front" mood="happy" size={56} />
        <Peep kind="gambler" facing="left" mood="happy" size={56} />
      </div>

      <p className="credits-headline">{creditsHeadline}</p>

      <div className="ending-actions">
        {actions.map((act) => (
          <HandButton key={act.label} variant={act.variant} onClick={act.onClick}>
            {act.label}
          </HandButton>
        ))}
      </div>

      <button type="button" className="credits-back-link" onClick={() => goStage('lessons')}>
        ← 重新回看三页结语
      </button>

      <p className="ending-credits">{creditsNote}</p>
    </div>
  );
}
