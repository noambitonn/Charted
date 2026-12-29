import { Notes, Sign, Walkman } from './OpeningArt';
import { Stage } from './Stage';
import { texts, type Language } from './text';

/** Small lights that go on and off around the sign, in percent of the poster. */
const LIGHTS = [
  { left: 55.3, top: 80.3, size: 0.59, delay: 1.1 },
  { left: 77.6, top: 64.6, size: 0.47, delay: 1.8 },
  { left: 91.7, top: 64.1, size: 0.71, delay: 1.7 },
  { left: 52.6, top: 96.7, size: 0.95, delay: 1.6 },
  { left: 74.3, top: 64.9, size: 0.95, delay: 1.9 },
  { left: 50.1, top: 32.8, size: 0.59, delay: 2.6 },
  { left: 72.6, top: 53.6, size: 0.47, delay: 2 },
  { left: 44.8, top: 23.3, size: 0.47, delay: 0.9 },
  { left: 42.8, top: 37.7, size: 0.95, delay: 1.8 },
  { left: 94.2, top: 53.3, size: 0.95, delay: 1.2 },
  { left: 89.6, top: 78.2, size: 0.95, delay: 2.9 },
  { left: 49.1, top: 50.5, size: 0.47, delay: 0.1 },
  { left: 71, top: 31, size: 0.71, delay: 2.9 },
  { left: 67.4, top: 84.6, size: 0.71, delay: 1.3 },
];

interface Props {
  language?: Language;
  /** Given only when there is a saved game. */
  onContinue?: () => void;
  onStart: () => void;
  onHowToPlay: () => void;
  onSwitchLanguage: () => void;
  /** Given only when the browser's bars can be hidden. */
  onFullScreen?: () => void;
}

export function OpeningScreen({ language = 'he', onContinue, onStart, onHowToPlay, onSwitchLanguage, onFullScreen }: Props) {
  const text = texts[language];
  const other = language === 'he' ? 'en' : 'he';
  return (
    <Stage language={language} className="opening" bare>
      <div className="poster" dir="ltr">
        {LIGHTS.map(({ left, top, size, delay }, i) => (
          <span
            key={i}
            className="light"
            style={{ left: `${left}%`, top: `${top}%`, width: `${size}%`, animationDelay: `${delay}s` }}
          />
        ))}
        <Walkman />
        <Notes />
        <Sign />
        <div className="buttons" dir={language === 'he' ? 'rtl' : 'ltr'}>
          <button type="button" className="main" onClick={onStart}>
            {onContinue ? text.newGame : text.startGame}
          </button>
          {onContinue && (
            <button type="button" className="quiet" onClick={onContinue}>
              {text.continueGame}
            </button>
          )}
          <button type="button" className="quiet" onClick={onHowToPlay}>
            {text.howToPlay}
          </button>
        </div>
      </div>
      {onFullScreen && (
        <button type="button" className="corner-button full-screen" onClick={onFullScreen}>
          {text.fullScreen}
        </button>
      )}
      <button
        type="button"
        className="corner-button language"
        lang={other}
        aria-label={other === 'en' ? 'English' : 'עברית'}
        onClick={onSwitchLanguage}
      >
        {other === 'en' ? 'EN' : 'עב'}
      </button>
    </Stage>
  );
}
