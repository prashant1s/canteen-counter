"use client";

import { useState } from "react";
import type { Canteen } from "../lib/canteens";
import type { Quote } from "../lib/pricing";
import { useApiList } from "./useApiList";
import { QuoteForm } from "./QuoteForm";
import { Receipt } from "./Receipt";
import { RecentQuotes } from "./RecentQuotes";

export function QuoteCalculator() {
  const { items: canteens, loading, error, retry } = useApiList<Canteen>("/api/canteens");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [savedQuoteCount, setSavedQuoteCount] = useState(0);

  function showSavedQuote(newQuote: Quote) {
    setQuote(newQuote);
    setSavedQuoteCount((count) => count + 1);
  }

  return (
    <>
      {error && (
        <p className="error" role="alert">
          Could not load canteens. {error} <button onClick={retry}>Try again</button>
        </p>
      )}
      <div className="calculator-grid" id="calculator">
        <QuoteForm
          canteens={canteens}
          loadingCanteens={loading}
          onEdit={() => setQuote(null)}
          onQuote={showSavedQuote}
        />
        <Receipt
          quote={quote}
          canteenName={canteens.find((c) => c.slug === quote?.canteenSlug)?.name}
        />
      </div>
      <RecentQuotes canteens={canteens} savedQuoteCount={savedQuoteCount} />
    </>
  );
}
