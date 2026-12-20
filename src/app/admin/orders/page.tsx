"use client";

import { useEffect, useState } from "react";

type Order = { id: string; status: string; total_cents: number; tracking_number?: string };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [error, setError] = useState("");
  const [tracking, setTracking] = useState<Record<string, string>>({});
  async function load() {
    const response = await fetch("/api/admin/orders");
    const data = await response.json();
    if (response.ok) setOrders(data.orders || []);
    else setError(data.error || "Unable to load orders.");
  }
  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function update(order: Order, status: string) {
    await fetch("/api/admin/orders", {
      method: "PATCH", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: order.id, status, tracking_number: tracking[order.id] ?? order.tracking_number }),
    });
    load();
  }
  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <p className="eyebrow">Fulfillment</p><h1 className="mt-2 text-4xl font-semibold">Orders</h1>
      {error && <p className="mt-4 text-sm text-[#ff3548]">{error}</p>}
      <div className="mt-8 space-y-3">
        {orders.map((order) => (
          <div key={order.id} className="grid gap-3 rounded-xl border border-white/10 p-4 md:grid-cols-[1fr_150px_150px] md:items-center">
            <div><p className="font-mono text-xs text-[#9ca3af]">{order.id}</p><p className="mt-1">₹{(order.total_cents / 100).toLocaleString("en-IN")}</p></div>
            <select value={order.status} onChange={(event) => update(order, event.target.value)} className="h-10 rounded-lg border border-white/10 bg-[#080b10] px-3">
              {["pending","confirmed","processing","shipped","delivered","cancelled","refunded"].map((status) => <option key={status}>{status}</option>)}
            </select>
            <input value={tracking[order.id] ?? order.tracking_number ?? ""} onChange={(event) => setTracking((current) => ({ ...current, [order.id]: event.target.value }))} className="auth-input" placeholder="Tracking number" />
          </div>
        ))}
      </div>
    </div>
  );
}
