import type { Metadata } from "next";
import { ShopCatalog } from "@/components/shop-catalog";

export const metadata: Metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <div className="mx-auto max-w-7xl px-5 py-14 md:px-8">
      <p className="eyebrow">Marketplace</p>
      <h1 className="mt-2 text-4xl font-semibold">Authorized hardware</h1>
      <p className="mt-3 max-w-2xl text-[#9ca3af]">Development, networking and educational equipment selected for legitimate learning and professional lab use.</p>
      <ShopCatalog />
    </div>
  );
}
