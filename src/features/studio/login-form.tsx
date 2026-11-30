"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { PHOTO_FIELD } from "@/features/research-agent/data";
import { btn, field, Notice, Wordmark } from "@/features/studio/ui";
import { supabaseBrowser } from "@/lib/supabase/client";

export function LoginForm({ linkError }: { linkError: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(linkError ? "That sign-in link has expired. Ask for a new code." : "");

  async function sendCode(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabaseBrowser().auth.signInWithOtp({
      email: email.trim().toLowerCase(),
      options: { emailRedirectTo: `${window.location.origin}/studio/auth/callback`, shouldCreateUser: true },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setStep("code");
  }

  async function verify(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const supabase = supabaseBrowser();
    const { error } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: "email" });
    if (error) {
      setBusy(false);
      setError("That code did not work. Check the latest email, or ask for a new code.");
      return;
    }
    await supabase.rpc("accept_invites");
    router.replace("/studio/home");
    router.refresh();
  }

  return (
    <div className="eri-app grid min-h-dvh bg-eri-paper text-eri-ink lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="flex flex-col px-5 py-8 sm:px-10">
        <Wordmark href="/studio" />
        <div className="my-auto w-full max-w-[400px] py-12">
          <h1 className="font-display text-[38px] leading-[1.05] font-semibold tracking-[-0.02em]">
            Run your own study. Keep the proof.
          </h1>
          <p className="mt-4 text-[16px] leading-relaxed text-eri-grey-11">
            Pick a template, bring your own field team, and get answers graded by the evidence behind them.
          </p>

          {step === "email" ? (
            <form onSubmit={sendCode} className="mt-8 flex flex-col gap-3">
              <label htmlFor="email" className="text-[14px] font-semibold">Work email</label>
              <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} className={field} placeholder="you@company.com" />
              {error && <Notice tone="error">{error}</Notice>}
              <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Sending" : "Email me a sign-in code"}</button>
              <p className="text-[13px] text-eri-grey-10">No password. New here? The same code creates your account.</p>
            </form>
          ) : (
            <form onSubmit={verify} className="mt-8 flex flex-col gap-3">
              <label htmlFor="code" className="text-[14px] font-semibold">Code sent to {email}</label>
              <input id="code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} className={`${field} text-[20px] tracking-[0.3em]`} placeholder="123456" />
              {error && <Notice tone="error">{error}</Notice>}
              <button type="submit" disabled={busy} className={btn.primary}>{busy ? "Checking" : "Sign in"}</button>
              <button type="button" onClick={() => { setStep("email"); setCode(""); }} className={btn.quiet}>Use a different email</button>
              <p className="text-[13px] text-eri-grey-10">You can also tap the link in the email.</p>
            </form>
          )}
        </div>
        <p className="text-[12px] text-eri-grey-10">Field agent? Open the invite link your study owner sent you.</p>
      </div>
      <div className="relative hidden lg:block">
        <Image src={PHOTO_FIELD} alt="" fill priority sizes="55vw" className="object-cover object-[50%_60%] grayscale" />
      </div>
    </div>
  );
}
