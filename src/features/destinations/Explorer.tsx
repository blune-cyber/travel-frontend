import { useSearchParams } from 'react-router-dom';
import { styles } from '@/domain/contracts';
import { durations, budgets, matches } from '@/domain/filters';
import { priceNote } from '@/domain/format';
import { Heading } from '@/components/Heading';
import { Icon } from '@/components/Icon';
import { Field } from '@/components/Field';
import { Button, ActionLink } from '@/components/Button';
import { DestinationCard } from '@/components/DestinationCard';
import { EmptyState } from '@/components/State';
import { Select } from '@/components/Select';
import type { Journey } from '@/services/catalog';
import l from '@/styles/layout.module.css';
import s from './Explorer.module.css';

function choices(label: string, values: readonly string[]) {
  return [{ value: '', label }, ...values.map((v) => ({ value: v, label: v }))];
}
const filters = [
  { name: 'style', label: 'Experience', options: choices('Any style', styles) },
  { name: 'duration', label: 'Duration', options: choices('Any length', durations) },
  { name: 'budget', label: 'Trip cost', options: choices('Any budget', budgets) },
];
export function Explorer({ catalog }: { catalog: Journey[] }) {
  const [params, setParams] = useSearchParams();
  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const clear = () => setParams({}, { replace: true });
  const results = catalog.filter((j) => matches(j.place, j.offer.price, params));
  return (
    <>
      <Heading
        title="Explore"
        accent="destinations"
        action={
          <ActionLink to="/favorites">
            <Icon name="heart" />
            My favorites
          </ActionLink>
        }
      />
      <div className={s.filters}>
        <Field
          type="search"
          label="Destination"
          required={false}
          placeholder="City, region or country"
          value={params.get('q') ?? ''}
          onChange={(e) => update('q', e.target.value)}
        />
        {filters.map(({ name, label, options }) => (
          <Select
            key={name}
            label={label}
            options={options}
            value={params.get(name) ?? ''}
            onChange={(v) => update(name, v)}
          />
        ))}
      </div>
      <div className={[l.between, l.pad].join(' ')}>
        <strong role="status">
          {results.length} destination{results.length !== 1 ? 's' : ''}
        </strong>
        <Button variant="text" onClick={clear}>
          Clear filters
        </Button>
      </div>
      <p className={[l.small, s.note].join(' ')}>{priceNote}</p>
      {results.length ? (
        <div className={l.grid}>
          {results.map((j) => (
            <DestinationCard journey={j} key={j.place.id} showPrice />
          ))}
        </div>
      ) : (
        <EmptyState
          title="No matching places yet"
          action={
            <Button variant="primary" onClick={clear}>
              Clear filters
            </Button>
          }
        >
          Try a shorter search or clear a filter to see more ideas.
        </EmptyState>
      )}
    </>
  );
}
