import { Booking } from '@/features/booking/Booking';
import { Planner } from '@/features/planner/Planner';
import { Trips } from '@/features/collections/Trips';
import { Catalog } from '@/components/Catalog';
import { Explorer } from '@/features/destinations/Explorer';
import { Details, Missing } from '@/features/destinations/Details';
import { Packages } from '@/features/packages/Packages';
import { Favorites } from '@/features/collections/Favorites';
import { useEffect } from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { Home, ComponentPreview } from './features/home/Home';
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
      <Route path="/components/:section" element={<ComponentPreview />} />
      <Route element={<Screen />}>
        <Route path="components" element={<Components />} />
        <Route
          path="destinations"
          element={<Catalog>{(catalog) => <Explorer catalog={catalog} />}</Catalog>}
        />
        <Route
          path="destinations/:id"
          element={<Catalog>{(catalog) => <Details catalog={catalog} />}</Catalog>}
        />
        <Route
          path="packages/:id"
          element={<Catalog>{(catalog) => <Details catalog={catalog} pack />}</Catalog>}
        />
        <Route
          path="packages"
          element={<Catalog>{(catalog) => <Packages catalog={catalog} />}</Catalog>}
        />
        <Route
          path="packages/compare"
          element={<Catalog>{(catalog) => <Packages catalog={catalog} compare />}</Catalog>}
        />
        <Route
          path="favorites"
          element={<Catalog>{(catalog) => <Favorites catalog={catalog} />}</Catalog>}
        />
        <Route
          path="planner"
          element={<Catalog>{(catalog) => <Planner catalog={catalog} />}</Catalog>}
        />
        <Route
          path="trips/:id"
          element={<Catalog>{(catalog) => <Planner catalog={catalog} />}</Catalog>}
        />
        <Route
          path="trips"
          element={<Catalog>{(catalog) => <Trips catalog={catalog} />}</Catalog>}
        />
        <Route
          path="booking/:id"
          element={<Catalog>{(catalog) => <Booking catalog={catalog} />}</Catalog>}
        />
        <Route path="*" element={<Missing />} />
      </Route>
    </Routes>
  );
}
