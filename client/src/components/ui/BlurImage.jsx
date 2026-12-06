import { useEffect, useMemo, useRef, useState } from 'react';
import { decode } from 'blurhash';
import { cx } from '../../lib/cx.js';

const cache = new Map();

/** Blurhash -> tiny PNG data URL (32x32), cached. Empty string if it cannot be decoded. */
function placeholder(hash) {
  if (!hash || typeof document === 'undefined') return '';
  if (cache.has(hash)) return cache.get(hash);
  let url = '';
  try {
    const pixels = decode(hash, 32, 32);
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(32, 32);
    image.data.set(pixels);
    ctx.putImageData(image, 0, 0);
    url = canvas.toDataURL();
  } catch {
    url = '';
  }
  cache.set(hash, url);
  return url;
}

/** Photo that fades in over its blurred placeholder. */
export default function BlurImage({ src, blurhash, alt = '', className, eager = false }) {
  const [loaded, setLoaded] = useState(false);
  const img = useRef(null);
  const blur = useMemo(() => placeholder(blurhash), [blurhash]);

  useEffect(() => {
    setLoaded(Boolean(img.current?.complete && img.current.naturalWidth));
  }, [src]);

  return (
    <span className={cx('relative block overflow-hidden bg-surface', className)}>
      {blur && !loaded && <img src={blur} alt="" aria-hidden="true" className="absolute inset-0 size-full scale-110 object-cover blur-lg" />}
      <img
        ref={img}
        src={src}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        className={cx('relative size-full object-cover transition-opacity duration-base', loaded ? 'opacity-100' : 'opacity-0')}
      />
    </span>
  );
}
