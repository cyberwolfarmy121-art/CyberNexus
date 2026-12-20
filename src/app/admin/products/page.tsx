"use client";

import { FormEvent, useEffect, useState } from "react";

type Product = { id: string; name: string; slug: string; price_cents: number; stock: number; active: boolean };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [error, setError] = useState("");
  async function load() {
    const response = await fetch("/api/admin/products");
    const data = await response.json();
    if (response.ok) setProducts(data.products || []);
    else setError(data.error || "Unable to load products.");
  }
  useEffect(() => {
    const timer = window.setTimeout(load, 0);
    return () => window.clearTimeout(timer);
  }, []);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"), slug: form.get("slug"), description: form.get("description"),
        price_cents: Number(form.get("price")) * 100, stock: Number(form.get("stock")),
      }),
    });
    if (response.ok) { event.currentTarget.reset(); load(); } else setError((await response.json()).error);
  }

  async function remove(id: string) {
    if (!confirm("Delete this product?")) return;
    const response = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
    if (response.ok) load(); else setError((await response.json()).error);
  }

  return (
    <div className="mx-auto max-w-6xl px-5 py-12 md:px-8">
      <p className="eyebrow">Inventory</p><h1 className="mt-2 text-4xl font-semibold">Products</h1>
      <form onSubmit={create} className="mt-8 grid gap-3 rounded-xl border border-white/10 p-5 md:grid-cols-5">
        <input required name="name" className="auth-input" placeholder="Name" />
        <input required name="slug" className="auth-input" placeholder="Slug" />
        <input required name="description" className="auth-input" placeholder="Description" />
        <input required name="price" type="number" min="0" step="0.01" className="auth-input" placeholder="Price" />
        <input required name="stock" type="number" min="0" className="auth-input" placeholder="Stock" />
        <button className="primary-button md:col-span-5 justify-center">Add product</button>
      </form>
      {error && <p className="mt-4 text-sm text-[#ff3548]">{error}</p>}
      <div className="mt-8 space-y-3">
        {products.map((product) => (
          <div key={product.id} className="flex items-center justify-between rounded-xl border border-white/10 p-4">
            <div><p className="font-semibold">{product.name}</p><p className="text-sm text-[#9ca3af]">₹{(product.price_cents / 100).toLocaleString("en-IN")} · Stock {product.stock}</p></div>
            <button onClick={() => remove(product.id)} className="text-sm text-[#ff3548]">Delete</button>
          </div>
        ))}
      </div>
    </div>
  );
}
