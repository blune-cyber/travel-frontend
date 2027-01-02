const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});
export const money = (v: number) => currency.format(v);
export const priceNote =
  'Illustrative prices in USD per person, excluding flights. No live availability.';
export const travelers = (n: number) => n + ' traveler' + (n === 1 ? '' : 's');
export const iso = (time: number) => new Date(time).toISOString().slice(0, 10);
export function today() {
  const now = new Date();
  return iso(now.getTime() - now.getTimezoneOffset() * 60000);
}
const dayMs = 86400000;
export const plus = (date: string, n: number) => iso(Date.parse(date) + n * dayMs);
export const duration = (start: string, end: string) =>
  1 + Math.round((Date.parse(end) - Date.parse(start)) / dayMs);
export const dateLabel = (date: string) =>
  new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
