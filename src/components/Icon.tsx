import s from './Icon.module.css';
const shapes = {
  star: (
    <>
      {' '}
      <path d="M11 2Q11 12 2 13Q11 13 11 23Q11 13 20 13Q11 12 11 2Z" />
      <path d="M19 1v6m-3-3h6" />
    </>
  ),
  pin: (
    <>
      {' '}
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1116 0Z" />
      <circle cx="12" cy="10" r="2.8" />
    </>
  ),
  heart: (
    <>
      {' '}
      <path d="M12 21C9 18 2 13 2 7.8 2 2.3 9 .8 12 6c3-5.2 10-3.7 10 1.8C22 13 15 18 12 21Z" />
    </>
  ),
  grid: (
    <>
      {' '}
      <rect x="3" y="3" width="7" height="7" rx="1.6" />
      <rect x="14" y="3" width="7" height="7" rx="1.6" />
      <rect x="3" y="14" width="7" height="7" rx="1.6" />
      <rect x="14" y="14" width="7" height="7" rx="1.6" />
    </>
  ),
  compass: (
    <>
      {' '}
      <circle cx="12" cy="12" r="10" />
      <path d="m17 7-3.1 6.9L7 17l3.1-6.9Z" />
    </>
  ),
  calendar: (
    <>
      {' '}
      <rect x="3" y="5" width="18" height="16" rx="3" />
      <path d="M3 10h18M7 3v4M17 3v4" />
    </>
  ),
  Coastal: (
    <>
      {' '}
      <path d="M2 15q2-3 5 0t5 0 5 0 5 0M2 20q2-3 5 0t5 0 5 0 5 0M7 11a5 5 0 0 1 10 0M12 2v2M4 5l1.5 1.5M20 5l-1.5 1.5" />
    </>
  ),
  Culture: (
    <>
      {' '}
      <path d="M2 9h20L12 3ZM3 21h18M5 18h14M6 12v6M12 12v6M18 12v6" />
    </>
  ),
  Nature: (
    <>
      {' '}
      <path d="M2 20 10 5l4 8 3-5 6 12ZM7 11l3 1 2-2M4 5h.2" />
    </>
  ),
  Adventure: (
    <>
      {' '}
      <circle cx="12" cy="12" r="10" />
      <path d="m17 7-3.1 6.9L7 17l3.1-6.9Z" />
    </>
  ),
  check: (
    <>
      {' '}
      <path d="m4 12 5 5L20 6" />
    </>
  ),
  mapPin: (
    <>
      {' '}
      <path d="M20 10q0 5-8 12Q4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0a3 3 0 1 1 6 0" />
    </>
  ),
  direction: (
    <>
      {' '}
      <path d="M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M16.5 7.5l-3 6-6 3 3-6z" />
    </>
  ),
  chevron: (
    <>
      {' '}
      <path d="M6 9l6 6 6-6" />
    </>
  ),
  tick: (
    <>
      {' '}
      <path d="M5 12l4 4L19 6" />
    </>
  ),
  history: (
    <>
      {' '}
      <path d="M3 8l9-5 9 5H3zm2 3v7m5-7v7m4-7v7m5-7v7M3 21h18M4 18h16" />
    </>
  ),
  waves: (
    <>
      {' '}
      <path d="M3 16c3-3 5 3 8 0s5 3 10 0M3 20c3-3 5 3 8 0s5 3 10 0M12 2v4m-4 0 4 4 4-4" />
    </>
  ),
  peaks: (
    <>
      {' '}
      <path d="M2 21 9 7l4 7 4-6 5 13H2zM7 11l2 2 2-2" />
    </>
  ),
  leaf: (
    <>
      {' '}
      <path d="M20 4c-8-2-16 3-16 11 0 5 7 6 11 2 4-4 5-9 5-13zM4 21l10-10" />
    </>
  ),
  date: (
    <>
      {' '}
      <path d="M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2M7 3v4m10-4v4M3 10h18" />
    </>
  ),
  clock: (
    <>
      {' '}
      <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2" />
    </>
  ),
  magnify: (
    <>
      {' '}
      <path d="M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6" />
    </>
  ),
  previous: (
    <>
      {' '}
      <path d="M19 12H5m7-7-7 7 7 7" />
    </>
  ),
  next: (
    <>
      {' '}
      <path d="M5 12h14m-7-7 7 7-7 7" />
    </>
  ),
  pause: (
    <>
      {' '}
      <path d="M9 5v14m6-14v14" />
    </>
  ),
  play: (
    <>
      {' '}
      <path d="M8 5l12 7-12 7z" />
    </>
  ),
  menu: (
    <>
      {' '}
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ),
};
export type IconName = keyof typeof shapes;
export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className ?? s.icon}>
      {shapes[name]}
    </svg>
  );
}
