import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";

export async function GET() {
  const { supabase, user, error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: user ? 403 : 401 });
  const { data, error: queryError } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false });
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 400 });
  return NextResponse.json({ orders: data });
}

export async function PATCH(request: Request) {
  const { supabase, user, error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: user ? 403 : 401 });
  const { id, status, tracking_number } = await request.json();
  if (!id) return NextResponse.json({ error: "Order id required." }, { status: 400 });
  const { data, error: queryError } = await supabase.from("orders").update({ status, tracking_number }).eq("id", id).select().single();
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 400 });
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "order.update", target_type: "order", target_id: id, metadata: { status } });
  return NextResponse.json({ order: data });
}
