import { delay, http, HttpResponse } from 'msw';
import type { ZodType } from 'zod';
import { baseUrl, endpoints } from '@/services/http';
import { favorite, trip, previewRequest } from '@/domain/contracts';
import destinations from '@/mock-json/destinations.json';
import itineraries from '@/mock-json/itineraries.json';
import packages from '@/mock-json/packages.json';

const error = (status: number, code: string, message: string) =>
  HttpResponse.json({ code, message }, { status });
const invalid = () => error(400, 'INVALID_REQUEST', 'Check your trip details and try again.');
const storageFailure = () =>
  error(503, 'STORAGE_ERROR', 'Browser storage is unavailable. Check site permissions and retry.');

function collection<T>(name: string, schema: ZodType<T>) {
  const key = 'waylune.mock.v1.' + name;
  function read() {
    return schema.array().parse(JSON.parse(localStorage.getItem(key) ?? '[]'));
  }
  return async (update?: (items: T[]) => T[]) => {
    await delay(100);
    try {
      const current = read();
      const items = update ? update(current) : current;
      if (update) localStorage.setItem(key, JSON.stringify(items));
      return HttpResponse.json(items);
    } catch {
      return storageFailure();
    }
  };
}
const favorites = collection('favorites', favorite),
  trips = collection('trips', trip);
const savedItem = baseUrl + endpoints.favorites + '/:kind/:id';
const tripItem = baseUrl + endpoints.trips + '/:id';
const known = (id: string) => destinations.some((place) => place.id === id);
export const handlers = [
  ...(
    [
      [endpoints.destinations, destinations],
      [endpoints.packages, packages],
      [endpoints.itineraries, itineraries],
    ] as const
  ).map(([path, rows]) =>
    http.get(baseUrl + path, async () => {
      await delay(180);
      return HttpResponse.json(rows);
    }),
  ),
  http.get(baseUrl + endpoints.favorites, () => favorites()),
  ...[http.put, http.delete].map((method) =>
    method(savedItem, ({ params, request }) => {
      const result = favorite.safeParse(params);
      if (!result.success) return invalid();
      const item = result.data;
      if (item.kind === 'package' ? !packages.some((p) => p.id === item.id) : !known(item.id))
        return invalid();
      return favorites((items) => {
        const remaining = items.filter((x) => x.kind !== item.kind || x.id !== item.id);
        return request.method === 'DELETE' ? remaining : [item, ...remaining];
      });
    }),
  ),
  http.get(baseUrl + endpoints.trips, () => trips()),
  http.put(tripItem, async ({ request, params }) => {
    const result = trip.safeParse(await request.json().catch(() => null));
    if (
      !result.success ||
      result.data.id !== params.id ||
      !result.data.stops.every(known) ||
      result.data.days.some((day) => !result.data.stops.includes(day.destinationId))
    )
      return invalid();
    return trips((items) => [result.data, ...items.filter((t) => t.id !== params.id)]);
  }),
  http.delete(tripItem, ({ params }) => trips((items) => items.filter((t) => t.id !== params.id))),
  http.post(baseUrl + endpoints.preview, async ({ request }) => {
    await delay(250);
    const result = previewRequest.safeParse(await request.json().catch(() => null));
    if (!result.success) return invalid();
    const offer = packages.find((p) => p.id === result.data.packageId);
    if (!offer) return error(404, 'NOT_FOUND', 'Package not found.');
    return HttpResponse.json({ simulated: true, total: offer.price * result.data.people });
  }),
];
