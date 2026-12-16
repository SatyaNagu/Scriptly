import { useSyncExternalStore } from 'react';
import { getVersion, st, subscribe } from './studio';

/** The studio's state, for a component to draw from. The component draws again whenever the studio says it changed. */
export function useStudio() {
  useSyncExternalStore(subscribe, getVersion);
  return st;
}
