import type { ReactNode } from 'react';
import { HandButton } from '../components/HandButton';
import { Peep, type PeepKind, type PeepMood } from '../components/Peep';

export interface TextSlideData {
  dark?: boolean;
  prose?: boolean;
  tight?: boolean;
  lines: ReactNode[];
  cta: string;
  peep?: {
    kind: PeepKind;
    mood?: PeepMood;
    disguised?: boolean;
    facing?: 'left' | 'right' | 'front';
  };
}

export function TextSlide({ data, onNext }: { data: TextSlideData; onNext: () => void }) {
  return (
    <div
      className={`slide text-slide ${data.dark ? 'slide--dark' : ''} ${data.prose ? 'text-slide--prose' : ''} ${data.tight ? 'text-slide--tight' : ''}`}
    >
      {data.peep && (
        <div className="text-slide-peep">
          <Peep
            kind={data.peep.kind}
            mood={data.peep.mood ?? 'neutral'}
            disguised={data.peep.disguised}
            facing={data.peep.facing ?? 'right'}
            size={98}
          />
        </div>
      )}
      <div className="text-slide-copy">
        {data.lines.map((line, i) => (
          <p key={i} style={{ animationDelay: `${i * 120}ms` }}>
            {line}
          </p>
        ))}
      </div>
      <div className="text-slide-cta">
        <HandButton
          variant={data.dark ? 'gold' : 'outline'}
          size="lg"
          wide={Boolean(data.prose)}
          rays={!data.dark}
          onClick={onNext}
        >
          {data.cta}
        </HandButton>
      </div>
    </div>
  );
}
