import { useLayoutEffect } from 'react';

/**
 * The page this app replaces drew its dots, scene buttons and cast cards anew with every plan, so a button in them
 * never kept the keyboard after it was pressed: Space went on meaning play or pause, not "press that button again".
 * React keeps the same buttons on the page, so the keyboard is taken off them here whenever the old page would have
 * drawn them anew.
 */
export function useLetGo(part: () => HTMLElement | null, ...drawnAnew: unknown[]) {
  useLayoutEffect(() => {
    const held = document.activeElement;
    if (held instanceof HTMLElement && part()?.contains(held)) held.blur();
  }, drawnAnew);
}
