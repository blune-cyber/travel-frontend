import { mockEnabled } from '@/services/config';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Journey } from '@/services/catalog';
import { deleteTrip, tripsQuery } from '@/services/collections';
import { dateLabel, plus, travelers, money } from '@/domain/format';
import { routeName, totals } from '@/features/planner/plan';
import { Heading } from '@/components/Heading';
import { Photo, picture } from '@/components/Picture';
import { Loading, ErrorMessage, EmptyState } from '@/components/State';
import { ActionLink, Button } from '@/components/Button';
import l from '@/styles/layout.module.css';
import s from './Trips.module.css';
export function Trips({ catalog }: { catalog: Journey[] }) {
  const query = useQuery(tripsQuery);
  const client = useQueryClient();
  const [confirm, setConfirm] = useState('');
  const remove = useMutation({
    mutationFn: deleteTrip,
    onSuccess: (items) => {
      client.setQueryData(tripsQuery.queryKey, items);
      setConfirm('');
    },
  });
  if (query.isPending) return <Loading />;
  if (query.isError)
    return (
      <ErrorMessage retry={() => void query.refetch()}>
        Unable to open your saved trips.{' '}
      </ErrorMessage>
    );
  return (
    <>
      <Heading
        title="My"
        accent="trips"
        action={
          <ActionLink variant="primary" to="/planner">
            Plan a trip
          </ActionLink>
        }
      />
      {remove.isError && <ErrorMessage>Unable to remove this trip. Please try again.</ErrorMessage>}
      {!query.data.length ? (
        <EmptyState
          title="Your first itinerary starts here"
          action={
            <ActionLink to="/planner" variant="primary">
              Start planning
            </ActionLink>
          }
        >
          Pick a place and we’ll help you map out the days. You can always change them later.
        </EmptyState>
      ) : (
        <>
          <p>
            {mockEnabled && 'These plans are saved in this browser. '}Costs are illustrative in USD.
          </p>
          {query.data.map((t) => {
            const lead = catalog.find((j) => j.place.id === t.stops[0]);
            return (
              <article key={t.id} className={[l.panel, s.triprow].join(' ')}>
                <div className={picture(s.picture)}>
                  {lead && <Photo image={lead.place.images[0]} />}
                </div>
                <div>
                  <h3>{routeName(t.stops, catalog)}</h3>
                  <p>
                    {dateLabel(t.start)} – {dateLabel(plus(t.start, t.days.length - 1))}
                  </p>
                  <p>
                    {travelers(t.people)} · {money(totals(t).estimate)} estimated
                  </p>
                  <div className={[l.row, l.pad].join(' ')}>
                    <ActionLink to={'/trips/' + t.id}>Edit itinerary</ActionLink>
                    {confirm === t.id ? (
                      <>
                        <Button onClick={() => setConfirm('')}>Keep trip</Button>
                        <Button disabled={remove.isPending} onClick={() => remove.mutate(t.id)}>
                          Confirm removal
                        </Button>
                      </>
                    ) : (
                      <Button variant="text" onClick={() => setConfirm(t.id)}>
                        Remove
                      </Button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </>
      )}
    </>
  );
}
