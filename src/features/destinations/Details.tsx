import { useParams } from 'react-router-dom';
import { ActionLink } from '@/components/Button';
import { Heading, Kicker } from '@/components/Heading';
import { EmptyState } from '@/components/State';
import { Icon } from '@/components/Icon';
import { Highlights, Itinerary } from '@/components/Itinerary';
import { SaveButton } from '@/features/collections/SaveButton';
import { money } from '@/domain/format';
import type { Journey } from '@/services/catalog';
import { Gallery } from './Gallery';
import l from '@/styles/layout.module.css';
import s from './Details.module.css';
export function Missing() {
  return (
    <EmptyState
      title="We couldn’t find that trip"
      action={<ActionLink to="/destinations">Explore destinations</ActionLink>}
    >
      Choose another place to start planning.
    </EmptyState>
  );
}
export function Details({ catalog, pack = false }: { catalog: Journey[]; pack?: boolean }) {
  const { id } = useParams();
  const journey = catalog.find((j) => (pack ? j.offer.id : j.place.id) === id);
  if (!journey) return <Missing />;
  const { offer, place, plan } = journey;
  const title = pack ? offer.title : place.name;
  const planner = '/planner?destination=' + place.id;
  const highlights = plan.activities.filter((_, i, all) => i < 2 || i === all.length - 1);
  return (
    <>
      <Heading
        title={title}
        kicker={pack ? place.name + ' · ' + place.days + ' days' : place.country}
        action={
          <SaveButton
            id={pack ? offer.id : place.id}
            kind={pack ? 'package' : 'destination'}
            label={title}
          />
        }
      />
      <div className={l.split}>
        <div>
          <Gallery key={place.id} images={place.images} />
          <p className={s.lead}>{place.story}</p>
          <h3>{pack ? 'What’s included' : 'Places and experiences'}</h3>
          <Highlights items={pack ? offer.inclusions : highlights} />
          {pack && (
            <p className={l.small}>Flights, lunches, dinners and optional activities are extra.</p>
          )}
        </div>
        <div>
          <aside className={l.panel}>
            <Kicker>
              <Icon name="calendar" />
              {place.days} days · {place.style}
            </Kicker>
            <h3>
              {money(offer.price)} <small>per person</small>
            </h3>
            <p className={l.pad}>
              {pack
                ? 'Illustrative package price'
                : 'Estimated daily spend of ' + money(place.dailyRate)}{' '}
              · Flights excluded
            </p>
            <strong>Best time to visit</strong>
            <p>{place.season}</p>
            <div className={[l.stack, l.pad].join(' ')}>
              {pack ? (
                <>
                  <ActionLink variant="primary" to={'/booking/' + offer.id}>
                    Preview booking
                  </ActionLink>
                  <ActionLink to={planner}>Customize trip</ActionLink>
                </>
              ) : (
                <>
                  <ActionLink variant="primary" to={planner}>
                    Plan this trip
                  </ActionLink>
                  <ActionLink to={'/packages/' + offer.id}>View package</ActionLink>
                </>
              )}
            </div>
          </aside>
          <h3 className={l.pad}>{pack ? 'Daily itinerary' : 'Suggested itinerary'}</h3>
          <Itinerary activities={plan.activities} />
        </div>
      </div>
    </>
  );
}
