import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Home } from './features/home/Home';
import { Components, Screen } from './layouts/Screen';

export function App() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true });
  }, [pathname]);
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route element={<Screen />}>
        <Route path="components" element={<Components />} />
      </Route>
    </Routes>
  );
}
