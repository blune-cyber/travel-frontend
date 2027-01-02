# Travel API

## Configuration

Copy [the example](../.env.example) to `.env.local` when overriding defaults. Restart Vite after a change and rebuild any static deployment. Values prefixed with `VITE_` are public.

| Variable | Default | Effect |
| --- | --- | --- |
| `VITE_MOCK_API` | `true` | Only the literal string `false` disables MSW startup |
| `VITE_API_BASE_URL` | `/api` | Root-relative path or HTTPS URL including any version prefix. Trailing slashes are removed |

For an external API, set both variables.

```dotenv
VITE_MOCK_API=false
VITE_API_BASE_URL=https://api.example.com/v1
```

Replace the example origin with your own. Configure the backend to allow the frontend origin, JSON headers and the methods below. The HTTP client uses the browser’s default same-origin credentials policy. Account authentication and per-user authorization would need to be agreed with the backend. Keep secrets out of client-side environment variables.

In mock mode [the worker](../src/mocks/browser.ts) starts before rendering. [Handlers](../src/mocks/handlers.ts) simulate 100–250 ms latency and persist collections in local storage under `waylune.mock.v1.favorites` and `waylune.mock.v1.trips`. To reset a demo, remove those two keys and reload. Other origins and browser profiles have independent data.

## HTTP boundary

All paths are relative to the configured base. Send JSON for nonempty bodies. Successful requests return HTTP 200 with the unwrapped JSON value listed below. A collection mutation returns the updated collection, including after deletion. This lets the client refresh the cache without a second request.

| Method | Path | Body | Response |
| --- | --- | --- | --- |
| GET | `/destinations` | None | `Destination[]` |
| GET | `/packages` | None | `TravelPackage[]` |
| GET | `/itineraries` | None | `Itinerary[]` |
| GET | `/favorites` | None | `Favorite[]` |
| PUT, DELETE | `/favorites/:kind/:id` | None | `Favorite[]` |
| GET | `/trips` | None | `Trip[]` |
| PUT | `/trips/:id` | Full `Trip` with matching ID | `Trip[]` |
| DELETE | `/trips/:id` | None | `Trip[]` |
| POST | `/booking-preview` | `{ packageId, start, people }` | `{ simulated: true, total }` |

The [schemas](../src/domain/contracts.ts) define runtime validation and inferred TypeScript types. IDs use lowercase letters, digits and hyphens. Amounts are whole USD, from zero to 1,000,000. Dates are calendar dates in YYYY-MM-DD format.

- A [destination](../src/mock-json/destinations.json) includes `id`, `name`, `country`, `style`, `days`, `dailyRate`, `season`, `story` and three images with `src` and `alt`. Use bundled WebP filenames or resolvable image URLs. Styles are Coastal, Culture, Nature and Adventure.
- A [package](../src/mock-json/packages.json) includes `id`, `destinationId`, `title`, per-person `price` and a list of `inclusions`. An [itinerary](../src/mock-json/itineraries.json) has `destinationId` and ordered `activities`. Provide one package and one itinerary per destination with one activity per day. The client loads the three lists in parallel and joins on destination ID. Missing entries or inconsistent day counts show a retry state.
- A favorite contains `kind` (destination or package) and the referenced `id`. Repeated saves do not create duplicates.
- A trip contains ordered destination IDs in `stops`, an inclusive `start`, 1–12 travelers, positive daily budget per person, a pace of Relaxed, Balanced or Active, and 1–30 days. Each day references a selected destination, has an activity of 1–200 characters and includes a per-person cost. The last date follows from the number of days.

Example body for `PUT /trips/kyoto-weekend`

```json
{
  "id": "kyoto-weekend",
  "stops": ["kyoto"],
  "start": "2027-04-03",
  "people": 2,
  "budget": 180,
  "pace": "Balanced",
  "days": [
    { "destinationId": "kyoto", "activity": "Walk the Philosopher’s Path", "cost": 140 },
    { "destinationId": "kyoto", "activity": "Visit Nishiki Market", "cost": 155 }
  ]
}
```

For booking preview, return the package price multiplied by the number of travelers. The interface allocates 60% to lodging, 30% to activities and the rounding remainder to fees. Guest name and email stay in component state. This endpoint must remain a simulation in both modes. It has no payment, availability, email or reservation side effects.

## Errors and recovery

Return a non-2xx status and a JSON object such as `{"code":"INVALID_REQUEST","message":"Check your trip details and try again."}`. The mock returns 400 for invalid input, 404 for an unknown preview package and 503 for unavailable or corrupt browser storage. Send user-safe error messages. The [HTTP client](../src/services/http.ts) checks successful responses too, maps malformed data to `INVALID_RESPONSE` and forwards abort signals. Queries are fresh for 60 seconds and retry once. See the [API-mode test](../tests/backend.integration.ts) for a failed request followed by a successful retry.
