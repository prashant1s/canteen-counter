import { useEffect, useState } from "react";
import { errorMessage, requestJson } from "../lib/client";

// Reload on a URL change (such as a canteen filter), a save, or a manual retry.
export function useApiList<T>(url: string, savedQuoteCount = 0) {
  const [items, setItems] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setError("");
      try {
        const list = await requestJson<T[]>(url, { signal: controller.signal });
        if (!controller.signal.aborted) setItems(list);
      } catch (err) {
        if (!controller.signal.aborted) setError(errorMessage(err));
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    // A slow response for the previous filter must not overwrite the current one.
    return () => controller.abort();
  }, [url, savedQuoteCount, retryCount]);

  function retry() {
    setRetryCount((count) => count + 1);
  }
  return { items, loading, error, retry };
}
