import { queryOptions } from '@tanstack/react-query';
import {
  destination,
  itinerary,
  travelPackage,
  type Destination,
  type TravelPackage,
  type Itinerary,
} from '@/domain/contracts';
import { endpoints, request } from './http';
export interface Journey {
  place: Destination;
  offer: TravelPackage;
  plan: Itinerary;
}

export function joinCatalog(
  places: Destination[],
  packages: TravelPackage[],
  plans: Itinerary[],
): Journey[] {
  const byDestination = new Map(packages.map((p) => [p.destinationId, p]));
  const schedules = new Map(plans.map((p) => [p.destinationId, p]));
  return places.map((place) => {
    const offer = byDestination.get(place.id),
      plan = schedules.get(place.id);
    if (!offer || !plan || plan.activities.length !== place.days)
      throw new Error('Travel information is incomplete. Please try again.');
    return { place, offer, plan };
  });
}
export const catalogQuery = queryOptions({
  queryKey: ['catalog'],
  queryFn: async ({ signal }) =>
    joinCatalog(
      ...(await Promise.all([
        request(endpoints.destinations, destination.array(), { signal }),
        request(endpoints.packages, travelPackage.array(), { signal }),
        request(endpoints.itineraries, itinerary.array(), { signal }),
      ])),
    ),
});
