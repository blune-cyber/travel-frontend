import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActionLink, Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import { TripCard } from '@/components/TripCard';
import { Highlights, Itinerary } from '@/components/Itinerary';
import { Heading } from '@/components/Heading';
import { priceNote } from '@/domain/format';
import type { Journey } from '@/services/catalog';
import l from '@/styles/layout.module.css';
import s from './Packages.module.css';
const limit = 3;
export function Packages({ catalog, compare = false }: { catalog: Journey[]; compare?: boolean }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const ids = [...new Set(params.get('ids')?.split(','))]
    .filter((id) => catalog.some((j) => j.offer.id === id))
    .slice(0, limit);
  function toggle(id: string) {
    const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
    setParams(next.length ? { ids: next.join(',') } : {}, { replace: true });
  }
  const selection = '?ids=' + ids.join(',');
  if (compare && ids.length >= 2)
    return (
      <>
        <Heading
          title="Compare"
          accent="trips"
          action={<ActionLink to={'/packages' + selection}>Change selection</ActionLink>}
        />
        <p>{priceNote}</p>
        <div className={[s.compare, l.pad].join(' ')}>
          {catalog
            .filter((j) => ids.includes(j.offer.id))
            .map((j) => (
              <div key={j.offer.id}>
                <TripCard journey={j} />
                <h4>Included</h4>
                <Highlights items={j.offer.inclusions} />
                <h4>Itinerary</h4>
                <Itinerary activities={j.plan.activities} />
              </div>
            ))}
        </div>
      </>
    );
  return (
    <>
      <Heading
        title="Travel"
        accent="packages"
        action={
          <ActionLink to="/favorites">
            <Icon name="heart" />
            My favorites
          </ActionLink>
        }
      />
      <p>{priceNote}</p>
      <div className={[s.comparebar, l.between].join(' ')}>
        <span>Choose two or three trips to compare.</span>
        <Button
          variant="primary"
          disabled={ids.length < 2}
          onClick={() => navigate('/packages/compare' + selection)}
        >
          Compare ({ids.length})
        </Button>
      </div>
      <div className={[l.grid, l.three, s.trips].join(' ')}>
        {catalog.map((j) => {
          const selected = ids.includes(j.offer.id);
          return (
            <TripCard journey={j} key={j.offer.id}>
              <Button
                className={s.choice}
                aria-label={'Compare ' + j.offer.title}
                aria-pressed={selected}
                disabled={!selected && ids.length >= limit}
                onClick={() => toggle(j.offer.id)}
              >
                <Icon name="check" />
                Compare
              </Button>
            </TripCard>
          );
        })}
      </div>
    </>
  );
}
