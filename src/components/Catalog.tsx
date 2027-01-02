import type { ReactNode } from 'react';
import { useQuery } from '@tanstack/react-query';
import { catalogQuery, type Journey } from '@/services/catalog';
import { Loading, ErrorMessage, EmptyState } from './State';
import { Button } from './Button';
export function Catalog({ children }: { children: (journeys: Journey[]) => ReactNode }) {
  const query = useQuery(catalogQuery);
  if (query.isPending) return <Loading />;
  if (query.isError)
    return (
      <ErrorMessage retry={() => void query.refetch()}>
        We couldn’t load the travel collection.{' '}
      </ErrorMessage>
    );
  if (!query.data.length)
    return (
      <EmptyState
        title="No destinations yet"
        action={<Button onClick={() => void query.refetch()}>Refresh</Button>}
      >
        Please check again soon.
      </EmptyState>
    );
  return children(query.data);
}
