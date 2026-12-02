import { connection } from "next/server";
import { requireUser } from "@/lib/session";
import { savePrefs } from "@/lib/store";
import type { Prefs } from "@/lib/types";

const MODES = ["On-Site", "Hybrid", "Work From Home"];

export async function PUT(req: Request) {
  await connection();
  const { user, res } = await requireUser();
  if (res) return res;
  const b = await req.json().catch(() => null);
  const minPay = b?.minPay == null ? null : Number(b.minPay);
  if (minPay !== null && (!Number.isFinite(minPay) || minPay < 0 || minPay > 100000)) return Response.json({ error: "Bad prefs" }, { status: 400 });
  if (!Array.isArray(b?.modes) || !b.modes.every((m: unknown) => typeof m === "string" && MODES.includes(m))) return Response.json({ error: "Bad prefs" }, { status: 400 });
  const prefs: Prefs = { minPay, modes: b.modes, strict: !!b.strict };
  await savePrefs(user.id, prefs);
  return Response.json({ ok: true });
}
