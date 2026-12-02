"use client";
import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

function message(code: string | null) {
  if (!code) return null;
  if (/unable_to_create_user|not_allowed|access_denied/i.test(code)) {
    return "That account isn't allowed. Sign in with your @student.chula.ac.th Google account.";
  }
  return "Sign-in didn't complete. Try again.";
}

export function SignIn() {
  const [pending, setPending] = useState(false);
  const error = message(useSearchParams().get("error"));

  async function go() {
    setPending(true);
    const { error: err } = await authClient.signIn.social({ provider: "google", callbackURL: "/", errorCallbackURL: "/login" });
    if (err) setPending(false);
  }

  return (
    <>
      <button
        onClick={go} disabled={pending}
        className="mt-8 w-full rounded-full bg-cta text-cta-text min-h-11 py-3 font-bold disabled:opacity-60 hover:brightness-110 transition-colors"
      >
        {pending ? "Opening Google…" : "Sign in with Chula account"}
      </button>
      {error && <p role="alert" className="mt-3 text-sm text-signal-ink">{error}</p>}
      <p className="mt-6 text-xs text-mute">
        Unofficial. Not made or endorsed by the CEDT portal or Chulalongkorn University.
      </p>
    </>
  );
}
