import { expect, it } from "vitest";
import { firstBurstCustomer } from "./firstBurstCustomer.js";

const orders = (...entries) => entries.map(entry => {
  const [customerId, time] = entry.split(" ");
  return { customerId, time };
});

it("returns the first customer to complete a burst", () => {
  expect(firstBurstCustomer(orders("A 12:00", "B 12:01", "A 12:04", "B 12:05", "B 12:06", "A 12:09"), 3, 10)).toBe("B");
});
it("excludes the exact window boundary", () => {
  expect(firstBurstCustomer(orders("A 12:00", "A 12:05", "A 12:10"), 3, 10)).toBeNull();
});
it("finds a burst after an earlier order ages out", () => {
  expect(firstBurstCustomer(orders("A 00:00", "A 12:05", "A 12:08", "A 12:14"), 3, 10)).toBe("A");
});
it("uses input order when completions share a minute", () => {
  expect(firstBurstCustomer(orders("A 12:00", "B 12:00", "B 12:00", "A 12:00"), 2, 1)).toBe("B");
});
it("handles k equal to one and an empty day", () => {
  expect(firstBurstCustomer([], 1, 10)).toBeNull();
  expect(firstBurstCustomer(orders("Z 23:59"), 1, 1)).toBe("Z");
});
it("handles a full day at the input limit", () => {
  const rows = Array.from({ length: 100_000 }, (_, i) => ({ customerId: String(i % 100), time: "12:00" }));
  expect(firstBurstCustomer(rows, 1000, 1)).toBe("0");
});
