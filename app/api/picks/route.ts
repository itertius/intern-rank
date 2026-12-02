import { connection } from "next/server";
import { requireUser } from "@/lib/session";
import { savePicks } from "@/lib/store";

export async function PUT(req: Request) {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  const body = await req.json().catch(() => null);
  const ids: unknown = body?.ids;
  if (!Array.isArray(ids) || ids.length > 10 || !ids.every((n) => Number.isInteger(n))) {
    return Response.json({ error: "Bad picks" }, { status: 400 });
  }
  await savePicks(user.id, [...new Set(ids as number[])]);
  return Response.json({ ok: true });
}
