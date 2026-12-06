import BlurImage from '../ui/BlurImage.jsx';
import Eyebrow from '../ui/Eyebrow.jsx';
import { cx } from '../../lib/cx.js';

/**
 * photo: { url, blurhash } shows a dark photo banner; without one the title is plain text on the page.
 * eyebrow: { text, icon }.
 */
export default function PageHero({ title, text, photo, eyebrow, children }) {
  const dark = Boolean(photo?.url);
  return (
    <header
      data-hero-light={dark ? undefined : ''}
      className={cx(
        'relative pt-header',
        dark && 'on-dark flex min-h-hero-page items-end overflow-hidden bg-navy text-white',
      )}
    >
      {dark && (
        <>
          <div className="absolute inset-0">
            <BlurImage src={photo.url} blurhash={photo.blurhash} className="size-full" eager />
          </div>
          <div className="absolute inset-0 bg-scrim" />
        </>
      )}
      {dark ? (
        <div className="container-page relative pb-12">
          {eyebrow && <Eyebrow {...eyebrow} onDark className="mb-3" />}
          <h1 className="max-w-measure-heading break-words text-h1">{title}</h1>
          {text && <p className="mt-4 max-w-measure">{text}</p>}
          {children && <div className="mt-8 flex flex-wrap gap-3">{children}</div>}
        </div>
      ) : (
        // Same look as a section heading; the next section drops its top padding (index.css)
        <div className="container-page pb-heading pt-heading">
          <div className="space-y-3">
            {eyebrow && <Eyebrow {...eyebrow} />}
            <h1 className="max-w-measure-heading break-words text-h2">{title}</h1>
            {text && <p className="max-w-measure text-muted">{text}</p>}
          </div>
          {children && <div className="mt-6 flex flex-wrap gap-3">{children}</div>}
        </div>
      )}
    </header>
  );
}
