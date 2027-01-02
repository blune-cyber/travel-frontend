# Waylune

Explore nine destinations, compare up to three trips, and turn a favorite into an editable itinerary. Waylune is a travel planning portfolio project by [B-Lune](https://github.com/blune-cyber), built with React, strict TypeScript, Vite, React Router and CSS Modules.

![The React homepage with its coastal carousel and travel search](implementation-screenshots/01-home-hero.png)

[Original design gallery](design-reference/README.md) · [Rendered gallery and measured differences](implementation-screenshots/README.md) · [API contracts](docs/api.md)

## Run locally

Use Node.js 22.13 or newer and npm. Development and verification used Node.js 24.24.

```sh
npm ci
npm run dev
```

Open the localhost URL printed by Vite. No API key or account is needed. Default mock mode uses a browser service worker, which needs localhost or HTTPS. Favorites and saved plans persist in this browser. All USD prices are illustrative. Booking preview never checks live inventory, creates a reservation, charges a card or sends email.

To preview a production build, run `npm run build` and then `npm run preview`. For deployment, serve `dist/` from the site root and route unknown application paths to `index.html`. Keep static assets, the service worker and API routes out of that rewrite.

## Review the product

Open **Components** at `/components` to review sections individually. Try saving Kyoto, returning home to see the personalized planning invitation, and editing the suggested daily budget before saving a trip.

| Starting route | What to try |
| --- | --- |
| `/` | Pause the carousel, move between scenes, or open the travel style menu using the keyboard |
| `/components/curated` | Review the first section below the hero on its own |
| `/destinations` | Combine search, travel style, trip length and budget, then open a gallery |
| `/packages/compare?ids=santorini,kyoto` | Compare inclusions, prices and daily plans, then change the selection |
| `/planner` | Pick stops, set dates, choose preferences and edit each day’s plan |
| `/favorites` and `/trips` | Revisit saved items, reopen an itinerary or remove a trip |
| `/booking/kyoto` | Review the price breakdown, correct guest details and confirm a simulation |

## Engineering choices

- [Shared UI](src/components) owns keyboard controls, actions, cards, fields and feedback states. [Features](src/features) own composition and behavior. Home and isolated section routes render the same components.
- [Global CSS](src/styles/global.css) defines tokens, reset, focus treatment and motion. [Layout utilities](src/styles/layout.module.css) cover repeated grids and panels. Scoped modules handle each component’s typography, spacing and responsive behavior. Original photography, navigation artwork, DM Sans and Playfair Display are [local assets](src/assets).
- React Router keeps filters and comparison selections in the URL. TanStack Query caches server data. The planner keeps its unsaved draft local and delegates date validation, day allocation and totals to [pure functions](src/features/planner/plan.ts).
- [Services](src/services) validate HTTP responses against [Zod contracts](src/domain/contracts.ts). MSW intercepts the same requests in mock mode. Only the mock layer reads [JSON fixtures](src/mock-json). The [integration guide](docs/api.md) explains how to switch environments.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
npm run test:integration
npm run visual
```

An installed Chromium executable can be selected with `CHROMIUM_PATH` instead of the Playwright download. Run the commands sequentially with the default mock build. Browser journeys and visual checks start the production preview on port 4185. The integration check starts a separate Vite server with MSW off, stubs HTTP at the browser boundary, and exercises error recovery. It does not require a live backend.

The recorded Chromium run passed 18 unit and component tests, 11 end-to-end tests, one API-mode integration test and all 28 states in the visual test. Browser checks include keyboard focus, the open menu’s bottom option, reduced motion, carousel autoplay and pause, storage failures, planner updates and booking validation. Responsive checks covered widths of 320, 390, 768, 1024 and 1440 CSS pixels.

| Screen | Phone | Tablet |
| --- | --- | --- |
| Home | [390 px](implementation-screenshots/home-390.png) | [768 px](implementation-screenshots/home-768.png) |
| Explorer | [390 px](implementation-screenshots/explorer-390.png) | [768 px](implementation-screenshots/explorer-768.png) |

### Design comparison

The [visual test](tests/gallery.visual.ts) renders the application, waits for fonts and photos, fixes the clock at January 2, 2027 and freezes the first scene at its CSS drift endpoint. It uses a 1363 × 936 Chromium viewport at 1×, reserves the reference browser’s 15 px scrollbar gutter on scrolling pages, and crops the requested frames without scaling. Motion is checked separately with animations enabled.

Pixelmatch compares PNG captures with the original JPEGs using a 0.12 threshold and excludes detected antialiasing. The test requires matching widths, a height difference of at most two pixels and fewer than 5% differing pixels per frame. For counting only, the lower edge is padded or clipped to the reference height. Run `npm run visual` to refresh the rendered gallery and inspect difference maps in `test-results/visual-diffs/` before the next Playwright run.

| Capture | Different pixels |
| --- | ---: |
| Full homepage | 0.49% |
| Hero | 0.60% |
| Curated destinations | 0.86% |
| Explorer | 1.17% |
| Travel experiences | 2.50% |
| Populated favorites | 2.59% |

Across the 28 comparisons, measured differences ranged from 0.26% to 2.59%. Twenty-four captures matched the reference dimensions. Packages, editable itinerary, booking preview and booking review were one pixel taller. JPEG compression, browser text rendering and animation timing can affect these measurements. The select menu intentionally stays above the following section so every option is reachable. Only desktop has supplied reference frames. Phone and tablet captures support visual review, and browser automation has only been verified in Chromium.
