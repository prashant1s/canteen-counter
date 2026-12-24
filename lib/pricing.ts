import type { Canteen } from "./canteens";
import type { QuoteInput } from "./quote-input";

const EARTH_RADIUS_METERS = 6_371_000;
const DELIVERY_RANGE_METERS = 3_000;
const MINIMUM_CART_PAISE = 15_000;
const FREE_DELIVERY_CART_PAISE = 50_000;

export class DeliveryRangeError extends Error {}

function radians(degrees: number) {
  return degrees * Math.PI / 180;
}

// Haversine gives the length of the shortest arc between two points on Earth.
function distanceInMeters(canteen: Canteen, userLat: number, userLon: number) {
  const latitudeChange = radians(userLat - canteen.latitude);
  const longitudeChange = radians(userLon - canteen.longitude);
  const a = Math.sin(latitudeChange / 2) ** 2
    + Math.cos(radians(canteen.latitude)) * Math.cos(radians(userLat))
    * Math.sin(longitudeChange / 2) ** 2;
  const angle = 2 * Math.asin(Math.sqrt(Math.min(1, a)));
  return Math.round(EARTH_RADIUS_METERS * angle);
}

export function calculateQuote(canteen: Canteen, input: QuoteInput) {
  const { cartValue, userLat, userLon, orderTime } = input;
  const distanceMeters = distanceInMeters(canteen, userLat, userLon);
  if (distanceMeters > DELIVERY_RANGE_METERS) {
    throw new DeliveryRangeError("Out of delivery range");
  }

  const smallOrderSurcharge = Math.max(0, MINIMUM_CART_PAISE - cartValue);
  let deliveryFee = 0;
  let nightFee = 0;
  if (cartValue < FREE_DELIVERY_CART_PAISE) {
    const extraMeters = Math.max(0, distanceMeters - 500);
    const extraSteps = Math.ceil(extraMeters / 250);
    deliveryFee = 2_000 + 500 * extraSteps;

    // Validated HH:MM strings sort in time order. The night period crosses midnight.
    if (orderTime >= "22:00" || orderTime < "06:00") {
      nightFee = Math.ceil(deliveryFee / 10);
    }
  }

  return {
    canteenSlug: canteen.slug, orderTime, cartValue, distanceMeters,
    smallOrderSurcharge, deliveryFee, nightFee,
    total: cartValue + smallOrderSurcharge + deliveryFee + nightFee,
  };
}

export type PriceBreakdown = ReturnType<typeof calculateQuote>;
export type Quote = PriceBreakdown & { id: string; createdAt: string };
