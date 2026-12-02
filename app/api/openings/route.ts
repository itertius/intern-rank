import { connection } from "next/server";
import { PortalAuthError } from "@/lib/portal";
import { getOpenings } from "@/lib/openings";
import { requireUser } from "@/lib/session";

export async function GET() {
  await connection();
  const { res } = await requireUser();
  if (res) return res;
  try {
    return Response.json(await getOpenings());
  } catch (err) {
    if (err instanceof PortalAuthError) {
      return Response.json({ error: "Portal session cookie expired.", code: "portal-auth" }, { status: 502 });
    }
    return Response.json({ error: "Failed to load openings" }, { status: 500 });
  }
}
