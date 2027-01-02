import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { previewBooking } from '@/services/booking';
import type { Journey } from '@/services/catalog';
import { today, dateLabel, money, plus, travelers } from '@/domain/format';
import { Heading } from '@/components/Heading';
import { Highlights } from '@/components/Itinerary';
import { ActionLink, Button } from '@/components/Button';
import { Field, Travelers } from '@/components/Field';
import { EmptyState, ErrorMessage } from '@/components/State';
import { Photo, picture } from '@/components/Picture';
import { Missing } from '@/features/destinations/Details';
import { breakdown } from './pricing';
import l from '@/styles/layout.module.css';
import card from '@/components/TripCard.module.css';
import s from './Booking.module.css';

function Summary({ journey, start, people }: { journey: Journey; start: string; people: number }) {
  const { place, offer } = journey;
  const { stay, activities, fees, total } = breakdown(offer.price, people);
  return (
    <aside className={l.panel}>
      <div className={picture(card.tripPhoto)}>
        <Photo image={place.images[0]} />
      </div>
      <h3 className={l.pad}>{offer.title}</h3>
      <p>
        {place.name} · {place.days} days · {travelers(people)}
      </p>
      {start && (
        <p>
          {dateLabel(start)} – {dateLabel(plus(start, place.days - 1))}
        </p>
      )}
      <div className={[l.stack, l.pad].join(' ')} aria-live="polite">
        <div className={l.between}>
          Stay and breakfast<strong>{money(stay)}</strong>
        </div>
        <div className={l.between}>
          Transfers and activities<strong>{money(activities)}</strong>
        </div>
        <div className={l.between}>
          Taxes and fees<strong>{money(fees)}</strong>
        </div>
        <div className={l.between}>
          Total (USD)<strong>{money(total)}</strong>
        </div>
      </div>
      <p className={l.small}>
        Illustrative breakdown. Flights and other meals are excluded. No live availability.
      </p>
    </aside>
  );
}
export function Booking({ catalog }: { catalog: Journey[] }) {
  const { id } = useParams();
  const journey = catalog.find((j) => j.offer.id === id);
  return journey ? <Preview key={id} journey={journey} /> : <Missing />;
}
function Preview({ journey }: { journey: Journey }) {
  const { offer } = journey;
  const [start, setStart] = useState(() => plus(today(), 45));
  const [people, setPeople] = useState(1);
  const [guest, setGuest] = useState('Alex Morgan');
  const [email, setEmail] = useState('alex@example.com');
  const [review, setReview] = useState(false);
  const preview = useMutation({
    mutationFn: previewBooking,
    onSuccess: () => window.scrollTo(0, 0),
  });
  if (preview.isSuccess)
    return (
      <div role="status">
        <Heading title="Preview" accent="complete" />
        <EmptyState
          title="You’ve reached the end of the demo"
          action={
            <ActionLink variant="primary" to="/destinations">
              Explore more places
            </ActionLink>
          }
        >
          {offer.title} · {dateLabel(start)} · {money(preview.data.total)} illustrative total. No
          booking was made, no email was sent and no payment was taken.
        </EmptyState>
      </div>
    );
  return (
    <>
      <Heading title="Preview" accent="booking" />
      <div className={l.split}>
        {review ? (
          <div className={l.stack}>
            <h3
              tabIndex={-1}
              ref={(el) => {
                el?.focus({ preventScroll: true });
              }}
            >
              Everything look right?
            </h3>
            <p className={s.contact}>
              {guest}
              <br />
              {email}
            </p>
            <Highlights items={offer.inclusions} />
            <p>This is a simulation. It won’t reserve your trip, send an email or take payment.</p>
            {preview.isError && (
              <ErrorMessage>Unable to finish the preview. You can try again safely.</ErrorMessage>
            )}
            <div className={l.row}>
              <Button
                disabled={preview.isPending}
                onClick={() => {
                  preview.reset();
                  setReview(false);
                }}
              >
                Edit details
              </Button>
              <Button
                variant="primary"
                disabled={preview.isPending}
                onClick={() => preview.mutate({ packageId: offer.id, people, start })}
              >
                {preview.isPending ? 'Confirming…' : 'Confirm preview'}
              </Button>
            </div>
          </div>
        ) : (
          <form
            autoComplete="off"
            className={l.stack}
            onSubmit={(e) => {
              e.preventDefault();
              setReview(true);
              window.scrollTo(0, 0);
            }}
          >
            <h3>Trip details</h3>
            <p>Try the flow with sample details. Nothing is sent or charged.</p>
            <Field
              label="Lead traveler"
              maxLength={80}
              pattern=".*\S.*"
              value={guest}
              onChange={(e) => setGuest(e.target.value)}
            />
            <Field
              label="Email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Field
              label="Preferred start date"
              type="date"
              min={today()}
              value={start}
              onChange={(e) => setStart(e.target.value)}
            />
            <Travelers value={people} onChange={setPeople} />
            <Button type="submit" variant="primary">
              Review details
            </Button>
          </form>
        )}
        <Summary journey={journey} people={people} start={start} />
      </div>
    </>
  );
}
