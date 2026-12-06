import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquare, RotateCcw, Send, X } from 'lucide-react';
import Icon from '../ui/Icon.jsx';
import Button from '../ui/Button.jsx';
import { useSite } from '../../data/SiteData.jsx';
import { useContact } from '../../hooks/useContact.js';
import { useSwipeDismiss } from '../../hooks/useSwipeDismiss.js';
import { greeting, initialState, leadMessage, reply } from '../../lib/chatbot.js';
import { cx } from '../../lib/cx.js';

const palette = [
  { text: 'text-pop-blue', border: 'border-pop-blue', fill: 'bg-pop-blue', onFill: 'text-white' },
  { text: 'text-pop-green', border: 'border-pop-green', fill: 'bg-pop-green', onFill: 'text-white' },
  { text: 'text-pop-yellow', border: 'border-pop-yellow-mark', fill: 'bg-pop-yellow-mark', onFill: 'text-text' },
  { text: 'text-pop-red', border: 'border-pop-red', fill: 'bg-pop-red', onFill: 'text-white' },
];
const colour = (i) => palette[i % palette.length];

function Progress({ step }) {
  return (
    <div className="space-y-1" aria-label={`Question ${step.index} of ${step.total}`}>
      <p className="text-small tabular-nums text-muted">Question {step.index} of {step.total}</p>
      <div className="flex gap-1" aria-hidden="true">
        {Array.from({ length: step.total }, (_, i) => (
          <span key={i} className={cx('h-1 flex-1', i < step.index ? colour(i).fill : 'bg-surface')} />
        ))}
      </div>
    </div>
  );
}

function BotMessage({ message, latest, onQuick, wa, call }) {
  const send = message.lead ? wa(leadMessage(message.lead, window.location.origin)) : null;
  const accent = colour((message.step?.index ?? 1) - 1);
  return (
    <div className="space-y-2">
      {message.step && <Progress step={message.step} />}
      <p className={cx('whitespace-pre-line border-l-2 bg-white py-1 pl-3 text-small', accent.border)}>{message.text}</p>
      {message.listings?.map((l) => (
        <Link key={l.ref} to={`/properties/${l.ref}`} viewTransition className="block border px-3 py-2 text-small hover:border-pop-blue">
          <span className="block font-medium tabular-nums text-pop-green">{l.price}</span>
          <span className="block">{l.title}</span>
          {l.meta && <span className="block text-muted">{l.meta}</span>}
          <span className="block tabular-nums text-muted">{l.ref}</span>
        </Link>
      ))}
      {message.lead && (send
        ? <Button href={send} variant="whatsapp" size="sm">Send on WhatsApp</Button>
        : call
          ? <Button href={call} size="sm">Call us</Button>
          : <p className="text-small text-muted">Our contact details are being added. Please check back soon.</p>)}
      {message.actions?.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {message.actions.map((a) => (
            <Button key={a.label} size="sm" variant="outline" {...(a.to ? { to: a.to } : { href: a.href })}>{a.label}</Button>
          ))}
        </div>
      )}
      {latest && message.quick && (
        <div className="flex flex-wrap gap-2 pt-1">
          {message.quick.map((q, i) => (
            <button
              key={q}
              type="button"
              onClick={() => onQuick(q)}
              className={cx('min-h-control-sm rounded-chip px-3 text-small font-medium transition-opacity hover:opacity-85', colour(i).fill, colour(i).onFill)}
            >
              {q}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Rule-based assistant, bottom right. Square and playful. The chat lives only in this tab. */
export default function ChatBot() {
  const data = useSite();
  const { wa, call } = useContact();
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState(() => [greeting()]);
  const [state, setState] = useState(initialState);
  const [input, setInput] = useState('');
  const end = useRef(null);
  const field = useRef(null);
  const panel = useRef(null);
  const swipe = useSwipeDismiss(panel, { direction: 'down', onDismiss: () => setOpen(false) });

  useEffect(() => {
    if (!open) return;
    end.current?.scrollIntoView({ block: 'end' });
    if (window.matchMedia('(pointer: fine)').matches) field.current?.focus();
  }, [log, open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const send = (text) => {
    const value = text.trim();
    if (!value) return;
    const result = reply(value, state, data);
    setLog((current) => [...current, { from: 'user', text: value }, ...result.messages]);
    setState(result.state);
    setInput('');
  };

  const restart = () => {
    setLog([greeting()]);
    setState(initialState);
  };

  const placeholder = { name: 'Your name', phone: 'Your phone number' }[state.pending] ?? 'Type, or tap an option';

  return (
    <div className="ui-sharp">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        aria-expanded={open}
        className="above-actionbar fab-safe fixed bottom-6 right-6 z-fab flex size-fab flex-col items-center justify-center overflow-hidden border bg-white text-pop-blue shadow-float"
      >
        <Icon as={open ? X : MessageSquare} large />
        <span className="absolute inset-x-0 bottom-0 flex h-1" aria-hidden="true">
          {palette.map((p) => <span key={p.fill} className={cx('flex-1', p.fill)} />)}
        </span>
      </button>

      <section
        ref={panel}
        aria-label="Chat assistant"
        inert={open ? undefined : ''}
        className={cx(
          'chat-panel fixed inset-x-0 z-chat flex h-chat-h flex-col border bg-white shadow-float transition-all duration-sheet sm:left-auto sm:right-6 sm:w-chat-w',
          'max-sm:bottom-0 max-sm:pb-safe',
          open ? 'visible translate-y-0 opacity-100' : 'invisible translate-y-full opacity-0 sm:translate-y-4',
        )}
      >
        <header {...swipe} className="touch-none border-b px-4 pb-3 pt-2">
          <span aria-hidden="true" className="mx-auto mb-2 block h-1 w-10 bg-border sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="grid size-control-sm grid-cols-2 gap-1 p-2" aria-hidden="true">
                {palette.map((p) => <span key={p.fill} className={p.fill} />)}
              </span>
              <div>
                <h2 className="text-body font-medium">Shakrial Assistant</h2>
                <p className="text-small text-muted">A few quick questions, then your matches</p>
              </div>
            </div>
            <div className="flex">
              <button type="button" onClick={restart} aria-label="Start over" className="flex size-control-sm items-center justify-center text-muted hover:text-text">
                <Icon as={RotateCcw} />
              </button>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close chat" className="flex size-control-sm items-center justify-center text-muted hover:text-text">
                <Icon as={X} />
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto overscroll-contain p-4" aria-live="polite">
          {log.map((message, i) => (
            message.from === 'user'
              ? <p key={i} className="ml-auto w-fit max-w-full bg-navy px-3 py-2 text-small text-white">{message.text}</p>
              : <BotMessage key={i} message={message} latest={i === log.length - 1} onQuick={send} wa={wa} call={call} />
          ))}
          <div ref={end} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(input); }} className="flex gap-2 border-t p-3">
          <label htmlFor="chat-input" className="sr-only">Type your message</label>
          <input
            id="chat-input"
            ref={field}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={300}
            autoComplete="off"
            inputMode={state.pending === 'phone' ? 'tel' : 'text'}
            placeholder={placeholder}
            className="h-control-sm min-w-0 flex-1 border border-border-strong px-3 text-small"
          />
          <button type="submit" aria-label="Send" className="flex size-control-sm shrink-0 items-center justify-center bg-blue text-white">
            <Icon as={Send} />
          </button>
        </form>
      </section>
    </div>
  );
}
