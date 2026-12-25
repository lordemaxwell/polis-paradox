import { useEffect, useRef } from 'react';
import { BookOpen, X } from 'lucide-react';
import { playSound } from '../core/sound';
import type { CaseArchiveGroup } from './factsTypes';

interface CaseArchiveDialogProps {
  group: CaseArchiveGroup;
  open: boolean;
  onClose: () => void;
}

export function CaseArchiveDialog({ group, open, onClose }: CaseArchiveDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);

    // Light-dismiss fallback when closedby="any" is unsupported
    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        playSound('click');
        dialog.close();
      }
      pressedOutside = false;
    };

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      className="facts-archive-dialog"
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="facts-archive-title"
    >
      <div className="facts-archive-head">
        <div className="facts-archive-title-wrap">
          <span className="facts-archive-kicker">
            <BookOpen size={14} aria-hidden="true" />
            <span>Deborah Stone《政策悖论》第 14 章 · 真实出处</span>
          </span>
          <h2 id="facts-archive-title">{group.actTitle}</h2>
          <p className="facts-archive-sub">{group.subtitle}</p>
        </div>
        <button
          type="button"
          className="facts-archive-close"
          aria-label="关闭真实案卷"
          onClick={() => {
            playSound('click');
            dialogRef.current?.close();
          }}
        >
          <X size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="facts-archive-list">
        {group.items.map((item) => (
          <article key={item.id} className="facts-archive-card">
            <div className="facts-archive-card-top">
              <h3>{item.title}</h3>
              <span className="facts-archive-page">{item.pageRef}</span>
            </div>
            <span className="facts-archive-tag">{item.concept}</span>
            <p>{item.summary}</p>
            {item.quote && <blockquote className="facts-archive-quote">{item.quote}</blockquote>}
          </article>
        ))}
      </div>
    </dialog>
  );
}
