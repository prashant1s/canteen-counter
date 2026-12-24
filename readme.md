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

## Follow one quote through the code

1. **Read the form.** The browser loads the canteens from the API. On submit, it converts a value such as `120.50` to `12050` integer paise, checks the fields, and sends the JSON to `POST /api/quotes`. [Form](components/QuoteForm.tsx)
2. **Validate the request.** The Hono handler checks the same schema again because anyone can call the API directly. It looks up the selected canteen to get its coordinates. [Routes](server/api.ts) · [Input rules](lib/quote-input.ts)
3. **Calculate the price.** `calculateQuote` measures the distance, checks the 3 km limit and adds the fees. It takes the canteen and the request as arguments. The same inputs always produce the same result, so the tests can call it directly without starting a server. [Pricing](lib/pricing.ts) · [Boundary tests](tests/pricing.test.ts)
4. **Save and display.** After a successful calculation, SQLite assigns an ID and the API returns the saved quote with status 201. React displays that quote in the receipt and reloads the history for the selected filter. The history query sorts by ID descending and returns at most 20 rows. [Storage](server/store.ts) · [Calculator](components/QuoteCalculator.tsx)

## Questions to practice

**Why use paise?** One paisa is an integer unit. For example, the form splits the text `120.5` into `120` rupees and `50` paise. The server adds integer amounts, and the receipt converts the result to rupees for display.

**Why does 501 m cost the same as 750 m?** Both use the first extra 250 m block. Subtract the included 500 m, divide the remaining distance by 250 and round up. At 751 m a second extra block starts.

**What happens to a ₹500 cart at night?** Inside the delivery range, both delivery and night fees are zero. At 3,001 m the request still fails because the range check happens first.

**Where would I change the free-delivery threshold?** In `lib/pricing.ts`, `FREE_DELIVERY_CART_PAISE` controls it. To practice changing the threshold to ₹600, use `60_000` paise and update the pricing test to check `59_999` and `60_000`. Run `npm test` to verify both sides.

**How does Burst Orders find the first customer?** Read the sorted orders once, appending each time in minutes to that customer's array. Once a customer has at least `k` orders, compare the newest time with the first of their latest `k`. Earlier starting points would make the span longer. For example, with `k = 3` and a 10-minute window, 12:00, 12:05, 12:10 span exactly 10 minutes and fail. If the next order is at 12:12, the latest three span 7 minutes and qualify. Returning immediately preserves completion order, even for tied timestamps. [Algorithm](dsa/firstBurstCustomer.js) · [Tests](dsa/firstBurstCustomer.test.js)

## Trade-offs

- SQLite keeps local setup small. History survives restarts in `data/quotes.sqlite`. Set `QUOTE_DB_PATH` to use another writable path. The Vercel demo uses temporary instance-local storage, so history can reset or differ between instances. Coordinates are used only to calculate distance.
- Burst Orders uses O(n) time and O(n) worst-case extra space. Keeping an array per customer makes the indexing easy to trace and fits the assessment's 100,000-order limit.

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
