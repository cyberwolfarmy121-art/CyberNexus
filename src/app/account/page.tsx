import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Package, MapPin, Heart, Shield } from "lucide-react";

export const instant = false;

export default async function AccountPage() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-16 md:px-8">
        <p className="eyebrow">Account setup</p>
        <h1 className="mt-2 text-4xl font-semibold">Customer accounts are not connected yet</h1>
        <p className="mt-5 leading-7 text-[#9aa3af]">Add the Supabase public URL and publishable key to the server environment, then apply the included database migration.</p>
      </div>
    );
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: role } = await supabase.from("user_roles").select("role").eq("user_id", user.id).maybeSingle();
  if (role?.role === "admin") redirect("/admin/dashboard");

  return (
    <div className="mx-auto max-w-6xl px-5 py-14 md:px-8">
      <p className="eyebrow">Customer dashboard</p>
      <h1 className="mt-2 text-4xl font-semibold">Welcome{user.user_metadata?.full_name ? `, ${user.user_metadata.full_name}` : ""}</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {[
          [Package, "Orders", "Track purchases and deliveries"],
          [MapPin, "Addresses", "Manage saved shipping addresses"],
          [Heart, "Wishlist", "View saved equipment"],
          [Shield, "Security", "Password and session settings"],
        ].map(([Icon, title, copy]) => {
          const IconComponent = Icon as typeof Package;
          return <div key={String(title)} className="rounded-xl border border-white/10 bg-[#111820]/70 p-5"><IconComponent className="text-[#00ff88]" /><h2 className="mt-4 font-semibold">{String(title)}</h2><p className="mt-1 text-sm text-[#9ca3af]">{String(copy)}</p></div>;
        })}
      </div>
    </div>
  );
}
