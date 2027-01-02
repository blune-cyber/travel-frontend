import { mockEnabled } from '@/services/config';
import { useQuery } from '@tanstack/react-query';
import { favoriteQuery } from '@/services/collections';
import type { Journey } from '@/services/catalog';
import { priceNote } from '@/domain/format';
import { ActionLink } from '@/components/Button';
import { TripCard } from '@/components/TripCard';
import { DestinationCard } from '@/components/DestinationCard';
import { Heading } from '@/components/Heading';
import { Loading, EmptyState, ErrorMessage } from '@/components/State';
import l from '@/styles/layout.module.css';
export function Favorites({ catalog }: { catalog: Journey[] }) {
  const query = useQuery(favoriteQuery);
  if (query.isPending) return <Loading />;
  if (query.isError)
    return (
      <ErrorMessage retry={() => void query.refetch()}>
        We couldn’t open your favorites.{' '}
      </ErrorMessage>
    );
  const places = catalog.filter((j) =>
    query.data.some((f) => f.kind === 'destination' && f.id === j.place.id),
  );
  const packages = catalog.filter((j) =>
    query.data.some((f) => f.kind === 'package' && f.id === j.offer.id),
  );
  return (
    <>
      <Heading
        title="My"
        accent="favorites"
        action={<ActionLink to="/destinations">Explore destinations</ActionLink>}
      />
      <p className={l.small}>
        {mockEnabled && 'Saved in this browser. '}
        {priceNote}
      </p>
      {places.length > 0 && (
        <>
          <h3 className={l.pad}>Destinations</h3>
          <div className={l.grid}>
            {places.map((j) => (
              <DestinationCard key={j.place.id} journey={j} />
            ))}
          </div>
        </>
      )}
      {packages.length > 0 && (
        <>
          <h3 className={l.pad}>Packages</h3>
          <div className={[l.grid, l.three].join(' ')}>
            {packages.map((j) => (
              <TripCard key={j.offer.id} journey={j} />
            ))}
          </div>
        </>
      )}
      {!places.length && !packages.length && (
        <EmptyState
          title="Where do you dream of going?"
          action={
            <ActionLink variant="primary" to="/destinations">
              Browse the collection
            </ActionLink>
          }
        >
          Tap the heart on a destination or trip to keep it here for later.
        </EmptyState>
      )}
    </>
  );
}
