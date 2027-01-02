import { Field, Travelers } from '@/components/Field';
import { Photo, picture } from '@/components/Picture';
import { paces } from '@/domain/contracts';
import { today } from '@/domain/format';
import type { Journey } from '@/services/catalog';
import type { Settings } from './plan';
import s from './Planner.module.css';
import f from '@/components/Field.module.css';
import l from '@/styles/layout.module.css';

interface Props {
  settings: Settings;
  change: (patch: Partial<Settings>) => void;
}
export function Places({ catalog, settings: { stops }, change }: Props & { catalog: Journey[] }) {
  return (
    <>
      <h3>Where would you like to go?</h3>
      <p>Choose one or more stops in travel order.</p>
      <div className={s.picks}>
        {catalog.map(({ place }) => {
          const selected = stops.includes(place.id);
          return (
            <button
              type="button"
              className={picture(s.picture, true)}
              key={place.id}
              aria-pressed={selected}
              onClick={() =>
                change({
                  stops: selected ? stops.filter((id) => id !== place.id) : [...stops, place.id],
                })
              }
            >
              <Photo image={place.images[0]} />
              <span>
                {selected && stops.indexOf(place.id) + 1 + '. '}
                {place.name}
              </span>
            </button>
          );
        })}
      </div>
    </>
  );
}
export function Dates({ settings, change }: Props) {
  return (
    <>
      <h3>When are you going?</h3>
      <p>Plan up to 30 days, with at least one day per destination.</p>
      <div className={[l.stack, l.pad].join(' ')}>
        <Field
          label="Start date"
          type="date"
          min={today()}
          value={settings.start}
          onChange={(e) => change({ start: e.target.value })}
        />
        <Field
          label="End date"
          type="date"
          min={today()}
          value={settings.end}
          onChange={(e) => change({ end: e.target.value })}
        />
        <Travelers value={settings.people} onChange={(people) => change({ people })} />
      </div>
    </>
  );
}
export function Preferences({ settings, change }: Props) {
  return (
    <>
      <h3>How do you like to travel?</h3>
      <fieldset className={l.pad}>
        <legend>Travel pace</legend>
        <div className={[l.row, l.pad].join(' ')}>
          {paces.map((pace) => (
            <label key={pace} className={f.radio}>
              <input
                type="radio"
                name="pace"
                checked={settings.pace === pace}
                onChange={() => change({ pace })}
              />{' '}
              {pace}
            </label>
          ))}
        </div>
      </fieldset>
      <Field
        label="Daily budget per person (USD)"
        type="number"
        min={1}
        max={100000}
        value={settings.budget || ''}
        onChange={(e) => change({ budget: Number(e.target.value) })}
      />
      <p className={[l.small, l.pad].join(' ')}>
        Include your stay, meals and activities. Leave flights and travel between stops out of this
        estimate.
      </p>
    </>
  );
}
