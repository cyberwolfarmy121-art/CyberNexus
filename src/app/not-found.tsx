import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="text-7xl font-bold text-[#00ff88]">404</p>
      <h1 className="mt-4 text-3xl font-semibold">Signal not found</h1>
      <p className="mt-3 text-[#9ca3af]">The requested route is outside the current network.</p>
      <Link className="primary-button mt-7" href="/">Return home</Link>
    </div>
  );
}
