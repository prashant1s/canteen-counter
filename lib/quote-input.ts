import { z } from "zod";

export const quoteInput = z.object({
  canteenSlug: z.string().trim().min(1, "Choose a canteen"),
  cartValue: z.number().int().nonnegative(),
  userLat: z.number().min(-90).max(90),
  userLon: z.number().min(-180).max(180),
  orderTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Use 24-hour time in HH:MM format"),
});

export type QuoteInput = z.infer<typeof quoteInput>;
