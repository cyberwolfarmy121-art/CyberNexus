"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [otpSent, setOtpSent] = useState(false);
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
      setMessage("Customer authentication is not configured. Add the Supabase public environment values.");
      return;
    }
    const supabase = createClient();
    if (mode === "password") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
      else router.push("/account");
    } else if (!otpSent) {
      const { error } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
      if (error) setMessage(error.message);
      else { setOtpSent(true); setMessage("Check your email for a one-time code."); }
    } else {
      const { error } = await supabase.auth.verifyOtp({ email, token: otp, type: "email" });
      if (error) setMessage(error.message);
      else router.push("/account");
    }
  }

  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <p className="eyebrow">Secure access</p>
      <h1 className="mt-2 text-4xl font-semibold">Sign in</h1>
      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="auth-input" placeholder="Email address" />
        {mode === "password" ? (
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} className="auth-input" placeholder="Password" />
        ) : otpSent ? (
          <input required inputMode="numeric" value={otp} onChange={(e) => setOtp(e.target.value)} className="auth-input" placeholder="Email OTP" />
        ) : null}
        {message && <p className="text-sm text-[#9ca3af]" role="status">{message}</p>}
        <button className="primary-button w-full justify-center" type="submit">
          {mode === "password" ? "Sign in" : otpSent ? "Verify OTP" : "Send OTP"}
        </button>
      </form>
      <button onClick={() => { setMode(mode === "password" ? "otp" : "password"); setOtpSent(false); setMessage(""); }} className="mt-4 text-sm text-[#00ff88]">
        {mode === "password" ? "Use email OTP instead" : "Use password instead"}
      </button>
      <p className="mt-6 text-sm text-[#9ca3af]">New customer? <a className="text-[#00ff88]" href="/register">Create account</a></p>
    </div>
  );
}
