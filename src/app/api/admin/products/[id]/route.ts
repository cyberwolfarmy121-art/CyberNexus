import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, user, error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: user ? 403 : 401 });
  const { id } = await params;
  const body = await request.json();
  const { data, error: queryError } = await supabase.from("products").update(body).eq("id", id).select().single();
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 400 });
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "product.update", target_type: "product", target_id: id });
  return NextResponse.json({ product: data });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase, user, error } = await requireAdmin();
  if (error) return NextResponse.json({ error }, { status: user ? 403 : 401 });
  const { id } = await params;
  const { error: queryError } = await supabase.from("products").delete().eq("id", id);
  if (queryError) return NextResponse.json({ error: queryError.message }, { status: 400 });
  await supabase.from("audit_logs").insert({ actor_id: user.id, action: "product.delete", target_type: "product", target_id: id });
  return NextResponse.json({ deleted: true });
}
