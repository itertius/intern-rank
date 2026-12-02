import { connection } from "next/server";
import { fetchOpenings, fetchSession, PortalAuthError } from "@/lib/portal";

export async function GET() {
  await connection();
  try {
    const [openings, session] = await Promise.all([fetchOpenings(), fetchSession()]);
    return Response.json({ openings, session });
  } catch (err) {
    if (err instanceof PortalAuthError) {
      return Response.json({ error: "Portal session cookie expired. Update PORTAL_COOKIE.", code: "portal-auth" }, { status: 502 });
    }
    return Response.json({ error: "Failed to load openings" }, { status: 500 });
  }
}
