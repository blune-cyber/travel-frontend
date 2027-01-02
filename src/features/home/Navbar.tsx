import { useEffect, useRef, useState } from 'react';
import { Link, useHref, useNavigate } from 'react-router-dom';
import logo from '@/assets/logo.svg';
import glyphs from '@/assets/nav-glyphs.svg';
import { Icon } from '@/components/Icon';
import { useDismiss } from '@/hooks/useDismiss';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { FlightMarker } from './FlightMarker';
import s from './Navbar.module.css';

const links = [
  { label: 'Home', path: '/', glyph: 'home', x: 445, width: 106 },
  { label: 'Destinations', path: '/destinations', glyph: 'destinations', x: 557, width: 132 },
  { label: 'Packages', path: '/packages', glyph: 'packages', x: 692, width: 116 },
  { label: 'My trips', path: '/trips', glyph: 'trips', x: 809, width: 96 },
  { label: 'My favorites', path: '/favorites', glyph: 'favorites', x: 970, width: 140 },
  { label: 'Plan my trip', path: '/planner', glyph: 'trip', x: 1143, width: 181 },
];
function MobileMenu() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const root = useDismiss(open, () => setOpen(false));
  return (
    <div
      ref={root}
      className={s.mobileNav}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
    >
      <img className={s.mobileLogo} src={logo} alt="Waylune" />
      <div className={s.mobileActions}>
        <Link to="/favorites" aria-label="My favorites" className={s.mobileFav}>
          <Icon name="heart" />
        </Link>
        <Link to="/planner" className={s.mobilePlan}>
          Plan my trip
        </Link>
        <button
          ref={toggle}
          aria-expanded={open}
          aria-controls="mobile-links"
          aria-label="Menu"
          className={s.mobileMenuToggle}
          onClick={() => setOpen(!open)}
        >
          <Icon name="menu" />
        </button>
      </div>
      <div hidden={!open} className={s.mobileLinks} id="mobile-links">
        {links.slice(0, 5).map(({ label, path }) => (
          <Link
            to={path}
            className={path === '/' ? s.selected : undefined}
            onClick={() => setOpen(false)}
            key={path}
          >
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
function NavItem({
  item,
  index,
  active,
  select,
}: {
  item: (typeof links)[number];
  index: number;
  active: boolean;
  select: () => void;
}) {
  const href = useHref(item.path);
  const rect = {
    x: item.x,
    width: item.width,
    y: index < 4 ? 57 : 60,
    height: index < 4 ? 56 : 50,
    rx: index < 4 ? 11 : 14,
  };
  return (
    <a
      href={href}
      aria-label={item.label}
      aria-current={index === 0 ? 'page' : undefined}
      className={s.link}
      data-active={active}
      onClick={(e) => {
        if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
          e.preventDefault();
          select();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === ' ') {
          e.preventDefault();
          select();
        }
        if (index < 4 && ['ArrowLeft', 'ArrowRight'].includes(e.key)) {
          e.preventDefault();
          const group = e.currentTarget.parentElement?.querySelectorAll<SVGAElement>('a');
          group?.[(index + (e.key === 'ArrowLeft' ? 3 : 1)) % 4]?.focus();
        }
      }}
    >
      {index === 5 && <rect {...rect} fill="url(#cta)" />}
      <rect {...rect} className={s.hover} fill={index === 5 ? 'url(#bright)' : 'url(#hover)'} />
      <use href={glyphs + '#' + item.glyph} />
      <rect {...rect} fill="transparent" className={s.target} />
    </a>
  );
}
export function Navbar() {
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const timer = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function select(index: number, path: string) {
    window.clearTimeout(timer.current);
    if (index < 4) setActive(index);
    if (!index) return;
    if (index > 3 || reduce) void navigate(path);
    else timer.current = window.setTimeout(() => void navigate(path), 660);
  }
  return (
    <nav className={s.wayluneNavbar} aria-label="Waylune navigation">
      <svg viewBox="0 0 1440 180" className={s.desktopNav} role="group" aria-label="Waylune">
        <defs>
          <linearGradient id="cta" x2="1" y2="1">
            <stop stopColor="#f1c98b" />
            <stop offset="1" stopColor="#dfa65c" />
          </linearGradient>
          <linearGradient id="hover">
            <stop stopColor="#edbd7a" stopOpacity=".10" />
            <stop offset="1" stopColor="#edbd7a" stopOpacity=".24" />
          </linearGradient>
          <linearGradient id="bright">
            <stop stopColor="#f5d39e" />
            <stop offset="1" stopColor="#edbd7a" />
          </linearGradient>
        </defs>
        <path d="M1123 63v44" stroke="#f5efe530" />
        <image href={logo} x="115" y="51" width="220" height="64" />
        <g transform="translate(984 75)" fill="none" stroke="var(--ivory)" strokeWidth="1.8">
          <path d="M20.5 5.7a5.4 5.4 0 0 0-8.5.9 5.4 5.4 0 0 0-8.5-.9C-1 11 6 16 12 21c6-5 13-10 8.5-15.3Z" />
        </g>
        {links.map((item, index) => (
          <NavItem
            key={item.path}
            item={item}
            index={index}
            active={active === index}
            select={() => select(index, item.path)}
          />
        ))}
        <g
          transform="translate(1163 74)"
          fill="none"
          stroke="var(--midnight)"
          strokeWidth="1.7"
          pointerEvents="none"
        >
          <circle cx="12" cy="11" r="9.5" />
          <path d="m16.5 6.5-3.5 7-6.5 3 3-6.5z" />
        </g>
        <FlightMarker active={active} />
      </svg>
      <MobileMenu />
    </nav>
  );
}
