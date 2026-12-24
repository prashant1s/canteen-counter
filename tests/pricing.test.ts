import { describe, expect, it } from "vitest";
import { canteens } from "../lib/canteens";
import { calculateQuote } from "../lib/pricing";

const north = canteens[0];
// Move due north so the arc length is known independently of the implementation.
function quote(meters: number, cartValue = 15_000, orderTime = "12:00") {
  return calculateQuote(north, {
    canteenSlug: north.slug, cartValue, orderTime, userLon: north.longitude,
    userLat: north.latitude + meters / 6_371_000 * 180 / Math.PI,
  });
}

describe("delivery pricing in paise", () => {
  it("accounts for latitude when the destination is due east", () => {
    // At 60° north, 0.01° of longitude is about 556 m.
    const canteen = { ...north, latitude: 60, longitude: 0 };
    const price = calculateQuote(canteen, {
      canteenSlug: canteen.slug, userLat: 60, userLon: 0.01,
      cartValue: 15_000, orderTime: "12:00",
    });
    expect(price).toMatchObject({ distanceMeters: 556, deliveryFee: 2500 });
  });
  it.each([[0, 2000], [500, 2000], [501, 2500], [750, 2500], [751, 3000], [3000, 7000]])(
    "charges the correct fee at %i metres", (meters, fee) => {
      expect(quote(meters)).toMatchObject({ distanceMeters: meters, deliveryFee: fee });
    });
  it("checks range after rounding, even for free delivery", () => {
    expect(quote(3000.4).distanceMeters).toBe(3000);
    expect(() => quote(3001, 50_000)).toThrow("Out of delivery range");
  });
  it.each([["21:59", 0], ["22:00", 200], ["05:59", 200], ["06:00", 0]] as const)(
    "applies the night boundary at %s", (time, nightFee) => {
      expect(quote(500, 15_000, time).nightFee).toBe(nightFee);
    });
  it("waives both fees exactly at the free-delivery threshold", () => {
    expect(quote(501, 49_999, "23:00")).toMatchObject({ deliveryFee: 2500, nightFee: 250 });
    expect(quote(501, 50_000, "23:00")).toMatchObject({ deliveryFee: 0, nightFee: 0, total: 50_000 });
  });
  it("tops up a small cart to exactly 150 rupees", () => {
    expect(quote(0, 14_999).smallOrderSurcharge).toBe(1);
    expect(quote(0, 15_000).smallOrderSurcharge).toBe(0);
  });
  it("matches the assessment's worked example", () => {
    expect(quote(1100, 12_000, "22:30")).toMatchObject({
      smallOrderSurcharge: 3000, deliveryFee: 3500, nightFee: 350, total: 18_850,
    });
  });
});
