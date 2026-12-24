"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Calculator, ChevronDown, ClipboardList, LocateFixed, MapPin } from "lucide-react";
import { errorMessage, requestJson } from "../lib/client";
import { quoteInput } from "../lib/quote-input";
import type { Canteen } from "../lib/canteens";
import type { Quote } from "../lib/pricing";

type QuoteFormProps = {
  canteens: Canteen[];
  loadingCanteens: boolean;
  onQuote: (quote: Quote) => void;
  onEdit: () => void;
};

export function QuoteForm({ canteens, loadingCanteens, onQuote, onEdit }: QuoteFormProps) {
  const [time, setTime] = useState("");
  const [lat, setLat] = useState("12.981493");
  const [lon, setLon] = useState("77.594600");
  const [error, setError] = useState("");
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    setTime(`${hours}:${minutes}`);
  }, []);

  function locate() {
    if (!navigator.geolocation) {
      setError("Location is unavailable. Enter your coordinates below.");
      return;
    }
    setError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLat(position.coords.latitude.toFixed(6));
        setLon(position.coords.longitude.toFixed(6));
        onEdit();
        setLocating(false);
      },
      () => {
        setError("Could not get your location. Allow location access or enter your coordinates.");
        setLocating(false);
      },
      { timeout: 10_000 },
    );
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const amount = String(form.get("amount")).trim();
    setError("");
    if (!/^\d+(\.\d{1,2})?$/.test(amount)) {
      setError("Enter the cart value in rupees with up to two decimal places.");
      return;
    }
    const [rupees, fraction = ""] = amount.split(".");
    // Treat the decimal digits as paise. For example, "120.5" becomes "12050".
    const cartValue = Number(rupees + fraction.padEnd(2, "0"));
    const result = quoteInput.safeParse({
      canteenSlug: form.get("canteen"),
      cartValue,
      orderTime: time,
      userLat: Number(lat),
      userLon: Number(lon),
    });
    if (!result.success) {
      setError(result.error.issues[0].message);
      return;
    }
    setSaving(true);
    try {
      const savedQuote = await requestJson<Quote>("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result.data),
      });
      onQuote(savedQuote);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      className="card form-card"
      onSubmit={submit}
      onChange={() => {
        setError("");
        onEdit();
      }}
    >
      <div className="card-heading">
        <span className="icon-tile">
          <ClipboardList />
        </span>
        <h2>Order details</h2>
      </div>
      <fieldset disabled={saving}>
        <label>
          Canteen
          <span className="select-wrap">
            <select name="canteen" required>
              {canteens.length === 0 && (
                <option value="">
                  {loadingCanteens ? "Loading canteens…" : "Canteens unavailable"}
                </option>
              )}
              {canteens.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
            <ChevronDown size={16} />
          </span>
        </label>
        <div className="field-row">
          <label>
            Cart value
            <span className="amount-input">
              <span>₹</span>
              <input
                name="amount"
                inputMode="decimal"
                defaultValue="120.00"
                required
                maxLength={20}
              />
            </span>
          </label>
          <label>
            Order time
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
          </label>
        </div>
        <div className="location-head">
          <span>
            <MapPin size={16} /> Delivery location
          </span>
          <button type="button" className="locate" onClick={locate} disabled={locating}>
            <LocateFixed size={15} />
            {locating ? "Locating…" : "Use my location"}
          </button>
        </div>
        <div className="field-row">
          <label>
            Latitude
            <input
              type="number"
              min="-90"
              max="90"
              step="any"
              required
              value={lat}
              onChange={(e) => setLat(e.target.value)}
            />
          </label>
          <label>
            Longitude
            <input
              type="number"
              min="-180"
              max="180"
              step="any"
              required
              value={lon}
              onChange={(e) => setLon(e.target.value)}
            />
          </label>
        </div>
        <p className="field-help">Choose a delivery location within 3 km of your selected canteen.</p>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        <button className="primary" disabled={saving || locating || !canteens.length}>
          <Calculator size={18} />
          {saving ? "Calculating…" : "Calculate quote"}
        </button>
      </fieldset>
    </form>
  );
}
