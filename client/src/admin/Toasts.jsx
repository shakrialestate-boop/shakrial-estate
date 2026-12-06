import { useCallback, useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import Icon from '../components/ui/Icon.jsx';
import { cx } from '../lib/cx.js';
import { api } from '../lib/api.js';
import { tone } from './ui.jsx';

const DURATION = 6000; // matches --toast-time

/** Toasts plus delayed deletes: a delete waits 6 seconds so it can be undone. */
export function useToastsAndDeletes() {
  const [toasts, setToasts] = useState([]);
  const pending = useRef(new Map());

  const dismiss = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);

  const toast = useCallback((options) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((list) => [...list.slice(-2), { id, color: 'blue', ...options }]);
    setTimeout(() => dismiss(id), options.duration ?? DURATION);
    return id;
  }, [dismiss]);

  /** Removes now in the UI (restore() puts it back), deletes on the server after the undo window. */
  const scheduleDelete = useCallback(({ label, url, restore }) => {
    const key = `${url}-${Date.now()}`;
    let toastId;
    const timer = setTimeout(async () => {
      pending.current.delete(key);
      try {
        await api(url, { method: 'DELETE' });
      } catch (error) {
        restore?.();
        toast({ message: `Could not delete "${label}": ${error.message}`, color: 'red' });
      }
    }, DURATION);
    pending.current.set(key, { timer, url });
    toastId = toast({
      message: `Deleted "${label}"`,
      color: 'red',
      countdown: true,
      action: {
        label: 'Undo',
        onClick: () => {
          clearTimeout(timer);
          pending.current.delete(key);
          restore?.();
          dismiss(toastId);
          toast({ message: `Restored "${label}"`, color: 'green', duration: 2500 });
        },
      },
    });
  }, [toast, dismiss]);

  /** Sends any waiting deletes now (closing the tab, logging out). */
  const flush = useCallback(() => {
    for (const { timer, url } of pending.current.values()) {
      clearTimeout(timer);
      fetch(`/api${url}`, { method: 'DELETE', credentials: 'same-origin', keepalive: true }).catch(() => {});
    }
    pending.current.clear();
  }, []);

  useEffect(() => {
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, [flush]);

  return { toasts, toast, dismiss, scheduleDelete, flush };
}

export function ToastStack({ toasts, dismiss }) {
  return (
    <div aria-live="polite" className="fab-safe fixed inset-x-4 bottom-4 z-toast flex flex-col items-center gap-2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2">
      {toasts.map((t) => (
        <div key={t.id} role="status" className="relative flex w-full min-w-0 items-center gap-3 overflow-hidden border bg-white py-2 pl-4 pr-2 shadow-float sm:w-chat-w">
          <span className={cx('absolute inset-y-0 left-0 w-1', tone(t.color).bar)} aria-hidden="true" />
          <p className="flex-1 text-small">{t.message}</p>
          {t.action && (
            <button type="button" onClick={t.action.onClick} className={cx('min-h-control-sm px-3 text-small font-medium', tone(t.color).text)}>
              {t.action.label}
            </button>
          )}
          <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss" className="flex size-control-sm items-center justify-center text-muted">
            <Icon as={X} />
          </button>
          {t.countdown && <span aria-hidden="true" className={cx('absolute inset-x-0 bottom-0 h-1 origin-left animate-countdown', tone(t.color).bar)} />}
        </div>
      ))}
    </div>
  );
}
