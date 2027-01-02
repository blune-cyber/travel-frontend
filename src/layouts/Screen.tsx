import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, ActionLink } from '@/components/Button';
import { Heading } from '@/components/Heading';
import s from './Screen.module.css';
export function Screen() {
  const location = useLocation(),
    navigate = useNavigate();
  return (
    <main tabIndex={-1} className={s.screen}>
      <nav aria-label="Page controls" className={s.toolrow}>
        <Button
          variant="text"
          onClick={() => (location.key === 'default' ? navigate('/') : navigate(-1))}
        >
          Back
        </Button>
        <Link className={s.name} to="/">
          Waylune
        </Link>
        <ActionLink variant="text" to="/components">
          Components
        </ActionLink>
      </nav>
      <Outlet />
    </main>
  );
}
const links = [
  ['Full homepage', '/'],
  ['Curated destinations', '/components/curated'],
  ['Travel experiences', '/components/experiences'],
  ['Featured trips', '/components/featured'],
  ['Planning invitation', '/components/invitation'],
  ['Footer', '/components/footer'],
  ['Destination explorer', '/destinations'],
  ['Destination details', '/destinations/santorini'],
  ['Packages', '/packages'],
  ['Compare trips', '/packages/compare?ids=santorini,kyoto'],
  ['Package details', '/packages/wadi-rum'],
  ['Trip planner', '/planner'],
  ['My favorites', '/favorites'],
  ['My trips', '/trips'],
  ['Booking preview', '/booking/kyoto'],
] as const;
export function Components() {
  return (
    <>
      <Heading title="Waylune" accent="components" />
      <div className={s.reviewList}>
        {links.map(([name, to]) => (
          <ActionLink key={name} to={to}>
            {name}
          </ActionLink>
        ))}
      </div>
    </>
  );
}
