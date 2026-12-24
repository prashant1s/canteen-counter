"use client";

import { useEffect, useState } from "react";
import type { Canteen } from "../lib/canteens";
import type { Quote } from "../lib/pricing";
import { errorMessage, requestJson } from "../lib/client";
import { QuoteForm } from "./QuoteForm";
import { Receipt } from "./Receipt";
import { RecentQuotes } from "./RecentQuotes";

export function QuoteCalculator() {
  const [canteens, setCanteens] = useState<Canteen[]>([]);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    setError("");
    requestJson<Canteen[]>("/api/canteens", { signal: controller.signal })
      .then(setCanteens).catch(err => { if (!controller.signal.aborted) setError(errorMessage(err)); });
    return () => controller.abort();
  }, [attempt]);
  return <>
    {error && <p className="error" role="alert">Could not load canteens. {error} <button onClick={() => setAttempt(n => n + 1)}>Try again</button></p>}
    <div className="calculator-grid" id="calculator">
      <QuoteForm canteens={canteens} onEdit={() => setQuote(null)} onQuote={q => { setQuote(q); setRevision(n => n + 1); }}/>
      <Receipt quote={quote} canteenName={canteens.find(c => c.slug === quote?.canteenSlug)?.name}/>
    </div>
    <RecentQuotes canteens={canteens} revision={revision}/>
  </>;
}
