import { useEffect, useRef } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import s from './Navbar.module.css';

// Coordinates share the reference SVG's 1440 × 180 viewBox.
const centers = [506, 623, 750, 851];
export function FlightMarker({ active }: { active: number }) {
  const plane = useRef<SVGGElement>(null);
  const trail = useRef<SVGPathElement>(null);
  const x = useRef(525);
  const reduce = useReducedMotion();
  useEffect(() => {
    const center = centers[active];
    if (center === undefined) return;
    const from = x.current;
    const direction = from > center + 19 ? -1 : 1;
    const target = center + direction * 19;
    const started = performance.now();
    let frame: number;
    function draw(now: number) {
      const t = reduce || target === from ? 1 : Math.min(1, Math.max(0, (now - started) / 650));
      const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      x.current = from + (target - from) * eased;
      const follow = Math.max(0, (t - 0.23) / 0.77);
      const tail = from + (target - from) * follow ** 2 * (3 - 2 * follow) - direction * 52;
      const rear = x.current - direction * 9;
      plane.current?.setAttribute(
        'transform',
        `translate(${x.current} 107.5) rotate(${direction < 0 ? 180 : 0})`,
      );
      trail.current?.setAttribute('d', `M${tail} 107.5 Q${(tail + rear) / 2} 110 ${rear} 107.5`);
      if (t < 1) frame = requestAnimationFrame(draw);
    }
    draw(started);
    return () => cancelAnimationFrame(frame);
  }, [active, reduce]);
  return (
    <g aria-hidden="true">
      <path ref={trail} fill="none" stroke="var(--gold)" strokeWidth="1.5" strokeLinecap="round" />
      <g ref={plane} className={s.plane}>
        <path
          transform="scale(.82)"
          fill="var(--gold)"
          d="M12 0 Q13.8 0 13.8 1.3 Q13.8 2.4 12 2.4 L3 3 L-4 10 L-6.5 10 L-2 3.2 L-8 3.2 L-11 6.1 L-13 6.1 L-11 1.2 L-13 -3.7 L-11 -3.7 L-8 -.8 L-2 -.8 L-6.5 -7.6 L-4 -7.6 L3 -.6 Z"
        />
      </g>
    </g>
  );
}
