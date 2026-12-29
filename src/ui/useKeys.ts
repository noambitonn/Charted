import { useEffect } from 'react';

/** Calls `onKey` for keys pressed on a computer. It returns true when it used the key. */
export function useKeys(onKey: (key: string) => boolean): void {
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      if (!event.key.startsWith('Arrow')) {
        // A button that has the focus handles Enter and Space by itself.
        if (event.repeat || event.target instanceof HTMLButtonElement) return;
      }
      if (onKey(event.key)) event.preventDefault();
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  });
}

export const isPressKey = (key: string) => key === 'Enter' || key === ' ';
