"use client";

import { useState } from "react";
import { ChevronDown, History, ListFilter, ReceiptText } from "lucide-react";
import type { Canteen } from "../lib/canteens";
import type { Quote } from "../lib/pricing";
import { money } from "../lib/client";
import { useApiList } from "./useApiList";

export function RecentQuotes({
  canteens,
  savedQuoteCount,
}: {
  canteens: Canteen[];
  savedQuoteCount: number;
}) {
  const [filter, setFilter] = useState("");
  const url = filter ? "/api/quotes?canteen=" + encodeURIComponent(filter) : "/api/quotes";
  const { items: rows, loading, error, retry } = useApiList<Quote>(url, savedQuoteCount);

  function renderHistory() {
    if (loading) return <p className="history-state">Loading recent quotes…</p>;
    if (error)
      return (
        <p className="error">
          {error} <button onClick={retry}>Try again</button>
        </p>
      );
    if (rows.length === 0) {
      return (
        <div className="empty">
          <ReceiptText size={24} />
          <strong>No quotes yet{filter ? " for this canteen" : ""}</strong>
          <p>Calculate a quote to see it here.</p>
        </div>
      );
    }
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Canteen</th>
              <th>Order time</th>
              <th>Distance</th>
              <th>Cart value</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((quote) => {
              const canteen = canteens.find((item) => item.slug === quote.canteenSlug);
              return (
                <tr key={quote.id}>
                  <th scope="row">{canteen?.name ?? quote.canteenSlug}</th>
                  <td>{quote.orderTime}</td>
                  <td>{quote.distanceMeters.toLocaleString("en-IN")} m</td>
                  <td>{money(quote.cartValue)}</td>
                  <td>{money(quote.total)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return (
    <section className="card history" id="recent">
      <div className="history-head">
        <div className="card-heading">
          <span className="icon-tile">
            <History />
          </span>
          <h2>Recent quotes</h2>
        </div>
        <div className="filter select-wrap">
          <ListFilter size={16} />
          <select
            aria-label="Filter recent quotes by canteen"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="">All canteens</option>
            {canteens.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <ChevronDown size={14} />
        </div>
      </div>
      <div aria-live="polite">{renderHistory()}</div>
    </section>
  );
}
