import { ReceiptText, Route } from "lucide-react";
import { money } from "../lib/client";
import type { Quote } from "../lib/pricing";

export function Receipt({ quote, canteenName }: { quote: Quote | null; canteenName?: string }) {
  return <section className="receipt" aria-labelledby="receipt-title" aria-live="polite">
    <div className="checker" aria-hidden="true"/>
    <div className="receipt-body">
      <div className="receipt-heading"><ReceiptText size={23}/><h2 id="receipt-title">Quote breakdown</h2></div>
      <p className="receipt-caption">{quote ? canteenName : "Your estimated delivery receipt"}</p>
      <dl className="line-items">
        {([["Cart value", "cartValue"], ["Small order surcharge", "smallOrderSurcharge"],
          ["Delivery fee", "deliveryFee"], ["Night fee", "nightFee"]] as const).map(([label, key]) =>
          <div key={key}><dt>{label}</dt><dd>{quote ? money(quote[key]) : "—"}</dd></div>)}
      </dl>
      <div className="distance"><span><Route size={17}/>Delivery distance</span><strong>{quote ? quote.distanceMeters.toLocaleString("en-IN") + " m" : "—"}</strong></div>
      <div className="total"><span>Estimated total</span><strong>{quote ? money(quote.total) : "₹ —"}</strong></div>
      <div className="receipt-end"><span className="barcode" aria-hidden="true"/><small>{quote ? quote.id.toUpperCase() : "Awaiting quote"}</small></div>
    </div>
  </section>;
}
