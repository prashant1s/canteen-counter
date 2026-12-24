import type { Canteen } from "./canteens";
import type { QuoteInput } from "./quote-input";

const radians = (degrees: number) => degrees * Math.PI / 180;
export class DeliveryRangeError extends Error {}

export function calculateQuote(canteen: Canteen, input: QuoteInput) {
  const { cartValue, userLat, userLon, orderTime } = input;
  const a = Math.sin(radians(userLat - canteen.latitude) / 2) ** 2
    + Math.cos(radians(canteen.latitude)) * Math.cos(radians(userLat))
    * Math.sin(radians(userLon - canteen.longitude) / 2) ** 2;
  const distanceMeters = Math.round(2 * 6_371_000 * Math.asin(Math.sqrt(Math.min(1, a))));
  if (distanceMeters > 3000) throw new DeliveryRangeError("Out of delivery range");

  const smallOrderSurcharge = Math.max(0, 15_000 - cartValue);
  const extraSteps = Math.ceil(Math.max(0, distanceMeters - 500) / 250);
  const deliveryFee = cartValue >= 50_000 ? 0 : 2000 + 500 * extraSteps;
  const isNight = orderTime >= "22:00" || orderTime < "06:00";
  const nightFee = isNight ? Math.ceil(deliveryFee / 10) : 0;

  return {
    canteenSlug: canteen.slug, orderTime, cartValue, distanceMeters,
    smallOrderSurcharge, deliveryFee, nightFee,
    total: cartValue + smallOrderSurcharge + deliveryFee + nightFee,
  };
}

export type PriceBreakdown = ReturnType<typeof calculateQuote>;
export type Quote = PriceBreakdown & { id: string; createdAt: string };
