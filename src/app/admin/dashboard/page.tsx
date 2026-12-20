import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const instant = false;

export default async function AdminDashboard() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <p className="eyebrow">Admin setup</p>
        <h1 className="mt-2 text-4xl font-semibold">Administration is not connected yet</h1>
        <p className="mt-5 leading-7 text-[#9aa3af]">Add the Supabase public URL and publishable key, apply the migration, and securely assign the initial admin role.</p>
      </div>
    );
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (role?.role !== "admin") redirect("/account");

  const [orders, products, customers] = await Promise.all([
    supabase.from("orders").select("id,status,total_cents", { count: "exact" }),
    supabase.from("products").select("id,stock", { count: "exact" }),
    supabase.from("profiles").select("id", { count: "exact" }),
  ]);
  const revenue = (orders.data || []).reduce((sum, order) => sum + (order.status !== "cancelled" && order.status !== "refunded" ? order.total_cents : 0), 0);
  const pending = (orders.data || []).filter((order) => order.status === "pending").length;
  const lowStock = (products.data || []).filter((product) => product.stock <= 5).length;

  return (
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-8">
      <p className="eyebrow">Super admin</p><h1 className="mt-2 text-4xl font-semibold">Dashboard</h1>
      <div className="mt-5 flex gap-3 text-sm">
        <a className="secondary-button" href="/admin/products">Products</a>
        <a className="secondary-button" href="/admin/orders">Orders</a>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          ["Revenue", `₹${(revenue / 100).toLocaleString("en-IN")}`],
          ["Orders", orders.count ?? 0],
          ["Customers", customers.count ?? 0],
          ["Products", products.count ?? 0],
          ["Pending", pending],
          ["Low stock", lowStock],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-xl border border-white/10 bg-[#111820]/70 p-5">
            <p className="text-sm text-[#9ca3af]">{label}</p><p className="mt-2 text-2xl font-semibold">{String(value)}</p>
          </div>
        ))}
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-[#111820]/70 p-5"><h2 className="font-semibold">Operations</h2><p className="mt-3 text-sm text-[#9ca3af]">Manage products, inventory, orders, customers, coupons and announcements through the protected admin APIs.</p></div>
        <div className="rounded-xl border border-white/10 bg-[#111820]/70 p-5"><h2 className="font-semibold">Security</h2><p className="mt-3 text-sm text-[#9ca3af]">Role checks are enforced by Supabase RLS and server-side route authorization.</p></div>
      </div>
    </div>
  );
}
