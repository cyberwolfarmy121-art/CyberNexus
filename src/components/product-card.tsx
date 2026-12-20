"use client";

import { Cpu, Plus } from "lucide-react";
import { formatPrice, Product } from "@/lib/catalog";
import { useCart } from "./store-shell";

export function ProductCard({ product }: { product: Product }) {
  const { add } = useCart();
  return (
    <article className="product-card">
      <div className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-[#090d12]">
        <div className="absolute inset-0 product-grid opacity-40" />
        {product.badge && <span className="absolute left-4 top-4 rounded-full bg-[#00d68f] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#07110d]">{product.badge}</span>}
        <div className="relative grid h-[70%] w-[72%] place-items-center rounded-2xl border border-[#00d68f]/20 bg-[#111820] shadow-[0_18px_50px_rgba(0,0,0,.35)]">
          <Cpu className="h-20 w-20 text-[#00d68f]/80" strokeWidth={0.8} />
          <span className="absolute bottom-3 right-3 font-mono text-[8px] text-[#69717d]">CS / LAB</span>
        </div>
      </div>
      <div className="p-5">
        <p className="text-xs uppercase tracking-[0.16em] text-[#9ca3af]">{product.category}</p>
        <h3 className="mt-2 text-lg font-semibold">{product.name}</h3>
        <p className="mt-2 min-h-10 text-sm leading-5 text-[#9ca3af]">{product.description}</p>
        <div className="mt-5 flex items-center justify-between">
          <span className="text-lg font-semibold">{formatPrice(product.price)}</span>
          <button className="add-button" onClick={() => add(product)} aria-label={`Add ${product.name} to cart`}><Plus size={17} /> Add</button>
        </div>
      </div>
    </article>
  );
}
