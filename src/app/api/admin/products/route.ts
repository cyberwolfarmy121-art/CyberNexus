import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";

export async function GET() {
  const { supabase, user, error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: user ? 403 : 401 });
  const { data, error: queryError } = await supabase.from("products").select("*").order("created_at", { ascending: false });
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 400 });
  return NextResponse.json({ products: data });
}

export async function POST(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: user ? 403 : 401 });
  const body = await request.json();
  const { data, error: queryError } = await supabase.from("products").insert({
    name: body.name,
    slug: body.slug,
    description: body.description,
    price_cents: body.price_cents,
    compare_at_cents: body.compare_at_cents,
    stock: body.stock,
    active: body.active ?? true,
    featured: body.featured ?? false,
    specifications: body.specifications ?? {},
  }).select().single();
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 400 });
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "product.create", target_type: "product", target_id: data.id });
  return NextResponse.json({ product: data }, { status: 201 });
}
