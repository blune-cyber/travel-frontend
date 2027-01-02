import { Link } from 'react-router-dom';
import { money } from '@/domain/format';
import type { Journey } from '@/services/catalog';
import { SaveButton } from '@/features/collections/SaveButton';
import { Icon } from './Icon';
import { Photo, picture } from './Picture';
import s from './Card.module.css';
export function DestinationCard({
  journey,
  showPrice = false,
}: {
  journey: Journey;
  showPrice?: boolean;
}) {
  const { place, offer } = journey;
  return (
    <article className={s.heroCard}>
      <Link to={'/destinations/' + place.id} className={picture(s.postcard, true)}>
        <Photo image={place.images[0]} />
        <span className={s.country}>
          <Icon name="pin" />
          {place.country}
        </span>
        <h3 className={s.name}>{place.name}</h3>
        <span className={s.meta}>
          <span>
            <Icon name={place.style} />
            {place.style}
          </span>
          <span>
            <Icon name="calendar" />
            {place.days} days
          </span>
        </span>
        {showPrice && <span className={s.estimate}>{money(offer.price)} estimated</span>}
      </Link>
      <SaveButton kind="destination" id={place.id} label={place.name} />
    </article>
  );
}
