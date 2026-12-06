import { cx } from '../../lib/cx.js';

/** Grey placeholder block with a gentle pulse (still under reduced motion). */
export default function Skeleton({ className }) {
  return <span aria-hidden="true" className={cx('block animate-shimmer rounded-image bg-surface', className)} />;
}

export function CardSkeleton() {
  return (
    <div className="flex gap-3 rounded-card bg-surface p-inset md:flex-col">
      <Skeleton className="aspect-portrait w-2/5 bg-white md:aspect-property md:w-full" />
      <div className="flex flex-1 flex-col gap-2 p-1 md:p-3">
        <Skeleton className="h-5 w-1/2 bg-white" />
        <Skeleton className="h-4 w-4/5 bg-white" />
        <Skeleton className="h-4 w-2/3 bg-white" />
      </div>
    </div>
  );
}
