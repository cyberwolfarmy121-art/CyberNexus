import { NextResponse } from "next/server";
import Stripe from "stripe";
import { products } from "@/lib/catalog";

export async function POST(request: Request) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe is not configured. Add STRIPE_SECRET_KEY to the server environment." }, { status: 503 });
  }

  const body = await request.json();
  if (!Array.isArray(body.items) || body.items.length === 0) {
    return NextResponse.json({ error: "Cart is empty." }, { status: 400 });
  }

  const lineItems = body.items.flatMap((item: { id?: string; quantity?: number }) => {
    const product = products.find((candidate) => candidate.id === item.id);
    const quantity = Number.isInteger(item.quantity) ? Number(item.quantity) : 0;
    if (!product || quantity < 1 || quantity > 10) return [];
    return [{
      quantity,
      price_data: {
        currency: "inr",
        unit_amount: product.price * 100,
        product_data: { name: product.name, description: product.description },
      },
    }];
  });

  if (lineItems.length === 0) return NextResponse.json({ error: "No valid products in cart." }, { status: 400 });

  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  const origin = process.env.NEXT_PUBLIC_APP_URL || new URL(request.url).origin;
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    line_items: lineItems,
    success_url: `${origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/checkout/cancel`,
  });
  return NextResponse.json({ url: session.url });
}
