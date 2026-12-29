import { Boombox, DiscoBall, LooseTape, Microphone } from './OpeningArt';
import { Stage } from './Stage';
import { texts, type Language } from './text';

const STARS = [
  { left: '46.6%', top: '31%', size: '2.6%' },
  { left: '90.2%', top: '30.5%', size: '1.9%' },
  { left: '48.4%', top: '64.5%', size: '1.7%' },
  { left: '88.7%', top: '64.5%', size: '2.4%' },
  { left: '63.6%', top: '5%', size: '2%' },
  { left: '74%', top: '4%', size: '1.7%' },
];

const DOTS = [
  { left: '55.3%', top: '80%', size: '0.6%' },
  { left: '74.3%', top: '64.8%', size: '0.95%' },
  { left: '91.7%', top: '64%', size: '0.7%' },
  { left: '50%', top: '32.8%', size: '0.6%' },
  { left: '44.8%', top: '23.3%', size: '0.5%' },
  { left: '42.8%', top: '37.7%', size: '0.95%' },
  { left: '94.2%', top: '53.3%', size: '0.95%' },
  { left: '67.4%', top: '84.6%', size: '0.7%' },
];

interface Props {
  language?: Language;
  onStart: () => void;
  onHowToPlay: () => void;
}

export function OpeningScreen({ language = 'he', onStart, onHowToPlay }: Props) {
  const text = texts[language];
  return (
    <Stage language={language} className="opening" bare>
      <div className="poster" dir="ltr">
        <Boombox />
        <LooseTape />
        <DiscoBall />
        <Microphone />
        {[...STARS, ...DOTS].map(({ left, top, size }, i) => (
          <span
            key={i}
            className={i < STARS.length ? 'twinkle' : 'twinkle dot'}
            style={{ left, top, width: size, animationDelay: `${i * -0.7}s` }}
          />
        ))}
        <h1>CHARTED</h1>
        <div className="buttons" dir={language === 'he' ? 'rtl' : 'ltr'}>
          <button type="button" className="main" onClick={onStart}>
            {text.startGame}
          </button>
          <button type="button" className="quiet" onClick={onHowToPlay}>
            {text.howToPlay}
          </button>
        </div>
      </div>
    </Stage>
  );
}
