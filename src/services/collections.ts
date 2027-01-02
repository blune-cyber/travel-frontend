import { queryOptions } from '@tanstack/react-query';
import { favorite, trip, type Favorite, type Trip } from '@/domain/contracts';
import { endpoints, request } from './http';

export const favoriteQuery = queryOptions({
  queryKey: ['favorites'],
  queryFn: ({ signal }) => request(endpoints.favorites, favorite.array(), { signal }),
});
export function updateFavorite({ kind, id, remove }: Favorite & { remove: boolean }) {
  return request(`${endpoints.favorites}/${kind}/${id}`, favorite.array(), {
    method: remove ? 'DELETE' : 'PUT',
  });
}
export const tripsQuery = queryOptions({
  queryKey: ['trips'],
  queryFn: ({ signal }) => request(endpoints.trips, trip.array(), { signal }),
});
export function saveTrip(body: Trip) {
  return request(endpoints.trips + '/' + body.id, trip.array(), { method: 'PUT', body });
}
export function deleteTrip(id: string) {
  return request(endpoints.trips + '/' + id, trip.array(), { method: 'DELETE' });
}
