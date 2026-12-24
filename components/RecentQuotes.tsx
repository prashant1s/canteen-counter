"use client";

import { useEffect, useState } from "react";
import { ChevronDown, History, ListFilter, ReceiptText } from "lucide-react";
import type { Canteen } from "../lib/canteens";
import type { Quote } from "../lib/pricing";
import { errorMessage, money, requestJson } from "../lib/client";

export function RecentQuotes({ canteens, revision }: { canteens: Canteen[]; revision: number }) {
  const [filter, setFilter] = useState("");
  const [retry, setRetry] = useState(0);
  const [rows, setRows] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    const query = filter ? "?canteen=" + encodeURIComponent(filter) : "";
    requestJson<Quote[]>("/api/quotes" + query, { signal: controller.signal })
      .then(result => { if (!controller.signal.aborted) setRows(result); })
      .catch(err => { if (!controller.signal.aborted) setError(errorMessage(err)); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [filter, revision, retry]);

  return <section className="card history" id="recent">
    <div className="history-head"><div className="card-heading"><span className="icon-tile"><History/></span><h2>Recent quotes</h2></div>
      <div className="filter select-wrap"><ListFilter size={16}/><select aria-label="Filter recent quotes by canteen" value={filter} onChange={e => setFilter(e.target.value)}>
        <option value="">All canteens</option>{canteens.map(c => <option key={c.slug} value={c.slug}>{c.name}</option>)}
      </select><ChevronDown size={14}/></div>
    </div>
    <div aria-live="polite">
      {loading ? <p className="history-state">Loading recent quotes…</p>
        : error ? <p className="error">{error} <button onClick={() => setRetry(n => n + 1)}>Try again</button></p>
        : rows.length === 0 ? <div className="empty"><ReceiptText size={24}/><strong>No quotes yet{filter ? " for this canteen" : ""}</strong><p>Calculate a quote to see it here.</p></div>
        : <div className="table-wrap"><table><thead><tr><th>Canteen</th><th>Order time</th><th>Distance</th><th>Cart value</th><th>Total</th></tr></thead>
          <tbody>{rows.map(q => <tr key={q.id}><th scope="row">{canteens.find(c => c.slug === q.canteenSlug)?.name ?? q.canteenSlug}</th>
            <td>{q.orderTime}</td><td>{q.distanceMeters.toLocaleString("en-IN")} m</td><td>{money(q.cartValue)}</td><td>{money(q.total)}</td></tr>)}</tbody>
        </table></div>}
    </div>
  </section>;
}
