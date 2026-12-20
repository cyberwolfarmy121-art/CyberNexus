"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      setMessage("Password reset is not configured. Add the Supabase public environment values.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/auth/callback` });
    setMessage(error?.message || "If the account exists, a reset email has been sent.");
  }
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="text-4xl font-semibold">Reset password</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" placeholder="Email address" />
        <button className="primary-button w-full justify-center">Send reset link</button>
      </form>
      {message && <p className="mt-4 text-sm text-[#9ca3af]">{message}</p>}
    </div>
  );
}
