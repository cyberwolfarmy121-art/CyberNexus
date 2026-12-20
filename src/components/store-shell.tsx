"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { createContext, useContext, useEffect, useState } from "react";
import { formatPrice, Product } from "@/lib/catalog";

type CartLine = { product: Product; quantity: number };
type CartContextType = {
  lines: CartLine[];
  add: (product: Product) => void;
  remove: (id: string) => void;
  count: number;
  total: number;
};

const CartContext = createContext<CartContextType | null>(null);

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error("useCart must be used inside StoreShell");
  return cart;
}

export function StoreShell({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const saved = window.localStorage.getItem("cyberstore-cart");
      if (saved) setLines(JSON.parse(saved));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("cyberstore-cart", JSON.stringify(lines));
  }, [lines]);

  const add = (product: Product) =>
    setLines((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      return existing
        ? current.map((line) => line.product.id === product.id ? { ...line, quantity: line.quantity + 1 } : line)
        : [...current, { product, quantity: 1 }];
    });
  const remove = (id: string) => setLines((current) => current.filter((line) => line.product.id !== id));
  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  return (
    <CartContext.Provider value={{ lines, add, remove, count, total }}>
      <div className="announcement">
        Authorized hardware for learning and professional environments
      </div>
      <header className="site-header">
        <div className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-5 md:px-8">
          <Link href="/" className="brand">
            <span className="brand-mark">C</span>
            <span>CYBERSTORE</span>
          </Link>
          <nav className="hidden items-center gap-8 text-sm md:flex">
            <Link className={pathname === "/shop" ? "nav-active" : "nav-link"} href="/shop">Shop</Link>
            <Link className="nav-link" href="/shop">Categories</Link>
            <Link className="nav-link" href="/account">Account</Link>
            <Link className="nav-link" href="/admin">Admin</Link>
          </nav>
          <div className="flex items-center gap-1.5">
            <Link aria-label="Search" href="/shop" className="icon-button"><Search size={18} /></Link>
            <Link aria-label="Account" href="/account" className="icon-button hidden sm:grid"><UserRound size={18} /></Link>
            <button aria-label="Open cart" onClick={() => setOpen(true)} className="icon-button">
              <ShoppingBag size={18} /><span className="cart-count">{count}</span>
            </button>
            <button aria-label="Toggle menu" onClick={() => setMobileOpen(!mobileOpen)} className="icon-button md:hidden">
              {mobileOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {mobileOpen && (
          <nav className="mobile-nav md:hidden">
            <Link href="/shop" onClick={() => setMobileOpen(false)}>Shop</Link>
            <Link href="/account" onClick={() => setMobileOpen(false)}>Account</Link>
            <Link href="/admin" onClick={() => setMobileOpen(false)}>Admin</Link>
          </nav>
        )}
      </header>
      {open && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70" onClick={() => setOpen(false)}>
          <aside className="h-full w-full max-w-md border-l border-white/10 bg-[#111820] p-6" onClick={(event) => event.stopPropagation()}>
            <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Your cart</h2><button onClick={() => setOpen(false)} aria-label="Close cart"><X /></button></div>
            <div className="mt-6 space-y-3">
              {lines.length === 0 ? <p className="text-[#9ca3af]">Your cart is empty.</p> : lines.map((line) => (
                <div key={line.product.id} className="flex items-center justify-between rounded-xl border border-white/8 p-4">
                  <div><p className="font-medium">{line.product.name}</p><p className="text-sm text-[#9ca3af]">{line.quantity} × {formatPrice(line.product.price)}</p></div>
                  <button className="text-sm text-[#ff3548]" onClick={() => remove(line.product.id)}>Remove</button>
                </div>
              ))}
            </div>
            {lines.length > 0 && <div className="mt-6 border-t border-white/10 pt-5"><div className="flex justify-between font-semibold"><span>Total</span><span>{formatPrice(total)}</span></div><Link className="primary-button mt-5 w-full justify-center" href="/checkout">Checkout</Link></div>}
          </aside>
        </div>
      )}
      <main className="flex-1">{children}</main>
      <footer className="site-footer">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 md:grid-cols-[1fr_auto] md:px-8">
          <div>
            <div className="brand"><span className="brand-mark">C</span><span>CYBERSTORE</span></div>
            <p className="mt-4 max-w-sm text-sm text-[#8d96a3]">Professional hardware for development, networking and authorized security education.</p>
          </div>
          <div className="grid grid-cols-2 gap-10 text-sm">
            <div><p className="footer-title">Store</p><Link href="/shop">Shop</Link><Link href="/account">Account</Link></div>
            <div><p className="footer-title">Support</p><Link href="/shop">Shipping</Link><Link href="/shop">Returns</Link></div>
          </div>
        </div>
        <div className="footer-bottom">© 2026 CYBERSTORE · Authorized educational and professional hardware</div>
      </footer>
    </CartContext.Provider>
  );
}
