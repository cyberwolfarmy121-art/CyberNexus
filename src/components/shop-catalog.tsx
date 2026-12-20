"use client";

import { useMemo, useState } from "react";
import { products } from "@/lib/catalog";
import { ProductCard } from "./product-card";

export function ShopCatalog() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...Array.from(new Set(products.map((product) => product.category)))];
  const filtered = useMemo(() => products.filter((product) =>
    (category === "All" || product.category === category) &&
    (product.name.toLowerCase().includes(query.toLowerCase()) || product.description.toLowerCase().includes(query.toLowerCase()))
  ), [category, query]);

  return (
    <>
      <div className="mt-10 flex flex-col gap-3 rounded-xl border border-white/8 bg-[#111820]/70 p-4 md:flex-row">
        <input className="h-11 flex-1 rounded-lg border border-white/10 bg-[#080b10] px-4 outline-none focus:border-[#00ff88]" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search equipment" />
        <select className="h-11 rounded-lg border border-white/10 bg-[#080b10] px-4" value={category} onChange={(event) => setCategory(event.target.value)}>
          {categories.map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
      {filtered.length === 0 && <p className="py-16 text-center text-[#9ca3af]">No equipment matches these filters.</p>}
    </>
  );
}
