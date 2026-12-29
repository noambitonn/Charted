import { useEffect, type ReactNode } from 'react';
import { Stage } from './Stage';
import { texts, type Language } from './text';

interface Props {
  language: Language;
  title: string;
  steps: readonly ReactNode[];
  onClose: () => void;
}

/** A window on top of the screen, with numbered steps. */
export function StepsWindow({ language, title, steps, onClose }: Props) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <Stage language={language} className="how-to" bare overlay>
      <div className="backdrop" onClick={onClose} />
      <div role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        <ol>
          {steps.map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ol>
        <button type="button" className="main" autoFocus onClick={onClose}>
          {texts[language].gotIt}
        </button>
      </div>
    </Stage>
  );
}
