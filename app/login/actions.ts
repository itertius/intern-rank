"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { AUTH_COOKIE, authToken } from "@/lib/auth";

export async function login(_: string | null, form: FormData): Promise<string | null> {
  const pw = String(form.get("password") || "");
  if (!process.env.APP_PASSWORD || pw !== process.env.APP_PASSWORD) return "Wrong passcode";
  (await cookies()).set(AUTH_COOKIE, await authToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  redirect("/");
}
