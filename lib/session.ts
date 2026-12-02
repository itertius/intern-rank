import { headers } from "next/headers";
import { auth } from "@/lib/auth";

/** Real session check for route handlers and server components. */
export async function getUser() {
  const s = await auth.api.getSession({ headers: await headers() });
  return s?.user ?? null;
}

/** Returns the user, or a 401 Response to return from the handler. */
export async function requireUser() {
  const user = await getUser();
  if (!user) return { user: null as null, res: Response.json({ error: "unauthorized" }, { status: 401 }) };
  return { user, res: null as null };
}
