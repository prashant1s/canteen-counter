import { Hono } from "hono";
import { canteens } from "../lib/canteens";
import { calculateQuote, DeliveryRangeError } from "../lib/pricing";
import { quoteInput } from "../lib/quote-input";
import { getStore } from "./store";

export function createApi(getQuoteStore = getStore) {
  const api = new Hono().basePath("/api");
  api.get("/canteens", c => c.json(canteens));
  api.get("/quotes", c => {
    const slug = c.req.query("canteen");
    if (slug !== undefined && !canteens.some(canteen => canteen.slug === slug)) {
      return c.json({ message: "Unknown canteen" }, 404);
    }
    c.header("Cache-Control", "no-store");
    return c.json(getQuoteStore().list(slug));
  });
  api.post("/quotes", async c => {
    let body: unknown;
    try {
      body = await c.req.json();
    } catch {
      return c.json({ message: "Request body must be valid JSON" }, 400);
    }
    const result = quoteInput.safeParse(body);
    if (!result.success) {
      const issue = result.error.issues[0];
      const field = issue.path.join(".");
      const message = field ? `${field}: ${issue.message}` : issue.message;
      return c.json({ message }, 400);
    }
    const canteen = canteens.find(item => item.slug === result.data.canteenSlug);
    if (!canteen) return c.json({ message: "Unknown canteen" }, 404);
    try {
      const price = calculateQuote(canteen, result.data);
      const savedQuote = getQuoteStore().save(price);
      return c.json(savedQuote, 201);
    } catch (error) {
      if (error instanceof DeliveryRangeError) return c.json({ message: error.message }, 400);
      throw error;
    }
  });
  return api;
}
