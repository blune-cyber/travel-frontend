import { useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { saveTrip, tripsQuery } from '@/services/collections';
import type { Journey } from '@/services/catalog';
import type { Trip } from '@/domain/contracts';
import { Button } from '@/components/Button';
import { Loading, ErrorMessage } from '@/components/State';
import { Photo, picture } from '@/components/Picture';
import { Heading } from '@/components/Heading';
import { Missing } from '@/features/destinations/Details';
import { defaults, dateError, routeName, buildDays, type Settings } from './plan';
import { CostSummary, DayEditor } from './Editor';
import { Places, Dates, Preferences } from './Steps';
import l from '@/styles/layout.module.css';
import s from './Planner.module.css';

const labels = ['Places', 'Dates', 'Preferences', 'Itinerary'];
const next = ['Choose dates', 'Set preferences', 'Build itinerary', 'Save to My trips'];
export function Planner({ catalog }: { catalog: Journey[] }) {
  const { id } = useParams();
  const [params] = useSearchParams();
  const query = useQuery({ ...tripsQuery, enabled: Boolean(id) });
  if (id && query.isPending) return <Loading />;
  if (id && query.isError)
    return (
      <ErrorMessage retry={() => void query.refetch()}>Unable to load this trip. </ErrorMessage>
    );
  const existing = query.data?.find((t) => t.id === id);
  if (id && !existing) return <Missing />;
  const initial = catalog.find((j) => j.place.id === params.get('destination'));
  if (existing?.stops.some((stop) => !catalog.some((j) => j.place.id === stop))) return <Missing />;
  return (
    <Wizard key={id ?? initial?.place.id} catalog={catalog} existing={existing} initial={initial} />
  );
}
interface Props {
  catalog: Journey[];
  existing?: Trip;
  initial?: Journey;
}
function Wizard({ catalog, existing, initial }: Props) {
  const [step, setStep] = useState(existing ? 3 : 0);
  const [settings, setSettings] = useState(() => defaults(initial, existing));
  const [days, setDays] = useState(existing?.days ?? []);
  const [message, setMessage] = useState('');
  const lastPlan = useRef(settings);
  const form = useRef<HTMLFormElement>(null);
  const navigate = useNavigate();
  const client = useQueryClient();
  const save = useMutation({
    mutationFn: saveTrip,
    onSuccess: (items) => {
      client.setQueryData(tripsQuery.queryKey, items);
      void navigate('/trips', { replace: true });
    },
  });
  const { stops, start, people, budget, pace } = settings;
  const lead = catalog.find((j) => j.place.id === stops[0]) ?? catalog.at(-1);
  function change(patch: Partial<Settings>) {
    setMessage('');
    setSettings({ ...settings, ...patch });
  }
  function go(to: number) {
    setStep(to);
    setMessage('');
    window.scrollTo(0, 0);
    form.current?.focus({ preventScroll: true });
  }
  function advance() {
    if (!stops.length) return setMessage('Choose a destination to continue.');
    if (step === 1 && dateError(settings)) return setMessage(dateError(settings));
    if (step === 2) {
      const suggested = buildDays(settings, catalog);
      const original = buildDays(lastPlan.current, catalog);
      // Retain edited days if dates shift, the daily budget changes or the trip grows.
      setDays(
        suggested.map((day, i) => {
          const prior = days[i];
          if (prior?.destinationId !== day.destinationId) return day;
          return {
            ...day,
            activity: prior.activity === original[i]?.activity ? day.activity : prior.activity,
            cost: prior.cost === original[i]?.cost ? day.cost : prior.cost,
          };
        }),
      );
      lastPlan.current = settings;
    }
    if (step === 3) {
      save.mutate({
        id: existing?.id ?? crypto.randomUUID(),
        stops,
        start,
        people,
        budget,
        pace,
        days,
      });
      return;
    }
    go(step + 1);
  }

  const props = { settings, change };
  return (
    <>
      <Heading title="Plan" accent="my trip" />
      <ol className={s.steps}>
        {labels.map((label, i) => (
          <li key={label} aria-current={step === i ? 'step' : undefined}>
            {label}
          </li>
        ))}
      </ol>
      <div className={l.split}>
        <form
          aria-label="Plan my trip"
          ref={form}
          tabIndex={-1}
          className={l.stack}
          onSubmit={(e) => {
            e.preventDefault();
            advance();
          }}
        >
          {step === 0 && <Places {...props} catalog={catalog} />}
          {step === 1 && <Dates {...props} />}
          {step === 2 && <Preferences {...props} />}
          {step === 3 && (
            <>
              <h3>Your itinerary</h3>
              <p>Edit the plan and estimated cost per person for each day.</p>
              {days.map((day, i) => (
                <DayEditor
                  key={i}
                  index={i}
                  start={start}
                  place={routeName([day.destinationId], catalog)}
                  day={day}
                  update={(value) =>
                    setDays((current) => current.map((item, index) => (index === i ? value : item)))
                  }
                />
              ))}
            </>
          )}
          {message && <ErrorMessage>{message}</ErrorMessage>}
          {save.isError && <ErrorMessage>Couldn’t save this trip. Please try again.</ErrorMessage>}
          <div className={l.row}>
            {step > 0 && (
              <Button disabled={save.isPending} onClick={() => go(step - 1)}>
                Back
              </Button>
            )}
            <Button type="submit" variant="primary" disabled={save.isPending}>
              {save.isPending ? 'Saving…' : next[step]}
            </Button>
          </div>
        </form>
        {step === 3 ? (
          <CostSummary people={people} budget={budget} days={days} />
        ) : (
          lead && (
            <div className={picture(s.plannerImage, true)}>
              <Photo image={lead.place.images[0]} />
              <h3>{routeName(stops, catalog) || 'Start with a place'}</h3>
            </div>
          )
        )}
      </div>
    </>
  );
}
