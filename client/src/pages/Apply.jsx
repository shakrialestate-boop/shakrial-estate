import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, ArrowRight, Building2, CalendarCheck, Check, HardHat, Home, KeyRound, MessageCircle, Pencil, Phone, RotateCcw, Tag, TrendingUp,
} from 'lucide-react';
import PageHero from '../components/layout/PageHero.jsx';
import Section from '../components/ui/Section.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import Chip from '../components/ui/Chip.jsx';
import Field from '../components/ui/Field.jsx';
import Icon from '../components/ui/Icon.jsx';
import IconChip, { tones } from '../components/ui/IconChip.jsx';
import { applyPage } from '../data/content.js';
import { useSite } from '../data/SiteData.jsx';
import { useContact } from '../hooks/useContact.js';
import { useTitle } from '../hooks/useTitle.js';
import { OTHER_AREA, NOT_SURE, answer, answersFromLink, buildMessage, pathFor, summaryOf, wantsExactLocation } from '../lib/applyFlow.js';
import { cx } from '../lib/cx.js';

const serviceIcons = { buy: Home, sell: Tag, rent: KeyRound, rentout: Building2, build: HardHat, invest: TrendingUp, visit: CalendarCheck };
const ADVANCE_DELAY = 180; // long enough to see the choice light up

