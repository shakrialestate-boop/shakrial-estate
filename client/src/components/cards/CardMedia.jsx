import Scene from '../art/Scene.jsx';
import BlurImage from '../ui/BlurImage.jsx';
import { cx } from '../../lib/cx.js';

/** Real photo ({ url, blurhash }) when there is one, otherwise the site illustration. */
export default function CardMedia({ photo, art, alt, ratio, children, className }) {
  return (
    <div className={cx('relative overflow-hidden rounded-image', ratio, className)}>
      <div className="zoom-on-hover absolute inset-0 transition-transform duration-image group-hover:scale-zoom">
        {photo?.url ? <BlurImage src={photo.url} blurhash={photo.blurhash} alt={photo.alt || alt} className="size-full" /> : <Scene kind={art} />}
      </div>
      {children}
    </div>
  );
}
