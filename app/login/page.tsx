import { Suspense } from "react";
import { AppBar } from "@/components/AppBar";
import { SignIn } from "./SignIn";

export default function LoginPage() {
  return (
    <>
      <AppBar />
      <main className="mx-auto flex min-h-dvh max-w-5xl items-center px-5 pb-16 pt-28 sm:px-10">
        <div className="rise w-full max-w-md">
          <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">Find your five.</h1>
          <p className="mt-5 text-mute">Rank CEDT internship openings against your resume and what you want to do. Chula student accounts only.</p>
          <Suspense fallback={null}>
            <SignIn />
          </Suspense>
        </div>
      </main>
    </>
  );
}
