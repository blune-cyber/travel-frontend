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
  const [failed, setFailed] = useState(false);
  if (failed) return <span className={s.failed}>Photo unavailable</span>;
  return (
    <img
      alt={image.alt}
      src={source(image.src)}
      loading="lazy"
      onError={() => setFailed(true)}
      className={[s.photo, image.src.startsWith('amalfi') ? s.coast : ''].join(' ')}
    />
  );
}
export function picture(className: string | undefined, shade = false) {
  return [s.picture, shade ? s.shade : '', className].join(' ');
}
