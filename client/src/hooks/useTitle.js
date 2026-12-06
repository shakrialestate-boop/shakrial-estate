import { useEffect } from 'react';
import { brand } from '../data/content.js';

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${brand.name}` : brand.name;
    return () => { document.title = brand.name; };
  }, [title]);
}
