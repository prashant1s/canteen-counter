import { afterEach, beforeEach, expect, it } from "vitest";
import { createApi } from "../server/api";
import { openStore } from "../server/store";
import { canteens } from "../lib/canteens";

let store: ReturnType<typeof openStore>;
const api = createApi(() => store);
beforeEach(() => { store = openStore(":memory:"); });
afterEach(() => store.close());
const post = (body: unknown) => api.request("/api/quotes", {
  method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "application/json" },
});
const input = { canteenSlug: "north-canteen", userLat: 12.9716, userLon: 77.5946, cartValue: 12_050, orderTime: "12:00" };

it("lists the seeded canteens and starts with an empty history", async () => {
  expect(await (await api.request("/api/canteens")).json()).toEqual(canteens);
  expect(await (await api.request("/api/quotes")).json()).toEqual([]);
});

it("saves successful quotes and filters before limiting to the newest 20", async () => {
  const lake = await post({ ...input, canteenSlug: "lake-cafe" });
  expect(lake.status).toBe(201);
  const first = await lake.json();
  for (let i = 0; i < 21; i++) expect((await post(input)).status).toBe(201);
  const rows = await (await api.request("/api/quotes")).json();
  expect(rows).toHaveLength(20);
  expect(rows[0]).toMatchObject({ id: "q_22", cartValue: 12050, total: 17000 });
  expect(rows.at(-1).id).toBe("q_3");
  expect(await (await api.request("/api/quotes?canteen=lake-cafe")).json()).toEqual([first]);
});

it.each([{}, { ...input, cartValue: -1 }, { ...input, cartValue: 1.5 },
  { ...input, userLat: -91 }, { ...input, userLon: 181 }, { ...input, orderTime: "24:00" }])(
  "rejects invalid input without saving it", async body => {
    const response = await post(body);
    expect(response.status).toBe(400);
    expect((await response.json()).message).toBeTruthy();
    expect(store.list()).toEqual([]);
  });

it("distinguishes an unknown canteen from an out-of-range destination", async () => {
  expect((await post({ ...input, canteenSlug: "missing" })).status).toBe(404);
  expect((await api.request("/api/quotes?canteen=missing")).status).toBe(404);
  const far = await post({ ...input, userLat: 0 });
  expect(far.status).toBe(400);
  expect(await far.json()).toEqual({ message: "Out of delivery range" });
  expect(store.list()).toEqual([]);
});
