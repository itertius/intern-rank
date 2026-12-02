import { Suspense } from "react";
import { SignIn } from "./SignIn";

export default function LoginPage() {
  return (
    <main className="min-h-dvh grid place-items-center px-6">
      <div className="w-full max-w-sm rise">
        <h1 className="font-serif text-6xl leading-none">Sign in.</h1>
        <p className="mt-4 text-mute">Pick your five CEDT internships with your resume. Chula student accounts only.</p>
        <Suspense fallback={null}>
          <SignIn />
        </Suspense>
      </div>
    </main>
  );
}
