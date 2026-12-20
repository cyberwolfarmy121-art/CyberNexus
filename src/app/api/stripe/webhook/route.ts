import { NextResponse } from "next/server";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendTransactionalEmail } from "@/lib/resend";

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!process.env.STRIPE_SECRET_KEY || !secret) {
    return NextResponse.json({ error: "Stripe webhook is not configured." }, { status: 503 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) return NextResponse.json({ error: "Missing Stripe signature." }, { status: 400 });

  try {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
    const event = await stripe.webhooks.constructEventAsync(await request.text(), signature, secret);
    const supabase = createAdminClient();
    if (supabase) {
      const { data: existing } = await supabase
        .from("payment_transactions")
        .select("id")
        .eq("provider_reference", event.id)
        .maybeSingle();
      if (!existing) {
        const object = event.data.object as Stripe.Checkout.Session | Stripe.Charge;
        const amount = "amount_total" in object ? object.amount_total : "amount" in object ? object.amount : 0;
        await supabase.from("payment_transactions").insert({
          order_id: "metadata" in object ? (object.metadata?.order_id || null) : null,
          provider_reference: event.id,
          amount_cents: amount || 0,
          status: event.type,
          raw_event: event as unknown as object,
        });
        if (event.type === "checkout.session.completed" && "id" in object) {
          await supabase.from("orders").update({ status: "confirmed" }).eq("stripe_checkout_session_id", object.id);
        }
      }
    }
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const email = session.customer_details?.email;
      if (email) {
        await sendTransactionalEmail({
          to: email,
          subject: "CYBERSTORE payment confirmation",
          html: "<h1>Payment confirmed</h1><p>Your CYBERSTORE order payment was verified. We will notify you when fulfillment begins.</p>",
        }).catch(() => undefined);
      }
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Invalid webhook." }, { status: 400 });
  }
}
