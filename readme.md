# Canteen Counter

A student can choose a campus canteen, enter a cart value and delivery location, and see the total before placing an order. The responsive Next.js interface shows an itemized receipt and the 20 latest quotes, with a canteen filter. The Hono API runs in the same Node.js deployment.

[Live demo](https://canteen-counter.vercel.app) · [Public repository](https://github.com/prashant1s/canteen-counter)

## Run locally

Use Node.js 22.16 or later with npm. From the repository root, run:

```sh
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). No API keys or database setup are needed. For a production build, run `npm run build` followed by `npm start`.

To reproduce the assessment example, keep North Canteen, the ₹120.00 cart and the prefilled campus coordinates. Set the order time to 22:30 and click **Calculate quote**. The 1,100 m trip adds a ₹30.00 small-order surcharge, ₹35.00 delivery fee and ₹3.50 night fee, for a total of **₹188.50**.

## API

| Method | Route | Result |
| --- | --- | --- |
| GET | `/api/canteens` | Names, slugs and coordinates for the three seeded canteens |
| POST | `/api/quotes` | Calculates and saves a quote, returning 201 with the breakdown |
| GET | `/api/quotes?canteen=north-canteen` | Returns up to 20 saved quotes, newest first. Omit the query parameter for all canteens. |

Example POST body:

```json
{
  "canteenSlug": "north-canteen",
  "cartValue": 12000,
  "userLat": 12.981493,
  "userLon": 77.5946,
  "orderTime": "22:30"
}
```

All API monetary values are integer paise. The frontend converts rupees at submission and formats paise for display. Invalid fields and out-of-range trips return 400 with a message. Unknown canteens return 404.

## Implementation and trade-offs

- [Pricing](lib/pricing.ts) is a pure function. It rounds Haversine distance to metres before evaluating range and fee tiers. A cart of at least ₹500 waives both delivery and night fees within range.
- [API routes](server/api.ts) share a [validation schema](lib/quote-input.ts) with the form. A single Next.js catch-all route mounts Hono under `/api`, so the project runs with one command and uses one origin.
- [Quote storage](server/store.ts) uses SQLite. Locally, history survives restarts in `data/quotes.sqlite`. Set `QUOTE_DB_PATH` to use another writable path. The Vercel demo uses temporary instance-local storage, so history can reset or differ between instances. Submitted coordinates are used only for the calculation.
- [Burst Orders](dsa/firstBurstCustomer.js) scans the sorted input once. A circular buffer retains each customer's latest `k` timestamps. When full, its oldest and newest timestamps give the shortest span ending at the current order. A strict comparison excludes an exact-window tie. Time is O(n), and space is O(min(n, c × k)) for c customers.

## Verification

```sh
npm test
npm run typecheck
npm run build
```

Vitest covers pricing boundaries, the worked example, invalid requests, saved history ordering and filtering, and burst detection up to 100,000 orders. The API tests use isolated in-memory SQLite databases. Browser checks covered the form, geolocation, out-of-range errors, history updates, filtering and mobile widths.

## AI assistance and next steps

OpenAI Codex implemented the app and algorithm from the assessment, wrote the tests and README, and ran build, browser and deployment checks. OpenAI ImageGen created the canteen tray illustration.

With more time, I would move hosted quote history to shared persistent storage and automate the browser checks in CI.
