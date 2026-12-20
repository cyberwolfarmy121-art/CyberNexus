import Link from "next/link";

export default function CheckoutSuccess() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-4xl font-semibold">Payment session created</h1>
      <p className="mt-5 leading-7 text-[#9ca3af]">Do not treat this redirect as payment confirmation. Fulfillment should occur only after a verified Stripe webhook event.</p>
      <Link className="primary-button mt-7" href="/shop">Return to shop</Link>
    </div>
  );
}
