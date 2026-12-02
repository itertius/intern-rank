import type { Opening, Prefs } from "./types";

export const pay = (o: Opening) => (o.pay ? `${o.pay.toLocaleString("en-US")} ${o.payUnit ?? ""}`.trim() : "No pay listed");
export const competition = (o: Opening) => (o.quota ? o.draftCount / o.quota : 0);
export const isCrowded = (o: Opening) => competition(o) >= 3;
export const seats = (o: Opening) => `${o.draftCount} ${o.draftCount === 1 ? "draft" : "drafts"} for ${o.quota} ${o.quota === 1 ? "seat" : "seats"}`;
export const deadlineLabel = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" }).format(new Date(iso)) : null;

/** Pay normalised to baht per working day, or null when the portal gives no usable figure. */
export const payPerDay = (o: Opening): number | null => {
  if (!o.pay) return null;
  if (o.payUnit === "บาท/วัน") return o.pay;
  if (o.payUnit === "บาท/เดือน") return Math.round(o.pay / 22);
  return null;
};

/** Does an opening satisfy the student's preferences? null = that preference isn't set. */
export const prefMatches = (o: Opening, p: Prefs) => ({
  pay: p.minPay == null ? null : (payPerDay(o) ?? 0) >= p.minPay,
  mode: p.modes.length === 0 ? null : !!o.workingCondition && p.modes.includes(o.workingCondition),
});
export const prefsActive = (p: Prefs) => (p.minPay != null ? 1 : 0) + (p.modes.length ? 1 : 0);
