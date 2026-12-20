"use client";

import { useState } from "react";
import { useCart } from "@/components/store-shell";
import { formatPrice } from "@/lib/catalog";

export default function CheckoutPage() {
  const { lines, total } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function startCheckout() {
    setLoading(true);
    setError("");
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: lines.map((line) => ({ id: line.product.id, quantity: line.quantity })) }),
    });
    const data = await response.json();
    if (!response.ok) setError(data.error || "Unable to start checkout.");
    else window.location.assign(data.url);
    setLoading(false);
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
      <p className="eyebrow">Secure checkout</p>
      <h1 className="mt-2 text-4xl font-semibold">Checkout</h1>
      {lines.length === 0 ? (
        <p className="mt-8 text-[#9ca3af]">Your cart is empty. Add equipment from the shop before checkout.</p>
      ) : (
        <div className="mt-8 rounded-xl border border-white/10 bg-[#111820]/70 p-5">
          {lines.map((line) => (
            <div key={line.product.id} className="flex justify-between border-b border-white/8 py-3">
              <span>{line.product.name} × {line.quantity}</span><span>{formatPrice(line.product.price * line.quantity)}</span>
            </div>
          ))}
          <div className="mt-5 flex justify-between text-lg font-semibold"><span>Total</span><span>{formatPrice(total)}</span></div>
          {error && <p className="mt-4 text-sm text-[#ff3548]">{error}</p>}
          <button className="primary-button mt-6 w-full justify-center" onClick={startCheckout} disabled={loading}>
            {loading ? "Preparing secure checkout…" : "Continue to Stripe"}
          </button>
          <p className="mt-3 text-center text-xs text-[#9ca3af]">Requires configured Stripe environment variables.</p>
        </div>
      )}
    </div>
  );
}
