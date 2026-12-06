import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Scene from '../art/Scene.jsx';
import BlurImage from './BlurImage.jsx';
import Icon from './Icon.jsx';
import { cx } from '../../lib/cx.js';

export const MAX_PHOTOS = 8;

function Photo({ photo, alt, art, eager }) {
  return photo?.url
    ? <BlurImage key={photo.url} src={photo.url} blurhash={photo.blurhash} alt={alt} eager={eager} className="size-full" />
    : <Scene kind={art} />;
}

const arrow = 'absolute top-1/2 flex size-control-sm -translate-y-1/2 items-center justify-center rounded-pill bg-white text-text shadow-raised';

/** Main photo plus thumbnails, at most 8. With no photos, the illustration shows. Key it per record. */
export default function Gallery({ photos = [], title, art = 'tower' }) {
  const items = photos.slice(0, MAX_PHOTOS);
  const [index, setIndex] = useState(0);
  const move = (step) => setIndex((current) => (current + step + items.length) % items.length);
  const many = items.length > 1;

  return (
    <div
      className="space-y-3"
      role="group"
      aria-label={`Photos of ${title}`}
      onKeyDown={(event) => {
        if (!many) return;
        if (event.key === 'ArrowLeft') move(-1);
        if (event.key === 'ArrowRight') move(1);
      }}
    >
      <div className="relative aspect-property overflow-hidden rounded-image bg-surface">
        <Photo photo={items[index]} alt={items[index]?.alt || `${title}, photo ${index + 1}`} art={art} eager />
        {many && (
          <>
            <button type="button" aria-label="Previous photo" onClick={() => move(-1)} className={cx(arrow, 'left-3')}><Icon as={ChevronLeft} /></button>
            <button type="button" aria-label="Next photo" onClick={() => move(1)} className={cx(arrow, 'right-3')}><Icon as={ChevronRight} /></button>
            <p aria-live="polite" className="absolute bottom-3 right-3 flex min-h-badge items-center rounded-pill bg-white px-4 text-small tabular-nums">
              {index + 1} / {items.length}
            </p>
          </>
        )}
      </div>
      {many && (
        <ul className="grid grid-cols-4 gap-3">
          {items.map((photo, i) => (
            <li key={photo.url}>
              <button
                type="button"
                aria-label={`Show photo ${i + 1}`}
                aria-current={i === index}
                onClick={() => setIndex(i)}
                className={cx('block aspect-property w-full overflow-hidden rounded-image border p-1', i === index ? 'border-blue' : 'border-transparent')}
              >
                <span className="block size-full overflow-hidden rounded-image"><Photo photo={photo} alt="" art={art} /></span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
