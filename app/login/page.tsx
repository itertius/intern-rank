"use client";
import { useActionState } from "react";
import { login } from "./actions";

export default function LoginPage() {
  const [error, action, pending] = useActionState(login, null);
  return (
    <main className="min-h-dvh grid place-items-center px-6">
      <form action={action} className="w-full max-w-sm rise">
        <p className="font-mono text-xs tracking-widest text-mute uppercase">CEDT Intern · Rank</p>
        <h1 className="font-serif text-6xl leading-none mt-3">Passcode.</h1>
        <label htmlFor="password" className="sr-only">Passcode</label>
        <input
          id="password" name="password" type="password" autoFocus autoComplete="current-password" required
          className="mt-8 w-full bg-card border border-line rounded-lg px-4 py-3 text-lg"
          aria-invalid={!!error} aria-describedby={error ? "err" : undefined}
        />
        {error && <p id="err" role="alert" className="mt-2 text-sm text-signal">{error}</p>}
        <button
          disabled={pending}
          className="mt-4 w-full rounded-lg bg-ink text-paper py-3 font-medium disabled:opacity-60 hover:bg-signal transition-colors"
        >
          {pending ? "Checking…" : "Enter"}
        </button>
      </form>
    </main>
  );
}
