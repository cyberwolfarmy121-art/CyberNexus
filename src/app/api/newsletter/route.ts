import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendTransactionalEmail } from "@/lib/resend";

export async function POST(request: Request) {
  const { email } = await request.json();
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ error: "Valid email required." }, { status: 400 });
  }
  const supabase = createAdminClient();
  if (supabase) {
    const { error } = await supabase.from("newsletter_subscribers").upsert({ email: email.toLowerCase(), subscribed: true });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  }
  await sendTransactionalEmail({
    to: email,
    subject: "Welcome to CYBERSTORE",
    html: "<h1>Welcome to CYBERSTORE</h1><p>You are subscribed to authorized hardware updates.</p>",
  }).catch(() => undefined);
  return NextResponse.json({ subscribed: true });
}
