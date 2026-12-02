import type { Opening, SessionInfo } from "./types";
import { ratingFor } from "./ratings";

const BASE = "https://cedtintern.cp.eng.chula.ac.th/api";
const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

export class PortalAuthError extends Error {
  constructor(msg = "Portal rejected the session cookie") {
    super(msg);
  }
}

export function sessionId() {
  return process.env.PORTAL_SESSION_ID || "8";
}

function cookieHeader() {
  const raw = (process.env.PORTAL_COOKIE || "").replace(/^cookie\s*/i, "").replace(/\s*\n\s*/g, "").trim();
  if (!raw) throw new PortalAuthError("PORTAL_COOKIE is not set");
  return raw;
}

async function portalGet(path: string) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { cookie: cookieHeader(), "user-agent": UA, accept: "application/json" },
    cache: "no-store",
  });
  const type = res.headers.get("content-type") || "";
  if (res.status === 401 || res.status === 403 || !type.includes("json")) throw new PortalAuthError();
  if (!res.ok) throw new Error(`Portal ${path} -> ${res.status}`);
  return res.json();
}

function htmlToText(html: string | null | undefined): string {
  if (!html) return "";
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|li|div|h\d)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalize(o: any, sid: string): Opening {
  return {
    openingId: o.openingId,
    company: {
      id: o.company?.companyId,
      nameEn: o.company?.companyNameEn || "",
      nameTh: o.company?.companyNameTh || "",
      logoUrl: o.company?.logoUrl || null,
      website: o.company?.website || null,
    },
    title: o.title,
    description: htmlToText(o.description),
    requirements: htmlToText(o.requirements),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    tags: (o.tags || []).map((t: any) => t.tagName),
    quota: o.quota ?? 0,
    pay: o.compensationAmount ?? null,
    payUnit: o.compensationType?.compensationType ?? null,
    workingCondition: o.workingCondition || null,
    office: o.officeName || null,
    startDate: o.startDate || null,
    endDate: o.endDate || null,
    isAcceptingApplication: !!o.isAcceptingApplication,
    draftCount: o.inStudentDraftCount ?? 0,
    portalUrl: `https://cedtintern.cp.eng.chula.ac.th/opening/${o.openingId}/session/${sid}`,
    rating: ratingFor(o.company?.companyId),
  };
}

export async function fetchOpenings(): Promise<Opening[]> {
  const sid = sessionId();
  const limit = 50;
  const first = await portalGet(`/sessions/${sid}/openings?page=1&limit=${limit}`);
  const totalPage: number = first.meta?.totalPage ?? 1;
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, totalPage - 1) }, (_, i) =>
      portalGet(`/sessions/${sid}/openings?page=${i + 2}&limit=${limit}`),
    ),
  );
  return [first, ...rest].flatMap((p) => p.items).map((o) => normalize(o, sid));
}

export async function fetchSession(): Promise<SessionInfo | null> {
  const sid = Number(sessionId());
  const all = await portalGet("/common/sessions");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const s = (all as any[]).find((x) => x.sessionId === sid);
  if (!s) return null;
  return {
    title: s.title,
    groupTitle: s.sessionGroupTitle,
    slots: s.maximumApplicationPerStudent ?? 5,
    rankingDeadline: s.studentRankingDeadline ?? null,
  };
}
