import type { Destination } from './contracts';
export const durations = ['1–3 days', '4–5 days', '6+ days'] as const;
export const budgets = ['Up to $500', '$501–$900', 'Over $900'] as const;
export const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
export function matches(place: Destination, price: number, params: URLSearchParams) {
  const duration = durations[place.days <= 3 ? 0 : place.days <= 5 ? 1 : 2];
  const budget = budgets[price <= 500 ? 0 : price <= 900 ? 1 : 2];
  const matchesField = (field: string, value: string) =>
    !params.get(field) || params.get(field) === value;
  return (
    normalize(
      [place.name, place.country, place.style, place.country === 'Türkiye' ? 'Turkey' : ''].join(
        ' ',
      ),
    ).includes(normalize(params.get('q') ?? '')) &&
    matchesField('style', place.style) &&
    matchesField('duration', duration) &&
    matchesField('budget', budget)
  );
}
