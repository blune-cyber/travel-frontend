import { useEffect, useState } from 'react';
import { Icon } from '@/components/Icon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import s from './Carousel.module.css';

const scenes = ['Amalfi Coast, Italy', 'Kyoto, Japan', 'Wadi Rum, Jordan'];
const number = (n: number) => String(n).padStart(2, '0');
export function Carousel({ searchActive }: { searchActive: boolean }) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(reduced);
  const [hover, setHover] = useState(false);
  const [hidden, setHidden] = useState(document.hidden);
  const held = searchActive || paused || hover || hidden;
  useEffect(() => {
    const update = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);
  useEffect(() => {
    if (reduced) setPaused(true);
  }, [reduced]);
  function change(delta: number) {
    setIndex((i) => (i + delta + scenes.length) % scenes.length);
  }
  return (
    <>
      <div aria-hidden className={s.heroScenes}>
        {scenes.map((name, i) => (
          <div
            key={name}
            data-current={i === index}
            className={[s.scene, i === index ? s.isCurrent : ''].join(' ')}
          />
        ))}
      </div>
      <div className={s.carouselBottom} role="group" aria-label="Featured destination carousel">
        <div
          className={s.carouselControls}
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
        >
          <button
            className={s.circleControl}
            aria-label="Previous destination"
            onClick={() => change(-1)}
          >
            <Icon name="previous" />
          </button>
          <button
            className={s.circleControl}
            aria-label="Next destination"
            onClick={() => change(1)}
          >
            <Icon name="next" />
          </button>
          <span key={index} className={s.carouselIndex}>
            {number(index + 1)}
          </span>
          <div aria-hidden className={[s.carouselTrack, held ? s.hold : ''].join(' ')}>
            <div key={index} className={s.carouselProgress} onAnimationEnd={() => change(1)} />
          </div>
          <span className={s.carouselTotal}>{number(scenes.length)}</span>
          <button
            className={[s.circleControl, s.pauseControl].join(' ')}
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play automatic slides' : 'Pause automatic slides'}
          >
            <Icon name={paused ? 'play' : 'pause'} />
          </button>
        </div>
        <div className={s.locationLabel} key={scenes[index]} aria-live={paused ? 'polite' : 'off'}>
          <Icon name="mapPin" />
          {scenes[index]}
        </div>
      </div>
    </>
  );
}
