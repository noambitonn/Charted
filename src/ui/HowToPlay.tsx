import { useEffect } from 'react';
import { Stage } from './Stage';
import { texts, type Language } from './text';

export function HowToPlay({ language = 'he', onClose }: { language?: Language; onClose: () => void }) {
  const text = texts[language];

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
      <div role="dialog" aria-modal="true" aria-label={text.howToPlay}>
        <h2>{text.howToPlay}</h2>
        <ol>
          {text.rules.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
        <button type="button" className="main" autoFocus onClick={onClose}>
          {text.gotIt}
        </button>
      </div>
    </Stage>
  );
}
