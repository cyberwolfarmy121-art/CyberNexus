import Link from "next/link";

export default function CheckoutCancel() {
  return (
    <div className="mx-auto max-w-xl px-5 py-20 text-center">
      <h1 className="text-4xl font-semibold">Checkout canceled</h1>
      <p className="mt-5 text-[#9ca3af]">No completed payment was confirmed. You can revise your cart and try again.</p>
      <Link className="primary-button mt-7" href="/shop">Back to shop</Link>
    </div>
  );
}
