import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { frameIn } from './frame';
import { texts, type AroundName, type Language } from './text';

interface StageProps {
  language: Language;
  className?: string;
  /** Without the frame, so the screen fills the whole phone. */
  bare?: boolean;
  /** On top of another screen, which stays visible behind it. */
  overlay?: boolean;
  children: ReactNode;
}

/** The striped background and the cream panel around every game screen. */
export function Stage({ language, className, bare = false, overlay = false, children }: StageProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [frame, setFrame] = useState(() => frameIn(844, 390));
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      setFrame(frameIn(entry!.contentRect.width, entry!.contentRect.height));
    });
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`stage${bare ? ' bare' : ''}${overlay ? ' overlay' : ''}`} lang={language} dir={language === 'he' ? 'rtl' : 'ltr'}>
      <p className="turn-phone">{texts[language].turnPhone}</p>
      <div className="frame" style={{ width: frame.width, height: frame.height, transform: `scale(${frame.scale})` }}>
        <section className={className ? `panel ${className}` : 'panel'}>
          {!bare && [1, 2, 3, 4].map((corner) => <i key={corner} className="corner" aria-hidden="true" />)}
          {children}
        </section>
      </div>
    </div>
  );
}

interface ButtonProps {
  className?: string;
  /** Looks the same but does nothing yet. A press still calls `onClick`, so the screen can explain why. */
  waiting?: boolean;
  onClick: () => void;
  children: ReactNode;
}

/** The one action of a screen. On a computer it shows that Enter works too. */
export function MainButton({ className = '', waiting, onClick, children }: ButtonProps) {
  return (
    <button type="button" className={`main ${className}`} aria-disabled={waiting || undefined} onClick={onClick}>
      {children}
      <kbd aria-hidden="true">Enter</kbd>
    </button>
  );
}

/** A short phrase around a player's name, which keeps its own direction. */
export function Named({ phrase: [before, after], name }: { phrase: AroundName; name: string }) {
  return (
    <>
      {before}
      <bdi>{name}</bdi>
      {after}
    </>
  );
}

export interface Score {
  readonly name: string;
  readonly cards: number;
}

export function ScoreStrip({ players, current, target }: { players: readonly Score[]; current: number; target: number }) {
  return (
    <ul className="scores-strip">
      {players.map(({ name, cards }, i) => (
        <li key={name} className={i === current ? 'current' : undefined}>
          <bdi>{name}</bdi> <span dir="ltr">{cards}/{target}</span>
        </li>
      ))}
    </ul>
  );
}
