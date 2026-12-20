"use client";

import { FormEvent, useState } from "react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/newsletter", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await response.json();
    setMessage(response.ok ? "Subscribed." : data.error || "Unable to subscribe.");
  }
  return (
    <div>
      <form onSubmit={submit} className="flex max-w-md gap-2">
        <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} className="auth-input" placeholder="Email address" />
        <button className="primary-button shrink-0">Subscribe</button>
      </form>
      {message && <p className="mt-3 text-sm text-[#9ca3af]">{message}</p>}
    </div>
  );
}
