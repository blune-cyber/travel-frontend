import { useState } from 'react';
import type { Destination } from '@/domain/contracts';
import { Photo, picture } from '@/components/Picture';
import s from './Gallery.module.css';
export function Gallery({ images }: { images: Destination['images'] }) {
  const [index, setIndex] = useState(0);
  return (
    <>
      <div className={picture(s.gallery)} aria-live="polite">
        <Photo key={index} image={images[index] ?? images[0]} />
      </div>
      <div role="group" aria-label="Gallery" className={s.thumbs}>
        {images.map((image, n) => (
          <button
            className={picture(s.thumbnail)}
            key={image.src}
            aria-pressed={n === index}
            onClick={() => setIndex(n)}
          >
            <Photo image={image} />
          </button>
        ))}
      </div>
    </>
  );
}
