import { StepsWindow } from './StepsWindow';
import { texts, type Language } from './text';

export function HowToPlay({ language = 'he', onClose }: { language?: Language; onClose: () => void }) {
  const { howToPlay, rules } = texts[language];
  return <StepsWindow language={language} title={howToPlay} steps={rules} onClose={onClose} />;
}
