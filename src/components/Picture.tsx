import { useState } from 'react';
import type { Destination } from '@/domain/contracts';
import s from './Picture.module.css';
const assets = import.meta.glob<string>('../assets/images/*.webp', {
  eager: true,
  import: 'default',
});
function source(src: string) {
  return assets['../assets/images/' + src] ?? src;
}
export function Photo({ image }: { image: Destination['images'][number] }) {
  const [loaded, setLoaded] = useState('');
  const [failed, setFailed] = useState('');
  if (failed === image.src) return <span className={s.failed}>Photo unavailable</span>;
  return (
    <img
      alt={image.alt}
      src={source(image.src)}
      loading="lazy"
      onLoad={() => setLoaded(image.src)}
      onError={() => setFailed(image.src)}
      className={[
        s.photo,
        loaded === image.src ? '' : s.loading,
        image.src.startsWith('amalfi') ? s.coast : '',
      ].join(' ')}
    />
  );
}
export function picture(className: string | undefined, shade = false) {
  return [s.picture, shade ? s.shade : '', className].join(' ');
}
