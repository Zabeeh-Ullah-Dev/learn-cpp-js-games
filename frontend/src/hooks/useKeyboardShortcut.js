import { useEffect } from 'react';

/**
 * Registers a global Cmd/Ctrl + key keyboard shortcut and cleans up on unmount.
 */
export function useKeyboardShortcut(key, callback) {
  useEffect(() => {
    const normalized = key.toLowerCase();
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === normalized) {
        event.preventDefault();
        callback();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [key, callback]);
}
