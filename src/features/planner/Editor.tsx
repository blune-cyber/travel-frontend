import type { Trip } from '@/domain/contracts';
import { dateLabel, plus, money, travelers } from '@/domain/format';
import { Field } from '@/components/Field';
import { totals } from './plan';
import s from './Editor.module.css';
import l from '@/styles/layout.module.css';
type Day = Trip['days'][number];
export function DayEditor({
  day,
  index,
  start,
  place,
  update,
}: {
  day: Day;
  index: number;
  start: string;
  place: string;
  update: (day: Day) => void;
}) {
  return (
    <fieldset className={s.dayEdit} aria-label={'Day ' + (index + 1)}>
      <strong>
        Day {index + 1} · {dateLabel(plus(start, index))} · {place}
      </strong>
      <Field
        label="Activity"
        value={day.activity}
        maxLength={200}
        pattern=".*\S.*"
        onChange={(e) => update({ ...day, activity: e.target.value })}
      />
      <Field
        label="Cost (USD)"
        type="number"
        min={0}
        max={1000000}
        defaultValue={day.cost}
        onChange={(e) => update({ ...day, cost: Number(e.target.value) })}
      />
    </fieldset>
  );
}
export function CostSummary({ people, budget, days }: Pick<Trip, 'people' | 'budget' | 'days'>) {
  const { allowance, estimate, remaining } = totals({ people, budget, days });
  return (
    <aside className={[l.panel, s.cost].join(' ')}>
      <h3>Cost summary</h3>
      <p className={l.pad}>
        {days.length} days · {travelers(people)}
      </p>
      <div className={[l.between, s.price].join(' ')}>
        <span>Budget</span>
        <strong>{money(allowance)}</strong>
      </div>
      <div className={[l.between, s.price].join(' ')}>
        <span>Estimated total</span>
        <strong className={l.accent}>{money(estimate)}</strong>
      </div>
      <p role="status" className={l.pad}>
        {money(Math.abs(remaining))} {remaining < 0 ? 'over budget' : 'remaining'}
      </p>
      <p className={l.small}>
        Illustrative USD totals for all travelers. Flights and transfers between destinations are
        extra.
      </p>
    </aside>
  );
}
