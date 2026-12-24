# Canteen Counter

Canteen Counter estimates delivery costs from three campus canteens within a 3 km radius. Students enter their cart value, location, and order time to see the delivery fee, small-order surcharge, night fee, and total in rupees. They can also filter the 20 most recent quotes by canteen.

[Live demo](https://canteen-counter.vercel.app)

## Tech stack

- Frontend — Next.js, React, TypeScript, and CSS
- API — Node.js and Hono, with Zod for request validation
- Storage — SQLite
- Tests — Vitest

## Run locally

Use Node.js 22.16 or later. From the repository root, run:

```sh
npm ci
npm run dev
```

Open [localhost on port 3000](http://localhost:3000). The app creates the database on the first quote request. Run `npm test` to check the pricing rules, API, and Burst Orders algorithm.

## Burst Orders algorithm

`firstBurstCustomer(orders, k, windowMins)` reads the orders in time order and stores each customer's order times in minutes. For each new order, it checks whether that customer's latest `k` orders span strictly fewer than `windowMins` minutes. It returns the first customer ID that qualifies, or `null` if none do. For `n` orders, it takes O(n) time and uses O(n) space in the worst case. [JavaScript implementation](dsa/firstBurstCustomer.js)

## Trade-off and future improvement

SQLite keeps local setup simple and saves quote history across restarts. The Vercel demo uses temporary storage, so its history can reset or differ between instances. With more time, I would use a shared database for the hosted app.

## AI use

OpenAI Codex helped implement the app and algorithm, write the tests and README, and verify the deployment. OpenAI ImageGen generated the canteen tray illustration.
