import { ArrowDown, CalendarCheck, ChevronDown, ChevronUp, FileText, KeyRound, ListChecks, MessageSquareText, Sparkles } from 'lucide-react';
import Icon from '../ui/Icon.jsx';
import { toneText, tones } from '../ui/IconChip.jsx';
import { cx } from '../../lib/cx.js';

/** Picks an icon from the step title, so renamed steps still get one. */
const iconFor = (title) => {
  const t = title.toLowerCase();
  if (/need|tell|contact|enquir/.test(t)) return MessageSquareText;
  if (/shortlist|choose|select/.test(t)) return ListChecks;
  if (/visit/.test(t)) return CalendarCheck;
  if (/document|paper|legal/.test(t)) return FileText;
  if (/hand|key|possession/.test(t)) return KeyRound;
  return Sparkles;
};

/**
 * Arc from the centre of this step to the centre of the next one.
 * Steps sit edge to edge (padding, no gap), so w-full from left-1/2 lands exactly on the next centre.
 */
function Arc({ over }) {
  return (
    <span aria-hidden="true" className={cx('pointer-events-none absolute left-1/2 hidden h-10 w-full text-border-strong lg:block', over ? 'bottom-full' : 'top-full')}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="size-full fill-none stroke-current">
        <path d={over ? 'M0 38 C0 4 100 4 100 34' : 'M0 2 C0 36 100 36 100 6'} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <Icon as={over ? ChevronDown : ChevronUp} className={cx('absolute right-0 translate-x-1/2', over ? '-bottom-1' : '-top-1')} />
    </span>
  );
}

/** Numbered steps as short pills, joined by arrows that alternate above and below (stacked with down arrows on small screens). */
export default function StepFlow({ steps }) {
  return (
    <ol className="flex flex-col items-center lg:grid lg:grid-cols-5 lg:py-12">
      {steps.map((title, index) => {
        const last = index === steps.length - 1;
        return (
          <li key={title} className="relative flex w-full max-w-sm flex-col items-center lg:max-w-none lg:px-2">
            <div className={cx('flex w-full items-center justify-center gap-2 rounded-pill px-5 py-3 text-center lg:px-3 xl:px-5', last ? 'bg-navy text-white' : 'bg-surface')}>
              <span className={cx('flex items-center gap-2 text-small font-medium tabular-nums', last ? 'text-accent-on-dark' : toneText(tones[index % tones.length]))}>
                <Icon as={iconFor(title)} />
                <span className="lg:hidden xl:inline">{String(index + 1).padStart(2, '0')}</span>
              </span>
              <span className="whitespace-nowrap font-medium lg:text-small xl:text-body">{title}</span>
            </div>
            {!last && <Arc over={index % 2 === 0} />}
            {!last && <Icon as={ArrowDown} className="my-2 text-border-strong lg:hidden" />}
          </li>
        );
      })}
    </ol>
  );
}
