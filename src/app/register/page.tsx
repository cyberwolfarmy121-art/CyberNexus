"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    if (data.get("password") !== data.get("confirmPassword")) {
      setMessage("Passwords do not match.");
      return;
    }
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      setMessage("Customer authentication is not configured. Add the Supabase public environment values.");
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email: String(data.get("email")),
      password: String(data.get("password")),
      options: {
        emailRedirectTo: `${location.origin}/auth/callback`,
        data: {
          full_name: data.get("fullName"),
          mobile: data.get("mobile"),
          country: data.get("country"),
          state: data.get("state"),
          city: data.get("city"),
          address: data.get("address"),
          postal_code: data.get("postalCode"),
        },
      },
    });
    if (error) setMessage(error.message);
    else setSent(true);
  }

  if (sent) return <div className="mx-auto max-w-xl px-5 py-16"><h1 className="text-3xl font-semibold">Verify your email</h1><p className="mt-4 text-[#9ca3af]">Check your inbox for Supabase’s confirmation or OTP email, then return to sign in.</p></div>;

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <p className="eyebrow">Create account</p><h1 className="mt-2 text-4xl font-semibold">Customer registration</h1>
      <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          ["fullName", "Full name"], ["email", "Email address"], ["mobile", "Mobile number"], ["country", "Country"],
          ["state", "State"], ["city", "City"], ["postalCode", "Postal code"],
        ].map(([name, placeholder]) => <input key={name} name={name} required={name !== "mobile"} type={name === "email" ? "email" : "text"} className="auth-input" placeholder={placeholder} />)}
        <input name="address" required className="auth-input sm:col-span-2" placeholder="Complete shipping address" />
        <input name="password" required minLength={8} type="password" className="auth-input" placeholder="Password" />
        <input name="confirmPassword" required minLength={8} type="password" className="auth-input" placeholder="Confirm password" />
        <label className="flex items-start gap-2 text-sm text-[#9ca3af] sm:col-span-2"><input required type="checkbox" /> I accept the terms and privacy policy.</label>
        {message && <p className="text-sm text-[#ff3548] sm:col-span-2">{message}</p>}
        <button className="primary-button sm:col-span-2 justify-center" type="submit">Create account</button>
      </form>
    </div>
  );
}
