import { useEffect, useState } from 'react';

/**
 * How this device can hide the browser's bars. An iPhone allows it only for a game that was
 * opened from the Home Screen. Other touch devices can do it from a button.
 */
export type FullScreenWay = 'home-screen' | 'button' | null;

export interface Device {
  readonly userAgent: string;
  readonly touch: boolean;
  /** The bars are already hidden, for example when the game was opened from the Home Screen. */
  readonly full: boolean;
  /** The browser lets a page fill the screen. */
  readonly allowed: boolean;
}

export function fullScreenWay({ userAgent, touch, full, allowed }: Device): FullScreenWay {
  if (full) return null;
  if (/iPhone|iPod/.test(userAgent)) return 'home-screen';
  return touch && allowed ? 'button' : null;
}

/** On an iPhone, says whether the game was opened from the Home Screen. Other browsers do not have it. */
interface AppleNavigator extends Navigator {
  readonly standalone?: boolean;
}

function thisDevice(): Device {
  const matches = (query: string) => window.matchMedia(query).matches;
  return {
    userAgent: navigator.userAgent,
    touch: matches('(pointer: coarse)'),
    full:
      (navigator as AppleNavigator).standalone === true ||
      matches('(display-mode: standalone)') ||
      matches('(display-mode: fullscreen)') ||
      document.fullscreenElement != null,
    allowed: document.fullscreenEnabled === true,
  };
}

export function useFullScreenWay(): FullScreenWay {
  const [way, setWay] = useState<FullScreenWay>(null);
  useEffect(() => {
    const update = () => setWay(fullScreenWay(thisDevice()));
    update();
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);
  return way;
}

/** Call it from a tap. If the browser refuses, the game goes on inside it. */
export function fillScreen(): void {
  document.documentElement.requestFullscreen().catch(() => {});
}
