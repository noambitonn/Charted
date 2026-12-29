import { StepsWindow } from './StepsWindow';
import { texts, type Language } from './text';

/** The share button, as an iPhone draws it. */
const SHARE = (
  <svg className="share" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M8 10H5V21H19V10H16M12 15V3M8 6.5 12 2.5 16 6.5" />
  </svg>
);

/** Explains how to open the game from an iPhone's Home Screen, without the browser's bars. */
export function HomeScreenGuide({ language, onClose }: { language: Language; onClose: () => void }) {
  const { fullScreen, tapShare, homeScreenSteps } = texts[language];
  const share = (
    <>
      {tapShare[0]}
      {SHARE}
      {tapShare[1]}
    </>
  );
  return <StepsWindow language={language} title={fullScreen} steps={[share, ...homeScreenSteps]} onClose={onClose} />;
}