function OptionButton({ option, selected, onPick, index, look }) {
  if (look === 'cards') {
    return (
      <button
        type="button"
        onClick={onPick}
        aria-pressed={selected}
        className={cx(
          'flex w-full items-center gap-4 rounded-card border bg-white p-4 text-left transition md:p-card',
          selected ? 'border-navy shadow-raised' : 'border-transparent hover:border-text',
        )}
      >
        <IconChip icon={serviceIcons[option.value] ?? Home} tone={tones[index % tones.length]} on="white" />
        <span className="min-w-0 flex-1">
          <span className="block text-title">{option.label}</span>
          {option.hint && <span className="mt-1 block text-small text-muted">{option.hint}</span>}
        </span>
        <Icon as={selected ? Check : ArrowRight} className={selected ? 'text-pop-green' : 'text-muted'} />
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={selected}
      className={cx(
        'flex min-h-control w-full items-center justify-between gap-3 rounded-card border px-4 py-3 text-left transition md:px-5',
        selected ? 'border-navy bg-navy text-white' : 'border-transparent bg-white hover:border-text',
      )}
    >
      <span className="min-w-0">
        <span className="block text-body font-regular">{option.label}</span>
        {option.hint && <span className={cx('mt-1 block text-small', selected ? 'text-on-dark-muted' : 'text-muted')}>{option.hint}</span>}
      </span>
      {selected && <Icon as={Check} />}
    </button>
  );
}

/** Rows stay full where possible: 4 or 8 choices sit in fours, 3, 5 or 6 in threes. */
const columnsFor = (count) => (count <= 2 ? '' : [3, 5, 6, 9].includes(count) ? 'md:grid-cols-3' : 'md:grid-cols-4');

function OptionGrid({ step, current, onPick }) {
  const hinted = step.options.some((opt) => opt.hint);
  return (
    <ul
      className={cx(
        'grid gap-3',
        step.look === 'cards' ? 'sm:grid-cols-2 xl:grid-cols-3'
          : hinted ? 'sm:grid-cols-2'
            // Area names run long: never more than three across
            : step.look === 'location' ? 'grid-cols-2 md:grid-cols-3'
              : cx('grid-cols-2', columnsFor(step.options.length)),
      )}
    >
      {step.options.map((option, i) => (
        <li key={option.value} className="flex">
          <OptionButton option={option} index={i} look={step.look} selected={current?.value === option.value} onPick={() => onPick(option)} />
        </li>
      ))}
    </ul>
  );
}

/** Pick an area. "Somewhere else" asks for its name; sellers and owners can add the exact spot. */
function LocationStep({ step, current, answers, onAnswer }) {
  const exactWanted = wantsExactLocation(answers);
  const [chosen, setChosen] = useState(current?.value ?? '');
  const [area, setArea] = useState(current?.value === OTHER_AREA ? current.label : '');
  const [exact, setExact] = useState(current?.detail ?? '');
  const [error, setError] = useState('');
  const needsDetails = chosen && chosen !== NOT_SURE && (chosen === OTHER_AREA || exactWanted);

  const pick = (option) => {
    setError('');
    setChosen(option.value);
    if (option.value === NOT_SURE || (option.value !== OTHER_AREA && !exactWanted)) {
      onAnswer({ value: option.value, label: option.label });
    }
  };

  const confirm = (event) => {
    event.preventDefault();
    if (chosen === OTHER_AREA && !area.trim()) {
      setError('Please enter the area name.');
      return;
    }
    const label = chosen === OTHER_AREA ? area.trim() : chosen;
    onAnswer({ value: chosen, label, ...(exact.trim() && { detail: exact.trim() }) }, { advanceNow: true });
  };

  return (
    <div className="space-y-6">
      <OptionGrid step={step} current={{ value: chosen }} onPick={pick} />
      {needsDetails && (
        <form onSubmit={confirm} noValidate className="animate-step-in space-y-4 rounded-card bg-white p-4 md:p-card">
          {chosen === OTHER_AREA && (
            <Field label="Area name" placeholder="e.g. Gulberg Greens, Islamabad" value={area} onChange={(e) => setArea(e.target.value)} error={error} autoFocus />
          )}
          {exactWanted && (
            <Field
              label="Exact location (optional)"
              placeholder="Block, street or plot number"
              value={exact}
              onChange={(e) => setExact(e.target.value)}
              autoFocus={chosen !== OTHER_AREA}
            />
          )}
          <Button type="submit" iconAfter={ArrowRight}>Continue</Button>
        </form>
      )}
    </div>
  );
}

function ContactStep({ onSubmit, initial, canWhatsapp }) {
  const notesId = useId();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const set = (key) => (event) => setValues((v) => ({ ...v, [key]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (!values.name.trim()) next.name = 'Please enter your name.';
    if (values.phone.replace(/\D/g, '').length < 10) next.phone = 'Please enter a valid phone number.';
    setErrors(next);
    if (!Object.keys(next).length) onSubmit(values);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Your name" autoComplete="name" value={values.name} onChange={set('name')} error={errors.name} />
        <Field label="Phone number" type="tel" inputMode="tel" autoComplete="tel" placeholder="03XX XXXXXXX" value={values.phone} onChange={set('phone')} error={errors.phone} />
      </div>
      <div>
        <p className="mb-2 text-label text-muted">Best way to reach you</p>
        <div role="group" aria-label="Best way to reach you" className="flex flex-wrap gap-2">
          {['WhatsApp', 'Phone call'].map((via) => (
            <Chip key={via} active={values.via === via} onClick={() => setValues((v) => ({ ...v, via }))}>{via}</Chip>
          ))}
        </div>
      </div>
      <div>
        <label htmlFor={notesId} className="mb-2 block text-label text-muted">Anything else? (optional)</label>
        <textarea
          id={notesId}
          rows={3}
          value={values.notes}
          onChange={set('notes')}
          className="w-full rounded-multi border border-border-strong bg-white px-6 py-4 text-body text-text placeholder:text-muted"
        />
      </div>
      <div className="space-y-3">
        <Button type="submit" variant="accent" icon={canWhatsapp ? MessageCircle : undefined} iconAfter={canWhatsapp ? undefined : ArrowRight} className="w-full sm:w-auto">
          {canWhatsapp ? 'Send My Request' : 'Done'}
        </Button>
        {canWhatsapp && <p className="text-small text-muted">{applyPage.privacy}</p>}
      </div>
    </form>
  );
}

function Summary({ rows, about, onEdit, className }) {
  if (!rows.length && !about) return null;
  return (
    <dl className={cx('space-y-3', className)}>
      {about && (
        <div>
          <dt className="text-small text-muted">About</dt>
          <dd className="text-body font-regular">{about}</dd>
        </div>
      )}
      {rows.map((row) => (
        <div key={row.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <dt className="text-small text-muted">{row.label}</dt>
            <dd className="break-words text-body font-regular">{row.value}</dd>
          </div>
          <button type="button" onClick={() => onEdit(row.id)} aria-label={`Change ${row.label}`} className="flex size-control-sm shrink-0 items-center justify-center rounded-pill text-muted transition-colors hover:bg-surface hover:text-text">
            <Icon as={Pencil} />
          </button>
        </div>
      ))}
    </dl>
  );
}

export default function Apply() {
  useTitle(applyPage.title);
  const { societies, projects } = useSite();
  const { wa, call, phone } = useContact();
  const [params] = useSearchParams();
  const about = (params.get('about') ?? '').slice(0, 160);
  const ctx = useMemo(() => ({ societies, projects, about }), [societies, projects, about]);

  const [answers, setAnswers] = useState(() => answersFromLink(params, ctx));
  const path = pathFor(answers, ctx);
  // Links like /apply?need=sell start at the first question not already answered
  const [index, setIndex] = useState(() => Math.max(0, path.findIndex((s) => !answers[s.id])));
  const [contact, setContact] = useState({ name: '', phone: '', via: 'WhatsApp', notes: '' });
  const [sent, setSent] = useState(null); // { link } once submitted

  const step = path[Math.min(index, path.length - 1)];
  // Before a service is picked the path is unknown: show a typical length so the bar does not read "1 of 2"
  const bar = answers.need ? path : pathFor({ need: { value: 'buy' } }, ctx);
  const rows = summaryOf(answers, ctx);
  const panel = useRef(null);
  const heading = useRef(null);
  const timer = useRef(null);
  const mounted = useRef(false);

  // Each new step: move focus to its question, and bring the panel back into view on phones
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    heading.current?.focus({ preventScroll: true });
    const top = panel.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) panel.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [step?.id, sent]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const goTo = (stepId) => {
    clearTimeout(timer.current);
    const i = path.findIndex((s) => s.id === stepId);
    if (i >= 0) setIndex(i);
    setSent(null);
  };

  const choose = (choice, { advanceNow = false } = {}) => {
    clearTimeout(timer.current);
    const next = answer(answers, step.id, choice, ctx);
    setAnswers(next);
    const advance = () => setIndex(pathFor(next, ctx).findIndex((s) => s.id === step.id) + 1);
    if (advanceNow) advance();
    else timer.current = setTimeout(advance, ADVANCE_DELAY);
  };

  const submit = (values) => {
    setContact(values);
    const link = wa(buildMessage(answers, values, ctx));
    if (link) window.open(link, '_blank', 'noopener,noreferrer');
    setSent({ link });
  };

  const restart = () => {
    setAnswers({});
    setIndex(0);
    setSent(null);
  };

  return (
    <>
      <PageHero title={applyPage.title} text={applyPage.text} />
      <Section>
        <div className="grid items-start gap-grid lg:grid-cols-3">
          <div ref={panel} className="scroll-mt-header rounded-panel bg-surface p-panel lg:col-span-2">
            {sent ? (
              <div key="sent" className="animate-step-in space-y-5">
                <IconChip icon={Check} tone="green" on="surface" />
                <h2 ref={heading} tabIndex={-1} className="text-h3 outline-none">
                  {sent.link ? applyPage.sentTitle : applyPage.callTitle}
                </h2>
                <p className="max-w-measure text-muted">{sent.link ? applyPage.sentText : applyPage.callText}</p>
                <Summary rows={rows} about={about} onEdit={goTo} className="rounded-card bg-white p-4 md:p-card lg:hidden" />
                <div className="flex flex-wrap gap-3">
                  {sent.link && <Button href={sent.link} variant="whatsapp" icon={MessageCircle}>Open WhatsApp Again</Button>}
                  {call && <Button href={call} variant={sent.link ? 'outline' : 'primary'} icon={Phone}>{sent.link ? 'Call Us' : phone}</Button>}
                  <Button variant="outline" icon={RotateCcw} onClick={restart}>Start Over</Button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-center justify-between gap-4">
                  {index > 0 ? (
                    <button type="button" onClick={() => goTo(path[index - 1].id)} className="inline-flex min-h-control-sm items-center gap-2 rounded-pill pr-3 text-small transition-colors hover:text-pop-blue">
                      <Icon as={ArrowLeft} /> Back
                    </button>
                  ) : <span />}
                  <p className="text-small tabular-nums text-muted" aria-live="polite">
                    Step {index + 1}{answers.need && ` of ${path.length}`}
                  </p>
                </div>
                <ol aria-hidden="true" className="mb-8 flex gap-1">
                  {bar.map((s, i) => (
                    <li key={s.id} className={cx('h-1 flex-1 rounded-pill transition-colors duration-base', i <= index ? 'bg-navy' : 'bg-border')} />
                  ))}
                </ol>

                {rows.length > 0 && (
                  <ul aria-label="Your answers" className="mb-6 flex flex-wrap gap-2 lg:hidden">
                    {about && <li className="rounded-pill bg-white px-3 py-1 text-small text-muted">{about}</li>}
                    {rows.map((row) => (
                      <li key={row.id}>
                        <button type="button" onClick={() => goTo(row.id)} aria-label={`${row.label}: ${row.value}. Change`} className="rounded-pill bg-white px-3 py-1 text-small transition-colors hover:bg-navy hover:text-white">
                          {row.value}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <div key={step.id} className="animate-step-in">
                  <h2 ref={heading} tabIndex={-1} className="text-h3 outline-none">{step.title}</h2>
                  {step.hint && <p className="mt-2 text-muted">{step.hint}</p>}
                  <div className="mt-6">
                    {step.look === 'contact' ? (
                      <ContactStep onSubmit={submit} initial={contact} canWhatsapp={Boolean(wa(''))} />
                    ) : step.look === 'location' ? (
                      <LocationStep step={step} current={answers[step.id]} answers={answers} onAnswer={choose} />
                    ) : (
                      <OptionGrid step={step} current={answers[step.id]} onPick={choose} />
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          <aside aria-label="Your request" className="hidden lg:sticky lg:top-header lg:block">
            <Card tone="outline" className="space-y-5 p-card">
              <h2 className="text-title">Your request</h2>
              {rows.length || about
                ? <Summary rows={rows} about={about} onEdit={goTo} />
                : <p className="text-small text-muted">Your answers will appear here as you go.</p>}
              {call && (
                <p className="border-t pt-5 text-small text-muted">
                  Prefer to talk? <a href={call} className="text-blue underline">Call {phone}</a>
                </p>
              )}
            </Card>
          </aside>
        </div>
      </Section>
    </>
  );
}
