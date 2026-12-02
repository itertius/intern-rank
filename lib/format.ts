import type { Opening } from "./types";

export const pay = (o: Opening) => (o.pay ? `${o.pay.toLocaleString("en-US")} ${o.payUnit ?? ""}`.trim() : "No pay listed");
export const competition = (o: Opening) => (o.quota ? o.draftCount / o.quota : 0);
export const isCrowded = (o: Opening) => competition(o) >= 3;
export const seats = (o: Opening) => `${o.draftCount} ${o.draftCount === 1 ? "draft" : "drafts"} for ${o.quota} ${o.quota === 1 ? "seat" : "seats"}`;
export const deadlineLabel = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Bangkok" }).format(new Date(iso)) : null;
