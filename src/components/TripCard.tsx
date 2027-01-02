import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { Journey } from '@/services/catalog';
import { money } from '@/domain/format';
import { SaveButton } from '@/features/collections/SaveButton';
import { ActionLink } from './Button';
import { Photo, picture } from './Picture';
import { Icon } from './Icon';
import card from './Card.module.css';
import s from './TripCard.module.css';
import l from '@/styles/layout.module.css';

export function TripCard({ journey, children }: { journey: Journey; children?: ReactNode }) {
  const { place, offer } = journey;
  const to = '/packages/' + offer.id;
  return (
    <article className={[s.trip, card.heroCard].join(' ')}>
      <Link to={to}>
        <div className={picture(s.tripPhoto)}>
          <Photo image={place.images[1]} />
        </div>
        <span className={[card.meta, s.meta].join(' ')}>
          <span>
            <Icon name="pin" />
            {place.name}
          </span>
          <span>{place.days} days</span>
        </span>
        <h3>{offer.title}</h3>
      </Link>
      <SaveButton kind="package" id={offer.id} label={offer.title} />
      <div className={[l.between, s.price].join(' ')}>
        <strong>
          {money(offer.price)} <small>/ person</small>
        </strong>
        <ActionLink to={to}>View trip</ActionLink>
      </div>
      {children}
    </article>
  );
}
