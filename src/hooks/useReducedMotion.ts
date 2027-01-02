import { useSyncExternalStore } from 'react';
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)');
function subscribe(listener: () => void) {
  const media = reduced();
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}
export function useReducedMotion() {
  return useSyncExternalStore(subscribe, () => reduced().matches);
}
