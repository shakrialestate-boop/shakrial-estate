import { useRef } from 'react';

/**
 * Swipe a sheet away with a finger. direction: 'up' (top sheet) or 'down' (bottom sheet).
 * While dragging, the sheet follows the finger. On release it either dismisses or
 * springs back; both use the sheet's own CSS transition, so a new touch can interrupt it.
 * Returns pointer handlers to spread on the drag area.
 */
export function useSwipeDismiss(sheetRef, { direction = 'down', onDismiss, threshold = 80 }) {
  const drag = useRef(null);
  const sign = direction === 'up' ? -1 : 1;

  const end = (event) => {
    const state = drag.current;
    const sheet = sheetRef.current;
    if (!state || !sheet) return;
    drag.current = null;
    const distance = (event.clientY - state.y) * sign;
    const speed = distance / Math.max(1, event.timeStamp - state.t);
    sheet.style.transition = '';
    sheet.style.transform = '';
    if (distance > threshold || speed > 0.6) onDismiss();
  };

  return {
    onPointerDown(event) {
      if (event.pointerType === 'mouse' || !sheetRef.current) return;
      drag.current = { y: event.clientY, t: event.timeStamp };
      sheetRef.current.style.transition = 'none';
    },
    onPointerMove(event) {
      if (!drag.current || !sheetRef.current) return;
      const distance = Math.max(0, (event.clientY - drag.current.y) * sign);
      sheetRef.current.style.transform = `translateY(${distance * sign}px)`;
    },
    onPointerUp: end,
    onPointerCancel: end,
  };
}
