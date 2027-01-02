import type { Trip } from '@/domain/contracts';
import type { Journey } from '@/services/catalog';
import { duration, plus, today } from '@/domain/format';

export type Settings = Omit<Trip, 'id' | 'days'> & { end: string };
export function defaults(initial?: Journey, existing?: Trip): Settings {
  if (existing) return { ...existing, end: plus(existing.start, existing.days.length - 1) };
  const start = plus(today(), 45);
  return {
    stops: initial ? [initial.place.id] : [],
    start,
    end: plus(start, (initial?.place.days ?? 5) - 1),
    people: 1,
    budget: initial?.place.dailyRate ?? 150,
    pace: 'Balanced',
  };
}
export function dateError({ stops, start, end }: Settings) {
  const days = duration(start, end);
  if (!Number.isInteger(days) || days < stops.length || days > 30)
    return (
      'Choose a stay of ' + stops.length + ' to 30 days. Allow at least one day per destination.'
    );
  return '';
}
const rate = { Relaxed: 0.85, Balanced: 1, Active: 1.15 };
export function buildDays(settings: Settings, catalog: Journey[]): Trip['days'] {
  const { stops, pace, start, end } = settings;
  const count = duration(start, end);
  if (!stops.length || dateError(settings)) return [];
  // Split days across stops in the order selected, giving spare days to the earliest stops.
  return stops.flatMap((id, i) => {
    const journey = catalog.find((j) => j.place.id === id);
    if (!journey) throw new Error('Unknown destination');
    const { place, plan } = journey;
    const stopDays = Math.floor(count / stops.length) + (i < count % stops.length ? 1 : 0);
    return Array.from({ length: stopDays }, (_, index) => {
      let activity = plan.activities[index] ?? 'A free day in ' + place.name;
      if (pace === 'Relaxed' && index % 2)
        activity = 'A slow morning and a neighborhood walk in ' + place.name;
      if (pace === 'Active') activity += ' · Add an evening walk';
      return { destinationId: id, activity, cost: Math.round(place.dailyRate * rate[pace]) };
    });
  });
}
export function totals({ people, budget, days }: Pick<Trip, 'people' | 'budget' | 'days'>) {
  const allowance = people * budget * days.length;
  const estimate = people * days.reduce((sum, day) => sum + day.cost, 0);
  return { allowance, estimate, remaining: allowance - estimate };
}
export const routeName = (ids: string[], catalog: Journey[]) =>
  ids.map((id) => catalog.find((j) => j.place.id === id)?.place.name ?? id).join(' · ');
