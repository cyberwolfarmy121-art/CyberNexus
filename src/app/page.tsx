import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  ChevronRight,
  Cpu,
  ShieldCheck,
  Truck,
  Zap,
} from "lucide-react";
import { ProductCard } from "@/components/product-card";
import { featuredProducts } from "@/lib/catalog";
import { Newsletter } from "@/components/newsletter";

const categories = [
  { name: "Development boards", detail: "ESP32, Arduino and Raspberry Pi", icon: Cpu },
  { name: "Networking", detail: "Tools and infrastructure components", icon: Boxes },
  { name: "Security labs", detail: "Authorized educational kits", icon: ShieldCheck },
  { name: "Components", detail: "Sensors, cables and prototyping parts", icon: Zap },
];

export default function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="home-hero-inner mx-auto max-w-7xl px-5 py-16 md:px-8 md:py-24">
          <div className="max-w-3xl">
            <div className="hero-kicker">
              <span className="h-2 w-2 rounded-full bg-[#00d68f]" />
              Professional hardware for security teams
            </div>
            <h1 className="hero-title">
              Build smarter. Test safely.
              <span> Advance with confidence.</span>
            </h1>
            <p className="hero-copy">
              Authorized development tools, networking equipment and educational
              hardware for researchers, engineers and technology teams.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link className="primary-button" href="/shop">
                Explore the store <ArrowRight size={18} />
              </Link>
              <Link className="secondary-button" href="/shop">
                Browse categories
              </Link>
            </div>
            <div className="hero-proof">
              <div><strong>10+</strong><span>Product categories</span></div>
              <div><strong>Secure</strong><span>Checkout experience</span></div>
              <div><strong>India</strong><span>Focused support</span></div>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="hero-visual-grid" />
            <div className="hero-device">
              <div className="device-top">
                <span>CYBERSTORE LAB SERIES</span>
                <span className="device-status">READY</span>
              </div>
              <Cpu strokeWidth={1} />
              <div className="device-footer">
                <span>AUTHORIZED</span>
                <span>CS-2401</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="category-band">
        <div className="mx-auto grid max-w-7xl gap-px overflow-hidden rounded-2xl border border-white/8 bg-white/8 md:grid-cols-4 md:px-0">
          {categories.map((category) => {
            const Icon = category.icon;
            return (
              <Link key={category.name} href="/shop" className="category-card">
                <Icon size={22} />
                <div>
                  <h2>{category.name}</h2>
                  <p>{category.detail}</p>
                </div>
                <ChevronRight className="category-arrow" size={18} />
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Curated this week</p>
            <h2>Featured equipment</h2>
          </div>
          <Link href="/shop">View all products <ArrowRight size={16} /></Link>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      <section className="trust-section">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-[.8fr_1.2fr] md:px-8">
          <div>
            <p className="eyebrow">Why CYBERSTORE</p>
            <h2 className="mt-3 max-w-md text-3xl font-semibold">
              Equipment selected for legitimate work.
            </h2>
          </div>
          <div className="grid gap-6 sm:grid-cols-3">
            {[
              [ShieldCheck, "Authorized sourcing", "Appropriate products for learning and professional use."],
              [Truck, "Clear fulfillment", "Order and shipping updates throughout fulfillment."],
              [Zap, "Useful selection", "Hardware chosen for practical labs and engineering workflows."],
            ].map(([Icon, title, copy]) => {
              const TrustIcon = Icon as typeof ShieldCheck;
              return (
                <div key={String(title)} className="trust-item">
                  <TrustIcon size={21} />
                  <h3>{String(title)}</h3>
                  <p>{String(copy)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:grid-cols-2 md:px-8">
        <div>
          <p className="eyebrow">CYBERSTORE signal</p>
          <h2 className="mt-3 text-3xl font-semibold">Useful updates, occasionally.</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-[#9aa3af]">
            Product releases, lab resources and store announcements.
          </p>
        </div>
        <Newsletter />
      </section>
    </>
  );
}
