import { useState } from 'react';
import { Navbar } from './Navbar';
import { Carousel } from './Carousel';
import { TravelSearch } from './TravelSearch';
import s from './Hero.module.css';
export function Hero() {
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  return (
    <section className={s.stage} aria-label="Hero title and travel search">
      <Navbar />
      <div className={s.content}>
        <h1 className={s.headline}>
          <span className={s.titleLine}>Where will you</span>
          <em className={[s.titleLine, s.titleAccent].join(' ')}>wander next?</em>
        </h1>
        <p className={s.description}>
          Discover remarkable places and plan a trip that feels like you.
        </p>
        <div
          onPointerEnter={() => setHover(true)}
          onPointerLeave={() => setHover(false)}
          onFocus={() => setFocus(true)}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
          }}
        >
          <TravelSearch />
        </div>
      </div>
      <Carousel searchActive={hover || focus} />
    </section>
  );
}
